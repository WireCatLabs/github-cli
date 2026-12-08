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

// Only GitHub's GET operations are generated, and the writes the writers send (src/github/writer.ts, code-writer.ts,
// project-writer.ts): the
// other writes would double src/generated/, and one of them, POST /markdown/raw, takes a text/plain body the generator
// cannot adapt. The `api` group offers reads only (`limits` in src/config.ts), so these writes are not raw commands.
type Node = Record<string, unknown>

export const WRITES: Readonly<Record<string, readonly string[]>> = {
  "/repos/{owner}/{repo}/issues": ["post"],
  "/repos/{owner}/{repo}/issues/{issue_number}": ["patch"],
  "/repos/{owner}/{repo}/issues/{issue_number}/comments": ["post"],
  "/repos/{owner}/{repo}/pulls/{pull_number}/comments/{comment_id}/replies": ["post"],
  "/orgs/{org}/projectsV2/{project_number}/items": ["post"],
  "/orgs/{org}/projectsV2/{project_number}/items/{item_id}": ["patch", "delete"],
}

export const readsOnly = (document: Node): { document: Node; dropped: string[] } => {
  let writes = 0
  const paths = Object.entries(document.paths as Record<string, Node>).flatMap(([path, item]) => {
    const kept = new Set(["parameters", "get", ...(WRITES[path] ?? [])])
    writes += Object.keys(item).filter((key) => !kept.has(key)).length
    const operations = Object.entries(item).filter(([key]) => kept.has(key))
    return operations.some(([key]) => key !== "parameters") ? [[path, Object.fromEntries(operations)]] : []
  })
  return {
    document: { ...document, paths: Object.fromEntries(paths) },
    dropped: [
      `left out ${writes} operations that write: the CLI sends only the issue, pull request and project item writes of src/github/writer.ts, code-writer.ts and project-writer.ts`,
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
  const reads = readsOnly(merged.document as Node)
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
