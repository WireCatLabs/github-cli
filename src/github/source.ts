import { CliError } from "@wirecat/cli-base"
import type {
  ServiceApiCallWithHeaders,
  TrackerCallContext,
  TrackerChanges,
  TrackerIdPage,
  TrackerKind,
  TrackerRecords,
  TrackerSource,
} from "@wirecat/cli-core"
import type { ChosenRepo } from "../repos.js"
import {
  commentOf,
  isPull,
  isPullComment,
  issueId,
  issueOf,
  labelOf,
  milestoneOf,
  repoOf,
  statesOf,
  userOf,
  type WireComment,
  type WireIssue,
  type WireRepo,
} from "./wire.js"

export const PROVIDER = "github"

// GitHub's `since` compares with `updated_at`, which it stamps with its own clock; a change written while a page was
// read may carry a time a little before the round began.
const OVERLAP_MS = 5 * 60_000
const SCOPED: readonly TrackerKind[] = ["team", "state", "label", "sprint", "issue", "comment"]
const PER_PAGE = "100"

interface Page {
  /** The repository's id: a repository removed from the list since then restarts the walk. */
  id: number
  /** GitHub's page number from `s` on. */
  p: number
  /** When the round began, by GitHub's clock: the cursor its last page gives back. */
  t: string
  /**
   * The `updated_at` the next page starts at. Issues and comments page by time, not by page number: a row that changes
   * during the walk moves to the end, and with page numbers the next row would slide onto a page already read.
   */
  s?: string
  /** The ids already read at `s`, which the next page answers again. */
  x?: number[]
  /** The repositories GitHub refused this round: the next round reads them from their first row again. */
  g?: number[]
}

/** A feed's cursor: when the last round began, and the repositories it read, so one added since starts from nothing. */
interface Round {
  t: string
  repos: number[]
}

const pageOf = (token: string | undefined): Page | undefined => (token ? (JSON.parse(token) as Page) : undefined)

const roundOf = (cursor: string | null): Round | undefined => {
  if (!cursor) return undefined
  let round: Partial<Round>
  try {
    round = JSON.parse(cursor) as Partial<Round>
  } catch {
    return undefined
  }
  return typeof round.t === "string" && Array.isArray(round.repos) ? { t: round.t, repos: round.repos } : undefined
}

const hasNext = (headers: Headers) => /<[^>]*>;\s*rel="next"/.test(headers.get("link") ?? "")

const roundStart = (headers: Headers) => new Date(headers.get("date") ?? Date.now()).toISOString()

/** Whether GitHub refused one repository (gone, or out of the token's reach) rather than the whole sign-in. */
const refusedRepo = (error: unknown) =>
  error instanceof CliError && (error.code === "not_found" || error.code === "permission_error")

const listOperation = {
  user: "issues/list-assignees",
  label: "issues/list-labels-for-repo",
  sprint: "issues/list-milestones",
  issue: "issues/list-for-repo",
  comment: "issues/list-comments-for-repo",
} as const

type Listed = keyof typeof listOperation

const queryOf = (kind: Listed, since: string | undefined): Record<string, string> => ({
  per_page: PER_PAGE,
  ...(kind === "sprint" ? { state: "all" } : {}),
  ...(kind === "issue" ? { state: "all", sort: "updated", direction: "asc" } : {}),
  ...(kind === "comment" ? { sort: "updated", direction: "asc" } : {}),
  ...(since ? { since } : {}),
})

/**
 * The chosen repositories of one profile, read as a tracker: each repository is a team, its milestones are the
 * sprints, and its issues carry one of four states. Pull requests, which the issues list also returns, are left out:
 * they belong to the code domain.
 */
