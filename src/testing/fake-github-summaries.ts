import type { FakeCall } from "@wirecat/cli-base/codegen"
import type { FakeRepo } from "./fake-github.js"
import type { codeFake, FakeKit } from "./fake-github-code.js"
import { EnumValue, type Field, notModelled, parseQuery } from "./fake-github-graphql.js"

type Row = Record<string, unknown>
type CodeView = Pick<ReturnType<typeof codeFake>, "stateOf" | "reach" | "chronological" | "defaultBranch">

/** One repository's code state, from the same rows the code fake's REST answers use. */
const viewOver = (code: CodeView) => (repo: FakeRepo) => {
  const state = code.stateOf(repo)
  return {
    state,
    defaultBranch: code.defaultBranch(repo),
    reach: (sha: string | undefined) => code.reach(state, sha),
    newestFirst: (shas: Iterable<string>) => code.chronological(state, shas).reverse(),
    pullUrl: (number: number) => `https://api.github.com/repos/${repo.owner}/${repo.name}/pulls/${number}`,
    webOf: () => `https://github.com/${repo.owner}/${repo.name}`,
  }
}
type View = ReturnType<ReturnType<typeof viewOver>>
type Resolver = (field: Field) => unknown
type CheckState = "SUCCESS" | "FAILURE" | "ERROR" | "PENDING"

class QueryError extends Error {}

/**
 * The arguments GitHub's schema gives each field the summaries ask (https://docs.github.com/public/fpt/schema.docs.graphql,
 * checked 2026-12-06), and the ones the fake acts on. Any other is refused as GitHub would, or as not modelled.
 */
const ARGUMENTS: Record<string, { known: readonly string[]; acted: readonly string[] }> = {
  repository: { known: ["owner", "name", "followRenames"], acted: ["owner", "name"] },
  user: { known: ["login"], acted: ["login"] },
  search: { known: ["after", "before", "first", "last", "query", "type"], acted: ["after", "first", "query", "type"] },
  refs: {
    known: ["after", "before", "direction", "first", "last", "orderBy", "query", "refPrefix"],
    acted: ["after", "first", "refPrefix"],
  },
  history: {
    known: ["after", "author", "before", "first", "last", "path", "since", "until"],
    acted: ["after", "first", "since"],
  },
  parents: { known: ["after", "before", "first", "last"], acted: ["first"] },
  compare: { known: ["headRef"], acted: ["headRef"] },
  associatedPullRequests: {
    known: ["after", "baseRefName", "before", "first", "headRefName", "labels", "last", "orderBy", "states"],
    acted: ["first", "orderBy", "states"],
  },
  object: { known: ["expression", "oid"], acted: ["oid"] },
  releases: { known: ["after", "before", "first", "last", "orderBy"], acted: ["first", "orderBy"] },
  issues: {
    known: ["after", "before", "filterBy", "first", "labels", "last", "orderBy", "states"],
    acted: ["states"],
  },
  reviews: { known: ["after", "author", "before", "first", "last", "states"], acted: ["author", "first", "last"] },
  contributionsCollection: { known: ["from", "organizationID", "to"], acted: ["from", "to"] },
  commitContributionsByRepository: { known: ["maxRepositories"], acted: ["maxRepositories"] },
}

const argumentsOf = (field: Field) => {
  const own = ARGUMENTS[field.name] ?? { known: [], acted: [] }
  for (const name of Object.keys(field.args)) {
    if (!own.known.includes(name)) throw new QueryError(`Field '${field.name}' doesn't accept argument '${name}'`)
    if (!own.acted.includes(name)) notModelled(`${field.name}(${name})`)
  }
  return field.args
}

const enumOf = (value: unknown) => (value instanceof EnumValue ? value.name : undefined)
const at = (value: unknown) => (typeof value === "string" ? Date.parse(value) : Number.NaN)

const pick = (fields: Field[] | undefined, type: string, known: Record<string, Resolver>): Row => {
  if (!fields) throw new QueryError(`Field must have selections (field of type ${type})`)
  const picked: Row = {}
  for (const field of fields) {
    if (field.name === "...") {
      if (field.on === type) Object.assign(picked, pick(field.fields, type, known))
      continue
    }
    if (field.name === "__typename") {
      picked[field.alias ?? field.name] = type
      continue
    }
    const resolve = known[field.name]
    if (!resolve) notModelled(`the GraphQL field ${type}.${field.name}`)
    picked[field.alias ?? field.name] = (resolve as Resolver)(field)
  }
  return picked
}
const leaf = (field: Field, value: unknown) => {
  if (field.fields) throw new QueryError(`Selections can't be made on scalars (field '${field.name}')`)
  return value
}
const scalars = (values: Row): Record<string, Resolver> =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [name, (field: Field) => leaf(field, value)]))

