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
import { Command } from "commander"
import { API } from "../config.js"
import { contextOf, tokenOf } from "../context.js"
import { IDENTITY } from "../identity.js"
import { type ChosenRepo, chosenRepos, ownerOf, saveRepos, splitName } from "../repos.js"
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
  )) as { id: number; full_name: string; owner: { login: string } }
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
      const kept = ownerOf(profile, env)
      if (kept && kept.toLowerCase() !== owner.toLowerCase())
        throw new CliError(
          "validation_error",
          `${profile} reads ${kept}'s repositories; a GitHub token reads one owner, so add ${owner}'s to another profile: ${CLI} <profile> repos add ${owner}/${repo}`,
          { reason: "input.invalid" },
        )
      const found = await lookUp(this, owner, repo)
      // A moved repository answers under its new owner, which is the one the profile then reads.
      if (kept && kept.toLowerCase() !== found.owner.login.toLowerCase())
        throw new CliError(
          "validation_error",
          `${found.full_name} belongs to ${found.owner.login} now; ${profile} reads ${kept}'s repositories, so add it to another profile`,
          { reason: "input.invalid" },
        )
      const clone = this.opts<{ clone?: string }>().clone
      const chosen: ChosenRepo = {
        id: found.id,
        name: found.full_name,
        owner: found.owner.login,
        ...(clone ? { clone: resolve(clone) } : {}),
      }
      saveRepos(profile, env, [...repos.filter((one) => one.id !== chosen.id), chosen])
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
    .description("stop copying a repository; what sync copied stays until the next full pass")
    .argument("<repo>", "the repository as repos list names it")
    .action(function (this: Command, name: string) {
      const { profile, env } = contextOf(this)
      const repos = chosenRepos(profile, env)
      const gone = repos.find((one) => one.name.toLowerCase() === name.toLowerCase() || String(one.id) === name)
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
      renderAnswer(this, outputFor(this), itemOf({ id: String(gone.id), name: gone.name, removed: true }))
    })

/** `repos add|list|remove`: the repositories the selected profile's sync copies (plan, section 4). */
export const reposCommand = (): Command => {
  const repos = annotate(new Command("repos"), { effects: LOCAL_READ }).description(
    "the GitHub repositories this profile copies",
  )
  for (const one of [addCommand(), listCommand(), removeCommand()]) repos.addCommand(one)
  return repos
}
