import { CliError } from "@wirecat/cli-base"
import {
  addCodeCommands,
  addTrackerCommands,
  CODE_WRITES,
  type CodeRun,
  type MessageStore,
  openAppStore,
  openCrmStore,
  outputFor,
  type TrackerRun,
} from "@wirecat/cli-core"
import { Command } from "commander"
import { accountOf } from "../account.js"
import { configuration } from "../config.js"
import { contextOf, nowOf } from "../context.js"
import { githubCodeWriter } from "../github/code-writer.js"
import { PROVIDER } from "../github/http.js"
import { githubSource } from "../github/source.js"
import { GITHUB_WRITES, githubWriter } from "../github/writer.js"
import { IDENTITY } from "../identity.js"
import { chosenRepos, everChosen } from "../repos.js"
import { githubCall, githubGraphql, githubSend, syncReads } from "./api.js"
import { withCodeSync } from "./code-sync.js"
import { contextCommand } from "./context.js"
import { githubDocuments, PROVIDER_ENTRY } from "./documents.js"
import { addProjectCommands } from "./projects.js"
import { withProjectsSync } from "./projects-sync.js"

const levels = (invoked: Command) => ({
  app: IDENTITY,
  env: contextOf(invoked).env,
  // gthb's own level for each write: cli-core builds the pull request writes in at `deny`.
  settings: () => ({
    ...contextOf(invoked).settings,
    permissionDefaults: configuration.permissions?.defaults ?? {},
  }),
})

const openStore = (env: NodeJS.ProcessEnv, { readOnly = false } = {}): Promise<MessageStore> =>
  openAppStore(env, { app: IDENTITY, provider: PROVIDER_ENTRY, readOnly })

export const openTracker = async (
  command: Command,
  { readOnly }: { readOnly: boolean },
): Promise<TrackerRun & CodeRun> => {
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
          { reason: "repos.none" },
        )
      const reads = syncReads(command)
      return githubSource({
        repos: chosenRepos(profile, env),
        call: reads.call.withHeaders,
        repository: reads.repository,
        now: nowOf(command),
        authors: (users) => store.tracker.save(account, "user", users, nowOf(command)()),
      })
    },
    writes: (invoked) => ({
      writer: githubWriter({
        repos: chosenRepos(profile, env),
        store,
        account,
        send: githubSend(invoked),
        read: githubCall(invoked),
        now: nowOf(invoked),
        warn: outputFor(invoked).renderer.warn,
      }),
      ...levels(invoked),
    }),
    codeWrites: (invoked) => ({
      writer: githubCodeWriter({
        repos: chosenRepos(profile, env),
        send: githubSend(invoked),
        read: githubCall(invoked),
      }),
      ...levels(invoked),
    }),
    close: () => store.close(),
  }
}

/**
 * cli-core's tracker commands over the chosen repositories (`sync`, `issues list|show|search`, the lists) and its
 * documents commands over their READMEs; the one `sync` then reads the READMEs and the code domain after the issues.
 * `pulls list|search|show`, `commits list` and `releases list` read the synced pull requests, reviews, comments,
 * commits and releases from the store.
 */
export const trackerCommands = (): Command[] => {
  const library = githubDocuments()
  const holder = new Command(IDENTITY.command)
  addTrackerCommands(holder, {
    app: IDENTITY,
    open: openTracker,
    writes: GITHUB_WRITES,
    documents: withProjectsSync(
      withCodeSync(library.sync, {
        open: openTracker,
        reads: syncReads,
        graphql: (command) => githubGraphql(command).withHeaders,
      }),
      { open: openTracker, reads: syncReads },
    ),
    // A second list of repositories would answer from the synced teams, which lag behind what the owner chose.
    words: {
      team: { one: "repository", many: "repos", list: false, field: "repo", example: "octo-org/app" },
      sprint: { one: "milestone", many: "milestones", field: "milestone" },
    },
    changes: { one: "pull request", many: "pulls" },
  })
  holder.commands.find((one) => one.name() === "issues")?.addCommand(contextCommand(openTracker))
  const projects = holder.commands.find((one) => one.name() === "projects")
  if (projects) addProjectCommands(projects, openTracker)
  addCodeCommands(holder, {
    app: IDENTITY,
    open: openTracker,
    words: { one: "pull request", many: "pulls" },
    revisions: { one: "commit", many: "commits" },
    releases: { one: "release", many: "releases" },
    writes: CODE_WRITES,
  })
  return [...library.commands, ...holder.commands]
}