const cursor = (index: number) => Buffer.from(`cursor:v2:${index}`).toString("base64")
const startOf = (after: unknown) =>
  typeof after === "string" ? Number(Buffer.from(after, "base64").toString().split(":").at(-1)) + 1 : 0

/** A connection paged by `first` and `after`, with GitHub's refusals of a missing or too large `first`. */
const connection = <T>(
  field: Field,
  type: string,
  rows: T[],
  node: (row: T) => Resolver,
  counts: Record<string, Resolver> = { totalCount: (inner) => leaf(inner, rows.length) },
): Row => {
  const args = argumentsOf(field)
  if (typeof args.last === "number" && args.first === undefined && args.after === undefined)
    return pick(field.fields, `${type}Connection`, {
      ...counts,
      nodes: (inner) => rows.slice(-(args.last as number)).map((row) => node(row)(inner)),
    })
  const first = args.first
  if (typeof first !== "number")
    throw new QueryError(
      `You must provide a \`first\` or \`last\` value to properly paginate the \`${field.name}\` connection.`,
    )
  if (first < 1 || first > 100)
    throw new QueryError(
      `Requesting ${first} records on the \`${field.name}\` connection exceeds the \`first\` limit of 100 records.`,
    )
  const start = startOf(args.after)
  const nodes = rows.slice(start, start + first)
  return pick(field.fields, `${type}Connection`, {
    ...counts,
    nodes: (inner) => nodes.map((row) => node(row)(inner)),
    pageInfo: (inner) =>
      pick(inner.fields, "PageInfo", {
        hasNextPage: (one) => leaf(one, start + first < rows.length),
        endCursor: (one) => leaf(one, nodes.length > 0 ? cursor(start + nodes.length - 1) : null),
      }),
  })
}

const login = (user: unknown) => {
  const value = (user as Row | null)?.login
  return typeof value === "string" ? value : null
}

/**
 * GitHub's GraphQL API as the summaries and `api graphql` read it: `viewer`, `user` with its contributions, `search`
 * of issues and pull requests, and a repository's branches, commits by SHA, default-branch history with its checks,
 * releases and open issue count. It answers the queries the summaries name (`GthbBranches`, …) and any query whose
 * root is `viewer`, `user` or `search`; the code fake answers the rest. Names come from GitHub's schema
 * (https://docs.github.com/public/fpt/schema.docs.graphql), the search qualifiers from
 * https://docs.github.com/search-github/searching-on-github/searching-issues-and-pull-requests.
 */
