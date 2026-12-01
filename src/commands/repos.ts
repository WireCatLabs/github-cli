import { resolve } from "node:path"
import { CliError } from "@wirecat/cli-base"
import { annotate } from "@wirecat/cli-base/commands"
import {
  FETCH,
  itemOf,
  LOCAL_READ,
  LOCAL_WRITE,
  listOf,
  outputFor,
  renderAnswer,
  serviceApiCall,
} from "@wirecat/cli-core"
import { documentProfile } from "@wirecat/cli-core/documents"
import { Command } from "commander"
import { ownerOf } from "../account.js"
import { API } from "../config.js"
import { contextOf, tokenOf } from "../context.js"
import { folderId, type GitHubFile, readmeId, repoFolder } from "../github/readme.js"
import { IDENTITY } from "../identity.js"
import { type ChosenRepo, chosenRepos, detailsOf, saveRepos, splitName } from "../repos.js"
import { API_OPTIONS } from "./api.js"

const CLI = IDENTITY.command

const rowOf = (repo: ChosenRepo) => ({
  id: String(repo.id),
  name: repo.name,
  owner: repo.owner,
  clone: repo.clone ?? null,
})

/** Asks GitHub for the repository, so a typo or a repository the token cannot read is refused before it is kept. */
const lookUp = async (command: Command, owner: string, repo: string) => {
  const token = tokenOf(command)
  const call = serviceApiCall({
    manifest: API.manifest,
    service: API.service,
    fetch: API_OPTIONS.fetch(command),
    token: () => token,
    headers: API_OPTIONS.headers,
    failure: API_OPTIONS.failure,
  })
  const found = (await contextOf(command).run(() =>
    call("repos/get", { path: { owner, repo }, query: {}, headers: {}, fields: {} }),
  )) as { id: number; full_name: string; owner: { login: string } } & Record<string, unknown>
  return found
}

const addCommand = () =>
  annotate(new Command("add"), {
    effects: FETCH,
    offline: false,
    examples: [`${CLI} work repos add octo-org/app`, `${CLI} work repos add octo-org/app --clone ~/code/app`],
  })
    .description("choose a repository for sync to copy; one profile reads one owner's repositories")
    .argument("<repo>", "the repository as owner/name, such as octo-org/app")
    .option("--clone <dir>", "your clone of it on this computer, for later commit history")
    .action(async function (this: Command, name: string) {
      const { profile, env } = contextOf(this)
      const { owner, repo } = splitName(name)
      const repos = chosenRepos(profile, env)
      const kept = ownerOf(this)
      if (kept.toLowerCase() !== owner.toLowerCase())
        throw new CliError(
          "validation_error",
          `${profile} reads ${kept}'s repositories; a GitHub token reads one owner, so add ${owner}'s to another profile: ${CLI} <profile> session start --owner ${owner}, then ${CLI} <profile> repos add ${owner}/${repo}`,
          { reason: "input.invalid" },
        )
      const found = await lookUp(this, owner, repo)
      // A moved repository answers under its new owner, which another profile signs in for.
      if (kept.toLowerCase() !== found.owner.login.toLowerCase())
        throw new CliError(
          "validation_error",
          `${found.full_name} belongs to ${found.owner.login} now; ${profile} reads ${kept}'s repositories, so add it to another profile`,
          { reason: "input.invalid" },
        )
      // Adding a repository again keeps the clone it was given before.
      const clone = this.opts<{ clone?: string }>().clone ?? repos.find((one) => one.id === found.id)?.clone
      const chosen: ChosenRepo = {
        id: found.id,
        name: found.full_name,
        owner: found.owner.login,
        ...(clone ? { clone: resolve(clone) } : {}),
        details: detailsOf(found, Date.now()),
      }
      saveRepos(profile, env, [...repos.filter((one) => one.id !== chosen.id), chosen])
      // The repository is the README's folder: the documents sync reads the folders this keeps (sourceFolders).
      const documents = documentProfile<GitHubFile>(IDENTITY, env, profile)
      const { roots, files = {} } = documents.folders()
      const folder = repoFolder(chosen, chosen.details?.url ?? undefined)
      // Adding a chosen repository again is no new scope: its date stays, so status reports no change to plan.
      if (roots.includes(folder.id)) documents.saveFolderFile(folder)
      else documents.saveFolders([...roots, folder.id], { ...files, [folder.id]: folder })
      renderAnswer(this, outputFor(this), itemOf({ ...rowOf(chosen), added: true }))
    })

