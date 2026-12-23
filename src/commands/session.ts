import { CliError, CREDENTIALS_UNREACHABLE, isCliError } from "@wirecat/cli-base"
import { annotate, overrideSharedContract } from "@wirecat/cli-base/commands"
import {
  type EventSink,
  environmentOf,
  itemOf,
  LOCAL_READ,
  LOCAL_WRITE,
  listOf,
  logsInOrOut,
  manifestVerify,
  oauthSessionCommand,
  outputFor,
  ProfileTokenStore,
  profileFree,
  profilesHere,
  REMOTE_READ,
  readOnlyLockOf,
  refuseOffline,
  refuseUnderReadOnly,
  renderAnswer,
  type SignInSteps,
  tokenSessionCommand,
  writesState,
} from "@wirecat/cli-core"
import { Command, Option } from "commander"
import { ownerOf } from "../account.js"
import {
  APP_AUTHORIZATIONS_URL,
  APP_INSTALL_URL,
  APP_NAME,
  APP_PROVIDER,
  appEntry,
  appSignedIn,
  githubPreset,
} from "../app-sign-in.js"
import { API, configuration } from "../config.js"
import { appTokens, contextOf, fineGrained, methodOf, tokenOf } from "../context.js"
import { GITHUB_HOST, TOKENS_PAGE } from "../github/http.js"
import { IDENTITY } from "../identity.js"
import { chosenInstallation, installationsOf, repositoryCount } from "../installations.js"
import { githubCall, serviceFetch } from "./api.js"

const CLI = IDENTITY.command

const UNREADABLE = new Set([CREDENTIALS_UNREACHABLE, "oauth.not-saved", "oauth.invalid", "session.unreadable"])

const GUIDE = `## Make a GitHub token

1. Open [Fine-grained personal access tokens](https://github.com/settings/personal-access-tokens/new).
2. **Resource owner**: the user or organization whose repositories this profile reads, the one you give as
   \`--owner\`. One profile reads one owner; make another profile for another owner.
3. **Repository access**: only the repositories you will add with \`repos add\`.
4. **Repository permissions**: **Read and write** for Issues and Pull requests, which gthb's comments, labels and
   status changes need; **Read-only** for Metadata, Contents and Actions. Nothing else. Read-only Issues and Pull
   requests make a token that only reads.
5. Generate the token and paste it here.`

const verified = manifestVerify({
  manifest: API.manifest,
  service: API.service,
  verify: { operation: "users/get-authenticated", id: "id", name: "login" },
  fetch: (command) => serviceFetch(contextOf(command).environment),
})

/**
 * `GET /user` answers for any fine-grained token, but an organization's token policy (a maximum lifetime, an approval)
 * refuses the token on every one of its repositories. One page of one repository of the owner shows that refusal at
 * sign-in rather than at the first sync. A user's name answers 404 there, and a user has no such policy.
 */
export const checkOwnerReach = async (command: Command, token: string, owner: string, login: string) => {
  if (owner.toLowerCase() === login.toLowerCase()) return
  const call = githubCall(command, undefined, () => token)
  try {
    await call("repos/list-for-org", { path: { org: owner }, query: { per_page: "1" }, headers: {}, fields: {} })
  } catch (error) {
    if (isCliError(error) && error.code === "not_found") return
    if (isCliError(error) && error.code === "permission_error")
      throw new CliError("permission_error", `${owner} cannot be read with this token: ${error.message}`, error.details)
    throw error
  }
}

const loginOf = (account: Readonly<Record<string, unknown>>) =>
  typeof account.name === "string" ? account.name : String(account.login ?? "")

const named = (owner: string | undefined) => owner?.trim() || undefined

/**
 * Whose the app's token is and which owner the profile reads. The account is `github.com/<user id>/<owner>`, as a
 * token's sign-in keeps it, so a profile that moves from a token to the app stays the same account.
 */
