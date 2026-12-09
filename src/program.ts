import { join } from "node:path"
import { resolvePaths } from "@wirecat/cli-base"
import {
  appDoctorCommand,
  appMcpCommand,
  appUpdate,
  commandsCommand,
  configCommand,
  createProgram as createSharedProgram,
  type FirstScreen,
  lazyCommand,
  outputFor,
  ProfileTokenStore,
  type ProgramDefinition,
  type ProgramOptions,
  type RunOptions,
  run as runShared,
  runsCommand,
  serviceApiPaths,
  skillCommand,
  upgradeCommand,
} from "@wirecat/cli-core"
import type { Command } from "commander"
import { appSignedIn, githubClientReport } from "./app-sign-in.js"
import { accountCommand } from "./commands/account.js"
import { API_OPTIONS, apiCommand } from "./commands/api.js"
import { graphqlCommand } from "./commands/graphql.js"
import { peopleCommand } from "./commands/people.js"
import { reposCommand } from "./commands/repos.js"
import { onlineCheck, sessionCommand } from "./commands/session.js"
import { trackerCommands } from "./commands/tracker.js"
import { configuration } from "./config.js"
import { IDENTITY, PACKAGE, SERVICE, SKILL } from "./identity.js"

const update = appUpdate({
  packageName: PACKAGE,
  command: IDENTITY.command,
  version: IDENTITY.version,
  entry: import.meta.url,
  statePath: (env) =>
    join(resolvePaths({ appName: IDENTITY.appName, prefix: IDENTITY.envPrefix, env }).state, "update-check.json"),
  // biome-ignore lint/plugin/no-own-settings: the update check runs before any command exists to give baseContext
  enabled: (env) => configuration.resolveSettings({}, { env, needsProfile: false }).updateCheck,
  offVariables: [`${IDENTITY.envPrefix}_NO_UPDATE_CHECK`],
})

const mcpCommand = () =>
  appMcpCommand(IDENTITY, configuration, {
    name: SERVICE,
    untrusted: [
      "issue titles and bodies, comments and their authors' names, which anyone who can open an issue wrote",
      "label, milestone and repository names, descriptions and topics",
      "README text, which anyone who can push to a repository wrote",
      "links in that text",
      "pull request titles and bodies, reviews, line and conversation comments, commit messages, branch and tag " +
        "names, release names and notes, which sync copies from the chosen repositories",
      "commit authors' and committers' names and e-mail addresses and the file paths a commit or pull request " +
        "changed, which whoever made the commit wrote",
      "what the api group returns from GitHub: pull request and review text, commit messages, release notes, profiles",
    ],
    permissionExample: "api.list=deny",
    skill: SKILL,
    signedIn: (profile, env, keyring) =>
      appSignedIn({ profile, env, keyring }) ||
      new ProfileTokenStore({ app: IDENTITY, env, keyring }).signedIn(profile),
  })

/** `doctor --online` also asks GitHub whether the named profile's token reads its owner, as `session status --check`. */
const doctorCommand = () => {
  // cli-core hands `online` only the environment; the command carries the profile, the keyring and a test's fake.
  const doctor: Command = appDoctorCommand(IDENTITY, configuration, {
    packageName: PACKAGE,
    online: () => onlineCheck(doctor),
    oauthClient: githubClientReport,
  })
  return doctor
}

const FIRST_SCREEN: FirstScreen = {
  can: [
    { command: "repos add octo-org/app", does: "choose a repository to copy, with its README" },
    { command: "sync", does: "copy what changed; searchable with wcat" },
    { command: "issues search <words>", does: "issues and comments by words, offline" },
    { command: "issues list assignee:none", does: "narrow by repository, state, label or milestone" },
    { command: "issues context octo-org/app#12", does: "an issue, its newest comments, relations and gaps" },
    { command: "repos show octo-org/app", does: "description, topics, default branch and README" },
    { command: "pulls search <words>", does: "synced pull requests, reviews and comments by words, offline" },
    { command: "api pulls list --owner …", does: "any other REST read, live" },
  ],
  start: "gthb personal session start",
}

export const definition = (): ProgramDefinition => ({
  app: IDENTITY,
  firstScreen: FIRST_SCREEN,
  // The daily "a newer version exists" line after a command that succeeded; <PREFIX>_NO_UPDATE_CHECK turns it off.
  update,
  // The whole object: cli-core refuses a command by its key only when it gets the permission table too.
  configuration,
  commands: () => [
    commandsCommand(IDENTITY),
    sessionCommand(),
    accountCommand(),
    // 598 commands, about 50 ms of every start: built only for a command line that names it, help and MCP.
    lazyCommand("api", {
      build: () => apiCommand().addCommand(graphqlCommand()),
      paths: () => [...serviceApiPaths(API_OPTIONS), ["api", "graphql"]],
    }),
    reposCommand(),
    peopleCommand(),
    ...trackerCommands(),
    doctorCommand(),
    skillCommand(IDENTITY, SKILL),
    mcpCommand(),
    upgradeCommand(IDENTITY, PACKAGE, (command) => ({
      ...outputFor(command),
      installer: () => update.installer({}),
      latest: () => update.latest({}),
      install: (argv) => update.runUpdate(argv, {}),
    })),
    configCommand(IDENTITY, configuration),
    runsCommand(IDENTITY),
  ],
})

export const createProgram = (options?: ProgramOptions): Command => createSharedProgram(definition(), options)

export const run = (argv: string[], options?: RunOptions): Promise<number> => runShared(argv, definition(), options)
