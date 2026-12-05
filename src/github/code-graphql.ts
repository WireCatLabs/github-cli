import { CliError } from "@wirecat/cli-base"
import type { ManifestOperation } from "@wirecat/cli-base/codegen/runtime"
import type {
  CodeActor,
  CodeChange,
  CodeChangeRevision,
  CodeComment,
  CodeFile,
  CodePart,
  CodeReview,
  ServiceApiCallWithHeaders,
} from "@wirecat/cli-core"
import { changeId } from "./code-wire.js"
import { GITHUB_HOST, githubFailure } from "./http.js"
import { text, time } from "./values.js"

type Row = Record<string, unknown>

export const GRAPHQL_URL = `https://api.${GITHUB_HOST}/graphql`

/**
 * One GraphQL root field, `repository(owner, name)`, sent through cli-core's `serviceApiCall` like any REST read: the
 * same host check, pace, retry, sign-in and run record. Each read gives its own selection; owner and name stay
 * variables, and the only values written into a selection are GitHub's own cursors and our numbers.
 */
export const GRAPHQL_REPOSITORY: ManifestOperation = {
  id: "graphql/repository",
  command: "graphql-repository",
  binding: {
    kind: "graphql",
    operation: "query",
    field: "repository",
    variables: { owner: "String!", name: "String!" },
    selection: "id",
  },
  effect: "read",
  summary: "One repository's pull requests with their parts, for the code sync",
  tags: ["graphql"],
  parameters: [],
}

/** Pull requests a page: GitHub ends a GraphQL query at 10 s, and 49 with every part took 4.1 s (gthb#18). */
export const PULLS_PER_PAGE = 25
/** One page of each part beside the card; a longer list is read through REST instead. */
const PART_PAGE = { files: 100, commits: 100, reviews: 50, threads: 50, threadComments: 30, comments: 50 }

const ACTOR = "author { __typename login ... on User { databaseId } ... on Bot { databaseId } }"
const PAGE = "pageInfo { hasNextPage }"

/**
 * A pull request's card and its parts, field names from GitHub's schema (https://docs.github.com/public/fpt/schema.docs.graphql,
 * checked against a live answer 2026-12-05). No `diffHunk` and no `patch`: the store keeps no code.
 */
const PULL =
  `id fullDatabaseId number title body state isDraft url createdAt updatedAt closedAt mergedAt ${ACTOR} ` +
  "headRefName headRefOid baseRefName baseRefOid headRepository { databaseId } mergeCommit { oid } " +
  `files(first: ${PART_PAGE.files}) { ${PAGE} nodes { path additions deletions changeType } } ` +
  `commits(first: ${PART_PAGE.commits}) { ${PAGE} nodes { commit { oid } } } ` +
  `reviews(first: ${PART_PAGE.reviews}) { ${PAGE} nodes { fullDatabaseId state body submittedAt url ` +
  `commit { oid } ${ACTOR} } } ` +
  `reviewThreads(first: ${PART_PAGE.threads}) { ${PAGE} nodes { diffSide ` +
  `comments(first: ${PART_PAGE.threadComments}) { ${PAGE} nodes { fullDatabaseId body path line startLine ` +
  "originalLine subjectType url createdAt updatedAt commit { oid } originalCommit { oid } " +
  `replyTo { fullDatabaseId } pullRequestReview { fullDatabaseId } ${ACTOR} } } } } ` +
  `comments(first: ${PART_PAGE.comments}) { ${PAGE} nodes { fullDatabaseId body url createdAt updatedAt ${ACTOR} } }`

/** Newest update first, as the REST walk reads them: a pull request changed mid-walk repeats, never goes missing. */
export const pullsPage = (after: string | null) =>
  `pullRequests(first: ${PULLS_PER_PAGE}${after ? `, after: ${JSON.stringify(after)}` : ""}, ` +
  `orderBy: {field: UPDATED_AT, direction: DESC}) { pageInfo { hasNextPage endCursor } nodes { ${PULL} } }`

/** The text GitHub answers in `errors[].type`, which its GraphQL API sets in place of `extensions.code`. */
const ERROR_CODES: Record<string, ConstructorParameters<typeof CliError>[0]> = {
  NOT_FOUND: "not_found",
  FORBIDDEN: "permission_error",
  RATE_LIMITED: "rate_limited",
}

