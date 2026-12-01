import { isCliError } from "@wirecat/cli-base"
import type { ServiceApiCallWithHeaders, TrackerRun } from "@wirecat/cli-core"
import { syncCode } from "@wirecat/cli-core"
import type { DocumentSyncOutcome, DocumentSyncStep } from "@wirecat/cli-core/documents"
import type { Command } from "commander"
import { contextOf } from "../context.js"
import { githubCodeSource } from "../github/code-source.js"
import { chosenRepos } from "../repos.js"

type Issue = NonNullable<DocumentSyncOutcome["meta"]["issues"]>[number]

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
    },
  ): DocumentSyncStep =>
  async (command, args) => {
    const outcome = await documents(command, args)
    const { env, profile } = contextOf(command)
    const issues: Issue[] = [...(outcome.meta.issues ?? [])]
    let complete = outcome.meta.complete !== false
    let code: unknown
    try {
      const run = await gthb.open(command, { readOnly: false })
      try {
        const report = await syncCode(
          githubCodeSource({ repos: chosenRepos(profile, env), call: gthb.call(command) }),
          run.store,
          run.account,
          { budget: args.budget, ...(args.rescan ? { rescan: true } : {}) },
        )
        if (!report.complete) complete = false
        code = report
      } finally {
        await run.close?.()
      }
    } catch (error) {
      complete = false
      const message = error instanceof Error ? error.message : String(error)
      code = { error: message }
      issues.push({
        code: isCliError(error) ? error.code : "provider_error",
        reason: (isCliError(error) && typeof error.details.reason === "string" && error.details.reason) || "code.sync",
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
