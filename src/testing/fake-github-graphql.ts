import type { FakeCall } from "@wirecat/cli-base/codegen"
import type { FakeRepo } from "./fake-github.js"
import type { FakeKit } from "./fake-github-code.js"

type Row = Record<string, unknown>

export const notModelled = (what: string): never => {
  throw new Error(`the GitHub fake does not model ${what}; add it from GitHub's docs before a test relies on it`)
}

export interface Field {
  name: string
  alias?: string
  args: Record<string, unknown>
  fields?: Field[]
  /** An inline fragment's type: `... on User { databaseId }`. */
  on?: string
}

/** An enum value written bare in a query (`UPDATED_AT`), told apart from a string. */
export class EnumValue {
  constructor(readonly name: string) {}
}

/**
 * A pull request as the REST fake keeps it, every list in full: the GraphQL answers are made from the same rows, so
 * both APIs answer from one state.
 */
export interface FakePullRows {
  /** `pulls/list`'s row. */
  row: Row
  files: Row[]
  commits: Row[]
  reviews: Row[]
  lineComments: Row[]
  comments: Row[]
  closes: Row[]
}

/**
 * The arguments GitHub's schema gives each connection the fake answers (https://docs.github.com/public/fpt/schema.docs.graphql,
 * checked 2026-12-05). One the fake does not act on is refused as not modelled, never ignored.
 */
const ARGUMENTS: Record<string, readonly string[]> = {
  pullRequests: ["after", "baseRefName", "before", "first", "headRefName", "labels", "last", "orderBy", "states"],
  closingIssuesReferences: ["after", "before", "excludeUserLinked", "first", "last", "orderBy", "userLinkedOnly"],
  files: ["after", "before", "first", "last"],
  commits: ["after", "before", "first", "last"],
  reviews: ["after", "author", "before", "first", "last", "states"],
  reviewThreads: ["after", "before", "first", "last"],
  comments: ["after", "before", "first", "last", "orderBy", "skip"],
  history: ["after", "author", "before", "first", "last", "path", "since", "until"],
}
const ACTED_ON = new Set(["first", "after", "orderBy", "since"])

export const parseQuery = (query: string, variables: Record<string, unknown>): Field[] => {
  const tokens = query.match(/"(?:[^"\\]|\\.)*"|-?\d+|[_A-Za-z][_0-9A-Za-z]*|\.\.\.|[{}():$!=[\]@,]/g) ?? []
  let at = 0
  const take = (expected?: string) => {
    const token = tokens[at++]
    if (token === undefined || (expected !== undefined && token !== expected))
      throw new SyntaxError(`expected ${expected ?? "more"}, found ${token ?? "the end"}`)
    return token
  }
  const skipCommas = () => {
    while (tokens[at] === ",") at += 1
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
    if (token === "{") {
      const object: Record<string, unknown> = {}
      while (tokens[at] !== "}") {
        const key = take()
        take(":")
        object[key] = value()
        skipCommas()
      }
      take("}")
      return object
    }
    if (token === "[") return notModelled("GraphQL list values")
    if (/^[_A-Za-z]/.test(token)) return new EnumValue(token)
    return notModelled(`the GraphQL value ${token}`)
  }
  const selection = (): Field[] => {
    take("{")
    const fields: Field[] = []
    while (tokens[at] !== "}") {
      if (tokens[at] === "...") {
        take("...")
        if (tokens[at] !== "on") notModelled("GraphQL named fragments")
        take("on")
        const on = take()
        fields.push({ name: "...", on, args: {}, fields: selection() })
        continue
      }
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
          skipCommas()
        }
        take(")")
      }
      fields.push({ name, alias, args, fields: tokens[at] === "{" ? selection() : undefined })
      skipCommas()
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
        while (tokens[at] !== "$" && tokens[at] !== ")" && tokens[at] !== ",") {
          if (tokens[at] === "=") notModelled("GraphQL variable defaults")
          type.push(take())
        }
        skipCommas()
        declared.set(name, type.at(-1) === "!")
      }
      take(")")
    }
  }
  const fields = selection()
  if (at !== tokens.length) throw new SyntaxError(`unexpected ${tokens[at]}`)
  return fields
}

