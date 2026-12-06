import { CliError } from "@wirecat/cli-base"

/**
 * Fields that serve code, a diff, a credential or text a tool quoted from a file, with the REST `limits` in
 * src/config.ts each mirrors (names from https://docs.github.com/public/fpt/schema.docs.graphql, checked 2026-12-06):
 * `object` and `text` (a git object, a blob's contents: REST `contents`, `git`), `diffHunk` and `patch` (REST
 * `diff_hunk`, `patch`), `tempCloneToken` (`temp_clone_token`), `payload` (a deployment's), `gist` and `gists`,
 * a check run's `annotations` and `summary` (`annotations`, `output.summary`), and `codeowners`, whose errors quote the
 * file's lines. Files the repository holds come whole through `contributingGuidelines`, `codeOfConduct`,
 * `pullRequestTemplates` and `issueTemplates`; `recoveryCodes` is an enterprise's credential.
 */
export const CODE_FIELDS = new Set([
  "object",
  "text",
  "diffHunk",
  "patch",
  "tempCloneToken",
  "payload",
  "gist",
  "gists",
  "annotations",
  "summary",
  "codeowners",
  "contributingGuidelines",
  "codeOfConduct",
  "pullRequestTemplates",
  "issueTemplates",
  "recoveryCodes",
])

/**
 * The most nodes a document may ask for, by GitHub's count (`first` or `last` of each connection times its parents'):
 * https://docs.github.com/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api. GitHub allows 500,000;
 * an agent's answer stays readable at a fiftieth of that, and a larger read pages.
 */
export const MAX_NODES = 10_000

const TOKEN =
  /[\s,﻿]+|#[^\n\r]*|"""(?:\\"""|(?!""")[\s\S])*"""|"(?:[^"\\\n\r]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[_A-Za-z][_0-9A-Za-z]*|\.\.\.|[!$&():=@[\]{|}]/y

type Selection =
  | { kind: "field"; name: string; args: Record<string, unknown>; selections: Selection[] }
  | { kind: "spread"; name: string }
  | { kind: "inline"; selections: Selection[] }

class Variable {
  constructor(readonly name: string) {}
}

const refused = (message: string, reason: string) => new CliError("validation_error", message, { reason, sent: false })

const tokensOf = (document: string): string[] => {
  const tokens: string[] = []
  TOKEN.lastIndex = 0
  while (TOKEN.lastIndex < document.length) {
    const at = TOKEN.lastIndex
    const match = TOKEN.exec(document)
    if (!match) throw refused(`the query is not GraphQL: unexpected character at offset ${at}`, "graphql.syntax")
    const token = match[0]
    if (!/^[\s,﻿]/.test(token) && !token.startsWith("#")) tokens.push(token)
  }
  return tokens
}

export interface ReadDocument {
  /** The operation the request runs: GitHub runs the one `operationName` names, else the only one. */
  operations: string[]
  /** GitHub's node count of the largest operation, with variables read where `first` or `last` names one. */
  nodes: number
}

/**
 * Reads a GraphQL document as far as gthb's read-only rule needs: every operation is a query (a `mutation` or a
 * `subscription` is refused before anything is sent), no field serves code or a secret (`CODE_FIELDS`), and the
 * nodes it asks for stay under `MAX_NODES`. GitHub checks the rest of the document against its schema.
 */
