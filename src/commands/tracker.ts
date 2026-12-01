import { CliError } from "@wirecat/cli-base"
import { addTrackerCommands, type MessageStore, openCrmStore, serviceApiCall, type TrackerRun } from "@wirecat/cli-core"
import { Command } from "commander"
import { accountOf } from "../account.js"
import { API } from "../config.js"
import { contextOf, tokenOf } from "../context.js"
import { githubSource, PROVIDER } from "../github/source.js"
import { IDENTITY } from "../identity.js"
import { chosenRepos, everChosen } from "../repos.js"
import { API_OPTIONS } from "./api.js"
import { withCodeSync } from "./code-sync.js"
import { contextCommand } from "./context.js"
import { githubDocuments } from "./documents.js"

// cli-core seeds github as a tracker and documents provider in its registry, so the store gets no entry from here.
const openStore = async (env: NodeJS.ProcessEnv, { readOnly = false } = {}): Promise<MessageStore> => {
  const { ensureSqlite } = await import("@wirecat/cli-core/start")
  await ensureSqlite()
  const { openStore: open, storePath } = await import("@wirecat/cli-core")
  return open({
    path: storePath(env),
    env,
    command: IDENTITY.command,
    version: IDENTITY.version,
    ...(readOnly ? { readOnly } : {}),
  })
}

/** GitHub's REST API with the profile's token, answers whole with their headers, as the sources read them. */
export const callOf = (command: Command) =>
  serviceApiCall({
    manifest: API.manifest,
    service: API.service,
    fetch: API_OPTIONS.fetch(command),
    token: () => tokenOf(command),
    headers: API_OPTIONS.headers,
    failure: API_OPTIONS.failure,
  }).withHeaders

export const openTracker = async (command: Command, { readOnly }: { readOnly: boolean }): Promise<TrackerRun> => {
  const { env, profile } = contextOf(command)
  const { store, account } = await openCrmStore({
    app: IDENTITY,
    env,
    profile,
    readOnly,
    provider: PROVIDER,
    open: openStore,
    account: () => accountOf(command),
  })
  return {
    account,
    store,
    source: () => {
      if (!everChosen(profile, env))
        throw new CliError(
          "configuration_error",
          `${profile} copies no repository yet; run ${IDENTITY.command} ${profile} repos add <owner/name>`,
        )
      return githubSource({ repos: chosenRepos(profile, env), call: callOf(command) })
    },
    close: () => store.close(),
  }
}

/**
 * cli-core's tracker commands over the chosen repositories (`sync`, `issues list|show|search`, the lists) and its
 * documents commands over their READMEs; the one `sync` then reads the READMEs and the code domain after the issues.
 */
export const trackerCommands = (): Command[] => {
  const library = githubDocuments()
  const holder = new Command(IDENTITY.command)
  addTrackerCommands(holder, {
    app: IDENTITY,
    open: openTracker,
    documents: withCodeSync(library.sync, { open: openTracker, call: callOf }),
    // gthb's own `repos list` lists the chosen repositories, with their clones.
    words: {
      team: { one: "repository", many: "repos", list: false },
      sprint: { one: "milestone", many: "milestones" },
    },
  })
  holder.commands.find((one) => one.name() === "issues")?.addCommand(contextCommand(openTracker))
  return [...library.commands, ...holder.commands]
}