/**
 * GitHub's cost of a query in points and its node count
 * (https://docs.github.com/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api): every connection costs
 * the requests needed to fill it, one per node of its parent connection, each at its `first`; the sum over 100,
 * rounded, at least 1. Nodes are each connection's `first` times its parents'.
 */
export const graphqlCost = (query: string, variables: Record<string, unknown> = {}) => {
  let requests = 0
  let nodes = 0
  const walk = (fields: Field[] | undefined, parents: number) => {
    for (const field of fields ?? []) {
      const first = field.args.first
      if (typeof first === "number") {
        requests += parents
        nodes += parents * first
        walk(field.fields, parents * first)
      } else walk(field.fields, parents)
    }
  }
  walk(parseQuery(query, variables), 1)
  return { points: Math.max(1, Math.round(requests / 100)), nodes }
}

class QueryError extends Error {
  constructor(
    message: string,
    readonly type?: string,
  ) {
    super(message)
  }
}

/** GitHub's per-query node limit (same page as `graphqlCost`). */
const MAX_NODES = 500_000

const iso = (value: unknown) =>
  typeof value === "string" ? new Date(value).toISOString().replace(/\.000Z$/, "Z") : null

const FILE_STATUS: Record<string, string> = {
  added: "ADDED",
  removed: "DELETED",
  modified: "MODIFIED",
  renamed: "RENAMED",
  copied: "COPIED",
  changed: "CHANGED",
  unchanged: "CHANGED",
}

/**
 * GitHub's GraphQL endpoint as far as the code streams use it: a repository's pull requests with their files,
 * commits, reviews, review threads and conversation comments, one pull request by number, and
 * `closingIssuesReferences`. Field and argument names come from GitHub's published schema
 * (https://docs.github.com/public/fpt/schema.docs.graphql); the `first` limit of 100 and the node limit from
 * https://docs.github.com/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api. GitHub answers a query it
 * refuses with HTTP 200 and `errors` (commonly observed; the docs show the `errors` body), so a client that reads only
 * the status misses it, and the fake does the same.
 */
