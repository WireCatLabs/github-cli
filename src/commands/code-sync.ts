import { isCliError } from "@wirecat/cli-base"
import type { CodeSyncReport, ServiceApiCallWithHeaders, TrackerRun } from "@wirecat/cli-core"
import { snakeKeys, syncCode } from "@wirecat/cli-core"
import type { DocumentSyncOutcome, DocumentSyncStep } from "@wirecat/cli-core/documents"
import type { Command } from "commander"
import { contextOf, nowOf, perMinuteOf } from "../context.js"
import { githubCodeSource } from "../github/code-source.js"
import { IDENTITY } from "../identity.js"
import { chosenRepos, saveRepoPulls } from "../repos.js"
import type { SyncReads } from "./api.js"
import { codeProgress } from "./code-progress.js"
import { estimateLine, firstSyncPulls } from "./first-sync.js"

type Issue = NonNullable<DocumentSyncOutcome["meta"]["issues"]>[number]

// A spent limit or a refused sign-in fails the code's requests too, each after its own wait.
const STOPS_EVERY_PART = new Set(["rate_limited", "authentication_error"])

/**
 * The documents' own step for "the same sync again": cli-core's `sync` turns it into its one `next` with the run's
 * `--max-pages` and `--timeout` (WC-LIFE-16), so a run whose code part alone stopped says how to go on too.
 */
const resume = (why: string): DocumentSyncOutcome["next"][number] => ({
  kind: "command",
  step: "sync.run",
  command: "sync",
  args: {},
  why: `the code sync stopped at ${why}; running sync again goes on from there`,
  safe_to_auto_execute: true,
})

/** The same `sync` with the run's own limits, as cli-core writes its `next` line, for a person reading stderr. */
const againLine = (command: Command, profile: string) => {
  const { maxPages, timeout } = command.optsWithGlobals<{ maxPages?: unknown; timeout?: unknown }>()
  return [
    `${IDENTITY.command} ${profile} sync`,
    ...(maxPages === undefined ? [] : [`--max-pages ${maxPages}`]),
    ...(timeout === undefined ? [] : [`--timeout ${timeout}`]),
  ].join(" ")
}

/**
 * What a code sync its budget or deadline stopped left for the next run, per repository: the queued reads (a pull
 * request's parts, a commit walk, a commit's files) beside the rounds, which go on where they stopped. A run that
 * moved nothing offers no step, so an agent cannot loop on it (WC-LIFE-16).
 */
const stopped = (report: CodeSyncReport, profile: string, env: NodeJS.ProcessEnv) => {
  if (!report.stopped || report.stopped === "cancelled" || report.progress.steps === 0) return undefined
  const names = new Map(chosenRepos(profile, env).map((repo) => [String(repo.id), repo.name]))
  const unfinished = report.repositories
    .filter((one) => (one.progress.remaining ?? 0) > 0 || !one.backfillDone)
    .map((one) => ({ repository: names.get(one.repository) ?? one.repository, queued: one.progress.remaining ?? 0 }))
  const queued = unfinished.reduce((sum, one) => sum + one.queued, 0)
  const why = report.stopped === "requests" ? "its request budget" : "its deadline"
  const each = unfinished.map((one) => `${one.repository} ${one.queued}`).join(", ")
  return {
    why,
    left: { queued, repositories: unfinished },
    line:
      `the code sync stopped at ${why} with ${queued} queued ${queued === 1 ? "read" : "reads"} left` +
      `${each ? ` (${each})` : ""}, and its rounds go on where they stopped`,
  }
}

/**
 * The documents step of `sync`, then the code domain's (pull requests, their files, commits, reviews and comments,
 * branches, tags, commits walked from their heads and releases) within the same budget. cli-core's
 * `addTrackerCommands` has no code step yet (cli-core#3586), so the code report rides on the documents answer as
 * `code`, and a code failure is named in `meta.issues` with `source` `code` while the rest of the answer stands.
 */
