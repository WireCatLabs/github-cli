import { CliError } from "@wirecat/cli-base"
import type { Command } from "commander"
import { APP_INSTALL_URL, APP_NAME } from "./app-sign-in.js"
import { githubCall } from "./commands/api.js"
import { IDENTITY } from "./identity.js"

export interface Installation {
  id: number
  owner: string
  /** Where the owner changes which repositories the app reads. */
  configureUrl: string
  selection: "all" | "selected"
  /** Whether the owner gave the app Issues and Pull requests: Read and write, which every gthb write needs. */
  canWrite: boolean
}

interface Answer {
  installations?: {
    id: number
    account?: { login?: string } | null
    html_url?: string
    repository_selection?: string
    permissions?: { issues?: string; pull_requests?: string }
  }[]
}

const call = (command: Command, token: string) => githubCall(command, undefined, () => token)

/**
 * The owners WireCat App is installed on that this user can read through it: a user token reaches what the app
 * and the user can both read (https://docs.github.com/en/rest/apps/installations#list-app-installations-accessible-to-the-user-access-token).
 */
export const installationsOf = async (command: Command, token: string): Promise<Installation[]> => {
  const answer = (await call(command, token)("apps/list-installations-for-authenticated-user", {
    path: {},
    query: { per_page: "100" },
    headers: {},
    fields: {},
  })) as Answer
  return (answer.installations ?? []).flatMap((one) =>
    one.account?.login
      ? [
          {
            id: one.id,
            owner: one.account.login,
            configureUrl: one.html_url ?? APP_INSTALL_URL,
            selection: one.repository_selection === "all" ? "all" : "selected",
            canWrite: one.permissions?.issues === "write" && one.permissions.pull_requests === "write",
          },
        ]
      : [],
  )
}

/** How many repositories the installation lets this user read. */
export const repositoryCount = async (command: Command, token: string, installation: Installation) => {
  const answer = (await call(command, token)("apps/list-installation-repos-for-authenticated-user", {
    path: { installation_id: String(installation.id) },
    query: { per_page: "1" },
    headers: {},
    fields: {},
  })) as { total_count?: number }
  return answer.total_count ?? 0
}

/**
 * Whether the installation was given the repository. A user token also reads public repositories outside it
 * (https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app),
 * so a 200 from `GET /repos` does not say so.
 */
export const grants = async (command: Command, token: string, installation: Installation, repoId: number) => {
  if (installation.selection === "all") return true
  for (let page = 1; ; page++) {
    const answer = (await call(command, token)("apps/list-installation-repos-for-authenticated-user", {
      path: { installation_id: String(installation.id) },
      query: { per_page: "100", page: String(page) },
      headers: {},
      fields: {},
    })) as { repositories?: { id: number }[] }
    const repositories = answer.repositories ?? []
    if (repositories.some((one) => one.id === repoId)) return true
    if (repositories.length < 100) return false
  }
}

const notInstalled = (owner: string | undefined, owners: string[]) =>
  new CliError(
    "permission_error",
    `${APP_NAME} is not installed on ${owner ?? "any account you can read"}; install it at ${APP_INSTALL_URL}, ` +
      "choose the repositories, then run session start again",
    { reason: "github.app-not-installed", install_url: APP_INSTALL_URL, owners },
  )

/**
 * The owner the profile reads (NEED-1 A): the one `--owner` names, or the only installation; several and no
 * `--owner` is a choice for the person, never the first one.
 */
export const chosenInstallation = (installations: Installation[], owner: string | undefined, profile: string) => {
  const owners = installations.map((one) => one.owner)
  if (owner) {
    const found = installations.find((one) => one.owner.toLowerCase() === owner.toLowerCase())
    if (!found) throw notInstalled(owner, owners)
    return found
  }
  const [only, ...more] = installations
  if (!only) throw notInstalled(undefined, owners)
  if (more.length)
    throw new CliError(
      "validation_error",
      `${APP_NAME} reads ${owners.join(", ")}; a profile reads one owner, so name it: ` +
        `${IDENTITY.command} ${profile} session start --owner <owner>`,
      { reason: "github.owner-choice", owners },
    )
  return only
}

/** A repository the app was not given on that owner: the installation's page adds it. */
export const notGranted = (name: string, installation: Installation | undefined) =>
  new CliError(
    "permission_error",
    `${APP_NAME} cannot read ${name}: add it to the app's repositories at ` +
      `${installation?.configureUrl ?? APP_INSTALL_URL}, or check the name`,
    { reason: "github.repo-not-granted", configure_url: installation?.configureUrl ?? APP_INSTALL_URL },
  )
