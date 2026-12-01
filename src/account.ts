import { CliError } from "@wirecat/cli-base"
import { recalledAccount, signedInOwner } from "@wirecat/cli-core"
import type { Command } from "commander"
import { configuration } from "./config.js"
import { contextOf } from "./context.js"
import { PROVIDER } from "./github/source.js"
import { IDENTITY } from "./identity.js"

/** The user or organization `session start --owner` named: a fine-grained token reads one owner's repositories. */
export const ownerOf = (command: Command): string =>
  signedInOwner(IDENTITY, configuration.resolveSettings)(command).owner

/**
 * The account is GitHub's user and the owner whose repositories the profile reads (plan, section 4), as `session
 * start --owner` kept it: a work profile on an organization and a personal one on the same login are two accounts, so
 * one's id pass never marks the other's issues deleted.
 */
export const accountOf = (command: Command) => {
  const { env, profile } = contextOf(command)
  const signed = recalledAccount(IDENTITY, PROVIDER, profile, env)
  if (!signed)
    throw new CliError(
      "authentication_error",
      `${profile} is not signed in; run ${IDENTITY.command} ${profile} session start --owner <name>`,
      { reason: "session.missing" },
    )
  return signed
}