export const githubSource = (options: {
  call: ServiceApiCallWithHeaders
  repos: readonly ChosenRepo[]
}): TrackerSource => {
  const { call } = options
  /** A scoped kind reads only the repository the engine names (`context.scope`); users are read across them. */
  const reposOf = (kind: TrackerKind, context: TrackerCallContext | undefined): readonly ChosenRepo[] =>
    context?.scope !== undefined && SCOPED.includes(kind)
      ? options.repos.filter((repo) => String(repo.id) === context.scope)
      : options.repos
  const send = (operation: string, path: Record<string, string>, query: Record<string, string> = {}) =>
    call(operation, { path, query, headers: {}, fields: {} })

  const rowsOf = (kind: Listed, repo: ChosenRepo, body: unknown): unknown[] => {
    const rows = body as unknown[]
    if (kind === "user") return rows.map((row) => userOf(row as { id: number; login: string }))
    if (kind === "label") return rows.map((row) => labelOf(repo.id, row as { id: number; name: string }))
    if (kind === "sprint") return rows.map((row) => milestoneOf(repo.id, row as Parameters<typeof milestoneOf>[1]))
    if (kind === "issue")
      return (rows as WireIssue[])
        .filter((issue) => !isPull(issue))
        .map((issue) => issueOf({ id: repo.id, full_name: repo.name, owner: { id: 0, login: repo.owner } }, issue))
    return (rows as WireComment[]).filter((one) => !isPullComment(one)).map((one) => commentOf(repo.id, one))
  }

  /**
   * One page, from the repository the token names on: a repository that has no more pages hands over to the next one
   * in the same call, and one GitHub refuses is a gap.
   */
  const walk = async (
    repos: readonly ChosenRepo[],
    kind: Listed,
    sinceOf: (repo: ChosenRepo) => string | undefined,
    token: string | undefined,
    context: TrackerCallContext | undefined,
  ) => {
    const saved = pageOf(token)
    const from = saved ? repos.findIndex((repo) => repo.id === saved.id) : 0
    let at: Omit<Page, "id"> & { r: number } =
      saved && from >= 0 ? { ...saved, r: from } : { r: 0, p: 1, t: saved?.t ?? "" }
    const refused = [...(saved?.g ?? [])]
    const feed = kind === "issue" || kind === "comment"
    const items: unknown[] = []
    for (let sent = 0; at.r < repos.length; sent++) {
      const repo = repos[at.r] as ChosenRepo
      if (sent > 0) context?.spend()
      try {
        // One second early: GitHub's docs say `since` gives rows updated after it, and rows at `s` itself may be left.
        const since = at.s ? new Date(Date.parse(at.s) - 1000).toISOString() : sinceOf(repo)
        const { body, headers } = await send(
          listOperation[kind],
          { owner: repo.owner, repo: repo.name.slice(repo.owner.length + 1) },
          { ...queryOf(kind, since), page: String(at.p) },
        )
        const t = at.t || roundStart(headers)
        const seen = new Set(at.x ?? [])
        const answered = body as { id: number; updated_at?: string }[]
        const rows = answered.filter((row) => !seen.has(row.id))
        items.push(...rowsOf(kind, repo, rows))
        if (hasNext(headers)) {
          const last = answered.at(-1)?.updated_at
          const ids = (stamp: string) => answered.filter((row) => row.updated_at === stamp).map((row) => row.id)
          const next =
            !feed || !last
              ? { p: at.p + 1 }
              : at.s && Date.parse(last) <= Date.parse(at.s)
                ? // Never back: a page that ends at or before `s` (100 rows in the second before it) reads on by number.
                  { p: at.p + 1, s: at.s, x: [...seen, ...ids(at.s)] }
                : { p: 1, s: last, x: ids(last) }
          // A page of rows already read (all at one `updated_at`) gives nothing to save: read on in this call.
          if (rows.length === 0) {
            at = { ...at, ...next, t }
            continue
          }
          const page: Page = { id: repo.id, t, ...next, ...(refused.length ? { g: refused } : {}) }
          return { items, next: page, t, refused }
        }
        at = { r: at.r + 1, p: 1, t }
      } catch (error) {
        if (!refusedRepo(error)) throw error
        context?.gap({ kind, message: `${repo.name}: ${(error as Error).message}`, scope: repo.name })
        refused.push(repo.id)
        at = { r: at.r + 1, p: 1, t: at.t }
      }
    }
    return { items, next: undefined, t: at.t || new Date().toISOString(), refused }
  }

  const everyRepo = async <T>(
    repos: readonly ChosenRepo[],
    context: TrackerCallContext | undefined,
    read: (repo: ChosenRepo) => Promise<T[]>,
  ) => {
    const items: T[] = []
    for (const [index, repo] of repos.entries()) {
      if (index > 0) context?.spend()
      try {
        items.push(...(await read(repo)))
      } catch (error) {
        if (!refusedRepo(error)) throw error
        context?.gap({ kind: "team", message: `${repo.name}: ${(error as Error).message}`, scope: repo.name })
      }
    }
    return items
  }

  const teams = (context: TrackerCallContext | undefined) =>
    everyRepo(reposOf("team", context), context, async (repo) => {
      const { body } = await send("repos/get", { owner: repo.owner, repo: repo.name.slice(repo.owner.length + 1) })
      return [repoOf(body as WireRepo)]
    })

  return {
    provider: PROVIDER,
    traits: { kinds: ["team", "user", "state", "label", "sprint", "issue", "comment"], scoped: SCOPED },
    scopes: async () => options.repos.map((repo) => String(repo.id)),
    self: async () => {
      const { body } = await send("users/get-authenticated", {})
      return String((body as { id: number }).id)
    },
    changes: async <K extends TrackerKind>(
      kind: K,
      cursor: string | null,
      page?: string,
      context?: TrackerCallContext,
    ): Promise<TrackerChanges<TrackerRecords[K]>> => {
      if (kind === "team") return { items: (await teams(context)) as TrackerRecords[K][], hasMore: false, cursor: null }
      const repos = reposOf(kind, context)
      if (kind === "state")
        return {
          items: repos.flatMap((repo) => statesOf(repo.id)) as TrackerRecords[K][],
          hasMore: false,
          cursor: null,
        }
      if (kind === "project") return { items: [], hasMore: false, cursor: null }
      const listed = kind as Listed
      const feed = listed === "issue" || listed === "comment"
      const round = feed ? roundOf(cursor) : undefined
      const since = round ? new Date(Date.parse(round.t) - OVERLAP_MS).toISOString() : undefined
      const { items, next, t, refused } = await walk(
        repos,
        listed,
        (repo) => (round?.repos.includes(repo.id) ? since : undefined),
        page,
        context,
      )
      const done: Round = { t, repos: repos.map((repo) => repo.id).filter((id) => !refused.includes(id)) }
      return {
        items: items as TrackerRecords[K][],
        hasMore: next !== undefined,
        ...(next ? { nextCursor: JSON.stringify(next) } : { cursor: feed ? JSON.stringify(done) : null }),
      }
    },
    ids: async (kind: TrackerKind, page?: string, context?: TrackerCallContext): Promise<TrackerIdPage> => {
      const repos = reposOf(kind, context)
      if (kind === "team") return { items: (await teams(context)).map((team) => team.externalId), hasMore: false }
      if (kind === "state")
        return { items: repos.flatMap((repo) => statesOf(repo.id).map((state) => state.externalId)), hasMore: false }
      if (kind === "project") return { items: [], hasMore: false }
      const { items, next } = await walk(repos, kind as Listed, () => undefined, page, context)
      return {
        items: (items as { externalId: string }[]).map((item) => item.externalId),
        hasMore: next !== undefined,
        ...(next ? { nextCursor: JSON.stringify(next) } : {}),
      }
    },
  }
}

export { issueId }
