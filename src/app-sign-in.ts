import {
  CliError,
  CREDENTIALS_UNREACHABLE,
  isCliError,
  isMovedRun,
  type KeyringStore,
  resolvePaths,
  systemKeyring,
} from "@wirecat/cli-base"
import {
  constants,
  constantsSchema,
  credentialStorage,
  devicePreset,
  oauthAccount,
  oauthApp,
  oauthClientReport,
  oauthKeeper,
  standardCodec,
} from "@wirecat/cli-core"
import * as v from "valibot"
import { IDENTITY } from "./identity.js"

/** The keyring account `oauth:github:<profile>` and the provider of the stored entry. */
export const APP_PROVIDER = "github"

export const APP_NAME = "WireCat App"
export const APP_INSTALL_URL = "https://github.com/apps/wirecat-app/installations/new"
export const APP_AUTHORIZATIONS_URL = "https://github.com/settings/apps/authorizations"

// https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app#using-the-device-flow-to-generate-a-user-access-token
const DEVICE_URL = "https://github.com/login/device/code"
const TOKEN_URL = "https://github.com/login/oauth/access_token"

const schema = v.object({
  ...constantsSchema.entries,
  github: v.object({ app: v.object({ client_id: v.string() }) }),
})

const GITHUB_CONSTANTS = new URL("../constants.json", import.meta.url)

/** WireCat App by default (WC-SECR-25): `--client-id`, then `WCGTHB_GITHUB_CLIENT_ID`, then the constants. */
export const githubApp = (env: NodeJS.ProcessEnv, clientId?: string) =>
  oauthApp({
    provider: APP_PROVIDER,
    prefix: IDENTITY.envPrefix,
    env,
    clientId,
    wirecat: constants(GITHUB_CONSTANTS, schema).github.app,
  })

export const githubClientReport = (env: NodeJS.ProcessEnv) => oauthClientReport(githubApp(env))

/**
 * The device flow of a GitHub App: a public client, no secret and no scopes, since the app's permissions decide what
 * the token reads. GitHub hands out a new refresh token on each refresh and kills the old one, so `rotating` keeps a
 * run with moved folders from spending the owner's (WC-SECR-24).
 */
export const githubPreset = (env: NodeJS.ProcessEnv, clientId?: string) => {
  const app = githubApp(env, clientId)
  if (!app) throw new CliError("configuration_error", "no GitHub App to sign in with; set WCGTHB_GITHUB_CLIENT_ID")
  return devicePreset({
    id: APP_PROVIDER,
    name: "GitHub",
    client: app.client,
    deviceUrl: DEVICE_URL,
    tokenUrl: TOKEN_URL,
    scopes: [],
    rotating: true,
  })
}

interface Where {
  profile: string
  env: NodeJS.ProcessEnv
  keyring?: KeyringStore | undefined
  warn?: (message: string) => void
}

const pathsOf = (env: NodeJS.ProcessEnv) => ({ appName: IDENTITY.appName, prefix: IDENTITY.envPrefix, env })

/** The entry `session start` keeps, read without a client: the same place cli-core's sign-in writes. */
export const appEntry = ({ profile, env, keyring, warn }: Where) =>
  credentialStorage({
    credentials: {
      service: IDENTITY.appName,
      configDir: resolvePaths(pathsOf(env)).config,
      storage: "auto",
      env,
      isolated: isMovedRun(pathsOf(env)),
      keyring: keyring ?? systemKeyring,
      ...(warn ? { warn } : {}),
    },
    account: oauthAccount(APP_PROVIDER, profile),
    codec: { ...standardCodec(APP_PROVIDER), rotating: true },
  })

/**
 * Whether the profile kept an app sign-in. A keyring that does not answer, with no file entry either, is `false` here:
 * the token's own read then says whether that keyring holds the profile's sign-in.
 */
export const appSignedIn = (where: Where): boolean => {
  try {
    return appEntry(where).read() !== undefined
  } catch (error) {
    if (isCliError(error) && error.details.reason === CREDENTIALS_UNREACHABLE) return false
    throw error
  }
}

/** The profile's app sign-in for requests: refreshed under cli-core's lock before it expires. */
export const appKeeper = (where: Where & { fetch?: typeof fetch | undefined; signal?: AbortSignal | undefined }) =>
  oauthKeeper({
    app: IDENTITY,
    providerId: APP_PROVIDER,
    profile: where.profile,
    preset: githubPreset(where.env),
    env: where.env,
    keyring: where.keyring,
    fetch: where.fetch,
    signal: where.signal,
    ...(where.warn ? { warn: where.warn } : {}),
  })
