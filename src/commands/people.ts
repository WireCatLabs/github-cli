import { CliError } from "@wirecat/cli-base"
import { annotate } from "@wirecat/cli-base/commands"
import { answerEntity, itemOf, outputFor, REMOTE_READ, renderAnswer } from "@wirecat/cli-core"
import { Command } from "commander"
import * as v from "valibot"
import { ownerOf } from "../account.js"
import { contextOf, nowOf } from "../context.js"
import {
  iso,
  MAX_PAGES,
  rowsOf,
  type Searched,
  searchRest,
  searchTime,
  time,
  UNTRUSTED,
  whole,
} from "../github/summary.js"
import { IDENTITY } from "../identity.js"
import { graphqlRead, sinceOf } from "./live.js"

type Row = Record<string, unknown>

const CLI = IDENTITY.command

// https://docs.github.com/en/get-started/learning-about-github/types-of-github-accounts: a login is letters, digits
// and single hyphens, at most 39; GitHub's bots add `[bot]`.
const LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}(?:\[bot\])?$/

const PULL = "... on PullRequest { number title url state createdAt mergedAt repository { nameWithOwner } }"
const REVIEWED =
  "... on PullRequest { number title url state createdAt mergedAt repository { nameWithOwner } " +
  "reviews(last: 20, author: $login) { nodes { submittedAt } } }"
const ISSUE = "... on Issue { number title url state createdAt repository { nameWithOwner } }"

/**
 * One request: the person's pull requests opened and merged, the ones they reviewed, the issues they opened, all in
 * the profile's owner's repositories (`user:` takes a user or an organization, read live 2026-12-06), and their
 * commit contributions (https://docs.github.com/graphql/reference/objects#contributionscollection).
 */
export const ACTIVITY_QUERY =
  "query GthbActivity($login: String!, $from: DateTime!, $to: DateTime!, $opened: String!, $merged: String!, " +
  "$reviewed: String!, $issues: String!) { user(login: $login) { login contributionsCollection(from: $from, to: $to) { " +
  "restrictedContributionsCount commitContributionsByRepository(maxRepositories: 100) { " +
  "repository { nameWithOwner } contributions { totalCount } } } } " +
  `opened: search(type: ISSUE, query: $opened, first: 100) { issueCount pageInfo { hasNextPage endCursor } nodes { ${PULL} } } ` +
  `merged: search(type: ISSUE, query: $merged, first: 100) { issueCount pageInfo { hasNextPage endCursor } nodes { ${PULL} } } ` +
  `reviewed: search(type: ISSUE, query: $reviewed, first: 100) { issueCount pageInfo { hasNextPage endCursor } nodes { ${REVIEWED} } } ` +
  `issues: search(type: ISSUE, query: $issues, first: 100) { issueCount pageInfo { hasNextPage endCursor } nodes { ${ISSUE} } } }`

const ITEM = v.strictObject({
  repo: v.string(),
  number: v.number(),
  title: v.string(),
  state: v.string(),
  created_at: v.string(),
  merged_at: v.nullable(v.string()),
  url: v.string(),
})

const LIST = v.strictObject({ count: v.number(), items: v.array(ITEM) })

const REPORT = v.strictObject({
  login: v.string(),
  owner: v.string(),
  since: v.string(),
  pulls_opened: LIST,
  pulls_merged: LIST,
  pulls_reviewed: LIST,
  issues_opened: LIST,
  commits: v.strictObject({
    count: v.number(),
    by_repo: v.array(v.strictObject({ repo: v.string(), commits: v.number() })),
  }),
  not_visible: v.strictObject({ private_contributions: v.number() }),
  untrusted: UNTRUSTED,
})

const itemOfRow = (row: Row) => ({
  repo: String((row.repository as Row | null)?.nameWithOwner ?? ""),
  number: Number(row.number),
  title: String(row.title ?? ""),
  state: String(row.state ?? "").toLowerCase(),
  created_at: String(row.createdAt ?? ""),
  merged_at: typeof row.mergedAt === "string" ? row.mergedAt : null,
  url: String(row.url ?? ""),
})

const leftOut = (field: string, searched: Searched) =>
  searched.left > 0
    ? [{ field, why: `${searched.left} of ${searched.total} were past the ${MAX_PAGES} pages read` }]
    : []

/**
 * `people activity <login>`: what one person did in the profile's owner's repositories over a window, live. Commits
 * are GitHub's contribution count: commits on a default branch (or gh-pages) of a repository the person contributes to.
 */
