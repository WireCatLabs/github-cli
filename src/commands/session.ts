import { CliError, isCliError } from "@wirecat/cli-base"
import { manifestVerify, tokenSessionCommand } from "@wirecat/cli-core"
import type { Command } from "commander"
import { ownerOf } from "../account.js"
import { API, configuration } from "../config.js"
import { contextOf, fineGrained, tokenOf } from "../context.js"
import { GITHUB_HOST, TOKENS_PAGE } from "../github/http.js"
import { IDENTITY } from "../identity.js"
import { githubCall, serviceFetch } from "./api.js"

const GUIDE = `## Make a read-only GitHub token

1. Open [Fine-grained personal access tokens](https://github.com/settings/personal-access-tokens/new).
2. **Resource owner**: the user or organization whose repositories this profile reads, the one you give as
   \`--owner\`. One profile reads one owner; make another profile for another owner.
3. **Repository access**: only the repositories you will add with \`repos add\`.
4. **Repository permissions**, all **Read-only**: Metadata, Issues, Pull requests and Contents. Nothing else, and no
   write access: gthb only reads.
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

/**
 * `doctor --online` for the profile it names: whose the token is, and whether the owner's repositories answer it, as
 * `session status --check` asks. cli-core hands `online` only the environment, so the command is the doctor's own.
 */
export const onlineCheck = async (command: Command): Promise<{ ok: boolean } & Record<string, unknown>> => {
  let token: string
  try {
    token = tokenOf(command)
  } catch (error) {
    // doctor without a profile checks this computer and the version only: there is no token to ask about.
    if (isCliError(error) && error.details.reason === "profile.missing") return { ok: true }
    throw error
  }
  const owner = ownerOf(command)
  const { account } = await verified(command, token, () => undefined, undefined)
  const login = loginOf(account)
  await checkOwnerReach(command, token, owner, login)
  return { ok: true, account: login, owner }
}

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
    endNote: `Delete or shorten it at ${TOKENS_PAGE}`,
    verify: async (command, token, events, site, mode) => {
      const account = await verified(command, fineGrained(token), events, site)
      const owner = mode === "check" ? ownerOf(command) : String(command.opts<{ owner?: string }>().owner ?? "").trim()
      if (owner) await checkOwnerReach(command, fineGrained(token), owner, loginOf(account.account))
      return { ...account, id: `${GITHUB_HOST}/${account.id}` }
    },
  })