/**
 * GitHub answers a refused GraphQL query with HTTP 200 and `errors` (https://docs.github.com/graphql/guides/forming-calls-with-graphql#communicating-with-graphql),
 * each with a `type`: a repository or pull request it cannot resolve is `NOT_FOUND`, as a REST 404 is. A refusal
 * deeper down (one part a fine-grained token may not read) is not the repository's: it reads as a provider error, so
 * the source reads that page through REST, which tells each part's refusal apart. GitHub's own message is never
 * repeated (WC-SECR-6).
 */
export const graphqlFailure = (status: number, answer: unknown): CliError | undefined => {
  // A refusal with an HTTP status (a secondary limit's 403, a token policy, a moved repository) is REST's.
  if (status !== 200) return githubFailure(status, answer)
  const errors = (answer as { errors?: unknown } | null)?.errors
  if (!Array.isArray(errors) || errors.length === 0) return undefined
  const first = (errors[0] ?? {}) as { type?: unknown; path?: unknown }
  const type = first.type
  const path = Array.isArray(first.path) ? first.path : []
  const whole = path.length === 1
  const own = typeof type === "string" ? ERROR_CODES[type] : undefined
  const known = own === "rate_limited" || whole ? own : undefined
  const named = typeof type === "string" && /^[A-Z][A-Z0-9_]{0,40}$/.test(type) ? ` (${type})` : ""
  return new CliError(known ?? "provider_error", `GitHub refused the GraphQL read${named}`, {
    status: known === "not_found" ? 404 : known === "permission_error" ? 403 : status,
    reason: known === "rate_limited" ? "provider.rate-limited" : "provider.graphql",
    ...(known === "rate_limited" ? { retryable: true } : {}),
  })
}

/** One GraphQL read of a chosen repository: `selection` goes inside `repository { … }`. */
export const repositoryRead =
  (call: ServiceApiCallWithHeaders) =>
  async (owner: string, name: string, selection: string): Promise<{ body: Row; headers: Headers }> => {
    const answer = await call(GRAPHQL_REPOSITORY.id, {
      path: {},
      query: {},
      headers: {},
      fields: {},
      body: JSON.stringify({ owner, name }),
      selection,
    })
    return { body: (answer.body ?? {}) as Row, headers: answer.headers }
  }

const actorOf = (author: unknown): CodeActor | null => {
  if (!author || typeof author !== "object") return null
  const one = author as Row
  const id = one.databaseId
  // A deleted account (its ghost) or an organization has no user id; REST answers `user: null` for those too.
  if (typeof id !== "number" && typeof id !== "string") return null
  if (one.__typename !== "Bot") return { externalId: String(id), kind: "user", login: text(one.login) }
  // GraphQL names a bot `dependabot` where REST names it `dependabot[bot]` (both read live, tj/commander.js#2699).
  const login = text(one.login)
  return { externalId: String(id), kind: "bot", login: login && !login.endsWith("[bot]") ? `${login}[bot]` : login }
}

const count = (value: unknown) => (typeof value === "number" ? value : null)
const oidOf = (value: unknown) => text((value as Row | null)?.oid)
const idOf = (value: unknown) => text((value as Row | null)?.fullDatabaseId)
const nodesOf = (connection: unknown) => (((connection as Row | null)?.nodes ?? []) as Row[]).filter(Boolean)
const whole = (connection: unknown) => (connection as Row | null)?.pageInfo !== undefined && !moreIn(connection)
const moreIn = (connection: unknown) => ((connection as Row | null)?.pageInfo as Row | undefined)?.hasNextPage === true

const STATUS: Record<string, CodeChange["status"]> = { OPEN: "open", CLOSED: "closed", MERGED: "merged" }

export const graphqlChangeOf = (repository: string, node: Row): CodeChange => {
  const merged = node.state === "MERGED"
  const headRepo = node.headRepository as Row | null
  return {
    externalId: changeId(repository, String(node.number)),
    nodeId: text(node.id),
    number: Number(node.number),
    title: String(node.title),
    body: text(node.body),
    status: STATUS[String(node.state)] ?? "closed",
    draft: node.isDraft === true,
    author: actorOf(node.author),
    sourceRef: text(node.headRefName),
    sourceRepository: headRepo && String(headRepo.databaseId) !== repository ? String(headRepo.databaseId) : null,
    sourceRevision: text(node.headRefOid),
    targetRef: text(node.baseRefName),
    targetRevision: text(node.baseRefOid),
    mergeRevision: merged ? oidOf(node.mergeCommit) : null,
    createdAt: time(node.createdAt) ?? 0,
    updatedAt: time(node.updatedAt) ?? 0,
    mergedAt: time(node.mergedAt),
    closedAt: time(node.closedAt),
    url: text(node.url),
  }
}

