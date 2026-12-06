import { annotate } from "@wirecat/cli-base/commands"
import { answerEntity, itemOf, outputFor, REMOTE_READ, renderAnswer } from "@wirecat/cli-core"
import { Command } from "commander"
import * as v from "valibot"
import { contextOf } from "../context.js"
import { iso, loginOf, MAX_PAGES, rowsOf, time, UNTRUSTED, whole } from "../github/summary.js"
import { IDENTITY } from "../identity.js"
import { graphqlRead, repoOf, sinceOf } from "./live.js"

type Row = Record<string, unknown>

const CLI = IDENTITY.command

/** Branches a request: each with its last commit, its comparison with the default branch and its pull requests. */
const PAGE = 100
/** A branch's newest merged pull requests read, so one merged into another base does not hide one into the default. */
const MERGED_PULLS = 5

/**
 * `Ref.compare(headRef)` compares this ref as the base with `HEAD`, the default branch, as the head
 * (https://docs.github.com/graphql/reference/objects#ref): its `behindBy` is what the branch has that the default
 * branch lacks. `associatedPullRequests` are the pull requests whose head is this branch. Read live on
 * tj/commander.js, 2026-12-06.
 */
export const BRANCHES_QUERY =
  "query GthbBranches($owner: String!, $name: String!, $after: String) { repository(owner: $owner, name: $name) { " +
  "defaultBranchRef { name } " +
  `refs(refPrefix: "refs/heads/", first: ${PAGE}, after: $after) { totalCount pageInfo { hasNextPage endCursor } ` +
  "nodes { name target { ... on Commit { committedDate author { user { login } } } } " +
  'compare(headRef: "HEAD") { aheadBy behindBy } ' +
  `merged: associatedPullRequests(first: ${MERGED_PULLS}, states: MERGED, orderBy: {field: UPDATED_AT, direction: DESC}) ` +
  "{ nodes { number mergedAt baseRefName } } " +
  "open: associatedPullRequests(first: 1, states: OPEN) { nodes { number } } } } } }"

const BRANCH = v.strictObject({
  name: v.string(),
  last_commit_at: v.nullable(v.string()),
  last_commit_author: v.nullable(v.string()),
  ahead_by: v.nullable(v.number()),
  behind_by: v.nullable(v.number()),
  merged: v.nullable(v.boolean()),
  merged_pull: v.nullable(v.strictObject({ number: v.number(), merged_at: v.string() })),
  open_pull: v.nullable(v.number()),
})

const REPORT = v.strictObject({
  repo: v.string(),
  default_branch: v.nullable(v.string()),
  before_time: v.nullable(v.string()),
  unmerged_only: v.boolean(),
  counts: v.strictObject({ branches: v.number(), read: v.number(), unmerged: v.number(), listed: v.number() }),
  branches: v.array(BRANCH),
  untrusted: UNTRUSTED,
})

type Branch = v.InferOutput<typeof BRANCH>

/**
 * Merged means the default branch has every commit of the branch, or a pull request from it into the default branch
 * merged after its last commit: a squash or rebase merge leaves the branch's own commits "ahead", though their change
 * landed. Null when GitHub gave no comparison and no such pull request: not known.
 */
const branchOf = (node: Row, defaultBranch: string | null): Branch => {
  const target = (node.target ?? {}) as Row
  const compare = node.compare as Row | null
  const ahead = typeof compare?.behindBy === "number" ? compare.behindBy : null
  const behind = typeof compare?.aheadBy === "number" ? compare.aheadBy : null
  const pull = rowsOf(node.merged).find((one) => one.baseRefName === defaultBranch)
  const last = typeof target.committedDate === "string" ? target.committedDate : null
  const mergedPull =
    pull && typeof pull.mergedAt === "string" ? { number: Number(pull.number), merged_at: pull.mergedAt } : null
  const landed = mergedPull !== null && last !== null && time(mergedPull.merged_at) >= time(last)
  const open = rowsOf(node.open)[0]
  return {
    name: String(node.name),
    last_commit_at: last,
    last_commit_author: loginOf((target.author as Row | null)?.user),
    ahead_by: ahead,
    behind_by: behind,
    merged: ahead === 0 || landed ? true : ahead === null ? null : false,
    merged_pull: mergedPull,
    open_pull: open ? Number(open.number) : null,
  }
}

/** `repos branches <repo>`: each branch with its last commit and whether its work reached the default branch. */
export const branchesCommand = (): Command =>
  answerEntity(
    annotate(new Command("branches"), {
      effects: REMOTE_READ,
      offline: false,
      partial: true,
      examples: [
        `${CLI} work repos branches octo-org/app --json`,
        `${CLI} work repos branches octo-org/app --unmerged --before-time 90d --json`,
      ],
    }),
    "github_branches",
    REPORT,
  )
    .description("a repository's branches: last commit, ahead and behind, merged or not, live")
    .argument("<repo>", "the repository as owner/name, such as octo-org/app")
    .option("--unmerged", "only branches whose work has not reached the default branch, or may not have")
    .option("--before-time <time>", "only branches whose last commit came before this time: 90d, or a date")
    .action(async function (this: Command, name: string, opts: { unmerged?: boolean; beforeTime?: string }) {
      const repo = repoOf(name)
      const before = opts.beforeTime === undefined ? undefined : sinceOf(this, opts.beforeTime, "--before-time")
      const read = graphqlRead(this)
      const { run } = contextOf(this)
      const nodes: Row[] = []
      let total = 0
      let defaultBranch: string | null = null
      let after: string | null = null
      let pages = 0
      let more = true
      await run(async () => {
        while (more && pages < MAX_PAGES) {
          const data = await whole(read, "GthbBranches", BRANCHES_QUERY, { owner: repo.owner, name: repo.name, after })
          const repository = (data.repository ?? {}) as Row
          defaultBranch = ((repository.defaultBranchRef as Row | null)?.name as string | undefined) ?? null
          const refs = (repository.refs ?? {}) as Row
          total = Number(refs.totalCount ?? 0)
          for (const node of rowsOf(refs)) nodes.push(node)
          const page = (refs.pageInfo ?? {}) as Row
          more = page.hasNextPage === true
          after = typeof page.endCursor === "string" ? page.endCursor : null
          pages += 1
        }
      })
      const all = nodes.filter((node) => node.name !== defaultBranch).map((node) => branchOf(node, defaultBranch))
      const unmerged = all.filter((one) => one.merged === false).length
      const listed = all
        .filter((one) => !opts.unmerged || one.merged !== true)
        .filter((one) => before === undefined || (one.last_commit_at !== null && time(one.last_commit_at) < before))
        .sort((a, b) => time(a.last_commit_at) - time(b.last_commit_at) || a.name.localeCompare(b.name))
      const left = Math.max(0, total - nodes.length)
      renderAnswer(
        this,
        outputFor(this),
        itemOf(
          {
            repo: repo.full,
            default_branch: defaultBranch,
            before_time: before === undefined ? null : iso(before),
            unmerged_only: opts.unmerged === true,
            counts: { branches: total, read: nodes.length, unmerged, listed: listed.length },
            branches: listed,
            untrusted: ["branches.name", "branches.last_commit_author", "default_branch"],
          },
          left > 0
            ? {
                missing: [
                  {
                    field: "branches",
                    why: `${left} of ${total} branches are past the ${MAX_PAGES * PAGE} read; api graphql pages on`,
                  },
                ],
                meta: { complete: false, truncated: true },
              }
            : {},
        ),
      )
    })
