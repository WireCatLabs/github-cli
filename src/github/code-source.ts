import { CliError } from "@wirecat/cli-base"
import {
  type CodeCallContext,
  type CodeChanges,
  type CodeIdPage,
  type CodeListPage,
  type CodePage,
  type CodePart,
  type CodePartRecords,
  type CodeRecords,
  type CodeScope,
  type CodeSource,
  type CodeStream,
  codeRecordId,
  type ServiceApiCallWithHeaders,
  withoutForbiddenCodeFields,
} from "@wirecat/cli-core"
import type { ChosenRepo } from "./chosen.js"
import {
  type GraphqlParts,
  graphqlChangeOf,
  graphqlPartsOf,
  PART_ORDER,
  pullsPage,
  repositoryRead,
} from "./code-graphql.js"
import {
  changeOf,
  conversationCommentOf,
  fileOf,
  lineCommentOf,
  numberOf,
  refOf,
  releaseOf,
  repositoryOf,
  reviewOf,
  revisionOf,
} from "./code-wire.js"
import { hasNext, OVERLAP_MS, PER_PAGE, PROVIDER, pageOf, refusedRepo, repoPath, roundStart } from "./http.js"

type Row = Record<string, unknown>

/** How far back a first round reads when the owner chose the recent pull requests: the code history's 90 days. */
export const RECENT_PULLS_MS = 90 * 86_400_000

/** https://docs.github.com/rest/pulls/pulls#list-pull-requests-files: at most 3,000 files. */
const FILES_CAP = 3000
/** https://docs.github.com/rest/pulls/pulls#list-commits-on-a-pull-request: at most 250 commits. */
const COMMITS_CAP = 250

const STREAMS = ["repositories", "refs", "revisions", "changes", "releases"] as const satisfies readonly CodeStream[]

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

// A refusal, a spent limit or a lost sign-in says the same over REST; anything else GraphQL failed at REST may answer.
const KEPT = new Set(["not_found", "permission_error", "rate_limited", "authentication_error", "cancelled"])
const fallsBack = (error: unknown) => error instanceof CliError && !KEPT.has(error.code)
// cli-core throws its BudgetSpent from `spend()` but does not export the class, so only its name tells it apart.
const budgetSpent = (error: unknown) => error instanceof Error && error.constructor.name === "BudgetSpent"

/**
 * The chosen repositories of one profile as a code host, read through GitHub's REST API (plan, section 7): repository
 * cards, branches and tags, commits walked from their heads, pull requests by update time with their files, commits,
 * reviews and comments read per pull request, and releases. Every answer goes through `withoutForbiddenCodeFields`:
 * `patch` and `diff_hunk` never leave this file.
 */
