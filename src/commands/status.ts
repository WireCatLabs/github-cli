import { annotate } from "@wirecat/cli-base/commands"
import { itemOf, LOCAL_READ, outputFor, recalledAccount, renderAnswer, trackerGapsOf } from "@wirecat/cli-core"
import { Command } from "commander"
import { contextOf } from "../context.js"
import { PROVIDER } from "../github/source.js"
import { IDENTITY } from "../identity.js"
import { chosenRepos } from "../repos.js"
import { openTracker } from "./tracker.js"

const CLI = IDENTITY.command

/**
 * What the profile copies and what its last sync could not read, from this computer alone. Later slices add each
 * stream's last sync, coverage and the rate left (plan, section 7).
 */
export const statusCommand = (): Command =>
  annotate(new Command("status"), {
    effects: LOCAL_READ,
    examples: [`${CLI} work status`, `${CLI} work status --json`],
  })
    .description("what this profile copies from GitHub and what its last sync could not read")
    .action(async function (this: Command) {
      const { env, profile } = contextOf(this)
      const repos = chosenRepos(profile, env)
      const signedIn = recalledAccount(IDENTITY, PROVIDER, profile, env) !== undefined
      let gaps: unknown[] = []
      if (signedIn && repos.length) {
        const run = await openTracker(this, { readOnly: true })
        try {
          gaps = await trackerGapsOf(run.store, run.account)
        } finally {
          await run.close?.()
        }
      }
      renderAnswer(
        this,
        outputFor(this),
        itemOf({
          profile,
          signed_in: signedIn,
          repos: repos.map((repo) => ({ id: String(repo.id), name: repo.name })),
          gaps,
        }),
      )
    })
