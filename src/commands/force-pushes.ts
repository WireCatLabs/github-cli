import { annotate } from "@wirecat/cli-base/commands"
import { answerEntity, itemOf, outputFor, REMOTE_READ, renderAnswer } from "@wirecat/cli-core"
import { Command, InvalidArgumentError } from "commander"
import * as v from "valibot"
import { contextOf, nowOf } from "../context.js"
import { hasNext } from "../github/http.js"
import { iso, loginOf, rowsOf, time, UNTRUSTED, whole } from "../github/summary.js"
import { IDENTITY } from "../identity.js"
import { githubCall } from "./api.js"
import { graphqlRead, repoOf, sinceOf } from "./live.js"

type Row = Record<string, unknown>

const CLI = IDENTITY.command

/** Commits read back from each side of a push: the dropped ones are those the old head reaches and the new one not. */
const HISTORY = 100
/** Dropped commits listed per push; `dropped_count` counts them all. */
const LISTED = 20
/** Parents read of each old commit; a merge of more leaves the count unknown. */
const PARENTS = 10
const SHA = /^[0-9a-f]{40}$/

const DROPPED = v.strictObject({
  sha: v.string(),
  title: v.nullable(v.string()),
  author: v.nullable(v.string()),
  committed_at: v.nullable(v.string()),
})

const PUSH = v.strictObject({
  ref: v.string(),
  at: v.string(),
  actor: v.nullable(v.string()),
  before: v.string(),
  after: v.string(),
  dropped_count: v.nullable(v.number()),
  dropped_complete: v.boolean(),
  dropped: v.array(DROPPED),
  why: v.optional(v.string()),
})

const REPORT = v.strictObject({
  repo: v.string(),
  since: v.string(),
  counts: v.strictObject({ force_pushes: v.number(), dropped_commits: v.number() }),
  force_pushes: v.array(PUSH),
  untrusted: UNTRUSTED,
})

type Push = v.InferOutput<typeof PUSH>

const limitOf = (raw: string) => {
  const value = Number(raw)
  if (!Number.isInteger(value) || value < 1 || value > 50) throw new InvalidArgumentError("a whole number from 1 to 50")
  return value
}

/** Both sides of every push in one request: each SHA is checked as hex before it goes into the query. */
const historiesQuery = (pushes: { before: string; after: string }[]) =>
  "query GthbForcePushes($owner: String!, $name: String!) { repository(owner: $owner, name: $name) { " +
  pushes
    .map(
      ({ before, after }, at) =>
        `b${at}: object(oid: "${before}") { ... on Commit { history(first: ${HISTORY}) { nodes { oid ` +
        `committedDate messageHeadline author { user { login } } parents(first: ${PARENTS}) { totalCount nodes { oid } } ` +
        "} } } } " +
        `a${at}: object(oid: "${after}") { ... on Commit { history(first: ${HISTORY}) { nodes { oid committedDate } } } } `,
    )
    .join("") +
  "} }"

/**
 * The commits the old head reaches and the new one does not, following parents: in date order a branch's own commits
 * mix with those a merge brought in, so the first shared one ends nothing. `undefined` when the histories read do not
 * reach where the two part: past the old one's last commit, or at one older than everything read of the new one.
 */
const lostOf = (before: Row[], after: Row[], head: string): Set<string> | undefined => {
  const old = new Map(before.map((row) => [String(row.oid), row]))
  const kept = new Set(after.map((row) => String(row.oid)))
  const oldest =
    after.length < HISTORY
      ? Number.NEGATIVE_INFINITY
      : after.reduce((least, row) => Math.min(least, time(row.committedDate)), Number.POSITIVE_INFINITY)
  const lost = new Set<string>()
  const queue = [head]
  for (let sha = queue.pop(); sha !== undefined; sha = queue.pop()) {
    if (kept.has(sha) || lost.has(sha)) continue
    const row = old.get(sha)
    const parents = row?.parents as { totalCount?: number; nodes?: Row[] } | undefined
    const nodes = parents?.nodes ?? []
    if (!row || parents?.totalCount !== nodes.length || time(row.committedDate) <= oldest) return undefined
    lost.add(sha)
    for (const one of nodes) queue.push(String(one.oid))
  }
  return lost
}

const pushOf = (
  push: { ref: string; at: string; actor: string | null; before: string; after: string },
  old: unknown,
  now: unknown,
): Push => {
  const base = { ...push, dropped_count: null, dropped_complete: false, dropped: [] }
  if (!old) return { ...base, why: "GitHub no longer has the old head; its commits cannot be read" }
  if (!now) return { ...base, why: "GitHub no longer has the new head" }
  const before = rowsOf((old as Row).history)
  const dropping = lostOf(before, rowsOf((now as Row).history), push.before)
  // A rebase onto a default branch that moved far puts the shared commits past both reads: the count is unknown.
  if (!dropping)
    return {
      ...base,
      why:
        `the last ${HISTORY} commits of the old and the new head do not show where they part; ` +
        "api repos compare-commits with basehead <after>...<before> counts them",
    }
  const lost = before.filter((row) => dropping.has(String(row.oid)))
  const dropped = lost.slice(0, LISTED).map((row) => ({
    sha: String(row.oid),
    title: typeof row.messageHeadline === "string" ? row.messageHeadline : null,
    author: loginOf((row.author as Row | null)?.user),
    committed_at: typeof row.committedDate === "string" ? row.committedDate : null,
  }))
  return { ...base, dropped_count: lost.length, dropped_complete: true, dropped }
}

