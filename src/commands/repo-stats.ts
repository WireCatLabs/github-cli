import { annotate } from "@wirecat/cli-base/commands"
import { answerEntity, itemOf, outputFor, REMOTE_READ, renderAnswer } from "@wirecat/cli-core"
import { Command } from "commander"
import * as v from "valibot"
import { contextOf, nowOf } from "../context.js"
import {
  iso,
  loginOf,
  MAX_PAGES,
  rowsOf,
  type Searched,
  SPREAD,
  searchRest,
  searchTime,
  spreadOf,
  time,
  UNTRUSTED,
  whole,
} from "../github/summary.js"
import { IDENTITY } from "../identity.js"
import { graphqlRead, repoOf, sinceOf } from "./live.js"

type Row = Record<string, unknown>

const CLI = IDENTITY.command

/** Reviews read per pull request; one with more says so in `missing`. */
const REVIEWS = 50

const PULL =
  "... on PullRequest { number state createdAt mergedAt isDraft author { login } " +
  `reviews(first: ${REVIEWS}) { totalCount nodes { submittedAt author { login } } } }`
const OPEN = "... on PullRequest { createdAt isDraft }"
const ISSUE = "... on Issue { createdAt closedAt stateReason }"

/**
 * Everything but later pages in one request: pull requests changed in the window (opened, merged or reviewed in it),
 * the open ones, issues closed in it, the default branch's commits in it with their checks' combined state, and the
 * releases. Field names from https://docs.github.com/graphql/reference (search, Commit.statusCheckRollup,
 * Repository.releases), read live on tj/commander.js, 2026-12-06.
 */
export const STATS_QUERY =
  "query GthbRepoStats($owner: String!, $name: String!, $since: GitTimestamp!, $pulls: String!, $open: String!, " +
  "$issues: String!) { repository(owner: $owner, name: $name) { " +
  "defaultBranchRef { name target { ... on Commit { history(since: $since, first: 100) { totalCount " +
  "nodes { statusCheckRollup { state } } } } } } " +
  "releases(first: 100, orderBy: {field: CREATED_AT, direction: DESC}) { pageInfo { hasNextPage } " +
  "nodes { publishedAt isDraft } } " +
  "openIssues: issues(states: OPEN) { totalCount } } " +
  `pulls: search(type: ISSUE, query: $pulls, first: 100) { issueCount pageInfo { hasNextPage endCursor } nodes { ${PULL} } } ` +
  `open: search(type: ISSUE, query: $open, first: 100) { issueCount pageInfo { hasNextPage endCursor } nodes { ${OPEN} } } ` +
  `issues: search(type: ISSUE, query: $issues, first: 100) { issueCount pageInfo { hasNextPage endCursor } nodes { ${ISSUE} } } }`

const REPORT = v.strictObject({
  repo: v.string(),
  since: v.string(),
  pulls: v.strictObject({
    opened: v.number(),
    merged: v.number(),
    open_now: v.number(),
    open_drafts: v.number(),
    open_age: SPREAD,
    time_to_first_review: SPREAD,
    waiting_for_first_review: v.number(),
    time_to_merge: SPREAD,
  }),
  reviews: v.strictObject({
    count: v.number(),
    by_person: v.array(v.strictObject({ login: v.string(), reviews: v.number() })),
  }),
  issues: v.strictObject({
    open_now: v.number(),
    closed: v.number(),
    close_time: SPREAD,
    closed_not_planned: v.number(),
  }),
  checks: v.strictObject({
    branch: v.nullable(v.string()),
    commits: v.number(),
    with_checks: v.number(),
    failed: v.number(),
    failure_rate: v.nullable(v.number()),
  }),
  releases: v.strictObject({
    published: v.number(),
    gap: SPREAD,
    last_published_at: v.nullable(v.string()),
  }),
  untrusted: UNTRUSTED,
})

const leftOut = (what: string, searched: Searched) =>
  searched.left > 0
    ? [{ field: what, why: `${searched.left} of ${searched.total} were past the ${MAX_PAGES} pages read` }]
    : []

/**
 * `repos stats <repo>`: a repository's pace over a window, from GitHub's own lists in one request (more only for lists
 * longer than 100). Durations are medians and 90th percentiles in ms.
 */
