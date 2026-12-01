import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import {
  type ApiModel,
  adaptOpenApi,
  mergeOpenApi,
  patchSpec,
  type SpecPatch,
  upgradeToOpenApi3,
} from "@wirecat/cli-base/codegen"
import { parse } from "yaml"

interface Provenance {
  sources: { name: string; url: string; file: string; sha256: string }[]
}

// JSON first: it is the common case and much faster to read than YAML, which also reads JSON.
export const parseSpec = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return parse(text)
  }
}

const PATCHES: SpecPatch[] = []

// The api group only reads, and never hands out code or a secret: the plan's "code stays out" (6.1). A path that
// serves files, git objects or archives goes, and so does every read whose answer schema carries a diff (`patch`,
// `diff_hunk`) or a secret (`secret`), since the group cannot yet drop one field of an answer.
const CODE_PATHS =
  /^\/(gists|users\/\{username\}\/gists)(\/|$)|^\/repos\/\{owner\}\/\{repo\}\/(contents|git|tarball|zipball)\//
const CODE_FIELDS = new Set(["patch", "diff_hunk", "secret"])

type Node = Record<string, unknown>

const carries = (document: Node, node: unknown, seen = new Set<string>()): boolean => {
  if (!node || typeof node !== "object") return false
  const { $ref } = node as { $ref?: string }
  if ($ref) {
    if (seen.has($ref)) return false
    seen.add($ref)
    const target = $ref
      .slice(2)
      .split("/")
      .reduce<unknown>((at, key) => (at as Node)?.[key.replaceAll("~1", "/").replaceAll("~0", "~")], document)
    return carries(document, target, seen)
  }
  const { properties } = node as { properties?: Node }
  if (properties && Object.keys(properties).some((key) => CODE_FIELDS.has(key))) return true
  return Object.entries(node).some(
    ([key, value]) => key !== "example" && key !== "examples" && carries(document, value, seen),
  )
}

export const readsWithoutCode = (document: Node): { document: Node; dropped: string[] } => {
  const dropped: string[] = []
  let writes = 0
  const paths = Object.entries(document.paths as Record<string, Node>).flatMap(([path, item]) => {
    const { get } = item as { get?: Node }
    const methods = Object.keys(item).filter((key) => key !== "parameters" && key !== "get")
    writes += methods.length
    if (!get) return []
    const why = CODE_PATHS.test(path)
      ? "serves code"
      : carries(document, get.responses)
        ? "its answer carries a diff or a secret"
        : undefined
    if (why) {
      dropped.push(`get ${path}: ${why}`)
      return []
    }
    return [[path, { ...(item.parameters ? { parameters: item.parameters } : {}), get }]]
  })
  return {
    document: { ...document, paths: Object.fromEntries(paths) },
    dropped: [
      `left out ${writes} operations that write: the CLI is read-only`,
      ...dropped.map((line) => `left out ${line}`),
    ],
  }
}

/**
 * The documents as committed, checked against provenance.json, a Swagger one upgraded to OpenAPI 3, joined when there
 * are several, then corrected.
 */
export const specModel = async (root: string): Promise<{ model: ApiModel; notes: string[] }> => {
  const dir = join(root, "spec/gthb")
  const provenance = JSON.parse(readFileSync(join(dir, "provenance.json"), "utf8")) as Provenance
  const sources = await Promise.all(
    provenance.sources.map(async (source) => {
      const text = readFileSync(join(dir, source.file), "utf8")
      if (createHash("sha256").update(text).digest("hex") !== source.sha256)
        throw new Error(`spec/gthb/${source.file} does not match provenance.json; run pnpm spec:sync`)
      const document = parseSpec(text) as { openapi?: unknown }
      return {
        name: source.name,
        url: source.url,
        document: document.openapi ? document : await upgradeToOpenApi3(document),
      }
    }),
  )
  const [only] = sources
  const merged =
    sources.length === 1 && only
      ? { document: only.document, notes: [] as string[] }
      : (() => {
          const { document, report } = mergeOpenApi(sources, { title: "gthb", version: "1" })
          return { document, notes: [...report.merged, ...report.renamed].map((line) => `merged: ${line}`) }
        })()
  const reads = readsWithoutCode(merged.document as Node)
  const { document, applied } = patchSpec(reads.document, { patches: PATCHES })
  const model = adaptOpenApi(document, {
    sourceUrl: provenance.sources.map((source) => source.url).join(" "),
    sourceRevision: provenance.sources.map((source) => source.sha256).join(" "),
  })
  return {
    model,
    notes: [
      ...merged.notes,
      ...reads.dropped,
      ...applied.map(({ pointer, reason }) => `patched ${pointer}: ${reason}`),
    ],
  }
}
