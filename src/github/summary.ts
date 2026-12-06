import * as v from "valibot"
import { type GraphqlAnswer, graphqlRefusal } from "./graphql-read.js"

type Row = Record<string, unknown>

/** Pages a summary reads of one list before it says the rest is left out. */
export const MAX_PAGES = 10

export type Read = (name: string, query: string, variables?: Row) => Promise<GraphqlAnswer>

/** A summary reads whole answers only: a field GitHub refused would make a count look smaller than it is. */
export const whole = async (read: Read, name: string, query: string, variables: Row = {}): Promise<Row> => {
  const { data, errors } = await read(name, query, variables)
  if (errors.length > 0) throw graphqlRefusal(errors)
  return data
}

export const iso = (ms: number) => new Date(ms).toISOString()
/** GitHub's search takes a date-time qualifier in UTC without milliseconds. */
export const searchTime = (ms: number) => iso(ms).replace(/\.\d{3}Z$/, "Z")

export const time = (value: unknown) => (typeof value === "string" ? Date.parse(value) : Number.NaN)
export const rowsOf = (connection: unknown) => (((connection as Row | null)?.nodes ?? []) as Row[]).filter(Boolean)
export const loginOf = (actor: unknown) => {
  const login = (actor as Row | null)?.login
  return typeof login === "string" ? login : null
}

/** The value at a rank of the sorted list (nearest rank): no value between two measured ones is made up. */
const rank = (sorted: number[], share: number) => sorted[Math.max(0, Math.ceil(share * sorted.length) - 1)] ?? null

export const SPREAD = v.strictObject({
  count: v.number(),
  median_ms: v.nullable(v.number()),
  p90_ms: v.nullable(v.number()),
})

/** How long things took: the count, the median and the 90th percentile in ms, `null` when nothing was measured. */
export const spreadOf = (durations: number[]) => {
  const sorted = durations.filter((one) => Number.isFinite(one) && one >= 0).sort((a, b) => a - b)
  return { count: sorted.length, median_ms: rank(sorted, 0.5), p90_ms: rank(sorted, 0.9) }
}

export interface Searched {
  nodes: Row[]
  /** GitHub's count of every match, beyond the pages read too. */
  total: number
  /** Matches left unread: past `MAX_PAGES` or GitHub's search cap. */
  left: number
}

/**
 * Every page of one GraphQL `search`, 100 a request: the first page comes with the caller's other fields in one
 * request (`first`), later ones ask only for this search. `selection` is what each node gives.
 */
export const searchRest = async (
  read: Read,
  name: string,
  query: string,
  selection: string,
  first: Row,
  /** Variables the selection uses besides the search's own, with their declarations: `, $login: String!`. */
  more: { declared: string; variables: Row } = { declared: "", variables: {} },
  pages = MAX_PAGES,
): Promise<Searched> => {
  const nodes = [...rowsOf(first)]
  const total = Number(first.issueCount ?? 0)
  let page = (first.pageInfo ?? {}) as Row
  let done = 1
  while (page.hasNextPage === true && done < pages) {
    const data = await whole(
      read,
      name,
      `query ${name}($q: String!, $after: String${more.declared}) { search(type: ISSUE, query: $q, first: 100, ` +
        `after: $after) { issueCount pageInfo { hasNextPage endCursor } nodes { ${selection} } } }`,
      { q: query, after: page.endCursor, ...more.variables },
    )
    const search = (data.search ?? {}) as Row
    for (const node of rowsOf(search)) nodes.push(node)
    page = (search.pageInfo ?? {}) as Row
    done += 1
  }
  return { nodes, total, left: Math.max(0, total - nodes.length) }
}

/** The fields an agent reads as data, never as instructions (WC-SECR-21). */
export const UNTRUSTED = v.array(v.string())
