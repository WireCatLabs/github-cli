import { resolve } from "node:path"
import { CliError } from "@wirecat/cli-base"
import { annotate } from "@wirecat/cli-base/commands"
import { FETCH, itemOf, LOCAL_READ, LOCAL_WRITE, listOf, outputFor, renderAnswer } from "@wirecat/cli-core"
import { documentProfile } from "@wirecat/cli-core/documents"
import { Command } from "commander"
import { ownerOf } from "../account.js"
import { contextOf, tokenOf } from "../context.js"
import { isMoved } from "../github/http.js"
import { type GitHubFile, readmeId } from "../github/readme.js"
import { detailsOf } from "../github/wire.js"
import { IDENTITY } from "../identity.js"
import { type ChosenRepo, chooseRepo, chosenRepos, splitName, unchooseRepo } from "../repos.js"
import { githubCall } from "./api.js"

const CLI = IDENTITY.command

const rowOf = (repo: ChosenRepo) => ({
  id: String(repo.id),
  name: repo.name,
  owner: repo.owner,
  clone: repo.clone ?? null,
})

/** Asks GitHub for the repository, so a typo or a repository the token cannot read is refused before it is kept. */
const lookUp = async (command: Command, owner: string, repo: string) => {
  tokenOf(command)
  const call = githubCall(command)
  try {
    return (await contextOf(command).run(() =>
      call("repos/get", { path: { owner, repo }, query: {}, headers: {}, fields: {} }),
    )) as { id: number; full_name: string; owner: { login: string } } & Record<string, unknown>
  } catch (error) {
    if (error instanceof CliError && isMoved(error))
      throw new CliError("not_found", `${owner}/${repo} moved or was renamed on GitHub; add it by its new name`, {
        status: error.details.status,
      })
    throw error
  }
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
      chooseRepo(profile, env, chosen)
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
      const gone = repoNamed(profile, env, name)
      unchooseRepo(profile, env, gone)
      renderAnswer(this, outputFor(this), itemOf({ id: String(gone.id), name: gone.name, removed: true }))
    })

const repoNamed = (profile: string, env: NodeJS.ProcessEnv, name: string) => {
  const repo = chosenRepos(profile, env).find(
    (one) => one.name.toLowerCase() === name.toLowerCase() || String(one.id) === name,
  )
  if (!repo)
    throw new CliError(
      "not_found",
      `${profile} does not copy ${name}; ${CLI} ${profile} repos list names what it does`,
      {
        reason: "folder.not-chosen",
      },
    )
  return repo
}

const showCommand = () =>
  annotate(new Command("show"), {
    effects: LOCAL_READ,
    examples: [`${CLI} work repos show octo-org/app`, `${CLI} work repos show octo-org/app --json`],
  })
    .description("a chosen repository as the last sync saw it, with its topics and README")
    .argument("<repo>", "the repository as repos list names it, or its id")
    .action(function (this: Command, name: string) {
      const { profile, env } = contextOf(this)
      const repo = repoNamed(profile, env, name)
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
            {
              what: "latest_release",
              why: "sync copies releases into the code store; repos show does not read them yet",
            },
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
