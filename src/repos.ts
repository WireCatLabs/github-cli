import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { CliError, resolvePaths, writeSecurely } from "@wirecat/cli-base"
import { documentProfile } from "@wirecat/cli-core/documents"
import { folderId, type GitHubFile, repoFolder } from "./github/readme.js"
import type { RepoDetails } from "./github/wire.js"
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

const fileOf = (profile: string, env: NodeJS.ProcessEnv) =>
  join(resolvePaths({ appName: IDENTITY.appName, prefix: IDENTITY.envPrefix, env }).config, "repos", `${profile}.json`)

interface Saved {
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

/** Whether `repos add` ever ran for the profile: a profile whose repositories were all removed still syncs once more. */
export const everChosen = (profile: string, env: NodeJS.ProcessEnv) => existsSync(fileOf(profile, env))

const saveRepos = (profile: string, env: NodeJS.ProcessEnv, repos: readonly ChosenRepo[]) =>
  writeSecurely(fileOf(profile, env), `${JSON.stringify({ repos }, null, 2)}\n`, 0o600)

/**
 * Keeps a repository in both lists the sync reads: the chosen repositories (issues, code) and the documents folders
 * (its README). Choosing one again keeps its folder's date, so status reports no new scope.
 */
export const chooseRepo = (profile: string, env: NodeJS.ProcessEnv, chosen: ChosenRepo) => {
  saveRepos(profile, env, [...chosenRepos(profile, env).filter((one) => one.id !== chosen.id), chosen])
  const documents = documentProfile<GitHubFile>(IDENTITY, env, profile)
  const { roots, files = {} } = documents.folders()
  const folder = repoFolder(chosen, chosen.details?.url ?? undefined)
  if (roots.includes(folder.id)) documents.saveFolderFile(folder)
  else documents.saveFolders([...roots, folder.id], { ...files, [folder.id]: folder })
}

/** Takes a repository out of both lists `chooseRepo` writes. */
export const unchooseRepo = (profile: string, env: NodeJS.ProcessEnv, gone: ChosenRepo) => {
  saveRepos(
    profile,
    env,
    chosenRepos(profile, env).filter((one) => one.id !== gone.id),
  )
  const documents = documentProfile<GitHubFile>(IDENTITY, env, profile)
  const { roots, files = {} } = documents.folders()
  const { [folderId(gone.id)]: _gone, ...kept } = files
  documents.saveFolders(
    roots.filter((root) => root !== folderId(gone.id)),
    kept,
  )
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
