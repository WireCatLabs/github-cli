import { CliError, isCliError } from "@wirecat/cli-base"
import { annotate } from "@wirecat/cli-base/commands"
import {
  answerEntity,
  FETCH,
  inCommandRun,
  itemOf,
  LOCAL_READ,
  LOCAL_WRITE,
  listOf,
  outputFor,
  renderAnswer,
} from "@wirecat/cli-core"
import { documentProfile } from "@wirecat/cli-core/documents"
import { Command, Option } from "commander"
import * as v from "valibot"
import { ownerOf } from "../account.js"
import { contextOf, methodOf, nowOf, tokenOf } from "../context.js"
import type { ChosenRepo } from "../github/chosen.js"
import { isMoved } from "../github/http.js"
import { type GitHubFile, readmeId } from "../github/readme.js"
import { detailsOf } from "../github/wire.js"
import { IDENTITY } from "../identity.js"
import { grants, installationsOf, notGranted } from "../installations.js"
import { chooseRepo, chosenRepos, refuseOtherOwner, splitName, unchooseRepo } from "../repos.js"
import { githubCall } from "./api.js"
import { branchesCommand } from "./branches.js"
import { STALE_MS } from "./context.js"
import { forcePushesCommand } from "./force-pushes.js"
import { repoStatsCommand } from "./repo-stats.js"

const CLI = IDENTITY.command

const text = v.string()
const nullableText = v.nullable(text)

const REPO = v.strictObject({
  id: text,
  name: text,
  owner: text,
  added: v.optional(v.literal(true)),
  removed: v.optional(v.literal(true)),
})

const REPO_DETAIL = v.strictObject({
  id: text,
  name: text,
  owner: text,
  description: v.optional(nullableText),
  topics: v.optional(v.array(text)),
  default_branch: v.optional(nullableText),
  homepage: v.optional(nullableText),
  language: v.optional(nullableText),
  visibility: v.optional(nullableText),
  archived: v.optional(v.boolean()),
  url: v.optional(nullableText),
  pushed_at: v.optional(nullableText),
  checked_at: v.optional(text),
  readme: v.nullable(v.strictObject({ id: text, path: text, ref: nullableText, sha: text, untrusted: v.array(text) })),
  missing: v.array(v.strictObject({ what: text, why: text })),
  untrusted: v.array(text),
})

const rowOf = (repo: ChosenRepo) => ({ id: String(repo.id), name: repo.name, owner: repo.owner })

/** Asks GitHub for the repository, so a typo or a repository the token cannot read is refused before it is kept. */
const lookUp = async (command: Command, owner: string, repo: string) => {
  const token = await tokenOf(command)
  const call = githubCall(command, undefined, () => token)
  const installation = async () =>
    (await installationsOf(command, token)).find((one) => one.owner.toLowerCase() === owner.toLowerCase())
  try {
    const found = (await contextOf(command).run(() =>
      call("repos/get", { path: { owner, repo }, query: {}, headers: {}, fields: {} }),
    )) as { id: number; full_name: string; owner: { login: string } } & Record<string, unknown>
    if (methodOf(command) !== "app") return found
    const granted = await installation()
    if (!granted || !(await grants(command, token, granted, found.id))) throw notGranted(`${owner}/${repo}`, granted)
    return found
  } catch (error) {
    if (isCliError(error) && error.details.reason === "github.repo-not-granted") throw error
    if (error instanceof CliError && isMoved(error))
      throw new CliError("not_found", `${owner}/${repo} moved or was renamed on GitHub; add it by its new name`, {
        status: error.details.status,
        reason: "repo.moved",
      })
    // An app's token answers 404 for a repository the installation was not given, as for one that does not exist.
    if (error instanceof CliError && error.code === "not_found" && methodOf(command) === "app")
      throw notGranted(`${owner}/${repo}`, await installation())
    throw error
  }
}

