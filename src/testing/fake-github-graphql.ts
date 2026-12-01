import type { FakeCall } from "@wirecat/cli-base/codegen"
import type { FakeKit } from "./fake-github-code.js"

type Row = Record<string, unknown>

export const notModelled = (what: string): never => {
  throw new Error(`the GitHub fake does not model ${what}; add it from GitHub's docs before a test relies on it`)
}

interface Field {
  name: string
  alias?: string
  args: Record<string, unknown>
  fields?: Field[]
}

/** The arguments GitHub's schema gives `PullRequest.closingIssuesReferences` (schema.docs.graphql, checked 2026-12-01). */
const CLOSING_ARGUMENTS = ["after", "before", "excludeUserLinked", "first", "last", "orderBy", "userLinkedOnly"]

const parseQuery = (query: string, variables: Record<string, unknown>): Field[] => {
  const tokens = query.match(/"(?:[^"\\]|\\.)*"|-?\d+|[_A-Za-z][_0-9A-Za-z]*|\.\.\.|[{}():$!=[\]@]/g) ?? []
  let at = 0
  const take = (expected?: string) => {
    const token = tokens[at++]
    if (token === undefined || (expected !== undefined && token !== expected))
      throw new SyntaxError(`expected ${expected ?? "more"}, found ${token ?? "the end"}`)
    return token
  }
  const value = (): unknown => {
    const token = take()
    if (token === "$") {
      const name = take()
      if (!declared.has(name)) throw new SyntaxError(`variable $${name} is not declared`)
      if (variables[name] === undefined && declared.get(name)) throw new SyntaxError(`variable $${name} has no value`)
      return variables[name]
    }
    if (token.startsWith('"')) return JSON.parse(token)
    if (/^-?\d+$/.test(token)) return Number(token)
    if (token === "true" || token === "false") return token === "true"
    if (token === "null") return null
    return notModelled(`the GraphQL value ${token}`)
  }
  const selection = (): Field[] => {
    take("{")
    const fields: Field[] = []
    while (tokens[at] !== "}") {
      if (tokens[at] === "...") notModelled("GraphQL fragments")
      let name = take()
      let alias: string | undefined
      if (tokens[at] === ":") {
        take(":")
        alias = name
        name = take()
      }
      const args: Record<string, unknown> = {}
      if (tokens[at] === "(") {
        take("(")
        while (tokens[at] !== ")") {
          const arg = take()
          take(":")
          args[arg] = value()
        }
        take(")")
      }
      fields.push({ name, alias, args, fields: tokens[at] === "{" ? selection() : undefined })
    }
    take("}")
    return fields
  }
  // A nullable variable left out of `variables` gives its argument no value; a non-null one is an error.
  const declared = new Map<string, boolean>()
  if (tokens[at] === "query") {
    take()
    if (tokens[at] !== "(" && tokens[at] !== "{") take()
    if (tokens[at] === "(") {
      take("(")
      while (tokens[at] !== ")") {
        take("$")
        const name = take()
        take(":")
        const type: string[] = []
        while (tokens[at] !== "$" && tokens[at] !== ")") {
          if (tokens[at] === "=") notModelled("GraphQL variable defaults")
          type.push(take())
        }
        declared.set(name, type.at(-1) === "!")
      }
      take(")")
    }
  }
  const fields = selection()
  if (at !== tokens.length) throw new SyntaxError(`unexpected ${tokens[at]}`)
  return fields
}

class QueryError extends Error {
  constructor(
    message: string,
    readonly type?: string,
  ) {
    super(message)
  }
}

/**
 * GitHub's GraphQL endpoint as far as the code streams use it: `closingIssuesReferences`, which REST has no answer for.
 * Field and argument names come from GitHub's published schema (https://docs.github.com/public/fpt/schema.docs.graphql);
 * the `first` limit of 100 from https://docs.github.com/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api.
 * GitHub answers a query it refuses with HTTP 200 and `errors` (commonly observed; the docs show the `errors` body), so
 * a client that reads only the status misses it, and the fake does the same.
 */