export const summariesFake = (
  kit: Pick<FakeKit, "now" | "token" | "record">,
  repos: () => FakeRepo[],
  code: CodeView,
  viewer: () => string,
) => {
  const viewOf = viewOver(code)
  const checks = new WeakMap<FakeRepo, Map<string, CheckState>>()
  let errors: Row[] = []

  const repoNamed = (full: string) =>
    repos().find((repo) => `${repo.owner}/${repo.name}`.toLowerCase() === full.toLowerCase())

  const actor = (name: string | null) => (field: Field) =>
    name === null ? null : pick(field.fields, "User", { login: (inner) => leaf(inner, name) })

  const commitNode = (repo: FakeRepo, view: View, sha: string) => (field: Field) => {
    const commit = view.state.commits.get(sha)
    if (!commit) return null
    return pick(field.fields, "Commit", {
      ...scalars({
        oid: sha,
        committedDate: commit.committedAt,
        messageHeadline: commit.message.split("\n")[0],
      }),
      author: (inner) =>
        pick(inner.fields, "GitActor", {
          user: actor(commit.author.login ?? null),
          ...scalars({ name: commit.author.name }),
        }),
      parents: (inner) => connection(inner, "CommitConnection", commit.parents, (one) => commitNode(repo, view, one)),
      statusCheckRollup: (inner) => {
        const state = checks.get(repo)?.get(sha)
        return state ? pick(inner.fields, "StatusCheckRollup", { state: (one) => leaf(one, state) }) : null
      },
      history: (inner) => {
        const since = at(argumentsOf(inner).since)
        const reached = view.newestFirst(view.reach(sha))
        const rows = reached.filter((one) => !(Date.parse(one.committedAt) < since)).map((one) => one.sha)
        return connection(inner, "CommitHistory", rows, (one) => commitNode(repo, view, one))
      },
    })
  }

  const pullsOf = (repo: FakeRepo) => viewOf(repo).state.pulls

  const reviewsOf = (repo: FakeRepo, number: number) =>
    viewOf(repo).state.reviews.filter((row) => row.pull_request_url === viewOf(repo).pullUrl(number))

  const pullNode = (repo: FakeRepo, pull: View["state"]["pulls"][number]) => (field: Field) =>
    pick(field.fields, "PullRequest", {
      ...scalars({
        number: pull.number,
        title: pull.title,
        url: `${viewOf(repo).webOf()}/pull/${pull.number}`,
        state: pull.merged_at ? "MERGED" : pull.state.toUpperCase(),
        createdAt: pull.created_at,
        mergedAt: pull.merged_at,
        baseRefName: pull.base,
        isDraft: pull.draft,
      }),
      author: actor(pull.user),
      repository: (inner) => pick(inner.fields, "Repository", scalars({ nameWithOwner: `${repo.owner}/${repo.name}` })),
      reviews: (inner) => {
        const by = argumentsOf(inner).author
        const rows = reviewsOf(repo, pull.number).filter((row) => by === undefined || login(row.user) === by)
        return connection(
          inner,
          "PullRequestReview",
          rows,
          (row) => (one) =>
            pick(one.fields, "PullRequestReview", {
              ...scalars({ submittedAt: row.submitted_at, state: row.state }),
              author: actor(login(row.user)),
            }),
        )
      },
    })

  const issueNode = (repo: FakeRepo, row: Row) => (field: Field) =>
    pick(field.fields, "Issue", {
      ...scalars({
        number: row.number,
        title: row.title,
        url: row.html_url,
        state: String(row.state).toUpperCase(),
        createdAt: row.created_at,
        closedAt: row.closed_at ?? null,
        stateReason: row.state_reason ? String(row.state_reason).toUpperCase() : null,
      }),
      repository: (inner) => pick(inner.fields, "Repository", scalars({ nameWithOwner: `${repo.owner}/${repo.name}` })),
    })

  type Hit = { repo: FakeRepo; kind: "pull" | "issue"; row: Row; pull?: View["state"]["pulls"][number] }

  /** GitHub's issue search for the qualifiers the summaries send; any other qualifier or a bare word is not modelled. */
  const search = (query: string): Hit[] => {
    const terms = query.trim().split(/\s+/)
    let hits: Hit[] = repos().flatMap((repo) => [
      ...pullsOf(repo).map((pull) => ({ repo, kind: "pull" as const, row: pull.issue, pull })),
      ...repo.issues.filter((row) => !row.pull_request).map((row) => ({ repo, kind: "issue" as const, row })),
    ])
    const dated = (hit: Hit, what: string) => {
      const pull = hit.pull
      if (what === "created") return at(pull?.created_at ?? hit.row.created_at)
      if (what === "updated") return at(pull?.updated_at ?? hit.row.updated_at)
      if (what === "closed") return at(pull?.closed_at ?? hit.row.closed_at)
      return at(pull?.merged_at)
    }
    for (const term of terms) {
      const [key, ...rest] = term.split(":")
      const value = rest.join(":")
      if (key === "repo")
        hits = hits.filter((hit) => `${hit.repo.owner}/${hit.repo.name}`.toLowerCase() === value.toLowerCase())
      else if (key === "user" || key === "org")
        hits = hits.filter((hit) => hit.repo.owner.toLowerCase() === value.toLowerCase())
      else if (term === "is:pr") hits = hits.filter((hit) => hit.kind === "pull")
      else if (term === "is:issue") hits = hits.filter((hit) => hit.kind === "issue")
      else if (term === "is:open") hits = hits.filter((hit) => (hit.pull?.state ?? hit.row.state) === "open")
      else if (key === "author") hits = hits.filter((hit) => (hit.pull ? hit.pull.user : login(hit.row.user)) === value)
      else if (key === "reviewed-by")
        hits = hits.filter(
          (hit) => hit.pull && reviewsOf(hit.repo, hit.pull.number).some((row) => login(row.user) === value),
        )
      else if (["created", "updated", "merged", "closed"].includes(key ?? "") && value.startsWith(">=")) {
        const from = Date.parse(value.slice(2))
        if (Number.isNaN(from)) throw new QueryError(`not a date: ${value}`)
        hits = hits.filter((hit) => dated(hit, key as string) >= from)
      } else notModelled(`the search term ${term}`)
    }
    // GitHub orders by best match without words; the fake answers the newest first, as a stand-in.
    return hits.sort((a, b) => dated(b, "created") - dated(a, "created"))
  }

  const repositoryNode = (repo: FakeRepo) => (field: Field) => {
    const view = viewOf(repo)
    const head = view.state.branches.get(view.defaultBranch)
    return pick(field.fields, "Repository", {
      nameWithOwner: (inner) => leaf(inner, `${repo.owner}/${repo.name}`),
      defaultBranchRef: (inner) =>
        head
          ? pick(inner.fields, "Ref", {
              name: (one) => leaf(one, view.defaultBranch),
              target: (one) => commitNode(repo, view, head)(one),
            })
          : null,
      refs: (inner) => {
        if (argumentsOf(inner).refPrefix !== "refs/heads/") return notModelled("refs other than refs/heads/")
        const names = [...view.state.branches.keys()].filter((name) => !name.includes(":")).sort()
        return connection(inner, "Ref", names, (name) => (one) => {
          const tip = view.state.branches.get(name) as string
          return pick(one.fields, "Ref", {
            name: (it) => leaf(it, name),
            target: (it) => commitNode(repo, view, tip)(it),
            compare: (it) => {
              if (argumentsOf(it).headRef !== "HEAD") return notModelled("compare with a ref other than HEAD")
              const base = view.reach(tip)
              const other = view.reach(head)
              return pick(it.fields, "Comparison", {
                aheadBy: (x) => leaf(x, [...other].filter((sha) => !base.has(sha)).length),
                behindBy: (x) => leaf(x, [...base].filter((sha) => !other.has(sha)).length),
              })
            },
            associatedPullRequests: (it) => {
              const args = argumentsOf(it)
              const state = enumOf(args.states)
              if (args.states !== undefined && !state)
                return notModelled("associatedPullRequests with a list of states")
              const rows = view.state.pulls
                .filter((pull) => !pull.fork && pull.head === name)
                .filter((pull) => !state || (pull.merged_at ? "MERGED" : pull.state.toUpperCase()) === state)
                .sort((a, b) => at(b.updated_at) - at(a.updated_at))
              return connection(it, "PullRequest", rows, (pull) => pullNode(repo, pull))
            },
          })
        })
      },
      object: (inner) => {
        const oid = argumentsOf(inner).oid
        if (typeof oid !== "string") return notModelled("object by expression")
        return view.state.gone.has(oid) ? null : commitNode(repo, view, oid)(inner)
      },
      releases: (inner) => {
        const order = argumentsOf(inner).orderBy as Row | undefined
        if (order && (enumOf(order.field) !== "CREATED_AT" || enumOf(order.direction) !== "DESC"))
          return notModelled("releases in another order")
        const rows = [...view.state.releases].sort((a, b) => at(b.created_at) - at(a.created_at))
        return connection(
          inner,
          "Release",
          rows,
          (row) => (one) =>
            pick(
              one.fields,
              "Release",
              scalars({
                tagName: row.tag_name,
                createdAt: row.created_at,
                publishedAt: row.published_at ?? null,
                isDraft: row.draft === true,
                isPrerelease: row.prerelease === true,
              }),
            ),
        )
      },
      issues: (inner) => {
        const state = enumOf(argumentsOf(inner).states)
        const rows = repo.issues.filter(
          (row) => !row.pull_request && (!state || String(row.state).toUpperCase() === state),
        )
        return pick(inner.fields, "IssueConnection", { totalCount: (one) => leaf(one, rows.length) })
      },
    })
  }

  const run = (fields: Field[]) => {
    errors = []
    const data = pick(fields, "Query", {
      viewer: (field) => pick(field.fields, "User", { login: (inner) => leaf(inner, viewer()) }),
      repository: (field) => {
        const args = argumentsOf(field)
        const repo = repoNamed(`${args.owner}/${args.name}`)
        if (!repo || repo.refuses) {
          errors.push({
            type: "NOT_FOUND",
            path: [field.alias ?? "repository"],
            message: `Could not resolve to a Repository with the name '${args.owner}/${args.name}'.`,
          })
          return null
        }
        return repositoryNode(repo)(field)
      },
      user: (field) => {
        const name = String(argumentsOf(field).login)
        const known =
          name === viewer() ||
          repos().some((repo) => {
            const { state } = viewOf(repo)
            return (
              state.pulls.some((pull) => pull.user === name) ||
              state.reviews.some((row) => login(row.user) === name) ||
              [...state.commits.values()].some((commit) => commit.author.login === name)
            )
          })
        if (!known) {
          errors.push({
            type: "NOT_FOUND",
            path: [field.alias ?? "user"],
            message: `Could not resolve to a User with the login of '${name}'.`,
          })
          return null
        }
        return pick(field.fields, "User", {
          login: (inner) => leaf(inner, name),
          contributionsCollection: (inner) => {
            const { from: start, to: end } = argumentsOf(inner)
            const from = at(start)
            const to = end === undefined ? from + 365 * 86_400_000 : at(end)
            const byRepo = repos().map((repo) => {
              const view = viewOf(repo)
              const reached = view.newestFirst(view.reach(view.state.branches.get(view.defaultBranch)))
              return {
                repo,
                count: reached.filter(
                  (one) =>
                    one.author.login === name &&
                    Date.parse(one.committedAt) >= from &&
                    Date.parse(one.committedAt) <= to,
                ).length,
              }
            })
            return pick(inner.fields, "ContributionsCollection", {
              restrictedContributionsCount: (one) => leaf(one, 0),
              commitContributionsByRepository: (one) => {
                argumentsOf(one)
                return byRepo
                  .filter((entry) => entry.count > 0)
                  .map((entry) =>
                    pick(one.fields, "CommitContributionsByRepository", {
                      repository: (it) =>
                        pick(
                          it.fields,
                          "Repository",
                          scalars({ nameWithOwner: `${entry.repo.owner}/${entry.repo.name}` }),
                        ),
                      contributions: (it) =>
                        pick(it.fields, "CreatedCommitContributionConnection", {
                          totalCount: (x) => leaf(x, entry.count),
                        }),
                    }),
                  )
              },
            })
          },
        })
      },
      search: (field) => {
        const args = argumentsOf(field)
        if (enumOf(args.type) !== "ISSUE") return notModelled("search of a type other than ISSUE")
        const hits = search(String(args.query))
        // A search's connection counts by kind: `issueCount` for issues and pull requests.
        return connection(
          field,
          "SearchResultItem",
          hits,
          (hit) => (one) => (hit.pull ? pullNode(hit.repo, hit.pull)(one) : issueNode(hit.repo, hit.row)(one)),
          { issueCount: (inner) => leaf(inner, hits.length) },
        )
      },
    })
    return errors.length > 0 ? { data, errors } : { data }
  }

  const reply = (body: unknown) =>
    new Response(JSON.stringify(body), {
      status: 200,
      headers: { "content-type": "application/json; charset=utf-8", date: new Date(kit.now()).toUTCString() },
    })

  const ROOTS = new Set(["viewer", "user", "search"])

  return {
    /** The combined state of the checks GitHub shows on a commit (`statusCheckRollup.state`). */
    setChecks: (repo: FakeRepo, sha: string, state: CheckState) => {
      let own = checks.get(repo)
      if (!own) {
        own = new Map()
        checks.set(repo, own)
      }
      own.set(sha, state)
    },
    /** The answer to a summaries query, or `undefined` for one the code fake answers. */
    graphql: async (request: Request): Promise<Response | undefined> => {
      const url = new URL(request.url)
      if (url.origin !== "https://api.github.com" || url.pathname !== "/graphql" || request.method !== "POST")
        return undefined
      let body: { query?: unknown; variables?: unknown }
      try {
        body = JSON.parse(await request.clone().text())
      } catch {
        return undefined
      }
      if (typeof body.query !== "string") return undefined
      const query = body.query
      const variables = (body.variables ?? {}) as Row
      let fields: Field[]
      try {
        fields = parseQuery(query, variables)
      } catch {
        return undefined
      }
      const named = /^\s*query\s+Gthb/.test(query)
      if (!named && !fields.some((field) => ROOTS.has(field.name))) return undefined
      const call: FakeCall = {
        method: "POST",
        url,
        operation: "graphql",
        path: {},
        query: {},
        headers: request.headers,
        body,
      }
      if (request.headers.get("authorization") !== `Bearer ${kit.token}`) {
        kit.record(call, "graphql: no sign-in")
        return new Response(JSON.stringify({ message: "This endpoint requires you to be authenticated." }), {
          status: 401,
        })
      }
      let answer: Row
      try {
        answer = run(fields)
      } catch (error) {
        if (!(error instanceof QueryError)) throw error
        kit.record(call, `graphql: ${error.message}`)
        return reply({ errors: [{ message: error.message }] })
      }
      kit.record(call)
      return reply(answer)
    },
  }
}