const FILE_STATUS: Record<string, CodeFile["status"]> = {
  ADDED: "added",
  DELETED: "removed",
  MODIFIED: "modified",
  RENAMED: "renamed",
  COPIED: "copied",
  CHANGED: "changed",
}

const REVIEW_STATUS: Record<string, CodeReview["status"]> = {
  APPROVED: "approved",
  CHANGES_REQUESTED: "changes-requested",
  COMMENTED: "commented",
  DISMISSED: "dismissed",
  PENDING: "pending",
}

export interface GraphqlParts {
  files?: CodeFile[]
  revisions?: CodeChangeRevision[]
  reviews?: CodeReview[]
  comments?: CodeComment[]
}

/**
 * The parts one pull request's node holds in full. A part GitHub has more of than the node's page, and files with a
 * rename (GraphQL has no old path, REST does), are left out: those are read through REST as before.
 */
export const graphqlPartsOf = (change: string, node: Row): GraphqlParts => {
  const parts: GraphqlParts = {}
  const files = nodesOf(node.files)
  if (whole(node.files) && !files.some((file) => file.changeType === "RENAMED" || file.changeType === "COPIED"))
    parts.files = files.map((file) => ({
      path: String(file.path),
      oldPath: null,
      status: FILE_STATUS[String(file.changeType)] ?? "changed",
      additions: count(file.additions),
      deletions: count(file.deletions),
    }))
  if (whole(node.commits))
    parts.revisions = nodesOf(node.commits).map((one, position) => ({
      revision: String(oidOf(one.commit)),
      position,
    }))
  if (whole(node.reviews))
    parts.reviews = nodesOf(node.reviews).map((one) => ({
      externalId: String(idOf(one)),
      change,
      status: REVIEW_STATUS[String(one.state)] ?? "commented",
      author: actorOf(one.author),
      body: text(one.body),
      revision: oidOf(one.commit),
      submittedAt: time(one.submittedAt),
      url: text(one.url),
    }))
  const threads = nodesOf(node.reviewThreads)
  if (whole(node.reviewThreads) && threads.every((thread) => whole(thread.comments)) && whole(node.comments)) {
    const line = threads.flatMap((thread) =>
      nodesOf(thread.comments).map((one): CodeComment => {
        const replyTo = idOf(one.replyTo)
        const side = thread.diffSide
        return {
          externalId: String(idOf(one)),
          kind: "line",
          on: { type: "change", externalId: change },
          review: idOf(one.pullRequestReview),
          thread: replyTo ?? String(idOf(one)),
          replyTo,
          author: actorOf(one.author),
          body: String(one.body ?? ""),
          path: text(one.path),
          side: side === "LEFT" ? "left" : side === "RIGHT" ? "right" : null,
          line: count(one.line),
          startLine: count(one.startLine),
          originalLine: count(one.originalLine),
          revision: oidOf(one.commit),
          originalRevision: oidOf(one.originalCommit),
          // As the REST mapper: a comment on a whole file has no line by design.
          outdated: one.line === null && one.subjectType !== "FILE",
          url: text(one.url),
          createdAt: time(one.createdAt) ?? 0,
          updatedAt: time(one.updatedAt),
        }
      }),
    )
    const conversation = nodesOf(node.comments).map(
      (one): CodeComment => ({
        externalId: String(idOf(one)),
        kind: "conversation",
        on: { type: "change", externalId: change },
        author: actorOf(one.author),
        body: String(one.body ?? ""),
        url: text(one.url),
        createdAt: time(one.createdAt) ?? 0,
        updatedAt: time(one.updatedAt),
      }),
    )
    // The REST read lists line comments by id, then the conversation's: the same order here.
    parts.comments = [...line.sort((a, b) => Number(a.externalId) - Number(b.externalId)), ...conversation]
  }
  return parts
}

export const PART_ORDER: readonly CodePart[] = ["files", "revisions", "reviews", "comments"]
