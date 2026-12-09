import type {
  ServiceApiCallWithHeaders,
  TrackerCallContext,
  TrackerChanges,
  TrackerIdPage,
  TrackerKind,
  TrackerRecords,
  TrackerSource,
  TrackerUser,
} from "@wirecat/cli-core"
import type { ChosenRepo } from "./chosen.js"
import { hasNext, OVERLAP_MS, PER_PAGE, PROVIDER, pageOf, refusedRepo, repoPath, roundStart } from "./http.js"
import {
  authorsOf,
  commentOf,
  isPull,
  isPullComment,
  issueOf,
  labelOf,
  milestoneOf,
  repoOf,
  statesOf,
  userOf,
  type WireComment,
  type WireIssue,
  type WireLabel,
  type WireMilestone,
  type WireRepo,
  type WireUser,
} from "./wire.js"

const SCOPED: readonly TrackerKind[] = ["team", "state", "label", "sprint", "issue", "comment"]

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
  /** GitHub refused a repository earlier in the round, so its end keeps the cursor the round started from. */
  g?: true
}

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

interface Walked {
  items: unknown[]
  next: Page | undefined
  t: string
  refused: boolean
  /** Rows GitHub answered on this page, pull requests included. */
  read: number
  /** Who wrote the issues or comments of the page. */
  authors: TrackerUser[]
}

/**
 * The chosen repositories of one profile, read as a tracker: each repository is a team, its milestones are the
 * sprints, and its issues carry one of four states. Pull requests, which the issues list also returns, are left out:
 * they belong to the code domain. A feed's cursor is the time its last round began, by GitHub's clock.
 */
