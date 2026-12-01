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

// The CLI only reads (plan, section 4), so only GitHub's GET operations are generated: the 614 writes would double
// src/generated/, and one of them, POST /markdown/raw, takes a text/plain body the generator cannot adapt. What the
// reads may not show, code and secrets, is `limits` in src/config.ts.
type Node = Record<string, unknown>

export const readsOnly = (document: Node): { document: Node; dropped: string[] } => {
  let writes = 0
  const paths = Object.entries(document.paths as Record<string, Node>).flatMap(([path, item]) => {
    const { get, parameters } = item as { get?: Node; parameters?: unknown }
    writes += Object.keys(item).filter((key) => key !== "parameters" && key !== "get").length
    return get ? [[path, { ...(parameters ? { parameters } : {}), get }]] : []
  })
  return {
    document: { ...document, paths: Object.fromEntries(paths) },
    dropped: [`left out ${writes} operations that write: the CLI is read-only`],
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