export const repoStatsCommand = (): Command =>
  answerEntity(
    annotate(new Command("stats"), {
      effects: REMOTE_READ,
      offline: false,
      partial: true,
      examples: [
        `${CLI} work repos stats octo-org/app --json`,
        `${CLI} work repos stats octo-org/app --since 30d --json`,
      ],
    }),
    "github_repo_stats",
    REPORT,
  )
    .description("pull request, review, issue, check and release numbers over a window, live")
    .argument("<repo>", "the repository as owner/name, such as octo-org/app")
    .option("--since <time>", "from this time on: 30d, or a date", "90d")
    .action(async function (this: Command, name: string, opts: { since: string }) {
      const repo = repoOf(name)
      const since = sinceOf(this, opts.since)
      const now = nowOf(this)()
      const read = graphqlRead(this)
      const { run } = contextOf(this)
      const at = searchTime(since)
      const queries = {
        pulls: `repo:${repo.full} is:pr updated:>=${at}`,
        open: `repo:${repo.full} is:pr is:open`,
        issues: `repo:${repo.full} is:issue closed:>=${at}`,
      }
      const { data, pulls, open, issues } = await run(async () => {
        const first = await whole(read, "GthbRepoStats", STATS_QUERY, {
          owner: repo.owner,
          name: repo.name,
          since: at,
          ...queries,
        })
        const rest = (key: keyof typeof queries, selection: string) =>
          searchRest(read, "GthbRepoStatsPage", queries[key], selection, (first[key] ?? {}) as Row)
        return {
          data: first,
          pulls: await rest("pulls", PULL),
          open: await rest("open", OPEN),
          issues: await rest("issues", ISSUE),
        }
      })
      const repository = (data.repository ?? {}) as Row

      const firstReview: number[] = []
      let waiting = 0
      const toMerge: number[] = []
      const load = new Map<string, number>()
      let reviewsLeft = 0
      let opened = 0
      for (const pull of pulls.nodes) {
        const author = loginOf(pull.author)
        const created = time(pull.createdAt)
        const reviews = rowsOf(pull.reviews).filter((one) => loginOf(one.author) !== author)
        if (Number((pull.reviews as Row | null)?.totalCount ?? 0) > REVIEWS) reviewsLeft += 1
        if (created >= since) {
          opened += 1
          const earliest = reviews
            .map((one) => time(one.submittedAt))
            .reduce((least, at) => (Number.isNaN(at) ? least : Math.min(least, at)), Number.POSITIVE_INFINITY)
          if (Number.isFinite(earliest)) firstReview.push(earliest - created)
          else if (pull.state === "OPEN") waiting += 1
        }
        if (time(pull.mergedAt) >= since) toMerge.push(time(pull.mergedAt) - created)
        for (const review of reviews) {
          const login = loginOf(review.author)
          if (login && time(review.submittedAt) >= since) load.set(login, (load.get(login) ?? 0) + 1)
        }
      }

      const history = (((repository.defaultBranchRef as Row | null)?.target as Row | null)?.history ?? {}) as Row
      const states = rowsOf(history).map((one) => (one.statusCheckRollup as Row | null)?.state)
      const checked = states.filter((state) => state === "SUCCESS" || state === "FAILURE" || state === "ERROR")
      const failed = checked.filter((state) => state !== "SUCCESS").length

      const published = rowsOf(repository.releases)
        .filter((one) => one.isDraft !== true && typeof one.publishedAt === "string")
        .map((one) => time(one.publishedAt))
        .sort((a, b) => b - a)
      const inWindow = published.filter((one) => one >= since)
      const previous = published.find((one) => one < since)
      const gapEnds = previous === undefined ? inWindow : [...inWindow, previous]
      const gaps = gapEnds.slice(1).map((older, index) => (gapEnds[index] as number) - older)
      const releasesCut =
        ((repository.releases as Row | null)?.pageInfo as Row | null)?.hasNextPage === true && previous === undefined

      const closed = issues.nodes.filter((one) => time(one.closedAt) >= since)
      const missing = [
        ...leftOut("pulls", pulls),
        ...leftOut("pulls.open_age", open),
        ...leftOut("issues.close_time", issues),
        ...(reviewsLeft > 0
          ? [
              {
                field: "reviews",
                why: `${reviewsLeft} pull requests have more than ${REVIEWS} reviews; their first ${REVIEWS} are counted`,
              },
            ]
          : []),
        ...(releasesCut
          ? [{ field: "releases", why: "the newest 100 releases all came in the window; older ones were not read" }]
          : []),
        ...(Number(history.totalCount ?? 0) > states.length
          ? [
              {
                field: "checks",
                why: `the last ${states.length} of ${history.totalCount} commits in the window were read`,
              },
            ]
          : []),
      ]
      const branch = ((repository.defaultBranchRef as Row | null)?.name as string | undefined) ?? null
      renderAnswer(
        this,
        outputFor(this),
        itemOf(
          {
            repo: repo.full,
            since: iso(since),
            pulls: {
              opened,
              merged: toMerge.length,
              open_now: open.total,
              open_drafts: open.nodes.filter((one) => one.isDraft === true).length,
              open_age: spreadOf(open.nodes.map((one) => now - time(one.createdAt))),
              time_to_first_review: spreadOf(firstReview),
              waiting_for_first_review: waiting,
              time_to_merge: spreadOf(toMerge),
            },
            reviews: {
              count: [...load.values()].reduce((sum, one) => sum + one, 0),
              by_person: [...load.entries()]
                .map(([login, reviews]) => ({ login, reviews }))
                .sort((a, b) => b.reviews - a.reviews || a.login.localeCompare(b.login)),
            },
            issues: {
              open_now: Number((repository.openIssues as Row | null)?.totalCount ?? 0),
              closed: issues.total,
              close_time: spreadOf(closed.map((one) => time(one.closedAt) - time(one.createdAt))),
              closed_not_planned: closed.filter((one) => one.stateReason === "NOT_PLANNED").length,
            },
            checks: {
              branch,
              commits: Number(history.totalCount ?? 0),
              with_checks: checked.length,
              failed,
              failure_rate: checked.length > 0 ? failed / checked.length : null,
            },
            releases: {
              published: inWindow.length,
              gap: spreadOf(gaps),
              last_published_at: published[0] === undefined ? null : iso(published[0]),
            },
            untrusted: ["reviews.by_person.login"],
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
