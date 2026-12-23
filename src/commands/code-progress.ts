import {
  type CodeCallContext,
  type CodePart,
  type CodeScope,
  type CodeSource,
  type CodeStream,
  type ServiceApiCallWithHeaders,
  syncNote,
  syncReading,
  type TrackerRun,
} from "@wirecat/cli-core"
import { PULLS_PER_PAGE } from "../github/code-graphql.js"
import { IDENTITY } from "../identity.js"
import type { CodePlan } from "./first-sync.js"

/** A first read this size or more takes minutes at the pace, so the sync says why before it starts. */
const LARGE = 100
/** Commits a page of history holds (`per_page` of https://docs.github.com/rest/commits/commits#list-commits). */
const COMMITS_PER_PAGE = 100
/** The store is counted at most this often for the line, which cli-core prints every ten seconds. */
const COUNT_EVERY_MS = 2_000
/**
 * The history walks queue up only once the pull requests are read: 61 walks for 240 squash-merged pull requests on a
 * repository shaped like WireCatLabs/cli-template (DESIGN.md), so the estimate counts one walk per four left.
 */
const PULLS_PER_WALK = 4

export interface RepositoryProgress {
  name: string
  pulls: { held: number; total: number | null }
  /**
   * `walked` counts each commit in the window once, however many heads' walks returned it; a pull request's own
   * commits off the default branch count too, so it is clamped to the total.
   */
  commits: { walked: number; total: number }
  queued: number
}

const minutesLeft = (requests: number, secondsEach: number) => {
  const minutes = (requests * secondsEach) / 60
  return minutes < 1 ? "under a minute left" : `about ${Math.ceil(minutes)} min left`
}

/**
 * The text line of a running code sync: what each repository still has, and the time it takes at this run's speed,
 * never faster than the pace. The time counts the pull request pages left, the walks those pull requests will queue,
 * and the reads queued (walks, a commit's file list, a part a page could not hold), or the default branch's commits
 * not walked yet when more. Named apart from cli-core's `progressLine`, which `status` prints in another shape.
 */
export const readingLine = (
  repositories: readonly RepositoryProgress[],
  speed: { secondsEach: number; perMinute: number },
): string | undefined => {
  if (repositories.length === 0) return undefined
  let requests = 0
  const parts = repositories.map(({ name, pulls, commits, queued }) => {
    const pullsLeft = pulls.total === null ? 0 : Math.max(0, pulls.total - pulls.held)
    const walked = Math.min(commits.walked, commits.total)
    const reads = queued + Math.ceil(pullsLeft / PULLS_PER_WALK)
    requests +=
      Math.ceil(pullsLeft / PULLS_PER_PAGE) + Math.max(reads, Math.ceil((commits.total - walked) / COMMITS_PER_PAGE))
    const shown = pulls.total === null ? `${pulls.held}` : `${Math.min(pulls.held, pulls.total)}/${pulls.total}`
    return `code ${name}: pull requests ${shown}, commits ${walked}/${commits.total}, ${queued} ${queued === 1 ? "read" : "reads"} queued`
  })
  return (
    `${parts.join("; ")}, ${minutesLeft(requests, Math.max(speed.secondsEach, speed.perMinute > 0 ? 60 / speed.perMinute : 0))} ` +
    (speed.perMinute > 0 ? `(gthb reads at most ${speed.perMinute} requests a minute)` : "(gthb reads unpaced)")
  )
}

/** Said once before a large first read: what it reads, and why it takes minutes. */
export const startNote = (plan: CodePlan, profile: string, perMinute: number): string | undefined => {
  if (!plan.first || (plan.pulls ?? 0) + plan.commits < LARGE) return undefined
  const pulls = plan.pulls === null ? "the pull requests of the last 90 days" : `about ${plan.pulls} pull requests`
  const since = new Date(plan.since).toISOString().slice(0, 10)
  return (
    `${plan.name}: the first copy of its code reads ${pulls} and about ${plan.commits} commits since ${since}. ` +
    (perMinute > 0
      ? `This takes minutes: gthb sends at most ${perMinute} requests a minute, so most of your GitHub limit stays ` +
        "free. "
      : "requests_per_minute is 0, so gthb sends without a pace and spends your GitHub limit faster. ") +
    `One request reads ${PULLS_PER_PAGE} pull requests, or one stretch of commit history, or the file list ` +
    `of one commit. A line every 10 seconds says what is left; ${IDENTITY.command} ${profile} status shows it too.`
  )
}

