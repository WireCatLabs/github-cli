import {
  codeCursorName,
  environmentOf,
  type RunBudget,
  readSecret,
  type ServiceApiCallWithHeaders,
  secretInputOf,
  type TrackerRun,
} from "@wirecat/cli-core"
import type { Command } from "commander"
import { contextOf } from "../context.js"
import type { ChosenRepo } from "../github/chosen.js"
import { PULLS_PER_PAGE, repositoryRead } from "../github/code-graphql.js"
import { repoPath } from "../github/http.js"
import { IDENTITY } from "../identity.js"
import { saveRepoPulls } from "../repos.js"

// A GraphQL page of 25 pull requests with their parts took 2 to 4 s on tj/commander.js (gthb#18), and the pace adds 1 s.
const PAGE_MS = 5_000
// With no request limit (no deadline), a first read longer than this is a large one.
const LARGE_MS = 2 * 60_000

/** What the first code sync of a repository will read, as the sync told it or asked before it (gthb#18). */
export interface PullsEstimate {
  repository: string
  pull_requests: number
  /** GraphQL pages of pull requests with their parts; the commits and a part a page could not hold come on top. */
  requests: number
  minutes: number
  /** `sync` runs it takes at this run's request budget, or `null` with no limit. */
  runs: number | null
  read: "all" | "recent"
  /** Whether the owner answered at the terminal; otherwise the default, `all`. */
  asked: boolean
}

/**
 * The owner's yes or no, or `undefined` when nobody can answer: under `--json`, `--jsonl`, `--no-input`, CI, an
 * agent's run over MCP, or with no terminal (WC-CMD-15). A test answers through the run's `answer`. A copy of
 * cli-core's internal `answerOf` checks until cli-core exports one (cli-core#3765).
 */
const yesOrNo = async (command: Command, question: string): Promise<boolean | undefined> => {
  const { env, environment } = contextOf(command)
  const given = command.optsWithGlobals<{ json?: unknown; jsonl?: unknown; input?: boolean }>()
  if (given.json || given.jsonl || given.input === false || env.CI || environmentOf(command).agent) return undefined
  const terminal = secretInputOf(command)
  const input = terminal.input ?? process.stdin
  const answer = environment.answer
    ? await environment.answer(question)
    : input.isTTY && process.stderr.isTTY
      ? await readSecret(question, {
          ...terminal,
          echo: true,
          ...(environment.signal ? { signal: environment.signal } : {}),
        })
      : null
  if (answer === null || answer === undefined) return undefined
  return !/^\s*n(o)?\s*$/i.test(answer)
}

/** Whether cli-core's round state (`{ token, round }`, `sync/rounds`) is absent or a first round not finished yet. */
const firstRoundWalking = (value: string | undefined) => {
  if (!value) return true
  try {
    return (JSON.parse(value) as { round?: { from?: unknown } | null }).round?.from === null
  } catch {
    return false
  }
}

const minutesOf = (requests: number) => Math.max(1, Math.round((requests * PAGE_MS) / 60_000))

const choose = (profile: string, repository: string, which: "all" | "recent") =>
  `${IDENTITY.command} ${profile} repos add ${repository} --pull-requests ${which}`

/**
 * Before a repository's first code sync: how many pull requests it has, one GraphQL request, and for a large one a
 * question at the terminal whether to read them all or those of the last 90 days (owner, NEED-3012: all by default,
 * ask only when the estimate is large). Where nobody can answer it reads them all and the answer says so. The choice
 * is kept with the repository, so a first round that takes several runs asks once. A repository synced before, or one
 * whose `repos add --pull-requests` already chose, is never asked.
 */
export const firstSyncPulls = async (
  command: Command,
  options: {
    run: TrackerRun
    repos: readonly ChosenRepo[]
    graphql: ServiceApiCallWithHeaders
    budget: RunBudget
    profile: string
    env: NodeJS.ProcessEnv
  },
): Promise<PullsEstimate[]> => {
  const { run, repos, budget, profile, env } = options
  const estimates: PullsEstimate[] = []
  for (const repo of repos) {
    const saved = await run.store.sync.syncState(run.account, codeCursorName("changes", String(repo.id)))
    // A first round still walking reads on past the 90 days by itself; only a finished one starts over.
    if (repo.pulls === "widen" && firstRoundWalking(saved?.value)) saveRepoPulls(profile, env, repo.id, "all")
    if (repo.pulls || saved) continue
    if (budget.take()) break
    const { owner, repo: name } = repoPath(repo)
    let total: number
    try {
      const { body } = await repositoryRead(options.graphql)(owner, name, "pullRequests(first: 1) { totalCount }")
      total = Number((body.pullRequests as { totalCount?: unknown } | undefined)?.totalCount ?? 0)
    } catch {
      // No count is no reason to hold the sync back: it reads them all, as with no question, and names any refusal.
      continue
    }
    const requests = Math.ceil(total / PULLS_PER_PAGE)
    // A whole run's limit, not what this one has left after the issues and READMEs: the next run starts fresh.
    const limit = budget.limit === null ? null : Math.max(1, budget.limit)
    const large = limit === null ? requests * PAGE_MS > LARGE_MS : requests > limit
    if (!large) {
      saveRepoPulls(profile, env, repo.id, "all")
      continue
    }
    const minutes = minutesOf(requests)
    const runs = limit === null ? null : Math.ceil(requests / limit)
    const yes = await yesOrNo(
      command,
      `${repo.name} has about ${total} pull requests: reading them all takes about ${requests} requests and ` +
        `${minutes} min${runs && runs > 1 ? ` over about ${runs} runs of sync` : ""}. Read them all? With no, the ` +
        `sync reads those updated in the last 90 days, and ${choose(profile, repo.name, "all")} reads the rest later. [Y/n] `,
    )
    const read = yes === false ? "recent" : "all"
    saveRepoPulls(profile, env, repo.id, read)
    estimates.push({
      repository: repo.name,
      pull_requests: total,
      requests,
      minutes,
      runs,
      read,
      asked: yes !== undefined,
    })
  }
  return estimates
}

/** The line a sync prints for each large first read it did not ask about, so the default is never silent. */
export const estimateLine = (profile: string, one: PullsEstimate) =>
  `${one.repository}: about ${one.pull_requests} pull requests, about ${one.requests} requests and ${one.minutes} min` +
  `${one.runs && one.runs > 1 ? ` over about ${one.runs} runs` : ""}; reading them all ` +
  `(to stop at the last 90 days: ${choose(profile, one.repository, "recent")})`
