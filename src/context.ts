import { CliError, type SleepLike } from "@wirecat/cli-base"
import {
  type BaseEnvironment,
  baseContext,
  environmentOf,
  type GlobalFlags,
  ProfileTokenStore,
  refuseOffline,
} from "@wirecat/cli-core"
import type { Command } from "commander"
import { appKeeper, appSignedIn } from "./app-sign-in.js"
import { configuration } from "./config.js"
import { IDENTITY, SERVICE } from "./identity.js"

/**
 * What a test hands `run()` beside cli-core's own: the fake service in place of the network, a clock and the wait
 * between retries (WC-ARCH-10).
 */
export interface ServiceEnvironment extends BaseEnvironment {
  fetch?: typeof fetch
  now?: () => number
  sleep?: SleepLike
}

// 5,000 requests an hour for a personal access token, shared with the owner's own `gh` and agents
// (https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api): 3,600 an hour leaves them a
// quarter, and a small burst keeps requests close to serial, as GitHub's best practices ask.
export const PACE = { perMinute: 60, burst: 5 }

/** The profile's `requests_per_minute` (`WCGTHB_REQUESTS_PER_MINUTE`), else PACE; 0 sends unpaced. */
export const perMinuteOf = (settings: { requestsPerMinute?: number }): number =>
  settings.requestsPerMinute ?? PACE.perMinute

/**
 * Settings, keyring and the run come from cli-core's `baseContext` and nowhere else: a command that resolves settings
 * on its own skips `--timeout`, the run record and the profile's permissions (WC-LIFE-5, WC-LIFE-15).
 */
export const contextOf = (command: Command) => {
  const base = baseContext(command, configuration.resolveSettings)
  return {
    ...base,
    environment: environmentOf<ServiceEnvironment>(command),
    flags: command.optsWithGlobals<GlobalFlags>(),
    profile: base.settings.profile,
    tokens: new ProfileTokenStore({
      app: IDENTITY,
      env: base.env,
      keyring: base.keyring,
      warn: base.renderer.warn,
    }),
  }
}

export const nowOf = (command: Command): (() => number) => contextOf(command).environment.now ?? Date.now

// https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github#githubs-token-formats
const FINE_GRAINED = "github_pat_"

/** A classic or OAuth token can write to every repository its user can, so gthb neither keeps nor sends one. */
export const fineGrained = (token: string): string => {
  if (token.startsWith(FINE_GRAINED)) return token
  throw new CliError(
    "validation_error",
    "this is not a fine-grained personal access token (they begin with github_pat_); a classic or OAuth token " +
      "reaches every repository you can, so gthb does not use one. Sign in with WireCat App, which reads only " +
      "the repositories you give it " +
      "(session start), or make a fine-grained token at https://github.com/settings/personal-access-tokens/new " +
      "with Issues and Pull requests read and write, and Metadata, Contents and Actions read-only",
    { reason: "session.token-kind" },
  )
}

export type SignInMethod = "app" | "token"

/**
 * How the profile signed in: `WCGTHB_TOKEN` is always a token; otherwise the app's entry, then the token's. `session
 * start` of one method forgets the other's entry, so both are there only when a run left one behind.
 */
export const methodOf = (command: Command): SignInMethod | undefined => {
  const { env, profile, tokens, keyring, renderer } = contextOf(command)
  if (env[tokens.variable] !== undefined) return "token"
  if (appSignedIn({ profile, env, keyring, warn: renderer.warn })) return "app"
  return tokens.read(profile) ? "token" : undefined
}

/** The app's sign-in for requests, refreshed when it is near its end. */
export const appTokens = (command: Command) => {
  const { env, profile, keyring, environment, renderer } = contextOf(command)
  return appKeeper({ profile, env, keyring, fetch: environment.fetch, signal: environment.signal, warn: renderer.warn })
}

// A sync asks for the token before every request; the method is read once per command, not from the keyring each time.
const methods = new WeakMap<Command, SignInMethod | undefined>()

/** The profile's token, or an authentication error that says how to sign in. Read before any request. */
export const tokenOf = async (command: Command): Promise<string> => {
  const { profile, tokens } = contextOf(command)
  refuseOffline(command, SERVICE)
  if (!methods.has(command)) methods.set(command, methodOf(command))
  if (methods.get(command) === "app") return appTokens(command).accessToken()
  return fineGrained(tokens.need(profile))
}