/**
 * `repos force-pushes <repo>`: GitHub's activity list of force pushes
 * (https://docs.github.com/rest/repos/repos#list-repository-activities), then one GraphQL request that reads back the
 * history of each old and new head: what the old head had that the new one lacks is what the push dropped. Two
 * requests for up to 50 pushes, where a compare per push takes one each.
 */
export const forcePushesCommand = (): Command =>
  answerEntity(
    annotate(new Command("force-pushes"), {
      effects: REMOTE_READ,
      offline: false,
      partial: true,
      examples: [
        `${CLI} work repos force-pushes octo-org/app --json`,
        `${CLI} work repos force-pushes octo-org/app --since 2026-11-01 --limit 5 --json`,
      ],
    }),
    "github_force_pushes",
    REPORT,
  )
    .description("a repository's force pushes and the commits each one dropped, live")
    .argument("<repo>", "the repository as owner/name, such as octo-org/app")
    .option("--since <time>", "from this time on: 30d, or a date", "90d")
    .option("--limit <n>", "how many force pushes, newest first, up to 50", limitOf, 20)
    .action(async function (this: Command, name: string, opts: { since: string; limit: number }) {
      const repo = repoOf(name)
      const since = sinceOf(this, opts.since)
      const call = githubCall(this)
      const read = graphqlRead(this)
      const { run } = contextOf(this)
      const pushes: { ref: string; at: string; actor: string | null; before: string; after: string }[] = []
      let more = false
      const now = nowOf(this)()
      const histories = await run(async () => {
        let cursor: string | undefined
        let page = true
        while (page && !more) {
          const { body, headers } = await call.withHeaders("repos/list-activities", {
            path: { owner: repo.owner, repo: repo.name },
            query: {
              activity_type: "force_push",
              direction: "desc",
              per_page: "100",
              ...(cursor ? { after: cursor } : {}),
            },
            headers: {},
            fields: {},
          })
          const rows = (Array.isArray(body) ? body : []) as Row[]
          for (const row of rows) {
            if (time(row.timestamp) < since) {
              page = false
              break
            }
            const before = String(row.before)
            const after = String(row.after)
            if (!SHA.test(before) || !SHA.test(after)) continue
            if (pushes.length === opts.limit) {
              more = true
              page = false
              break
            }
            pushes.push({
              ref: String(row.ref).replace(/^refs\/heads\//, ""),
              at: String(row.timestamp),
              actor: loginOf(row.actor),
              before,
              after,
            })
          }
          const next = /<[^>]*[?&]after=([^&>]+)[^>]*>;\s*rel="next"/.exec(headers.get("link") ?? "")?.[1]
          if (!hasNext(headers) || !next) page = false
          cursor = next ? decodeURIComponent(next) : undefined
        }
        if (pushes.length === 0) return {}
        return whole(read, "GthbForcePushes", historiesQuery(pushes), { owner: repo.owner, name: repo.name })
      })
      const repository = ((histories as Row).repository ?? {}) as Row
      const found = pushes.map((push, at) => pushOf(push, repository[`b${at}`], repository[`a${at}`]))
      const unknown = found.filter((one) => !one.dropped_complete).length
      const missing = [
        ...(more
          ? [
              {
                field: "force_pushes",
                why: `more force pushes than --limit ${opts.limit} came since ${iso(since)}; a larger --limit or a later --since reads them`,
              },
            ]
          : []),
        ...(unknown > 0
          ? [
              {
                field: "force_pushes.dropped",
                why: `${unknown} force pushes have no full list of dropped commits; each one's why says what is missing`,
              },
            ]
          : []),
      ]
      renderAnswer(
        this,
        outputFor(this),
        itemOf(
          {
            repo: repo.full,
            since: iso(since),
            counts: {
              force_pushes: found.length,
              dropped_commits: found.reduce((sum, one) => sum + (one.dropped_count ?? 0), 0),
            },
            force_pushes: found,
            untrusted: [
              "force_pushes.ref",
              "force_pushes.actor",
              "force_pushes.dropped.title",
              "force_pushes.dropped.author",
            ],
          },
          {
            meta: {
              window: { since: iso(since), until: iso(now) },
              ...(missing.length > 0 ? { complete: false } : {}),
              ...(more ? { truncated: true } : {}),
            },
            ...(missing.length > 0 ? { missing } : {}),
          },
        ),
      )
    })