export const githubSource = (options: {
  call: ServiceApiCallWithHeaders
  /** The run's one read of a repository's record, shared with the READMEs and the code sync (gthb#33). */
  repository?: (repo: ChosenRepo) => Promise<unknown>
  repos: readonly ChosenRepo[]
  now?: () => number
  /**
   * Keeps the authors of each page of issues or comments as users. The engine reads users before issues, and GitHub
   * lists only assignees as users, so an author never assigned would otherwise have no user in the copy.
   */
  authors?: (users: TrackerUser[]) => Promise<unknown>
}): TrackerSource => {
  const { call } = options
  const now = options.now ?? Date.now
  /** A scoped kind reads only the repository the engine names (`context.scope`); users are read across them. */
  const reposOf = (kind: TrackerKind, context: TrackerCallContext | undefined): readonly ChosenRepo[] =>
    context?.scope !== undefined && SCOPED.includes(kind)
      ? options.repos.filter((repo) => String(repo.id) === context.scope)
      : options.repos
  const send = (operation: string, path: Record<string, string>, query: Record<string, string> = {}) =>
    call(operation, { path, query, headers: {}, fields: {} })

  const rowsOf = (kind: Listed, repo: ChosenRepo, rows: unknown[]): unknown[] => {
    if (kind === "user") return (rows as WireUser[]).map(userOf)
    if (kind === "label") return (rows as WireLabel[]).map((row) => labelOf(repo.id, row))
    if (kind === "sprint") return (rows as WireMilestone[]).map((row) => milestoneOf(repo.id, row))
    if (kind === "issue")
      return (rows as WireIssue[]).filter((issue) => !isPull(issue)).map((issue) => issueOf(repo.id, repo.name, issue))
    return (rows as WireComment[]).filter((one) => !isPullComment(one)).map((one) => commentOf(repo.id, one))
  }

  const writersOf = (kind: Listed, rows: unknown[]): TrackerUser[] => {
    if (kind === "issue") return authorsOf((rows as WireIssue[]).filter((issue) => !isPull(issue)))
    if (kind === "comment") return authorsOf((rows as WireComment[]).filter((one) => !isPullComment(one)))
    return []
  }

  /**
   * One request: the page of the repository the token names. A repository with no more pages hands over to the next
   * one by its token, never in the same call, so a run whose budget allows one request still moves on; one GitHub
   * refuses is a gap.
   */
  const walk = async (
    repos: readonly ChosenRepo[],
    kind: Listed,
    since: string | undefined,
    token: string | undefined,
    context: TrackerCallContext | undefined,
  ): Promise<Walked> => {
    const saved = pageOf<Page>(token)
    const index = saved
      ? Math.max(
          0,
          repos.findIndex((repo) => repo.id === saved.id),
        )
      : 0
    const repo = repos[index]
    const at: Omit<Page, "id"> =
      saved && repo?.id === saved.id ? saved : { p: 1, t: saved?.t ?? "", ...(saved?.g ? { g: true } : {}) }
    const onward = (t: string, refused: boolean): Walked => {
      const after = repos[index + 1]
      const next = after ? { id: after.id, p: 1, t, ...(refused ? { g: true as const } : {}) } : undefined
      return { items: [], next, t, refused, read: 0, authors: [] }
    }
    if (!repo) return onward(at.t || new Date(now()).toISOString(), at.g === true)
    const feed = kind === "issue" || kind === "comment"
    try {
      // One second early: GitHub's docs say `since` gives rows updated after it, and rows at `s` itself may be left.
      const from = at.s ? new Date(Date.parse(at.s) - 1000).toISOString() : since
      const { body, headers } = await send(listOperation[kind], repoPath(repo), {
        ...queryOf(kind, from),
        page: String(at.p),
      })
      const t = at.t || roundStart(headers, now)
      const seen = new Set(at.x ?? [])
      const answered = body as { id: number; updated_at?: string }[]
      const unseen = answered.filter((row) => !seen.has(row.id))
      const items = rowsOf(kind, repo, unseen)
      const authors = writersOf(kind, unseen)
      if (!hasNext(headers)) return { ...onward(t, at.g === true), items, read: answered.length, authors }
      const last = answered.at(-1)?.updated_at
      const ids = (stamp: string) => answered.filter((row) => row.updated_at === stamp).map((row) => row.id)
      const next =
        !feed || !last
          ? { p: at.p + 1 }
          : at.s && Date.parse(last) <= Date.parse(at.s)
            ? // Never back: a page that ends at or before `s` (100 rows in the second before it) reads on by number.
              { p: at.p + 1, s: at.s, x: [...new Set([...seen, ...ids(at.s)])] }
            : { p: 1, s: last, x: ids(last) }
      return {
        items,
        next: { id: repo.id, t, ...next, ...(at.g ? { g: true as const } : {}) },
        t,
        refused: at.g === true,
        read: answered.length,
        authors,
      }
    } catch (error) {
      if (!refusedRepo(error)) throw error
      context?.gap({ kind, message: `${repo.name}: ${error.message}`, scope: String(repo.id) })
      return onward(at.t || new Date(now()).toISOString(), true)
    }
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
        for (const item of await read(repo)) items.push(item)
      } catch (error) {
        if (!refusedRepo(error)) throw error
        context?.gap({ kind: "team", message: `${repo.name}: ${error.message}`, scope: String(repo.id) })
      }
    }
    return items
  }

  const teams = (context: TrackerCallContext | undefined) =>
    everyRepo(reposOf("team", context), context, async (repo) => {
      const body = options.repository ? await options.repository(repo) : (await send("repos/get", repoPath(repo))).body
      return [repoOf(body as WireRepo)]
    })

  return {
    provider: PROVIDER,
    traits: { kinds: ["team", "user", "state", "label", "sprint", "issue", "comment"], scoped: SCOPED },
    scopes: async () => options.repos.map((repo) => String(repo.id)),
    self: async () => {
      const { body } = await send("users/get-authenticated", {})
      return String((body as WireUser).id)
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
      const after = feed && cursor ? Date.parse(cursor) : undefined
      if (after !== undefined && Number.isNaN(after)) return { reset: true }
      const since = after === undefined ? undefined : new Date(after - OVERLAP_MS).toISOString()
      const { items, next, t, refused, read, authors } = await walk(repos, listed, since, page, context)
      if (authors.length > 0) await options.authors?.(authors)
      if (next) return { items: items as TrackerRecords[K][], hasMore: true, nextCursor: JSON.stringify(next) }
      // A refused repository keeps the cursor it had, so the next round reads what this one could not. So does a round
      // whose one page was empty: the next round then asks the same URL, and GitHub answers its ETag with a free 304
      // (gthb#33). Reading from an older point repeats rows and never skips one.
      const kept = refused || (page === undefined && read === 0 && cursor !== null)
      return {
        items: items as TrackerRecords[K][],
        hasMore: false,
        cursor: feed ? (kept ? cursor : t) : null,
      }
    },
    ids: async (kind: TrackerKind, page?: string, context?: TrackerCallContext): Promise<TrackerIdPage> => {
      const repos = reposOf(kind, context)
      if (kind === "team") return { items: (await teams(context)).map((team) => team.externalId), hasMore: false }
      if (kind === "state")
        return { items: repos.flatMap((repo) => statesOf(repo.id).map((state) => state.externalId)), hasMore: false }
      if (kind === "project") return { items: [], hasMore: false }
      const { items, next } = await walk(repos, kind as Listed, undefined, page, context)
      return {
        items: (items as { externalId: string }[]).map((item) => item.externalId),
        hasMore: next !== undefined,
        ...(next ? { nextCursor: JSON.stringify(next) } : {}),
      }
    },
  }
}
