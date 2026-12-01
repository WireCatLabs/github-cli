import { CliError } from "@wirecat/cli-base"
import { recalledAccount } from "@wirecat/cli-core"
import type { Command } from "commander"
import { contextOf } from "./context.js"
import { PROVIDER } from "./github/source.js"
import { IDENTITY } from "./identity.js"
import { ownerOf } from "./repos.js"

/**
 * The account is GitHub's user and the owner whose repositories the profile reads (plan, section 4): a work profile
 * on an organization and a personal one on the same login are two accounts, so one's id pass never marks the other's
 * issues deleted.
 */
export const accountOf = (command: Command) => {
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
  // The documents sync records the whole account in the file session start wrote the user to, so the user is read
  // back as the host and the id alone.
  const user = signed.account.split("/").slice(0, 2).join("/")
  return { ...signed, account: `${user}/${owner.toLowerCase()}` }
}