export const withCodeSync =
  (
    documents: DocumentSyncStep,
    gthb: {
      open: (command: Command, access: { readOnly: boolean }) => Promise<TrackerRun>
      reads: (command: Command) => SyncReads
      graphql: (command: Command) => ServiceApiCallWithHeaders
    },
  ): DocumentSyncStep =>
  async (command, args) => {
    const { env, profile, environment, settings } = contextOf(command)
    const { signal } = environment
    const { allowDeletions } = command.opts<{ allowDeletions?: number }>()
    const codeSync = async () => {
      const run = await gthb.open(command, { readOnly: false })
      const reads = gthb.reads(command)
      const graphql = gthb.graphql(command)
      try {
        const { estimates, plans } = await firstSyncPulls(command, {
          run,
          repos: chosenRepos(profile, env),
          graphql,
          budget: args.budget,
          profile,
          env,
          now: nowOf(command),
        })
        const progress = codeProgress(run, plans, profile, perMinuteOf(settings))
        await progress.start(new Set(estimates.map((one) => one.repository)))
        const report = await syncCode(
          progress.watched(
            githubCodeSource({
              repos: chosenRepos(profile, env),
              call: progress.counted(reads.call.withHeaders),
              repository: reads.repository,
              graphql: progress.counted(graphql),
              widened: (repo) => saveRepoPulls(profile, env, repo.id, "all"),
              now: nowOf(command),
            }),
          ),
          run.store,
          run.account,
          {
            budget: args.budget,
            // The same clock as the commit count before it, so both see one floor.
            now: nowOf(command)(),
            ...(args.rescan ? { rescan: true } : {}),
            ...(allowDeletions ? { allowDeletions } : {}),
            ...(signal ? { signal } : {}),
          },
        ).finally(progress.end)
        return { report, estimates }
      } finally {
        await run.close?.()
      }
    }

    let outcome: DocumentSyncOutcome
    try {
      outcome = await documents(command, args)
    } catch (error) {
      // The READMEs failing is no reason to leave the code unread. The documents' failure is still the answer, as
      // cli-core tells a failed part; what the code sync saved is in the store for the next run's report.
      if (!isCliError(error) || signal?.aborted || STOPS_EVERY_PART.has(error.code)) throw error
      await codeSync().catch((failed: unknown) => {
        if (!isCliError(failed)) throw failed
      })
      throw error
    }

    const issues: Issue[] = [...(outcome.meta.issues ?? [])]
    let complete = outcome.meta.complete !== false
    let code: unknown
    const next = [...outcome.next]
    const diagnostics = [...outcome.diagnostics]
    try {
      const { report, estimates } = await codeSync()
      if (!report.complete) complete = false
      const stop = stopped(report, profile, env)
      // syncCode's report is TypeScript's camelCase; every other key of `sync`'s answer is snake_case.
      code = snakeKeys({
        ...report,
        ...(stop ? { left: stop.left } : {}),
        ...(estimates.length ? { estimates } : {}),
      })
      for (const one of estimates) if (!one.asked) diagnostics.push(`${estimateLine(profile, one)}\n`)
      if (stop) {
        diagnostics.push(`${stop.line}; to go on, run ${againLine(command, profile)}\n`)
        if (!next.some(({ step }) => step === "sync.run")) next.push(resume(stop.why))
      }
    } catch (error) {
      // A failure that is not GitHub's or the store's is a bug, and reads as one rather than as a provider's.
      if (!isCliError(error)) throw error
      complete = false
      code = { error: error.message }
      issues.push({
        code: error.code,
        reason: (typeof error.details.reason === "string" && error.details.reason) || "code.sync",
        source: "code",
      })
    }
    return {
      ...outcome,
      next,
      diagnostics,
      item: { ...outcome.item, code } as unknown as DocumentSyncOutcome["item"],
      meta: {
        ...outcome.meta,
        ...(complete ? {} : { complete: false as const }),
        ...(issues.length > 0 ? { issues } : {}),
      },
    }
  }
