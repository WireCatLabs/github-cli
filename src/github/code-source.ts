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
import type { ChosenRepo } from "../repos.js"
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
import { PROVIDER } from "./source.js"

type Row = Record<string, unknown>

const PER_PAGE = "100"
// GitHub stamps `updated_at` with its own clock; a pull request changed while the first page was read may carry a time
// a little before the round began.
const OVERLAP_MS = 5 * 60_000
/** https://docs.github.com/rest/pulls/pulls#list-pull-requests-files: at most 3,000 files. */
const FILES_CAP = 3000
/** https://docs.github.com/rest/pulls/pulls#list-commits-on-a-pull-request: at most 250 commits. */
const COMMITS_CAP = 250

const STREAMS = ["repositories", "refs", "revisions", "changes", "releases"] as const satisfies readonly CodeStream[]

const hasNext = (headers: Headers) => /<[^>]*>;\s*rel="next"/.test(headers.get("link") ?? "")
const roundStart = (headers: Headers) => new Date(headers.get("date") ?? Date.now()).toISOString()
const tokenOf = <T>(page: string | undefined): T | undefined => (page ? (JSON.parse(page) as T) : undefined)
const refusal = (error: unknown) =>
  error instanceof CliError && (error.code === "not_found" || error.code === "permission_error")
const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

/**
 * The chosen repositories of one profile as a code host, read through GitHub's REST API (plan, section 7): repository
 * cards, branches and tags, commits walked from their heads, pull requests by update time with their files, commits,
 * reviews and comments read per pull request, and releases. Every answer goes through `withoutForbiddenCodeFields`:
 * `patch` and `diff_hunk` never leave this file.
 */
