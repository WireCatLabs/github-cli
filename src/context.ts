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
      "can write to every repository you can, so gthb does not use one. Make a fine-grained token at " +
      "https://github.com/settings/personal-access-tokens/new with Metadata, Issues, Pull requests and Contents, " +
      "all read-only",
    { reason: "session.token-kind" },
  )
}

/** The profile's saved token, or an authentication error that says how to sign in. Read before any request. */
export const tokenOf = (command: Command): string => {
  const { profile, tokens } = contextOf(command)
  refuseOffline(command, SERVICE)
  return fineGrained(tokens.need(profile))
}
