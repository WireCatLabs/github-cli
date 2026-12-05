import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { CliError, resolvePaths, writeSecurely } from "@wirecat/cli-base"
import { documentProfile } from "@wirecat/cli-core/documents"
import type { ChosenRepo, PullsChoice } from "./github/chosen.js"
import { folderId, type GitHubFile, repoFolder } from "./github/readme.js"
import type { RepoDetails } from "./github/wire.js"
import { IDENTITY } from "./identity.js"

const fileOf = (profile: string, env: NodeJS.ProcessEnv): string =>
  join(resolvePaths({ appName: IDENTITY.appName, prefix: IDENTITY.envPrefix, env }).config, "repos", `${profile}.json`)

const read = (profile: string, env: NodeJS.ProcessEnv): ChosenRepo[] => {
  let saved: string
  try {
    saved = readFileSync(fileOf(profile, env), "utf8")
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return []
    throw unreadable(profile, error)
  }
  try {
    const { repos } = JSON.parse(saved) as { repos?: unknown }
    if (Array.isArray(repos)) return repos as ChosenRepo[]
  } catch (error) {
    throw unreadable(profile, error)
  }
  throw unreadable(profile, new Error("it holds no list of repositories"))
}

const unreadable = (profile: string, error: unknown) =>
  new CliError(
    "configuration_error",
    `the repositories of ${profile} cannot be read: ${error instanceof Error ? error.message : String(error)}`,
    { reason: "config.unreadable" },
  )

export const chosenRepos = (profile: string, env: NodeJS.ProcessEnv): ChosenRepo[] => read(profile, env)

/** Whether `repos add` ever ran for the profile: a profile whose repositories were all removed still syncs once more. */
export const everChosen = (profile: string, env: NodeJS.ProcessEnv): boolean => existsSync(fileOf(profile, env))

const saveRepos = (profile: string, env: NodeJS.ProcessEnv, repos: readonly ChosenRepo[]) =>
  writeSecurely(fileOf(profile, env), `${JSON.stringify({ repos }, null, 2)}\n`, 0o600)

/** A fine-grained token reads one owner's repositories, so a profile keeps the owner it signed in for. */
export const refuseOtherOwner = (profile: string, kept: string, owner: string, name: string): void => {
  if (kept.toLowerCase() === owner.toLowerCase()) return
  throw new CliError(
    "validation_error",
    `${name} belongs to ${owner}; ${profile} reads ${kept}'s repositories, and a GitHub token reads one owner. ` +
      `Sign another profile in for ${owner}: ${IDENTITY.command} <profile> session start --owner ${owner}`,
    { reason: "input.invalid" },
  )
}

/**
 * Keeps a repository in both lists the sync reads: the chosen repositories (issues, code) and the documents folders
 * (its README). Choosing one again keeps its folder's date, so status reports no new scope.
 */
export const chooseRepo = (profile: string, env: NodeJS.ProcessEnv, chosen: ChosenRepo, kept: string): void => {
  refuseOtherOwner(profile, kept, chosen.owner, chosen.name)
  saveRepos(profile, env, [...chosenRepos(profile, env).filter((one) => one.id !== chosen.id), chosen])
  const documents = documentProfile<GitHubFile>(IDENTITY, env, profile)
  const { roots, files = {} } = documents.folders()
  const folder = repoFolder(chosen, chosen.details?.url)
  if (roots.includes(folder.id)) documents.saveFolderFile(folder)
  else documents.saveFolders([...roots, folder.id], { ...files, [folder.id]: folder })
}

/** Takes a repository out of both lists `chooseRepo` writes. */
export const unchooseRepo = (profile: string, env: NodeJS.ProcessEnv, gone: ChosenRepo): void => {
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
export const saveRepoDetails = (profile: string, env: NodeJS.ProcessEnv, id: number, details: RepoDetails): void => {
  const repos = chosenRepos(profile, env)
  if (!repos.some((one) => one.id === id)) return
  saveRepos(
    profile,
    env,
    repos.map((one) => (one.id === id ? { ...one, details } : one)),
  )
}

/** Keeps which pull requests a repository's code sync reads (`ChosenRepo.pulls`). */
export const saveRepoPulls = (profile: string, env: NodeJS.ProcessEnv, id: number, pulls: PullsChoice): void => {
  const repos = chosenRepos(profile, env)
  if (!repos.some((one) => one.id === id)) return
  saveRepos(
    profile,
    env,
    repos.map((one) => (one.id === id ? { ...one, pulls } : one)),
  )
}

export const splitName = (name: string): { owner: string; repo: string } => {
  const match = /^([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100})$/.exec(name)
  if (!match?.[1] || !match[2])
    throw new CliError("validation_error", `${name} is not a repository; give it as owner/name, such as octo-org/app`, {
      reason: "input.invalid",
    })
  return { owner: match[1], repo: match[2].replace(/\.git$/, "") }
}
