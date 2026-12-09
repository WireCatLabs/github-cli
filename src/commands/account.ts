import { join } from "node:path"
import { resolvePaths } from "@wirecat/cli-base"
import { annotate } from "@wirecat/cli-base/commands"
import {
  type AccountRemoval,
  accountRemoveCommand,
  LOCAL_READ,
  LOCAL_WRITE,
  ProfileTokenStore,
} from "@wirecat/cli-core"
import { Command } from "commander"
import { appKeeper, appSignedIn } from "../app-sign-in.js"
import { configuration } from "../config.js"
import { PROVIDER } from "../github/http.js"
import { IDENTITY } from "../identity.js"

const folders = (env: NodeJS.ProcessEnv) => resolvePaths({ appName: IDENTITY.appName, prefix: IDENTITY.envPrefix, env })

const removal: AccountRemoval = {
  // As `session end`: both sign-ins go, and GitHub has no revoke call for either; the owner revokes them on GitHub.
  signOut: async (profile, { env, keyring }) => {
    const where = { profile, env, keyring }
    const app = appSignedIn(where) ? (await appKeeper(where).signOut({ revoke: false })).removed : []
    const token = new ProfileTokenStore({ app: IDENTITY, env, ...(keyring ? { keyring } : {}) }).remove(profile)
    return {
      revoked: null,
      removed: [
        ...(app.length ? [`the WireCat App sign-in of ${profile}`] : []),
        ...(token.length ? [`the GitHub token of ${profile}`] : []),
      ],
    }
  },
  // The answers a sync keeps to ask GitHub only for what changed.
  stateFiles: (profile, { env }) => [join(folders(env).state, "etags", profile)],
  // The chosen repositories and their READMEs' sync state; the store's copy is kept or deleted by the flag.
  dataFiles: (profile, { env }) => [
    join(folders(env).config, "repos", `${profile}.json`),
    join(folders(env).state, "profiles", profile),
  ],
}

export const accountCommand = (): Command =>
  annotate(new Command("account"), { effects: LOCAL_READ })
    .description("this profile on this computer")
    .addCommand(
      accountRemoveCommand(IDENTITY, removal, {
        provider: PROVIDER,
        resolveSettings: configuration.resolveSettings,
        effects: LOCAL_WRITE,
      }),
    )