/**
 * Reports a code sync as it goes: counts every request and each commit the history walks, and every two
 * seconds at most counts the store for cli-core's progress line. Only the repositories with a plan are told.
 */
export const codeProgress = (run: TrackerRun, plans: readonly CodePlan[], profile: string, perMinute: number) => {
  const startedAt = Date.now()
  let requests = 0
  let countedAt = Number.NEGATIVE_INFINITY
  // Each head's walk returns the default branch below it again, so a sum would reach the total after a few walks.
  const walked = new Map<string, Set<string>>()
  // A run that resumes a first round counts against a window whose earlier commits are already in the copy.
  const before = new Map<string, number>()
  const sinceOf = new Map(plans.map((plan) => [plan.id, plan.since]))

  const refresh = async () => {
    if (plans.length === 0 || Date.now() - countedAt < COUNT_EVERY_MS) return
    countedAt = Date.now()
    const queues = await run.store.code.queueCounts(run.account)
    const repositories: RepositoryProgress[] = []
    for (const plan of plans)
      repositories.push({
        name: plan.name,
        pulls: { held: await run.store.code.count(run.account, "changes", plan.id), total: plan.pulls },
        commits: { walked: (before.get(plan.id) ?? 0) + (walked.get(plan.id)?.size ?? 0), total: plan.commits },
        queued: queues.find((one) => one.repository === plan.id)?.waiting ?? 0,
      })
    const secondsEach = requests === 0 ? 0 : (Date.now() - startedAt) / 1000 / requests
    syncReading(readingLine(repositories, { secondsEach, perMinute }))
  }

  return {
    /** `told` names the repositories whose size the sync already said (its estimate line or question). */
    start: async (told: ReadonlySet<string>) => {
      for (const plan of plans) {
        if (!plan.first) before.set(plan.id, await run.store.code.count(run.account, "revisions", plan.id))
        const note = told.has(plan.name) ? undefined : startNote(plan, profile, perMinute)
        if (note) syncNote(note)
      }
    },
    counted:
      (call: ServiceApiCallWithHeaders): ServiceApiCallWithHeaders =>
      async (...args) => {
        try {
          return await call(...args)
        } finally {
          requests += 1
        }
      },
    watched: (source: CodeSource): CodeSource => {
      const after = async <T>(answer: T) => {
        await refresh().catch(() => {
          // The line is a courtesy: a store hiccup counting for it must not fail the read it follows.
        })
        return answer
      }
      return {
        ...source,
        changes: <S extends CodeStream>(
          stream: S,
          scope: CodeScope,
          cursor: string | null,
          page?: string,
          context?: CodeCallContext,
        ) => source.changes(stream, scope, cursor, page, context).then(after),
        part: <P extends CodePart>(
          scope: CodeScope,
          change: string,
          part: P,
          page?: string,
          context?: CodeCallContext,
        ) => source.part(scope, change, part, page, context).then(after),
        files: async (...args) => after(await source.files(...args)),
        walk: async (scope, ...rest) => {
          const answer = await source.walk(scope, ...rest)
          const id = scope.repository
          const since = id === null ? undefined : sinceOf.get(id)
          if (id !== null && since !== undefined) {
            const seen = walked.get(id) ?? new Set<string>()
            for (const commit of answer.items) if (commit.committedAt >= since) seen.add(commit.externalId)
            walked.set(id, seen)
          }
          return after(answer)
        },
      }
    },
    end: () => syncReading(undefined),
  }
}