const appVerify = async (command: Command, token: string, events: EventSink, owner: string | undefined) => {
  const { account } = await verified(command, token, events, undefined)
  const installation = chosenInstallation(await installationsOf(command, token), owner, contextOf(command).profile)
  const repositories = await repositoryCount(command, token, installation)
  return {
    id: `${GITHUB_HOST}/${account.id}/${installation.owner.toLowerCase()}`,
    account: {
      ...account,
      method: "app",
      owner: installation.owner,
      repositories,
      repository_selection: installation.selection,
      configure_url: installation.configureUrl,
      can_write: installation.canWrite,
      ...(installation.canWrite ? {} : { grant_write_at: installation.configureUrl }),
    },
  }
}

/**
 * A fine-grained token's permissions are not readable through the API, so whether it writes is unknown until a write;
 * the owner sets Issues and Pull requests: Read and write on the token's page (WC-PERM-25).
 */
const TOKEN_WRITE = { can_write: null, grant_write_at: TOKENS_PAGE }

/**
 * WireCat's own write switches (`writes`, `writes.all`) or this run's read-only lock, apart from the sign-in
 * (WC-PERM-24); when a switch is off, the line the owner runs to turn it on.
 */
const writesOf = (command: Command) => {
  const { env } = contextOf(command)
  const state = writesState(IDENTITY, env)
  if (readOnlyLockOf(IDENTITY, env)) return { writes: "off" }
  return state.on ? { writes: "on" } : { writes: "off", ...(state.fix ? { writes_fix: state.fix } : {}) }
}

const tokenVerify = async (
  command: Command,
  token: string,
  events: EventSink,
  site: string | undefined,
  owner: string | undefined,
) => {
  const account = await verified(command, fineGrained(token), events, site)
  if (owner) await checkOwnerReach(command, fineGrained(token), owner, loginOf(account.account))
  return { ...account, id: `${GITHUB_HOST}/${account.id}` }
}

/**
 * `doctor --online` for the profile it names: whose the sign-in is, and whether the owner's repositories answer it,
 * as `session status --check` asks. cli-core hands `online` only the environment, so the command is the doctor's own.
 */
export const onlineCheck = async (command: Command): Promise<{ ok: boolean } & Record<string, unknown>> => {
  let token: string
  try {
    token = await tokenOf(command)
  } catch (error) {
    // doctor without a profile checks this computer and the version only: there is no sign-in to ask about.
    if (isCliError(error) && error.details.reason === "profile.missing") return { ok: true }
    throw error
  }
  const owner = ownerOf(command)
  if (methodOf(command) === "app") {
    const { account } = await appVerify(command, token, () => undefined, owner)
    const { can_write, grant_write_at } = account
    return {
      ok: true,
      method: "app",
      account: loginOf(account),
      owner,
      repositories: account.repositories,
      can_write,
      ...(grant_write_at ? { grant_write_at } : {}),
      ...writesOf(command),
    }
  }
  const { account } = await verified(command, token, () => undefined, undefined)
  const login = loginOf(account)
  await checkOwnerReach(command, token, owner, login)
  return { ok: true, method: "token", account: login, owner, ...TOKEN_WRITE, ...writesOf(command) }
}

/**
 * Printed before the code at a terminal: the app reads only owners it is installed on, and installing is the
 * owner's step. Under --json the refusal after the code carries `install_url` instead, for a window to show.
 */
const installHint = (command: Command, steps: SignInSteps | undefined) => {
  if (!steps || steps.json) return
  outputFor(command).streams.diagnostic(
    `${APP_NAME} reads only where it is installed. Not installed yet? Install it first: ${APP_INSTALL_URL}\n`,
  )
}

/** One sign-in per profile: the method just kept replaces the other's entry on this computer. */
const forgetToken = (command: Command) => {
  const { profile, tokens } = contextOf(command)
  tokens.remove(profile)
}

const forgetApp = (command: Command) => {
  const { env, profile, keyring, renderer } = contextOf(command)
  const where = { profile, env, keyring, warn: renderer.warn }
  if (appSignedIn(where)) appEntry(where).remove()
}

