import { CliError } from "@wirecat/cli-base"
import {
  addTrackerCommands,
  type MessageStore,
  openCrmStore,
  recalledAccount,
  serviceApiCall,
  type TrackerRun,
} from "@wirecat/cli-core"
import { Command } from "commander"
import { API } from "../config.js"
import { contextOf, tokenOf } from "../context.js"
import { githubSource, PROVIDER } from "../github/source.js"
import { IDENTITY } from "../identity.js"
import { chosenRepos, ownerOf } from "../repos.js"
import { API_OPTIONS } from "./api.js"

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

/**
 * The account is GitHub's user and the owner whose repositories the profile reads (plan, section 4): a work profile
 * on an organization and a personal one on the same login are two accounts, so one's id pass never marks the other's
 * issues deleted.
 */
const accountOf = (command: Command) => {
  const { env, profile } = contextOf(command)
  const signed = recalledAccount(IDENTITY, PROVIDER, profile, env)
  if (!signed)
    throw new CliError(
      "authentication_error",
      `${profile} is not signed in; run ${IDENTITY.command} ${profile} session start`,
      { reason: "auth.missing" },
    )
  const owner = ownerOf(profile, env)
  if (!owner)
    throw new CliError(
      "configuration_error",
      `${profile} copies no repository yet; run ${IDENTITY.command} ${profile} repos add <owner/name>`,
    )
  return { ...signed, account: `${signed.account}/${owner.toLowerCase()}` }
}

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
    source: () =>
      githubSource({
        repos: chosenRepos(profile, env),
        call: serviceApiCall({
          manifest: API.manifest,
          service: API.service,
          fetch: API_OPTIONS.fetch(command),
          token: () => tokenOf(command),
          headers: API_OPTIONS.headers,
          failure: API_OPTIONS.failure,
        }).withHeaders,
      }),
    close: () => store.close(),
  }
}

/** cli-core's tracker commands over the chosen repositories: `sync`, `issues list|show|search` and the lists. */
export const trackerCommands = (): Command[] => {
  const holder = new Command(IDENTITY.command)
  addTrackerCommands(holder, { app: IDENTITY, open: openTracker })
  return [...holder.commands]
}