export const githubCodeSource = (options: {
  call: ServiceApiCallWithHeaders
  /** GitHub's GraphQL API, for pull requests with their parts a page at a time; without it, REST alone. */
  graphql?: ServiceApiCallWithHeaders
  /** The run's one read of a repository's record, shared with the tracker and the READMEs (gthb#33). */
  repository?: (repo: ChosenRepo) => Promise<unknown>
  /** A repository whose `widen` round started over: from now on it reads `all`. */
  widened?: (repo: ChosenRepo) => void
  repos: readonly ChosenRepo[]
  now?: () => number
}): CodeSource => {
  const { call, graphql, repos } = options
  const now = options.now ?? Date.now

  const send = async (operation: string, path: Record<string, string>, query: Record<string, string> = {}) => {
    const answer = await call(operation, { path, query, headers: {}, fields: {} })
    return { body: withoutForbiddenCodeFields(answer.body) as unknown, headers: answer.headers }
  }

  const chosen = (scope: CodeScope): ChosenRepo => {
    const repo = repos.find((one) => String(one.id) === scope.repository)
    if (!repo)
      throw new CliError("not_found", `repository ${scope.repository} is not among the chosen repositories`, {
        reason: "code.repository-required",
      })
    return repo
  }

  /**
   * Whether the repository itself is out of reach now: then a read in it is a gap of the repository, not of a part.
   * With no request left in the run's budget the answer is "readable": the run's repositories round, read first, has
   * already named a lost repository and the engine sweeps nothing in it, and a stop here would leave the same task to
   * stop the next run again (codeSyncContract's runs of one request).
   */
  const lost = async (scope: CodeScope, context: CodeCallContext | undefined) => {
    try {
      context?.spend()
    } catch (error) {
      if (budgetSpent(error)) return false
      throw error
    }
    try {
      await send("repos/get", repoPath(chosen(scope)))
      return false
    } catch (error) {
      if (refusedRepo(error)) return true
      throw error
    }
  }

  /**
   * A refused list read: the repository is gone or out of the token's reach, a gap that marks nothing deleted. The
   * engine's gap covers the whole repository for the run, so a token that may not read one stream (tags, releases)
   * holds every stream of that repository; that errs on keeping rows.
   */
  const gapOf = <T>(stream: CodeStream, scope: CodeScope, error: unknown, context: CodeCallContext | undefined) => {
    if (!refusedRepo(error)) throw error
    context?.gap({ stream, scope, message: `${chosen(scope).name}: ${messageOf(error)}` })
    return { items: [] as T[], hasMore: false, cursor: null }
  }

  const listPage = async (
    operation: string,
    scope: CodeScope,
    page: number,
    query: Record<string, string> = {},
  ): Promise<{ rows: Row[]; headers: Headers; more: boolean }> => {
    const { body, headers } = await send(operation, repoPath(chosen(scope)), {
      per_page: PER_PAGE,
      page: String(page),
      ...query,
    })
    return { rows: body as Row[], headers, more: hasNext(headers) }
  }

  /**
   * The oldest update a round of pull requests reaches: the cursor less an overlap, and in a first round every pull
   * request, or those of the last 90 days when the owner chose the recent ones (gthb#18).
   */
  const floorOf = (scope: CodeScope, cursor: string | null) => {
    if (cursor !== null) return Date.parse(cursor) - OVERLAP_MS
    return chosen(scope).pulls === "recent" ? now() - RECENT_PULLS_MS : Number.NEGATIVE_INFINITY
  }

  /** One repository a page: each page is one request, so a run of one request still moves on. */
  const repositories = async (page: string | undefined, context: CodeCallContext | undefined) => {
    const at = pageOf<{ i: number }>(page)?.i ?? 0
    const repo = repos[at]
    const more = at + 1 < repos.length ? { hasMore: true, nextCursor: JSON.stringify({ i: at + 1 }) } : undefined
    if (!repo) return { items: [], hasMore: false as const, cursor: null }
    const scope = { repository: String(repo.id) }
    let items: CodeRecords["repositories"][] = []
    try {
      const record = options.repository
        ? withoutForbiddenCodeFields(await options.repository(repo))
        : (await send("repos/get", repoPath(repo))).body
      items = [repositoryOf(record as Row)]
    } catch (error) {
      if (!refusedRepo(error)) throw error
      context?.gap({ stream: "repositories", scope, message: `${repo.name}: ${messageOf(error)}` })
    }
    return { items, ...(more ?? { hasMore: false, cursor: null }) }
  }

  const refs = async (scope: CodeScope, page: string | undefined) => {
    const at = pageOf<{ k: "branch" | "tag"; p: number }>(page) ?? { k: "branch", p: 1 }
    const { rows, more } = await listPage(at.k === "branch" ? "repos/list-branches" : "repos/list-tags", scope, at.p)
    const next = more ? { k: at.k, p: at.p + 1 } : at.k === "branch" ? { k: "tag", p: 1 } : undefined
    return {
      items: rows.map((row) => refOf(at.k, row)),
      ...(next ? { hasMore: true, nextCursor: JSON.stringify(next) } : { hasMore: false, cursor: null }),
    }
  }

  /**
   * Pull requests newest update first, down to the cursor less an overlap. GitHub's list takes no `since`
   * (https://docs.github.com/rest/pulls/pulls#list-pull-requests), and newest first a pull request changed during the
   * walk moves to the front: a later page may repeat a row, never skip one.
   */
  const restChanges = async (
    scope: CodeScope,
    cursor: string | null,
    page: string | undefined,
  ): Promise<CodeChanges<CodeRecords["changes"]>> => {
    const floor = floorOf(scope, cursor)
    if (Number.isNaN(floor)) return { reset: true }
    const at = pageOf<{ p: number; t: string }>(page)
    const { rows, headers, more } = await listPage("pulls/list", scope, at?.p ?? 1, {
      state: "all",
      sort: "updated",
      direction: "desc",
    })
    const t = at?.t ?? roundStart(headers, now)
    const kept = rows.filter((row) => Date.parse(String(row.updated_at)) >= floor)
    const items = kept.map((row) => changeOf(String(scope.repository), row))
    // A newer card read through REST: parts an earlier GraphQL page held for it are stale now.
    for (const item of items) held.delete(item.externalId)
    if (more && kept.length === rows.length)
      return { items, hasMore: true, nextCursor: JSON.stringify({ p: (at?.p ?? 1) + 1, t }) }
    return { items, hasMore: false, cursor: t }
  }

  /**
   * Parts read beside their cards and not handed on with them (they follow a part the card could not hold in full):
   * the drain asks for them later in the same run and gets them with no request.
   */
  const held = new Map<string, GraphqlParts>()
  const hold = (change: string, parts: GraphqlParts) => held.set(change, parts)

  /** The parts a card carries: the complete ones in the task's order, up to the first it could not hold. */
  const given = (parts: GraphqlParts) => {
    const carried: GraphqlParts = {}
    for (const part of PART_ORDER) {
      if (parts[part] === undefined) break
      Object.assign(carried, { [part]: parts[part] })
    }
    return carried
  }

  /**
   * Whether a pull request changed at or after `floor`: the repository's newest change, one row asked with the last
   * answer's ETag. An unchanged repository answers 304, free against the rate limit, where the GraphQL page of 25
   * with their parts costs a request and 14 points (gthb#33).
   */
  const changedSince = async (scope: CodeScope, floor: number) => {
    const { rows, headers } = await listPage("pulls/list", scope, 1, {
      state: "all",
      sort: "updated",
      direction: "desc",
      per_page: "1",
    })
    const newest = rows[0]?.updated_at
    return { changed: newest !== undefined && Date.parse(String(newest)) >= floor, headers }
  }

  /**
   * Pull requests newest update first, a page of 25 with their files, commits, reviews and comments in one GraphQL
   * request (gthb#18: about 5 REST requests a pull request before). The floor and the round's time as the REST walk.
   * A page GitHub fails to answer (its 10 s limit, a 502, a field the token may not read) hands the engine a REST page
   * token in its place and reads nothing more: the walk goes on through REST from its first page, which repeats rows
   * and skips none, and a run of one request still moves forward.
   */
  const changes = async (
    scope: CodeScope,
    cursor: string | null,
    page: string | undefined,
    context: CodeCallContext | undefined,
  ): Promise<CodeChanges<CodeRecords["changes"]>> => {
    const repo = chosen(scope)
    // `repos add --pull-requests all` after a first round of the recent ones: the round starts over from no cursor, once.
    if (cursor !== null && page === undefined && repo.pulls === "widen") {
      options.widened?.(repo)
      return { reset: true }
    }
    if (!graphql) return restChanges(scope, cursor, page)
    const floor = floorOf(scope, cursor)
    if (Number.isNaN(floor)) return { reset: true }
    const at = pageOf<{ g?: string | null; p?: number; t: string }>(page)
    if (at?.p !== undefined) return restChanges(scope, cursor, page)
    if (cursor !== null && at === undefined) {
      const { changed, headers } = await changedSince(scope, floor)
      if (!changed) return { items: [], hasMore: false, cursor }
      // The page is a second request in this call: with none left in the budget, the next call reads it.
      try {
        context?.spend()
      } catch (error) {
        if (!budgetSpent(error)) throw error
        return { items: [], hasMore: true, nextCursor: JSON.stringify({ g: null, t: roundStart(headers, now) }) }
      }
    }
    const { owner, repo: name } = repoPath(repo)
    let answer: Awaited<ReturnType<ReturnType<typeof repositoryRead>>>
    try {
      answer = await repositoryRead(graphql)(owner, name, pullsPage(at?.g ?? null))
    } catch (error) {
      if (!fallsBack(error)) throw error
      return { items: [], hasMore: true, nextCursor: JSON.stringify(at ? { p: 1, t: at.t } : { p: 1 }) }
    }
    const connection = answer.body.pullRequests as Row | undefined
    const nodes = ((connection?.nodes ?? []) as Row[]).filter(Boolean)
    const t = at?.t ?? roundStart(answer.headers, now)
    const kept = nodes.filter((node) => Date.parse(String(node.updatedAt)) >= floor)
    const items = kept.map((node) => {
      const card = graphqlChangeOf(String(scope.repository), node)
      const parts = graphqlPartsOf(card.externalId, node)
      const carried = given(parts)
      for (const part of Object.keys(carried) as CodePart[]) delete parts[part]
      held.delete(card.externalId)
      if (Object.keys(parts).length > 0) hold(card.externalId, parts)
      return Object.keys(carried).length > 0 ? ({ ...card, parts: carried } as CodeRecords["changes"]) : card
    })
    const info = (connection?.pageInfo ?? {}) as Row
    if (info.hasNextPage === true && kept.length === nodes.length && typeof info.endCursor === "string")
      return { items, hasMore: true, nextCursor: JSON.stringify({ g: info.endCursor, t }) }
    return { items, hasMore: false, cursor: t }
  }

  /**
   * A part this run's page of cards held for the drain, or `undefined`: REST reads it. No GraphQL read of one pull
   * request: when it could not give the part whole either, the REST read after it would be a second request in one
   * budget unit, and a run of one request would never get past it.
   */
  const heldPart = (change: string, part: CodePart): unknown[] | undefined => {
    const known = held.get(change)
    const ready = known?.[part]
    if (!known || !ready) return undefined
    delete known[part]
    if (Object.keys(known).length === 0) held.delete(change)
    return ready
  }

  const releases = async (scope: CodeScope, page: string | undefined) => {
    const at = pageOf<{ p: number }>(page)?.p ?? 1
    const { rows, more } = await listPage("repos/list-releases", scope, at)
    // A draft has no tag yet and shows only to those who can push.
    const items = rows.filter((row) => row.draft !== true).map(releaseOf)
    return more
      ? { items, hasMore: true, nextCursor: JSON.stringify({ p: at + 1 }) }
      : { items, hasMore: false, cursor: null }
  }

  const read = <S extends CodeStream>(
    stream: S,
    scope: CodeScope,
    cursor: string | null,
    page: string | undefined,
    context: CodeCallContext | undefined,
  ): Promise<CodeChanges<CodeRecords[S]>> => {
    if (stream === "repositories") return repositories(page, context) as Promise<CodeChanges<CodeRecords[S]>>
    const body = async () => {
      if (stream === "refs") return refs(scope, page)
      if (stream === "changes") return changes(scope, cursor, page, context)
      if (stream === "releases") return releases(scope, page)
      return { items: [], hasMore: false, cursor: null }
    }
    return body().catch((error) => gapOf(stream, scope, error, context)) as Promise<CodeChanges<CodeRecords[S]>>
  }

  type PartToken = { p: number; n: number; k?: "line" | "conversation" }

  /** One page of one part; a page token carries how many rows came before, for positions and GitHub's caps. */
  const partPage = async <P extends CodePart>(
    scope: CodeScope,
    change: string,
    part: P,
    page: string | undefined,
    context: CodeCallContext | undefined,
  ): Promise<CodeListPage<CodePartRecords[P]>> => {
    const ready = page === undefined ? heldPart(change, part) : undefined
    if (ready) return { items: ready as CodePartRecords[P][], hasMore: false }
    const at = pageOf<PartToken>(page) ?? { p: 1, n: 0, ...(part === "comments" ? { k: "line" as const } : {}) }
    const path = { ...repoPath(chosen(scope)), pull_number: numberOf(change) }
    const list = async (operation: string, issue = false) => {
      const { body, headers } = await send(
        operation,
        issue ? { ...repoPath(chosen(scope)), issue_number: numberOf(change) } : path,
        { per_page: PER_PAGE, page: String(at.p) },
      )
      return { rows: body as Row[], more: hasNext(headers) }
    }
    const capped = (rows: Row[], more: boolean, cap: number) => {
      if (!more && at.n + rows.length >= cap) context?.truncated({ scope, record: change, part, cap })
    }
    const next = (more: boolean, count: number, k?: PartToken["k"]) =>
      more
        ? { hasMore: true, nextCursor: JSON.stringify({ p: at.p + 1, n: at.n + count, ...(k ? { k } : {}) }) }
        : undefined
    const end = { hasMore: false }
    if (part === "files") {
      const { rows, more } = await list("pulls/list-files")
      capped(rows, more, FILES_CAP)
      return { items: rows.map(fileOf) as CodePartRecords[P][], ...(next(more, rows.length) ?? end) }
    }
    if (part === "revisions") {
      const { rows, more } = await list("pulls/list-commits")
      capped(rows, more, COMMITS_CAP)
      const items = rows.map((row, index) => ({ revision: String(row.sha), position: at.n + index }))
      return { items: items as CodePartRecords[P][], ...(next(more, rows.length) ?? end) }
    }
    if (part === "reviews") {
      const { rows, more } = await list("pulls/list-reviews")
      return {
        items: rows.map((row) => reviewOf(change, row)) as CodePartRecords[P][],
        ...(next(more, rows.length) ?? end),
      }
    }
    if (at.k === "line") {
      const { rows, more } = await list("pulls/list-review-comments")
      const items = rows.map((row) => lineCommentOf(change, row)) as CodePartRecords[P][]
      if (more) return { items, ...(next(more, rows.length, "line") ?? end) }
      return { items, hasMore: true, nextCursor: JSON.stringify({ p: 1, n: 0, k: "conversation" }) }
    }
    const { rows, more } = await list("issues/list-comments", true)
    return {
      items: rows.map((row) => conversationCommentOf(change, row)) as CodePartRecords[P][],
      ...(next(more, rows.length, "conversation") ?? end),
    }
  }

  return {
    provider: PROVIDER,
    // A commit's files cost a request each; a pull request's files already cover its commits (owner, 2026-12-05).
    traits: { streams: STREAMS, vcs: "git", graph: true, stablePaging: false, revisionFiles: "outside-changes" },
    scopes: async (stream) =>
      stream === "repositories" ? [{ repository: null }] : repos.map((repo) => ({ repository: String(repo.id) })),
    changes: (stream, scope, cursor, page, context) => read(stream, scope, cursor, page, context),
    walk: async (scope, from, since, page, context): Promise<CodePage<CodeRecords["revisions"]>> => {
      const at = pageOf<{ p: number }>(page)?.p ?? 1
      try {
        const { rows, more } = await listPage("repos/list-commits", scope, at, {
          sha: from,
          ...(since > 0 ? { since: new Date(since).toISOString() } : {}),
        })
        const items = rows.map(revisionOf)
        return more ? { items, hasMore: true, nextCursor: JSON.stringify({ p: at + 1 }) } : { items, hasMore: false }
      } catch (error) {
        // A 404 in a readable repository is a commit GitHub no longer has: the engine gives that walk up.
        if (refusedRepo(error) && (await lost(scope, context))) return gapOf("revisions", scope, error, context)
        throw error
      }
    },
    files: async (scope, revision, page, context) => {
      const at = pageOf<{ p: number }>(page)?.p ?? 1
      try {
        // https://docs.github.com/rest/commits/commits#get-a-commit: 300 files a page, by Link headers.
        const { body, headers } = await send(
          "repos/get-commit",
          { ...repoPath(chosen(scope)), ref: revision },
          {
            page: String(at),
          },
        )
        const items = (((body as Row).files ?? []) as Row[]).map(fileOf)
        return hasNext(headers)
          ? { items, hasMore: true, nextCursor: JSON.stringify({ p: at + 1 }) }
          : { items, hasMore: false }
      } catch (error) {
        if (!refusedRepo(error)) throw error
        if (await lost(scope, context)) return gapOf("revisions", scope, error, context)
        // A commit GitHub no longer has in a readable repository: no files to copy, and the repository stays readable.
        if (error instanceof CliError && error.code === "not_found") return { items: [], hasMore: false }
        throw error
      }
    },
    part: async (scope, change, part, page, context) => {
      try {
        return await partPage(scope, change, part, page, context)
      } catch (error) {
        if (!refusedRepo(error)) throw error
        if (await lost(scope, context)) {
          context?.gap({ stream: "changes", scope, message: `${chosen(scope).name}: ${messageOf(error)}` })
          return { hasMore: false }
        }
        // A part the token may not read (a fine-grained token without one permission): the stored list stays.
        if (error instanceof CliError && error.code === "permission_error") {
          context?.gap({
            stream: "changes",
            scope,
            part,
            message: `${part} of ${chosen(scope).name}#${numberOf(change)}: ${messageOf(error)}`,
          })
          return { hasMore: false }
        }
        throw error
      }
    },
    ids: async (stream, scope, page, context): Promise<CodeIdPage> => {
      const listed =
        stream === "changes"
          ? await (async () => {
              const at = pageOf<{ p: number }>(page)?.p ?? 1
              try {
                const { rows, more } = await listPage("pulls/list", scope, at, {
                  state: "all",
                  sort: "created",
                  direction: "asc",
                })
                const items = rows.map((row) => changeOf(String(scope.repository), row))
                return more
                  ? { items, hasMore: true, nextCursor: JSON.stringify({ p: at + 1 }) }
                  : { items, hasMore: false }
              } catch (error) {
                return gapOf<CodeRecords["changes"]>("changes", scope, error, context)
              }
            })()
          : await read(stream, scope, null, page, context)
      if ("reset" in listed) return { items: [], hasMore: false }
      const next = (listed as { nextCursor?: string }).nextCursor
      return {
        items: (listed.items as object[]).map((item) => codeRecordId(stream, item)),
        hasMore: listed.hasMore,
        ...(next ? { nextCursor: next } : {}),
      }
    },
    exists: async (stream, scope, id, context) => {
      const target =
        stream === "changes"
          ? () => send("pulls/get", { ...repoPath(chosen(scope)), pull_number: numberOf(id) })
          : stream === "releases"
            ? () => send("repos/get-release", { ...repoPath(chosen(scope)), release_id: id })
            : stream === "repositories"
              ? () => send("repos/get", repoPath(chosen({ repository: id })))
              : undefined
      if (!target) return true
      try {
        await target()
        return true
      } catch (error) {
        if (!refusedRepo(error)) throw error
        // A repository that answers 404 or 403 becomes inaccessible, never deleted.
        if (stream === "repositories") return false
        if (await lost(scope, context)) {
          context?.gap({ stream, scope, message: `${chosen(scope).name}: ${messageOf(error)}` })
          return true
        }
        // Only a 404 says the record is gone; a 403 on one record in a readable repository keeps it.
        return !(error instanceof CliError && error.code === "not_found")
      }
    },
    self: async () => String(((await send("users/get-authenticated", {})).body as Row).id),
  }
}