export const githubCodeSource = (options: {
  call: ServiceApiCallWithHeaders
  repos: readonly ChosenRepo[]
}): CodeSource => {
  const { call, repos } = options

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

  const pathOf = (repo: ChosenRepo) => ({ owner: repo.owner, repo: repo.name.slice(repo.owner.length + 1) })

  /**
   * Whether the repository itself is out of reach now: then a read in it is a gap of the repository, not of a part.
   * With no request left in the run's budget the answer is "readable": the run's repositories round, read first, has
   * already named a lost repository, and a stop here would leave the same task to stop the next run again.
   */
  const lost = async (scope: CodeScope, context: CodeCallContext | undefined) => {
    try {
      context?.spend()
    } catch {
      return false
    }
    try {
      await send("repos/get", pathOf(chosen(scope)))
      return false
    } catch (error) {
      if (refusal(error)) return true
      throw error
    }
  }

  /**
   * A refused list read: the repository is gone or out of the token's reach, a gap that marks nothing deleted. The
   * engine's gap covers the whole repository for the run, so a token that may not read one stream (tags, releases)
   * holds every stream of that repository; that errs on keeping rows.
   */
  const gapOf = <T>(stream: CodeStream, scope: CodeScope, error: unknown, context: CodeCallContext | undefined) => {
    if (!refusal(error)) throw error
    context?.gap({ stream, scope, message: `${chosen(scope).name}: ${messageOf(error)}` })
    return { items: [] as T[], hasMore: false, cursor: null }
  }

  const listPage = async (
    operation: string,
    scope: CodeScope,
    page: number,
    query: Record<string, string> = {},
  ): Promise<{ rows: Row[]; headers: Headers; more: boolean }> => {
    const { body, headers } = await send(operation, pathOf(chosen(scope)), {
      per_page: PER_PAGE,
      page: String(page),
      ...query,
    })
    return { rows: body as Row[], headers, more: hasNext(headers) }
  }

  /** One repository a page: each page is one request, so a run of one request still moves on. */
  const repositories = async (page: string | undefined, context: CodeCallContext | undefined) => {
    const at = tokenOf<{ i: number }>(page)?.i ?? 0
    const repo = repos[at]
    const more = at + 1 < repos.length ? { hasMore: true, nextCursor: JSON.stringify({ i: at + 1 }) } : undefined
    if (!repo) return { items: [], hasMore: false as const, cursor: null }
    const scope = { repository: String(repo.id) }
    let items: CodeRecords["repositories"][] = []
    try {
      items = [repositoryOf((await send("repos/get", pathOf(repo))).body as Row)]
    } catch (error) {
      if (!refusal(error)) throw error
      context?.gap({ stream: "repositories", scope, message: `${repo.name}: ${messageOf(error)}` })
    }
    return { items, ...(more ?? { hasMore: false, cursor: null }) }
  }

  const refs = async (scope: CodeScope, page: string | undefined) => {
    const at = tokenOf<{ k: "branch" | "tag"; p: number }>(page) ?? { k: "branch", p: 1 }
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
  const changes = async (
    scope: CodeScope,
    cursor: string | null,
    page: string | undefined,
  ): Promise<CodeChanges<CodeRecords["changes"]>> => {
    const floor = cursor === null ? Number.NEGATIVE_INFINITY : Date.parse(cursor) - OVERLAP_MS
    if (Number.isNaN(floor)) return { reset: true }
    const at = tokenOf<{ p: number; t: string }>(page)
    const { rows, headers, more } = await listPage("pulls/list", scope, at?.p ?? 1, {
      state: "all",
      sort: "updated",
      direction: "desc",
    })
    const t = at?.t ?? roundStart(headers)
    const kept = rows.filter((row) => Date.parse(String(row.updated_at)) >= floor)
    const items = kept.map((row) => changeOf(String(scope.repository), row))
    if (more && kept.length === rows.length)
      return { items, hasMore: true, nextCursor: JSON.stringify({ p: (at?.p ?? 1) + 1, t }) }
    return { items, hasMore: false, cursor: t }
  }

  const releases = async (scope: CodeScope, page: string | undefined) => {
    const at = tokenOf<{ p: number }>(page)?.p ?? 1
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
      if (stream === "changes") return changes(scope, cursor, page)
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
    const at = tokenOf<PartToken>(page) ?? { p: 1, n: 0, ...(part === "comments" ? { k: "line" as const } : {}) }
    const path = { ...pathOf(chosen(scope)), pull_number: numberOf(change) }
    const list = async (operation: string, issue = false) => {
      const { body, headers } = await send(
        operation,
        issue ? { ...pathOf(chosen(scope)), issue_number: numberOf(change) } : path,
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
    traits: { streams: STREAMS, vcs: "git", graph: true, stablePaging: false },
    scopes: async (stream) =>
      stream === "repositories" ? [{ repository: null }] : repos.map((repo) => ({ repository: String(repo.id) })),
    changes: (stream, scope, cursor, page, context) => read(stream, scope, cursor, page, context),
    walk: async (scope, from, since, page, context): Promise<CodePage<CodeRecords["revisions"]>> => {
      const at = tokenOf<{ p: number }>(page)?.p ?? 1
      try {
        const { rows, more } = await listPage("repos/list-commits", scope, at, {
          sha: from,
          ...(since > 0 ? { since: new Date(since).toISOString() } : {}),
        })
        const items = rows.map(revisionOf)
        return more ? { items, hasMore: true, nextCursor: JSON.stringify({ p: at + 1 }) } : { items, hasMore: false }
      } catch (error) {
        // A 404 in a readable repository is a commit GitHub no longer has: the engine gives that walk up.
        if (refusal(error) && (await lost(scope, context))) return gapOf("revisions", scope, error, context)
        throw error
      }
    },
    files: async (scope, revision, page, context) => {
      const at = tokenOf<{ p: number }>(page)?.p ?? 1
      try {
        // https://docs.github.com/rest/commits/commits#get-a-commit: 300 files a page, by Link headers.
        const { body, headers } = await send(
          "repos/get-commit",
          { ...pathOf(chosen(scope)), ref: revision },
          {
            page: String(at),
          },
        )
        const items = (((body as Row).files ?? []) as Row[]).map(fileOf)
        return hasNext(headers)
          ? { items, hasMore: true, nextCursor: JSON.stringify({ p: at + 1 }) }
          : { items, hasMore: false }
      } catch (error) {
        if (!refusal(error)) throw error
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
        if (!refusal(error)) throw error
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
              const at = tokenOf<{ p: number }>(page)?.p ?? 1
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
          ? () => send("pulls/get", { ...pathOf(chosen(scope)), pull_number: numberOf(id) })
          : stream === "releases"
            ? () => send("repos/get-release", { ...pathOf(chosen(scope)), release_id: id })
            : stream === "repositories"
              ? () => send("repos/get", pathOf(chosen({ repository: id })))
              : undefined
      if (!target) return true
      try {
        await target()
        return true
      } catch (error) {
        if (!refusal(error)) throw error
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
