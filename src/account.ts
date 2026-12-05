import { CliError } from "@wirecat/cli-base"
import { recalledAccount, signedInOwner } from "@wirecat/cli-core"
import type { Command } from "commander"
import { configuration } from "./config.js"
import { contextOf, methodOf } from "./context.js"
import { PROVIDER } from "./github/http.js"
import { IDENTITY } from "./identity.js"

const notSignedIn = (profile: string) =>
  new CliError(
    "authentication_error",
    `${profile} is not signed in; run ${IDENTITY.command} ${profile} session start`,
    {
      reason: "session.missing",
    },
  )

/**
 * The account is GitHub's user and the owner whose repositories the profile reads (plan, section 4), as `session
 * start` kept it: a work profile on an organization and a personal one on the same login are two accounts, so one's
 * id pass never marks the other's issues deleted.
 */
export const accountOf = (command: Command) => {
  const { env, profile } = contextOf(command)
  const signed = recalledAccount(IDENTITY, PROVIDER, profile, env)
  if (!signed) throw notSignedIn(profile)
  return signed
}

/**
 * The user or organization the profile reads: a fine-grained token keeps the `--owner` it was made for beside it; an
 * app sign-in keeps the installation's owner in its account, `github.com/<user id>/<owner>`.
 */
export const ownerOf = (command: Command): string => {
  const method = methodOf(command)
  if (method === "token") return signedInOwner(IDENTITY, configuration.resolveSettings)(command).owner
  const owner = method === "app" ? accountOf(command).account.split("/")[2] : undefined
  if (!owner) throw notSignedIn(contextOf(command).profile)
  return owner
}
