import { isCliError } from "@wirecat/cli-base"
import type { ServiceApiCallWithHeaders, TrackerRun } from "@wirecat/cli-core"
import { syncCode } from "@wirecat/cli-core"
import type { DocumentSyncOutcome, DocumentSyncStep } from "@wirecat/cli-core/documents"
import type { Command } from "commander"
import { contextOf, nowOf } from "../context.js"
import { githubCodeSource } from "../github/code-source.js"
import { chosenRepos } from "../repos.js"

type Issue = NonNullable<DocumentSyncOutcome["meta"]["issues"]>[number]

// A spent limit or a refused sign-in fails the code's requests too, each after its own wait.
const STOPS_EVERY_PART = new Set(["rate_limited", "authentication_error"])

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
      call: (command: Command) => ServiceApiCallWithHeaders
      graphql: (command: Command) => ServiceApiCallWithHeaders
    },
  ): DocumentSyncStep =>
  async (command, args) => {
    const { env, profile, environment } = contextOf(command)
    const { signal } = environment
    const { allowDeletions } = command.opts<{ allowDeletions?: number }>()
    const codeSync = async () => {
      const run = await gthb.open(command, { readOnly: false })
      try {
        return await syncCode(
          githubCodeSource({
            repos: chosenRepos(profile, env),
            call: gthb.call(command),
            graphql: gthb.graphql(command),
            now: nowOf(command),
          }),
          run.store,
          run.account,
          {
            budget: args.budget,
            ...(args.rescan ? { rescan: true } : {}),
            ...(allowDeletions ? { allowDeletions } : {}),
            ...(signal ? { signal } : {}),
          },
        )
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
    try {
      const report = await codeSync()
      if (!report.complete) complete = false
      code = report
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
      item: { ...outcome.item, code } as unknown as DocumentSyncOutcome["item"],
      meta: {
        ...outcome.meta,
        ...(complete ? {} : { complete: false as const }),
        ...(issues.length > 0 ? { issues } : {}),
      },
    }
  }
