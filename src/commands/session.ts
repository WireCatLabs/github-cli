import { CliError } from "@wirecat/cli-base"
import { manifestVerify, tokenSessionCommand } from "@wirecat/cli-core"
import type { Command } from "commander"
import { API, configuration } from "../config.js"
import { contextOf } from "../context.js"
import { GITHUB_HOST } from "../github/http.js"
import { IDENTITY } from "../identity.js"
import { serviceFetch } from "./api.js"

const GUIDE = `## Make a read-only GitHub token

1. Open [Fine-grained personal access tokens](https://github.com/settings/personal-access-tokens/new).
2. **Resource owner**: the user or organization whose repositories this profile reads, the one you give as
   \`--owner\`. One profile reads one owner; make another profile for another owner.
3. **Repository access**: only the repositories you will add with \`repos add\`.
4. **Repository permissions**, all **Read-only**: Metadata, Issues, Pull requests and Contents. Nothing else, and no
   write access: gthb only reads.
5. Generate the token and paste it here.`

// https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github#githubs-token-formats
const FINE_GRAINED = "github_pat_"

const verified = manifestVerify({
  manifest: API.manifest,
  service: API.service,
  verify: { operation: "users/get-authenticated", id: "id", name: "login" },
  fetch: (command) => serviceFetch(contextOf(command).environment),
})

/**
 * `session start | status | end | list` (WC-ACCT-12): GitHub's `GET /user` says whose the token is. The account is
 * the host, that user's id and the owner `--owner` names, so the same login on another GitHub host, or on another
 * owner, is another account.
 */
export const sessionCommand = (): Command =>
  tokenSessionCommand({
    app: IDENTITY,
    service: API.service,
    resolveSettings: configuration.resolveSettings,
    token: "fine-grained personal access token",
    about: "A fine-grained token, read-only, for one owner's chosen repositories; --owner names that owner.",
    owner: { example: "octo-org" },
    guide: GUIDE,
    verify: async (command, token, events, site) => {
      if (!token.startsWith(FINE_GRAINED))
        throw new CliError(
          "validation_error",
          "this is not a fine-grained personal access token (they begin with github_pat_); a classic or OAuth token " +
            "can write to every repository you can, so gthb does not keep one. Make a fine-grained, read-only token",
          { reason: "session.token-kind" },
        )
      const account = await verified(command, token, events, site)
      return { ...account, id: `${GITHUB_HOST}/${account.id}` }
    },
  })