export const readDocument = (document: string, variables: Record<string, unknown> = {}): ReadDocument => {
  const tokens = tokensOf(document)
  let at = 0
  const peek = () => tokens[at]
  const take = (expected?: string) => {
    const token = tokens[at++]
    if (token === undefined || (expected !== undefined && token !== expected))
      throw refused(
        `the query is not GraphQL: expected ${expected ?? "more"}, found ${token ?? "the end"}`,
        "graphql.syntax",
      )
    return token
  }
  const name = () => {
    const token = take()
    if (!/^[_A-Za-z]/.test(token))
      throw refused(`the query is not GraphQL: expected a name, found ${token}`, "graphql.syntax")
    return token
  }
  const value = (): unknown => {
    const token = take()
    if (token === "$") return new Variable(name())
    if (token === "[") {
      const list: unknown[] = []
      while (peek() !== "]") list.push(value())
      take("]")
      return list
    }
    if (token === "{") {
      const object: Record<string, unknown> = {}
      while (peek() !== "}") {
        const key = name()
        take(":")
        object[key] = value()
      }
      take("}")
      return object
    }
    if (/^-?\d/.test(token)) return Number(token)
    if (token.startsWith('"')) return token
    if (/^[_A-Za-z]/.test(token)) return token
    throw refused(`the query is not GraphQL: unexpected ${token}`, "graphql.syntax")
  }
  const args = () => {
    const found: Record<string, unknown> = {}
    if (peek() !== "(") return found
    take("(")
    while (peek() !== ")") {
      const key = name()
      take(":")
      found[key] = value()
    }
    take(")")
    return found
  }
  const directives = () => {
    while (peek() === "@") {
      take("@")
      name()
      args()
    }
  }
  const selectionSet = (): Selection[] => {
    take("{")
    const selections: Selection[] = []
    while (peek() !== "}") {
      if (peek() === "...") {
        take("...")
        if (peek() === "on") {
          take("on")
          name()
          directives()
          selections.push({ kind: "inline", selections: selectionSet() })
        } else if (peek() === "{" || peek() === "@") {
          directives()
          selections.push({ kind: "inline", selections: selectionSet() })
        } else {
          selections.push({ kind: "spread", name: name() })
          directives()
        }
        continue
      }
      let field = name()
      if (peek() === ":") {
        take(":")
        field = name()
      }
      if (CODE_FIELDS.has(field))
        throw refused(
          `gthb reads no code, diff or credential through GraphQL, so the field ${field} is refused; ask for ` +
            "metadata only (paths, counts, dates), and nothing was sent",
          "graphql.code-field",
        )
      const found = args()
      directives()
      selections.push({ kind: "field", name: field, args: found, selections: peek() === "{" ? selectionSet() : [] })
    }
    take("}")
    return selections
  }
  const skipVariableDefinitions = () => {
    if (peek() !== "(") return
    let depth = 0
    do {
      const token = take()
      if (token === "(") depth += 1
      if (token === ")") depth -= 1
    } while (depth > 0)
  }

  const operations: { name: string; selections: Selection[] }[] = []
  const fragments = new Map<string, Selection[]>()
  if (tokens.length === 0) throw refused("the query is empty", "graphql.syntax")
  while (at < tokens.length) {
    const head = peek()
    if (head === "{") {
      operations.push({ name: "", selections: selectionSet() })
      continue
    }
    if (head === "mutation" || head === "subscription")
      throw refused(
        `gthb never writes to GitHub, so a ${head} is refused; send a query, and nothing was sent`,
        "graphql.write",
      )
    if (head === "query") {
      take()
      const own = peek() !== "(" && peek() !== "{" && peek() !== "@" ? name() : ""
      skipVariableDefinitions()
      directives()
      operations.push({ name: own, selections: selectionSet() })
      continue
    }
    if (head === "fragment") {
      take()
      const own = name()
      take("on")
      const on = name()
      if (on === "Mutation" || on === "Subscription")
        throw refused(
          `gthb never writes to GitHub, so a fragment on ${on} is refused, and nothing was sent`,
          "graphql.write",
        )
      directives()
      fragments.set(own, selectionSet())
      continue
    }
    throw refused(`the query is not GraphQL: a document holds queries and fragments, not ${head}`, "graphql.syntax")
  }
  if (operations.length === 0) throw refused("the document holds no query", "graphql.syntax")

  // A variable left out of --variables takes its default, which this reader skips: count GitHub's largest page.
  const countOf = (raw: unknown) => {
    const resolved = raw instanceof Variable ? (variables[raw.name] ?? 100) : raw
    return typeof resolved === "number" && Number.isFinite(resolved) ? resolved : undefined
  }
  const nodesOf = (selections: Selection[], parents: number, depth: number): number => {
    if (depth > 30) throw refused("the query nests fragments too deep", "graphql.too-large")
    let total = 0
    for (const one of selections) {
      if (one.kind === "spread") {
        const fragment = fragments.get(one.name)
        if (!fragment) throw refused(`the query spreads ${one.name}, which it does not define`, "graphql.syntax")
        total += nodesOf(fragment, parents, depth + 1)
        continue
      }
      if (one.kind === "inline") {
        total += nodesOf(one.selections, parents, depth + 1)
        continue
      }
      const page = countOf(one.args.first) ?? countOf(one.args.last)
      const inner = page === undefined ? parents : parents * page
      total += page === undefined ? 0 : inner
      total += nodesOf(one.selections, inner, depth + 1)
    }
    return total
  }
  const nodes = operations.reduce((most, operation) => Math.max(most, nodesOf(operation.selections, 1, 0)), 0)
  if (nodes > MAX_NODES)
    throw refused(
      `the query asks for up to ${nodes} nodes, over gthb's ${MAX_NODES}; ask for fewer with first or last and page ` +
        "with after, and nothing was sent",
      "graphql.too-large",
    )
  return { operations: operations.map((operation) => operation.name), nodes }
}