export const graphqlFake = (
  kit: FakeKit,
  pullsOf: (repo: FakeRepo) => FakePullRows[],
  /** A part a fine-grained token may not read (`denyOperation("graphql:reviews")`). */
  denied: (field: string) => boolean = () => false,
  /** The repository's commits and its default branch's head, which is unset in an empty repository. */
  historyOf: (repo: FakeRepo) => {
    commits: Map<string, { parents: string[]; committedAt: string }>
    head: string | undefined
  } = () => ({ commits: new Map(), head: undefined }),
) => {
  // Committer dates, as the REST list-commits of this fake filters `since` by them.
  const datesOf = (repo: FakeRepo) => {
    const { commits, head } = historyOf(repo)
    if (!head) return null
    const seen = new Set<string>()
    const stack = [head]
    while (stack.length > 0) {
      const sha = stack.pop() as string
      const commit = commits.get(sha)
      if (seen.has(sha) || !commit) continue
      seen.add(sha)
      stack.push(...commit.parents)
    }
    return [...seen].map((sha) => commits.get(sha)?.committedAt as string)
  }
  let errors: Row[] = []
  /**
   * A refused field answers `null` beside the rest, with a `FORBIDDEN` error at its path, as GitHub answers a field
   * the token lacks the permission for (commonly observed; the path here stops at the field's name).
   */
  const guarded =
    (resolve: (field: Field) => unknown) =>
    (field: Field): unknown => {
      if (!denied(field.name)) return resolve(field)
      errors.push({
        type: "FORBIDDEN",
        path: ["repository", "pullRequests", "nodes", 0, field.alias ?? field.name],
        message: "Resource not accessible by personal access token",
      })
      return null
    }
  const pick = (
    fields: Field[] | undefined,
    type: string,
    known: Record<string, (field: Field) => unknown>,
  ): Record<string, unknown> => {
    if (!fields) throw new QueryError(`Field must have selections (field of type ${type})`)
    const picked: Record<string, unknown> = {}
    for (const field of fields) {
      if (field.name === "...") {
        if (field.on === type) Object.assign(picked, pick(field.fields, type, known))
        continue
      }
      if (field.name === "__typename") {
        picked[field.alias ?? field.name] = type
        continue
      }
      const resolver = known[field.name]
      if (!resolver) notModelled(`the GraphQL field ${type}.${field.name}`)
      picked[field.alias ?? field.name] = (resolver as (field: Field) => unknown)(field)
    }
    return picked
  }
  const leaf = (field: Field, value: unknown) => {
    if (field.fields) throw new QueryError(`Selections can't be made on scalars (field '${field.name}')`)
    return value
  }
  const scalars = (row: Row, map: Record<string, (row: Row) => unknown>) =>
    Object.fromEntries(Object.entries(map).map(([name, read]) => [name, (field: Field) => leaf(field, read(row))]))

  const actor = (user: unknown) => (field: Field) => {
    if (!user || typeof user !== "object") return null
    const one = user as Row
    const type = one.type === "Bot" ? "Bot" : "User"
    return pick(field.fields, type, {
      // GitHub's GraphQL names a bot without REST's `[bot]` (read live, tj/commander.js#2699).
      login: (inner) => leaf(inner, type === "Bot" ? String(one.login).replace(/\[bot\]$/, "") : one.login),
      url: (inner) => leaf(inner, one.html_url),
      databaseId: (inner) => leaf(inner, one.id),
    })
  }
  const oid = (sha: unknown) => (field: Field) =>
    typeof sha === "string" ? pick(field.fields, "Commit", { oid: (inner) => leaf(inner, sha) }) : null
  const byId = (id: unknown, type: string) => (field: Field) =>
    id === null || id === undefined
      ? null
      : pick(field.fields, type, {
          databaseId: (inner) => leaf(inner, id),
          fullDatabaseId: (inner) => leaf(inner, String(id)),
        })

  const connection = <T>(field: Field, type: string, rows: T[], node: (row: T) => (field: Field) => unknown) => {
    for (const name of Object.keys(field.args))
      if (!(ARGUMENTS[field.name] ?? []).includes(name))
        throw new QueryError(`Field '${field.name}' doesn't accept argument '${name}'`)
      else if (!ACTED_ON.has(name) || (name === "orderBy" && field.name !== "pullRequests"))
        notModelled(`${field.name}(${name})`)
    const first = field.args.first
    if (typeof first !== "number")
      throw new QueryError(
        `You must provide a \`first\` or \`last\` value to properly paginate the \`${field.name}\` connection.`,
        "MISSING_PAGINATION_BOUNDARIES",
      )
    if (first > 100 || first < 1)
      throw new QueryError(
        `Requesting ${first} records on the \`${field.name}\` connection exceeds the \`first\` limit of 100 records.`,
        "EXCESSIVE_PAGINATION",
      )
    const after = field.args.after
    const start = typeof after === "string" ? Number(Buffer.from(after, "base64").toString().split(":").at(-1)) + 1 : 0
    const nodes = rows.slice(start, start + first)
    const cursor = (index: number) => Buffer.from(`cursor:v2:${index}`).toString("base64")
    return pick(field.fields, `${type}Connection`, {
      totalCount: (inner) => leaf(inner, rows.length),
      nodes: (inner) => nodes.map((row) => node(row)(inner)),
      pageInfo: (inner) =>
        pick(inner.fields, "PageInfo", {
          hasNextPage: (one) => leaf(one, start + first < rows.length),
          hasPreviousPage: (one) => leaf(one, start > 0),
          endCursor: (one) => leaf(one, nodes.length > 0 ? cursor(start + nodes.length - 1) : null),
          startCursor: (one) => leaf(one, nodes.length > 0 ? cursor(start) : null),
        }),
    })
  }

  const issueNode = (row: Row) => (field: Field) =>
    pick(field.fields, "Issue", {
      number: (inner) => leaf(inner, row.number),
      id: (inner) => leaf(inner, `I_${Buffer.from(String(row.id)).toString("base64url")}`),
      databaseId: (inner) => leaf(inner, row.id),
      url: (inner) => leaf(inner, row.html_url),
      title: (inner) => leaf(inner, row.title),
      state: (inner) => leaf(inner, String(row.state).toUpperCase()),
      repository: (inner) =>
        pick(inner.fields, "Repository", {
          nameWithOwner: (one) => leaf(one, String(row.html_url).split("/").slice(3, 5).join("/")),
        }),
    })

  const fileNode = (row: Row) => (field: Field) =>
    pick(
      field.fields,
      "PullRequestChangedFile",
      scalars(row, {
        path: (one) => one.filename,
        additions: (one) => one.additions,
        deletions: (one) => one.deletions,
        changeType: (one) => FILE_STATUS[String(one.status)] ?? "CHANGED",
      }),
    )

  const commitNode = (row: Row) => (field: Field) => pick(field.fields, "PullRequestCommit", { commit: oid(row.sha) })

  const reviewNode = (row: Row) => (field: Field) =>
    pick(field.fields, "PullRequestReview", {
      ...scalars(row, {
        databaseId: (one) => one.id,
        fullDatabaseId: (one) => String(one.id),
        state: (one) => one.state,
        body: (one) => one.body ?? "",
        submittedAt: (one) => iso(one.submitted_at),
        url: (one) => one.html_url,
      }),
      commit: oid(row.commit_id),
      author: actor(row.user),
    })

  const lineCommentNode = (row: Row) => (field: Field) =>
    pick(field.fields, "PullRequestReviewComment", {
      ...scalars(row, {
        databaseId: (one) => one.id,
        fullDatabaseId: (one) => String(one.id),
        body: (one) => one.body ?? "",
        path: (one) => one.path,
        line: (one) => one.line ?? null,
        startLine: (one) => one.start_line ?? null,
        originalLine: (one) => one.original_line ?? null,
        originalStartLine: (one) => one.original_start_line ?? null,
        subjectType: (one) => (one.subject_type === "file" ? "FILE" : "LINE"),
        outdated: (one) => (one.line ?? null) === null && one.subject_type !== "file",
        url: (one) => one.html_url,
        createdAt: (one) => iso(one.created_at),
        updatedAt: (one) => iso(one.updated_at),
      }),
      commit: oid(row.commit_id),
      originalCommit: oid(row.original_commit_id),
      replyTo: byId(row.in_reply_to_id, "PullRequestReviewComment"),
      pullRequestReview: byId(row.pull_request_review_id, "PullRequestReview"),
      author: actor(row.user),
    })

  /** GitHub groups a pull request's line comments into threads: each reply under the comment it answers. */
  const threadsOf = (rows: Row[]): Row[] => {
    const roots = rows.filter((row) => row.in_reply_to_id === undefined || row.in_reply_to_id === null)
    return roots.map((root) => ({
      root,
      comments: [root, ...rows.filter((row) => row.in_reply_to_id === root.id)],
    }))
  }
  const threadNode = (thread: Row) => (field: Field) => {
    const root = thread.root as Row
    return pick(field.fields, "PullRequestReviewThread", {
      ...scalars(root, {
        diffSide: (one) => one.side ?? "RIGHT",
        path: (one) => one.path,
        isOutdated: (one) => (one.line ?? null) === null && one.subject_type !== "file",
      }),
      comments: (inner) => connection(inner, "PullRequestReviewComment", thread.comments as Row[], lineCommentNode),
    })
  }

  const conversationNode = (row: Row) => (field: Field) =>
    pick(field.fields, "IssueComment", {
      ...scalars(row, {
        databaseId: (one) => one.id,
        fullDatabaseId: (one) => String(one.id),
        body: (one) => one.body ?? "",
        url: (one) => one.html_url,
        createdAt: (one) => iso(one.created_at),
        updatedAt: (one) => iso(one.updated_at),
      }),
      author: actor(row.user),
    })

  const pullNode = (pull: FakePullRows) => (field: Field) => {
    const row = pull.row
    const head = row.head as Row
    const base = row.base as Row
    const headRepo = head.repo as Row | null
    return pick(field.fields, "PullRequest", {
      ...scalars(row, {
        id: (one) => one.node_id,
        databaseId: (one) => one.id,
        fullDatabaseId: (one) => String(one.id),
        number: (one) => one.number,
        title: (one) => one.title,
        body: (one) => one.body ?? "",
        state: (one) => (one.merged_at ? "MERGED" : String(one.state).toUpperCase()),
        isDraft: (one) => one.draft === true,
        url: (one) => one.html_url,
        createdAt: (one) => iso(one.created_at),
        updatedAt: (one) => iso(one.updated_at),
        closedAt: (one) => iso(one.closed_at),
        mergedAt: (one) => iso(one.merged_at),
        headRefName: () => head.ref,
        headRefOid: () => head.sha,
        baseRefName: () => base.ref,
        baseRefOid: () => base.sha,
      }),
      author: actor(row.user),
      headRepository: (inner) =>
        headRepo
          ? pick(inner.fields, "Repository", {
              databaseId: (one) => leaf(one, headRepo.id),
              nameWithOwner: (one) => leaf(one, headRepo.full_name),
            })
          : null,
      mergeCommit: oid(row.merged_at ? row.merge_commit_sha : null),
      files: guarded((inner) => connection(inner, "PullRequestChangedFile", pull.files, fileNode)),
      commits: guarded((inner) => connection(inner, "PullRequestCommit", pull.commits, commitNode)),
      reviews: guarded((inner) => connection(inner, "PullRequestReview", pull.reviews, reviewNode)),
      reviewThreads: guarded((inner) =>
        connection(inner, "PullRequestReviewThread", threadsOf(pull.lineComments), threadNode),
      ),
      comments: guarded((inner) => connection(inner, "IssueComment", pull.comments, conversationNode)),
      closingIssuesReferences: (inner) => connection(inner, "Issue", pull.closes, issueNode),
    })
  }

  const ordered = (pulls: FakePullRows[], orderBy: unknown) => {
    if (orderBy === undefined) return pulls
    const { field, direction } = orderBy as { field?: unknown; direction?: unknown }
    if (!(field instanceof EnumValue) || !(direction instanceof EnumValue))
      throw new QueryError("Argument 'orderBy' on Field 'pullRequests' has an invalid value")
    const key = { UPDATED_AT: "updated_at", CREATED_AT: "created_at" }[field.name]
    if (!key) return notModelled(`pullRequests ordered by ${field.name}`)
    const sorted = [...pulls].sort(
      (a, b) =>
        Date.parse(String(a.row[key])) - Date.parse(String(b.row[key])) || Number(a.row.number) - Number(b.row.number),
    )
    return direction.name === "DESC" ? sorted.reverse() : sorted
  }

  const run = (fields: Field[]) => {
    errors = []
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
        const pulls = pullsOf(repo)
        return pick(field.fields, "Repository", {
          // An empty repository has no default branch ref (https://docs.github.com/graphql/reference/objects#repository).
          defaultBranchRef: (inner) => {
            const dates = datesOf(repo)
            if (dates === null) return null
            return pick(inner.fields, "Ref", {
              target: (target) =>
                pick(target.fields, "Commit", {
                  // https://docs.github.com/graphql/reference/objects#commit: `since` bounds the commit date.
                  history: (history) => {
                    const since = history.args.since
                    const from = typeof since === "string" ? Date.parse(since) : Number.NEGATIVE_INFINITY
                    return connection(
                      history,
                      "CommitHistory",
                      dates.filter((at) => Date.parse(at) >= from),
                      (at) => (node) => pick(node.fields, "Commit", { committedDate: (one) => leaf(one, at) }),
                    )
                  },
                }),
            })
          },
          pullRequests: (inner) => connection(inner, "PullRequest", ordered(pulls, inner.args.orderBy), pullNode),
          pullRequest: (inner) => {
            const pull = pulls.find((one) => one.row.number === Number(inner.args.number))
            if (!pull) {
              errors.push({
                type: "NOT_FOUND",
                path: [field.alias ?? "repository", inner.alias ?? "pullRequest"],
                message: `Could not resolve to a PullRequest with the number of ${inner.args.number}.`,
              })
              return null
            }
            return pullNode(pull)(inner)
          },
        })
      },
    })
    return errors.length > 0 ? { data, errors } : { data }
  }

  const reply = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json; charset=utf-8", date: new Date(kit.now()).toUTCString() },
    })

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
    const variables = (body.variables ?? {}) as Record<string, unknown>
    try {
      if (graphqlCost(body.query, variables).nodes > MAX_NODES)
        throw new QueryError(`This query requests more than ${MAX_NODES} possible nodes.`, "MAX_NODE_LIMIT_EXCEEDED")
      return reply(200, run(parseQuery(body.query, variables)))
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