export const peopleCommand = (): Command => {
  const activity = answerEntity(
    annotate(new Command("activity"), {
      effects: REMOTE_READ,
      offline: false,
      partial: true,
      examples: [
        `${CLI} work people activity octocat --json`,
        `${CLI} work people activity octocat --since 14d --json`,
      ],
    }),
    "github_person_activity",
    REPORT,
  )
    .description("one person's pull requests, reviews, issues and commits, live")
    .argument("<login>", "the person's GitHub login, such as octocat")
    .option("--since <time>", "from this time on: 14d, or a date", "30d")
    .action(async function (this: Command, login: string, opts: { since: string }) {
      if (!LOGIN.test(login))
        throw new CliError("validation_error", `${login} is not a GitHub login`, { reason: "input.invalid" })
      const owner = ownerOf(this)
      const since = sinceOf(this, opts.since)
      const now = nowOf(this)()
      // GitHub refuses a contributions window over a year (https://docs.github.com/graphql/reference/objects#user).
      if (now - since > 365 * 86_400_000)
        throw new CliError("validation_error", "--since reaches back at most a year for a person's activity", {
          reason: "input.invalid",
        })
      const at = searchTime(since)
      const scope = `user:${owner}`
      const queries = {
        opened: `author:${login} is:pr created:>=${at} ${scope}`,
        merged: `author:${login} is:pr merged:>=${at} ${scope}`,
        reviewed: `reviewed-by:${login} is:pr updated:>=${at} ${scope}`,
        issues: `author:${login} is:issue created:>=${at} ${scope}`,
      }
      const read = graphqlRead(this)
      const { run } = contextOf(this)
      const { data, lists } = await run(async () => {
        const first = await whole(read, "GthbActivity", ACTIVITY_QUERY, {
          login,
          from: iso(since),
          to: iso(now),
          ...queries,
        })
        const rest = (key: keyof typeof queries, selection: string, more?: { declared: string; variables: Row }) =>
          searchRest(read, "GthbActivityPage", queries[key], selection, (first[key] ?? {}) as Row, more)
        return {
          data: first,
          lists: {
            opened: await rest("opened", PULL),
            merged: await rest("merged", PULL),
            reviewed: await rest("reviewed", REVIEWED, { declared: ", $login: String!", variables: { login } }),
            issues: await rest("issues", ISSUE),
          },
        }
      })
      const user = data.user as Row | null
      if (!user) throw new CliError("not_found", `GitHub has no user ${login}`, { reason: "github.no-user" })
      const contributions = (user.contributionsCollection ?? {}) as Row
      const prefix = `${owner.toLowerCase()}/`
      const byRepo = ((contributions.commitContributionsByRepository ?? []) as Row[])
        .map((one) => ({
          repo: String((one.repository as Row | null)?.nameWithOwner ?? ""),
          commits: Number((one.contributions as Row | null)?.totalCount ?? 0),
        }))
        .filter((one) => one.repo.toLowerCase().startsWith(prefix) && one.commits > 0)
        .sort((a, b) => b.commits - a.commits || a.repo.localeCompare(b.repo))
      const reviewed = lists.reviewed.nodes.filter((row) =>
        rowsOf(row.reviews).some((review) => time(review.submittedAt) >= since),
      )
      const listOf = (searched: Searched, rows = searched.nodes) => ({
        count: rows === searched.nodes ? searched.total : rows.length,
        items: rows.map(itemOfRow),
      })
      const missing = [
        ...leftOut("pulls_opened", lists.opened),
        ...leftOut("pulls_merged", lists.merged),
        ...leftOut("pulls_reviewed", lists.reviewed),
        ...leftOut("issues_opened", lists.issues),
      ]
      renderAnswer(
        this,
        outputFor(this),
        itemOf(
          {
            login: String(user.login ?? login),
            owner,
            since: iso(since),
            pulls_opened: listOf(lists.opened),
            pulls_merged: listOf(lists.merged),
            pulls_reviewed: listOf(lists.reviewed, reviewed),
            issues_opened: listOf(lists.issues),
            commits: { count: byRepo.reduce((sum, one) => sum + one.commits, 0), by_repo: byRepo },
            not_visible: { private_contributions: Number(contributions.restrictedContributionsCount ?? 0) },
            untrusted: [
              "pulls_opened.items.title",
              "pulls_merged.items.title",
              "pulls_reviewed.items.title",
              "issues_opened.items.title",
            ],
          },
          {
            meta: {
              window: { since: iso(since), until: iso(now) },
              ...(missing.length ? { complete: false, truncated: true } : {}),
            },
            ...(missing.length ? { missing } : {}),
          },
        ),
      )
    })
  return annotate(new Command("people"), { effects: REMOTE_READ })
    .description("people on GitHub, read live")
    .addCommand(activity)
}
