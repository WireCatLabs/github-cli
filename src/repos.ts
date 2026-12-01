import { readFileSync } from "node:fs"
import { join } from "node:path"
import { CliError, resolvePaths, writeSecurely } from "@wirecat/cli-base"
import { IDENTITY } from "./identity.js"

/** A repository the owner chose to sync, as GitHub named it when it was added. */
export interface ChosenRepo {
  /** GitHub's own id: it stays when the repository is renamed or moved. */
  id: number
  /** `owner/name`. */
  name: string
  owner: string
  /** The owner's clone of it on this computer, which later slices read commit history from. */
  clone?: string
  /** What GitHub said of it at `repos add` or the last sync, for `repos show`. */
  details?: RepoDetails
}

export interface RepoDetails {
  description: string | null
  topics: string[]
  default_branch: string | null
  homepage: string | null
  language: string | null
  visibility: string | null
  archived: boolean
  url: string | null
  pushed_at: string | null
  checked_at: string
}

const text = (value: unknown) => (typeof value === "string" && value ? value : null)

/** The repository's own fields from GitHub's answer, none of them code; its description is someone's text. */
export const detailsOf = (answer: Record<string, unknown>, now: number): RepoDetails => ({
  description: text(answer.description),
  topics: Array.isArray(answer.topics) ? answer.topics.filter((one): one is string => typeof one === "string") : [],
  default_branch: text(answer.default_branch),
  homepage: text(answer.homepage),
  language: text(answer.language),
  visibility: text(answer.visibility),
  archived: answer.archived === true,
  url: text(answer.html_url),
  pushed_at: text(answer.pushed_at),
  checked_at: new Date(now).toISOString(),
})

const fileOf = (profile: string, env: NodeJS.ProcessEnv) =>
  join(resolvePaths({ appName: IDENTITY.appName, prefix: IDENTITY.envPrefix, env }).config, "repos", `${profile}.json`)

interface Saved {
  /** Kept when the last repository goes: the store's account names it, so the profile keeps reading that owner. */
  owner?: string
  repos: ChosenRepo[]
}

const read = (profile: string, env: NodeJS.ProcessEnv): Saved => {
  try {
    return JSON.parse(readFileSync(fileOf(profile, env), "utf8")) as Saved
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { repos: [] }
    throw new CliError(
      "configuration_error",
      `the repositories of ${profile} cannot be read: ${(error as Error).message}`,
    )
  }
}

export const chosenRepos = (profile: string, env: NodeJS.ProcessEnv): ChosenRepo[] => read(profile, env).repos

/**
 * A fine-grained token reads one owner's repositories, and the store keeps one account per owner (plan, section 4):
 * the profile's owner is the one its first repository named, for good.
 */
export const ownerOf = (profile: string, env: NodeJS.ProcessEnv): string | undefined => {
  const saved = read(profile, env)
  return saved.owner ?? saved.repos[0]?.owner
}

export const saveRepos = (profile: string, env: NodeJS.ProcessEnv, repos: readonly ChosenRepo[]) => {
  const owner = ownerOf(profile, env) ?? repos[0]?.owner
  writeSecurely(fileOf(profile, env), `${JSON.stringify({ ...(owner ? { owner } : {}), repos }, null, 2)}\n`, 0o600)
}

/** Keeps what the last read of a chosen repository said of it; a repository removed meanwhile stays removed. */
export const saveRepoDetails = (profile: string, env: NodeJS.ProcessEnv, id: number, details: RepoDetails) => {
  const repos = chosenRepos(profile, env)
  if (!repos.some((one) => one.id === id)) return
  saveRepos(
    profile,
    env,
    repos.map((one) => (one.id === id ? { ...one, details } : one)),
  )
}

export const splitName = (name: string) => {
  const match = /^([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100})$/.exec(name)
  if (!match)
    throw new CliError("validation_error", `${name} is not a repository; give it as owner/name, such as octo-org/app`, {
      reason: "input.invalid",
    })
  return { owner: match[1] as string, repo: (match[2] as string).replace(/\.git$/, "") }
}
