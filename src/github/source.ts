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
const PER_PAGE = "100"

interface Page {
  /** The repository's place in the chosen list. */
  r: number
  /** GitHub's page number in that repository. */
  p: number
  /** When the round began, by GitHub's clock: the cursor its last page gives back. */
  t: string
}

const pageOf = (token: string | undefined): Page | undefined => (token ? (JSON.parse(token) as Page) : undefined)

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
  const { call, repos } = options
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
    kind: Listed,
    since: string | undefined,
    token: string | undefined,
    context: TrackerCallContext | undefined,
  ) => {
    let at = pageOf(token) ?? { r: 0, p: 1, t: "" }
    const items: unknown[] = []
    for (let sent = 0; at.r < repos.length; sent++) {
      const repo = repos[at.r] as ChosenRepo
      if (sent > 0) context?.spend()
      try {
        const { body, headers } = await send(
          listOperation[kind],
          { owner: repo.owner, repo: repo.name.slice(repo.owner.length + 1) },
          { ...queryOf(kind, since), page: String(at.p) },
        )
        const t = at.t || roundStart(headers)
        items.push(...rowsOf(kind, repo, body))
        if (hasNext(headers)) return { items, next: { r: at.r, p: at.p + 1, t }, t }
        at = { r: at.r + 1, p: 1, t }
      } catch (error) {
        if (!refusedRepo(error)) throw error
        context?.gap({ kind, message: `${repo.name}: ${(error as Error).message}`, scope: repo.name })
        at = { r: at.r + 1, p: 1, t: at.t }
      }
    }
    return { items, next: undefined, t: at.t || new Date().toISOString() }
  }

  const everyRepo = async <T>(context: TrackerCallContext | undefined, read: (repo: ChosenRepo) => Promise<T[]>) => {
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
    everyRepo(context, async (repo) => {
      const { body } = await send("repos/get", { owner: repo.owner, repo: repo.name.slice(repo.owner.length + 1) })
      return [repoOf(body as WireRepo)]
    })

  return {
    provider: PROVIDER,
    traits: { kinds: ["team", "user", "state", "label", "sprint", "issue", "comment"] },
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
      if (kind === "state")
        return {
          items: repos.flatMap((repo) => statesOf(repo.id)) as TrackerRecords[K][],
          hasMore: false,
          cursor: null,
        }
      if (kind === "project") return { items: [], hasMore: false, cursor: null }
      const listed = kind as Listed
      const feed = listed === "issue" || listed === "comment"
      const since = feed && cursor ? new Date(Date.parse(cursor) - OVERLAP_MS).toISOString() : undefined
      const { items, next, t } = await walk(listed, since, page, context)
      return {
        items: items as TrackerRecords[K][],
        hasMore: next !== undefined,
        ...(next ? { nextCursor: JSON.stringify(next) } : { cursor: feed ? t : null }),
      }
    },
    ids: async (kind: TrackerKind, page?: string, context?: TrackerCallContext): Promise<TrackerIdPage> => {
      if (kind === "team") return { items: (await teams(context)).map((team) => team.externalId), hasMore: false }
      if (kind === "state")
        return { items: repos.flatMap((repo) => statesOf(repo.id).map((state) => state.externalId)), hasMore: false }
      if (kind === "project") return { items: [], hasMore: false }
      const { items, next } = await walk(kind as Listed, undefined, page, context)
      return {
        items: (items as { externalId: string }[]).map((item) => item.externalId),
        hasMore: next !== undefined,
        ...(next ? { nextCursor: JSON.stringify(next) } : {}),
      }
    },
  }
}

export { issueId }
