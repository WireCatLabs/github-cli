import { isCliError } from "@wirecat/cli-base"
import { snakeKeys, type TrackerRun } from "@wirecat/cli-core"
import type { DocumentSyncOutcome, DocumentSyncStep } from "@wirecat/cli-core/documents"
import type { Command } from "commander"
import { contextOf, nowOf } from "../context.js"
import { syncProjects } from "../github/projects.js"
import { chosenRepos } from "../repos.js"
import type { SyncReads } from "./api.js"

type Issue = NonNullable<DocumentSyncOutcome["meta"]["issues"]>[number]

/**
 * After the issues, the READMEs and the code: the Projects v2 of the organizations that own the chosen repositories,
 * with their fields and items, within the same budget. The report rides on the answer as `projects`. An organization
 * that refused its projects is named in `meta.issues` with the fix, as a tracker kind the sign-in could not read is;
 * a personal account's projects are out of every sign-in's reach, said once in `projects.personal`, not an issue.
 */
export const withProjectsSync =
  (
    step: DocumentSyncStep,
    gthb: {
      open: (command: Command, access: { readOnly: boolean }) => Promise<TrackerRun>
      reads: (command: Command) => SyncReads
    },
  ): DocumentSyncStep =>
  async (command, args) => {
    const outcome = await step(command, args)
    const { env, profile, environment } = contextOf(command)
    if (environment.signal?.aborted) return outcome
    const repos = chosenRepos(profile, env)
    if (!repos.length) return outcome
    const issues: Issue[] = [...(outcome.meta.issues ?? [])]
    const diagnostics = [...outcome.diagnostics]
    let complete = outcome.meta.complete !== false
    let projects: unknown
    const run = await gthb.open(command, { readOnly: false })
    try {
      const reads = gthb.reads(command)
      const report = await syncProjects({
        call: reads.call.withHeaders,
        store: run.store,
        account: run.account,
        repos,
        ownerType: async (repo) => {
          const owner = (await reads.repository(repo)).owner as { type?: unknown } | undefined
          return typeof owner?.type === "string" ? owner.type : undefined
        },
        budget: args.budget,
        now: nowOf(command)(),
      })
      projects = snakeKeys(report)
      for (const one of report.organizations)
        if (one.refused) {
          complete = false
          issues.push({ code: "permission_error", reason: "projects.refused", source: "projects" })
          diagnostics.push(`${one.refused.message}; ${one.refused.fix}\n`)
        }
      for (const one of report.personal) diagnostics.push(`projects: ${one.why}\n`)
      if (report.unknown.length) {
        complete = false
        issues.push({ code: "invalid_response", reason: "projects.owner-unknown", source: "projects" })
        diagnostics.push(
          `projects: GitHub did not say whether ${report.unknown.join(", ")} is an organization; sync again\n`,
        )
      }
      if (report.stopped) complete = false
    } catch (error) {
      if (!isCliError(error)) throw error
      complete = false
      projects = { error: error.message }
      issues.push({
        code: error.code,
        reason: (typeof error.details.reason === "string" && error.details.reason) || "projects.sync",
        source: "projects",
      })
    } finally {
      await run.close?.()
    }
    return {
      ...outcome,
      diagnostics,
      item: { ...outcome.item, projects } as unknown as DocumentSyncOutcome["item"],
      meta: {
        ...outcome.meta,
        ...(complete ? {} : { complete: false as const }),
        ...(issues.length > 0 ? { issues } : {}),
      },
    }
  }