const appStart = () => {
  const session = oauthSessionCommand({
    app: IDENTITY,
    resolveSettings: configuration.resolveSettings,
    providerId: APP_PROVIDER,
    service: "GitHub",
    signIn: "device",
    startOptions: [
      new Option("--owner <name>", `the user or organization to read, when ${APP_NAME} is installed on several`),
      new Option("--client-id <id>", "your own GitHub App's client ID, used instead of WireCat App"),
    ],
    preset: (command, steps) => {
      installHint(command, steps)
      return githubPreset(contextOf(command).env, command.opts<{ clientId?: string }>().clientId)
    },
    verify: (command, token, events) =>
      appVerify(command, token, events, named(command.opts<{ owner?: string }>().owner)),
    afterSignIn: (command) => forgetToken(command),
  })
  const start = session.commands.find((one) => one.name() === "start")
  if (!start) throw new Error("cli-core's session has no start")
  return start
}

const tokenStart = () => {
  const session = tokenSessionCommand({
    app: IDENTITY,
    service: API.service,
    resolveSettings: configuration.resolveSettings,
    token: "fine-grained personal access token",
    about: "A fine-grained token for one owner's chosen repositories; --owner names that owner.",
    owner: { example: "octo-org" },
    guide: GUIDE,
    endNote: `Delete or shorten it at ${TOKENS_PAGE}`,
    // Only its start is mounted: gthb's own `status --check` verifies a token with the owner it kept.
    verify: (command, token, events, site) =>
      tokenVerify(command, token, events, site, named(command.opts<{ owner?: string }>().owner)),
  })
  const start = session.commands.find((one) => one.name() === "start")
  if (!start) throw new Error("cli-core's session has no start")
  return overrideSharedContract(
    start,
    "gthb signs in through WireCat App by default; a fine-grained token is the second way, `session start token` (#38)",
    (one) => {
      annotate(one, {
        examples: [
          `${CLI} personal session start token --owner octo-org`,
          `${CLI} personal session start token --owner octo-org --credential-storage file`,
        ],
      })
        .name("token")
        .summary("sign in with a fine-grained personal access token instead of the app")
        .hook("postAction", (command) => forgetApp(command))
    },
  )
}

const answer = (command: Command, item: Record<string, unknown>) =>
  renderAnswer(command, outputFor(command), itemOf(item))

const statusCommand = () =>
  annotate(new Command("status"), {
    effects: REMOTE_READ,
    // Sign-in upkeep, as cli-core's own session commands: not a tool for an agent.
    mcp: false,
    examples: [`${CLI} personal session status`, `${CLI} personal session status --check --json`],
  })
    .summary("show this profile's sign-in; tokens are never printed")
    .description(
      "show how this profile signed in (WireCat App or a token), the owner it reads, when the sign-in ends and " +
        "whether WireCat writes are on, never a token; --check asks GitHub whose it is, how many repositories it " +
        "reads and whether the app may write",
    )
    .option("--check", "ask GitHub whether the sign-in still works, and whose it is")
    .action(async function (this: Command, args: { check?: boolean }) {
      const { env, profile, tokens, keyring, renderer, run } = contextOf(this)
      const method = methodOf(this)
      if (!method) return answer(this, { profile, method: null, state: "missing", verified: false })
      if (method === "app") {
        const saved = appEntry({ profile, env, keyring, warn: renderer.warn }).read()
        const { expiresAt, refreshExpiresAt } = saved?.tokens ?? {}
        const state = {
          profile,
          method,
          state: "saved",
          owner: ownerOf(this),
          // The access token's end, which a refresh moves on; the sign-in itself ends at refresh_expires_at.
          expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
          refresh_expires_at: refreshExpiresAt ? new Date(refreshExpiresAt).toISOString() : null,
          ...writesOf(this),
        }
        // Only GitHub knows what the owner gave the app, so whether it writes waits for --check.
        if (!args.check) return answer(this, { ...state, can_write: null, verified: false })
        refuseOffline(this, API.service)
        const { account } = await run(async (events) =>
          appVerify(this, await appTokens(this).accessToken(), events, state.owner),
        )
        return answer(this, { ...account, ...state, owner: account.owner, verified: true })
      }
      const saved = tokens.read(profile)
      const state = {
        profile,
        method,
        state: "saved",
        token_from: saved?.source ?? null,
        owner: tokens.readWith(profile, "owner")?.secret ?? null,
        ...TOKEN_WRITE,
        ...writesOf(this),
      }
      if (!args.check) return answer(this, { ...state, verified: false })
      refuseOffline(this, API.service)
      const { account } = await run(async (events) =>
        tokenVerify(this, await tokenOf(this), events, undefined, ownerOf(this)),
      )
      answer(this, { ...state, verified: true, ...account })
    })