const listCommand = () =>
  annotate(new Command("list"), {
    effects: LOCAL_READ,
    examples: [`${CLI} work repos list`, `${CLI} work repos list --json`],
  })
    .description("list the repositories sync copies")
    .action(function (this: Command) {
      const { profile, env } = contextOf(this)
      const items = chosenRepos(profile, env).map(rowOf)
      renderAnswer(
        this,
        outputFor(this),
        listOf("repos list", { items, limit: Math.max(items.length, 1), has_more: false }),
      )
    })

const removeCommand = () =>
  annotate(new Command("remove"), {
    effects: LOCAL_WRITE,
    examples: [`${CLI} work repos remove octo-org/app`],
  })
    .description("stop copying a repository; its issues leave lists and search until added again")
    .argument("<repo>", "the repository as repos list names it")
    .action(function (this: Command, name: string) {
      const { profile, env } = contextOf(this)
      const repos = chosenRepos(profile, env)
      const gone = repoNamed(repos, name)
      if (!gone)
        throw new CliError(
          "not_found",
          `${profile} does not copy ${name}; ${CLI} ${profile} repos list names what it does`,
        )
      saveRepos(
        profile,
        env,
        repos.filter((one) => one !== gone),
      )
      const documents = documentProfile<GitHubFile>(IDENTITY, env, profile)
      const { roots, files = {} } = documents.folders()
      const { [folderId(gone.id)]: _gone, ...kept } = files
      documents.saveFolders(
        roots.filter((root) => root !== folderId(gone.id)),
        kept,
      )
      renderAnswer(this, outputFor(this), itemOf({ id: String(gone.id), name: gone.name, removed: true }))
    })

const repoNamed = (repos: readonly ChosenRepo[], name: string) =>
  repos.find((one) => one.name.toLowerCase() === name.toLowerCase() || String(one.id) === name)

const showCommand = () =>
  annotate(new Command("show"), {
    effects: LOCAL_READ,
    examples: [`${CLI} work repos show octo-org/app`, `${CLI} work repos show octo-org/app --json`],
  })
    .description("a chosen repository as the last sync saw it, with its topics and README")
    .argument("<repo>", "the repository as repos list names it, or its id")
    .action(function (this: Command, name: string) {
      const { profile, env } = contextOf(this)
      const repo = repoNamed(chosenRepos(profile, env), name)
      if (!repo)
        throw new CliError(
          "not_found",
          `${profile} does not copy ${name}; ${CLI} ${profile} repos list names what it does`,
        )
      const documents = documentProfile<GitHubFile>(IDENTITY, env, profile)
      const held = documents.state("").read()
      const readme = held.documents[readmeId(repo.id)]?.metadata.providerMetadata
      const skipped = held.skipped.find((one) => one.id === readmeId(repo.id))
      renderAnswer(
        this,
        outputFor(this),
        itemOf({
          ...rowOf(repo),
          ...(repo.details ?? {}),
          readme:
            readme?.kind === "readme"
              ? {
                  id: readmeId(repo.id),
                  path: readme.path,
                  ref: readme.ref,
                  sha: readme.sha,
                  untrusted: ["path", "ref"],
                }
              : null,
          missing: [
            ...(readme?.kind === "readme"
              ? []
              : [
                  {
                    what: "readme",
                    why: skipped?.reason ?? "no sync has read it yet, or the repository has no README",
                  },
                ]),
            { what: "latest_release", why: "releases are not synced yet" },
          ],
          untrusted: ["name", "description", "topics", "homepage", "default_branch"],
        }),
      )
    })

/** `repos add|list|show|remove`: the repositories the selected profile's sync copies (plan, section 4). */
export const reposCommand = (): Command => {
  const repos = annotate(new Command("repos"), { effects: LOCAL_READ }).description(
    "the GitHub repositories this profile copies",
  )
  for (const one of [addCommand(), listCommand(), showCommand(), removeCommand()]) repos.addCommand(one)
  return repos
}