export const graphqlFake = (kit: FakeKit, closingOf: (repo: string, number: number) => Row[] | undefined) => {
  const pick = (fields: Field[] | undefined, type: string, known: Record<string, (field: Field) => unknown>) => {
    if (!fields) throw new QueryError(`Field must have selections (field of type ${type})`)
    return Object.fromEntries(
      fields.map((field) => {
        const resolver = known[field.name]
        if (!resolver) notModelled(`the GraphQL field ${type}.${field.name}`)
        return [field.alias ?? field.name, (resolver as (field: Field) => unknown)(field)]
      }),
    )
  }

  const issueNode = (row: Row) => (field: Field) =>
    pick(field.fields, "Issue", {
      number: () => row.number,
      id: () => `I_${Buffer.from(String(row.id)).toString("base64url")}`,
      databaseId: () => row.id,
      url: () => row.html_url,
      title: () => row.title,
      state: () => String(row.state).toUpperCase(),
      repository: (inner) =>
        pick(inner.fields, "Repository", {
          nameWithOwner: () => String(row.html_url).split("/").slice(3, 5).join("/"),
        }),
    })

  const connection = (field: Field, rows: Row[]) => {
    for (const name of Object.keys(field.args))
      if (!CLOSING_ARGUMENTS.includes(name))
        throw new QueryError(`Field 'closingIssuesReferences' doesn't accept argument '${name}'`)
      else if (name !== "first" && name !== "after") notModelled(`closingIssuesReferences(${name})`)
    const first = field.args.first
    if (typeof first !== "number")
      throw new QueryError(
        "You must provide a `first` or `last` value to properly paginate the `closingIssuesReferences` connection.",
        "MISSING_PAGINATION_BOUNDARIES",
      )
    if (first > 100 || first < 0)
      throw new QueryError(
        `Requesting ${first} records on the \`closingIssuesReferences\` connection exceeds the \`first\` limit of 100 records.`,
        "EXCESSIVE_PAGINATION",
      )
    const after = field.args.after
    const start = typeof after === "string" ? Number(Buffer.from(after, "base64").toString().split(":").at(-1)) + 1 : 0
    const nodes = rows.slice(start, start + first)
    const cursor = (index: number) => Buffer.from(`cursor:v2:${index}`).toString("base64")
    return pick(field.fields, "IssueConnection", {
      totalCount: () => rows.length,
      nodes: (inner) => nodes.map((row) => issueNode(row)(inner)),
      pageInfo: (inner) =>
        pick(inner.fields, "PageInfo", {
          hasNextPage: () => start + first < rows.length,
          hasPreviousPage: () => start > 0,
          endCursor: () => (nodes.length > 0 ? cursor(start + nodes.length - 1) : null),
          startCursor: () => (nodes.length > 0 ? cursor(start) : null),
        }),
    })
  }

  const run = (fields: Field[]) => {
    const errors: Row[] = []
    const data = pick(fields, "Query", {
      repository: (field) => {
        const name = `${field.args.owner}/${field.args.name}`
        const repo = kit.repoOf({ path: { owner: String(field.args.owner), repo: String(field.args.name) } } as never)
        if (!repo || repo.refuses) {
          errors.push({
            type: "NOT_FOUND",
            path: [field.alias ?? "repository"],
            message: `Could not resolve to a Repository with the name '${name}'.`,
          })
          return null
        }
        return pick(field.fields, "Repository", {
          pullRequest: (inner) => {
            const rows = closingOf(`${repo.owner}/${repo.name}`, Number(inner.args.number))
            if (!rows) {
              errors.push({
                type: "NOT_FOUND",
                path: [field.alias ?? "repository", inner.alias ?? "pullRequest"],
                message: `Could not resolve to a PullRequest with the number of ${inner.args.number}.`,
              })
              return null
            }
            return pick(inner.fields, "PullRequest", {
              number: () => inner.args.number,
              closingIssuesReferences: (closing) => connection(closing, rows),
            })
          },
        })
      },
    })
    return errors.length > 0 ? { data, errors } : { data }
  }

  const reply = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8" } })

  /** The answer to a call of https://api.github.com/graphql, or `undefined` for any other URL. */
  return async (request: Request): Promise<Response | undefined> => {
    const url = new URL(request.url)
    if (url.origin !== "https://api.github.com" || url.pathname !== "/graphql") return undefined
    const text = await request.text()
    const call: FakeCall = {
      method: request.method,
      url,
      operation: "graphql",
      path: {},
      query: {},
      headers: request.headers,
    }
    const refuse = (status: number, message: string, body: unknown) => {
      kit.record(call, `graphql: ${message}`)
      return reply(status, body)
    }
    if (request.method !== "POST")
      return refuse(404, `${request.method} is not how GraphQL is called`, { message: "Not Found" })
    if (request.headers.get("authorization") !== `Bearer ${kit.token}`)
      return refuse(401, "no sign-in", {
        message: "This endpoint requires you to be authenticated.",
        documentation_url:
          "https://docs.github.com/graphql/guides/forming-calls-with-graphql#authenticating-with-graphql",
      })
    let body: { query?: unknown; variables?: unknown }
    try {
      body = JSON.parse(text)
    } catch {
      return refuse(400, "the body is not JSON", { message: "Problems parsing JSON" })
    }
    call.body = body
    kit.record(call)
    if (typeof body.query !== "string")
      return refuse(200, "no query", {
        errors: [{ message: "A query attribute must be specified and must be a string." }],
      })
    try {
      const answer = run(parseQuery(body.query, (body.variables ?? {}) as Record<string, unknown>))
      return reply(200, answer)
    } catch (error) {
      if (error instanceof SyntaxError)
        return refuse(200, error.message, { errors: [{ message: `Parse error: ${error.message}` }] })
      if (error instanceof QueryError)
        return refuse(200, error.message, {
          errors: [{ ...(error.type ? { type: error.type } : {}), message: error.message }],
        })
      throw error
    }
  }
}