const addCommand = () =>
  answerEntity(
    annotate(new Command("add"), {
      effects: FETCH,
      offline: false,
      examples: [
        `${CLI} work repos add octo-org/app`,
        `${CLI} work repos add octo-org/app --pull-requests recent`,
        `${CLI} work repos add octo-org/app --json`,
      ],
    }),
    "github_repo",
    REPO,
  )
    .description("choose a repository for sync to copy; one profile reads one owner's repositories")
    .argument("<repo>", "the repository as owner/name, such as octo-org/app")
    .addOption(
      new Option(
        "--pull-requests <which>",
        "which pull requests its first code sync reads, all or those updated in the last 90 days (recent); without " +
          "it, a terminal asks when there are many, and a script or an agent reads them all. all on a repository " +
          "that read the recent ones reads the older ones too",
      ).choices(["all", "recent"]),
    )
    .action(async function (this: Command, name: string, opts: { pullRequests?: "all" | "recent" }) {
      const { profile, env } = contextOf(this)
      const { owner, repo } = splitName(name)
      const kept = ownerOf(this)
      refuseOtherOwner(profile, kept, owner, `${owner}/${repo}`)
      const found = await lookUp(this, owner, repo)
      const before = chosenRepos(profile, env).find((one) => one.id === found.id)?.pulls
      const widening = opts.pullRequests === "all" && (before === "recent" || before === "widen")
      const pulls = widening ? "widen" : (opts.pullRequests ?? before)
      // A moved repository answers under its new owner, which another profile signs in for.
      const chosen: ChosenRepo = {
        id: found.id,
        name: found.full_name,
        owner: found.owner.login,
        details: detailsOf(found, nowOf(this)()),
        ...(pulls ? { pulls } : {}),
      }
      chooseRepo(profile, env, chosen, kept)
      renderAnswer(this, outputFor(this), itemOf({ ...rowOf(chosen), added: true as const }))
    })

const listCommand = () =>
  answerEntity(
    annotate(new Command("list"), {
      effects: LOCAL_READ,
      examples: [`${CLI} work repos list`, `${CLI} work repos list --json`],
    }),
    "github_repo",
    REPO,
  )
    .description("list the repositories sync copies")
    .action(function (this: Command) {
      return inCommandRun(this, async () => {
        const { profile, env } = contextOf(this)
        const items = chosenRepos(profile, env).map(rowOf)
        // A profile that is not signed in has no list: refused as cli-core refuses a mistyped profile, not as "none".
        const owner = items.length ? undefined : ownerOf(this)
        renderAnswer(
          this,
          outputFor(this),
          listOf("repos list", {
            items,
            limit: Math.max(items.length, 1),
            has_more: false,
            ...(owner
              ? {
                  missing: [
                    {
                      field: "items",
                      why: `${profile} copies no repository yet; ${CLI} ${profile} repos add ${owner}/<name> chooses one`,
                    },
                  ],
                }
              : {}),
          }),
        )
      })
    })

const removeCommand = () =>
  answerEntity(
    annotate(new Command("remove"), {
      effects: LOCAL_WRITE,
      examples: [`${CLI} work repos remove octo-org/app`],
    }),
    "github_repo",
    REPO,
  )
    .description("stop copying a repository; its issues leave lists and search until added again")
    .argument("<repo>", "the repository as repos list names it")
    .action(function (this: Command, name: string) {
      return inCommandRun(this, async () => {
        const { profile, env } = contextOf(this)
        const gone = repoNamed(profile, env, name)
        unchooseRepo(profile, env, gone)
        renderAnswer(this, outputFor(this), itemOf({ ...rowOf(gone), removed: true as const }))
      })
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
  answerEntity(
    annotate(new Command("show"), {
      effects: LOCAL_READ,
      examples: [`${CLI} work repos show octo-org/app`, `${CLI} work repos show octo-org/app --json`],
    }),
    "github_repo_detail",
    REPO_DETAIL,
  )
    .description("a chosen repository as the last sync saw it, with its topics and README")
    .argument("<repo>", "the repository as repos list names it, or its id")
    .action(function (this: Command, name: string) {
      return inCommandRun(this, async () => {
        const { profile, env } = contextOf(this)
        const repo = repoNamed(profile, env, name)
        const documents = documentProfile<GitHubFile>(IDENTITY, env, profile)
        const held = documents.state("").read()
        // The repository's own details were read at `repos add` or the last sync that reached it, not the profile's.
        const checked = repo.details?.checked_at === undefined ? Number.NaN : Date.parse(repo.details.checked_at)
        const synced = Number.isNaN(checked) ? undefined : checked
        const readme = held.documents[readmeId(repo.id)]?.metadata.providerMetadata
        const skipped = held.skipped.find((one) => one.id === readmeId(repo.id))
        renderAnswer(
          this,
          outputFor(this),
          itemOf(
            {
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
            },
            {
              meta:
                synced === undefined
                  ? {}
                  : { as_of: new Date(synced).toISOString(), stale: nowOf(this)() - synced > STALE_MS },
            },
          ),
        )
      })
    })

/** `repos add|list|show|remove`: the repositories the selected profile's sync copies (plan, section 4). */
export const reposCommand = (): Command => {
  const repos = annotate(new Command("repos"), { effects: LOCAL_READ }).description(
    "the GitHub repositories this profile copies",
  )
  for (const one of [addCommand(), listCommand(), showCommand(), removeCommand()]) repos.addCommand(one)
  for (const one of [branchesCommand(), forcePushesCommand(), repoStatsCommand()]) repos.addCommand(one)
  return repos
}
