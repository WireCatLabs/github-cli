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

/** What a test hands `run()` beside cli-core's own: the fake service in place of the network (WC-ARCH-10). */
export interface ServiceEnvironment extends BaseEnvironment {
  fetch?: typeof fetch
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

/** The profile's saved token, or an authentication error that says how to sign in. Read before any request. */
export const tokenOf = (command: Command): string => {
  const { profile, tokens } = contextOf(command)
  refuseOffline(command, SERVICE)
  return tokens.need(profile)
}