const endCommand = () =>
  logsInOrOut(
    annotate(new Command("end"), {
      effects: LOCAL_WRITE,
      mcp: false,
      examples: [`${CLI} personal session end`],
    }),
  )
    .summary("sign this profile out on this computer")
    .description(
      "forget this profile's sign-in on this computer. On GitHub it stays until you revoke it: WireCat App at " +
        `${APP_AUTHORIZATIONS_URL} (uninstall it from the owner's Applications settings), a token at ${TOKENS_PAGE}`,
    )
    .action(async function (this: Command) {
      refuseUnderReadOnly(this, "session end")
      const { env, profile, tokens, keyring, renderer } = contextOf(this)
      const app = appSignedIn({ profile, env, keyring, warn: renderer.warn })
        ? (await appTokens(this).signOut()).removed
        : []
      // With no app sign-in to forget, a keyring that does not answer may still hold the token, and `end` says so.
      const token = app.length > 0 ? tokens.remove(profile) : tokens.end(profile)
      const removed = [...new Set([...app, ...token])]
      answer(this, { profile, ended: removed.length > 0, removed, revoke_url: APP_AUTHORIZATIONS_URL })
    })

const listCommand = () =>
  profileFree(
    annotate(new Command("list"), {
      effects: LOCAL_READ,
      mcp: false,
      examples: [`${CLI} session list`, `${CLI} session list --json`],
    }),
  )
    .summary("list the profiles here and whether each is signed in")
    .description("list the profiles on this computer, whether each is signed in and how; picks none")
    .action(function (this: Command) {
      const environment = environmentOf(this)
      const env = environment.env ?? process.env
      const { warn } = outputFor(this).renderer
      const tokens = new ProfileTokenStore({ app: IDENTITY, env, keyring: environment.keyring, warn })
      const warned = new Set<string>()
      const configured = configuration.configuredProfiles({ env, needsProfile: false })
      const items = profilesHere(IDENTITY, configured, env).map((profile) => {
        try {
          const app = appSignedIn({ profile, env, keyring: environment.keyring, warn })
          const method = app ? "app" : tokens.read(profile) ? "token" : null
          return { profile, signed_in: method !== null, state: method ? "saved" : "missing", method }
        } catch (error) {
          // A keyring this run cannot reach, or a broken entry, must not hide the other profiles (WC-ACCT-12).
          if (!isCliError(error) || !UNREADABLE.has(String(error.details.reason))) throw error
          if (!warned.has(error.message)) warn(error.message)
          warned.add(error.message)
          return { profile, signed_in: null, state: "unknown", method: null }
        }
      })
      renderAnswer(
        this,
        outputFor(this),
        listOf("session list", { items, limit: Math.max(1, items.length), has_more: false }),
      )
    })

/**
 * `session start | status | end | list` (WC-ACCT-12). `session start` signs in through WireCat App with a code on
 * GitHub's page (cli-core's device flow); `session start token` keeps a fine-grained token instead. Either way the
 * account is the host, the user's id and the owner the profile reads.
 */
export const sessionCommand = (): Command => {
  const start = overrideSharedContract(
    appStart(),
    "the fine-grained token stays as the second way to sign in, `session start token` (#38)",
    (one) => {
      // `start token --owner x`: the options after `token` are the token's, not the app's start's.
      one.enablePositionalOptions().addCommand(tokenStart())
    },
  )
  return annotate(new Command("session"), { effects: LOCAL_READ })
    .description("sign in to GitHub through WireCat App or with a token, and manage the sign-in")
    .addCommand(start)
    .addCommand(statusCommand())
    .addCommand(endCommand())
    .addCommand(listCommand())
}
