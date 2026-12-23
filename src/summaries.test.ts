import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { afterEach, expect, it } from "vitest"
import { APP, codeHost } from "./testing/code-host.js"
import type { FakeGitHub } from "./testing/fake-github.js"
import { runCli } from "./testing/harness.js"

const DAY = 86_400_000
const fakes: FakeGitHub[] = []

afterEach(() => {
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

/** The code host two days back from the real clock: `--since` and `--before-time` count from now. */
const host = () => {
  const made = codeHost(Date.now() - 2 * DAY)
  fakes.push(made.github)
  return made
}

const graphqlCalls = (github: FakeGitHub) => github.calls.filter((call) => call.operation === "graphql").length
const restCalls = (github: FakeGitHub) => github.calls.filter((call) => call.operation !== "graphql").length

const item = async (github: FakeGitHub, ...args: string[]) => {
  const ran = await runCli(["personal", ...args, "--json"], { service: github })
  expect(ran.code, ran.err).toBe(0)
  return ran.json() as { item: Record<string, unknown>; meta: Record<string, unknown>; missing?: unknown[] }
}

it("repos branches tells unmerged branches from merged ones in one GraphQL request (gthb#32)", async () => {
  const { github, later } = host()
  github.branch(APP, "same", "main")
  github.branch(APP, "done", "main")
  later(5)
  github.commit(APP, { branch: "done", message: "done-a" })
  github.openPull(APP, { number: 5, head: "done", title: "Finish it" })
  later(5)
  github.mergePull(APP, 5, "squash")
  github.branch(APP, "stacked", "main")
  github.commit(APP, { branch: "stacked", message: "stacked-a" })
  github.openPull(APP, { number: 6, head: "stacked", base: "bulk", title: "On top of bulk" })
  later(5)
  github.mergePull(APP, 6, "squash")
  later(5)
  github.commit(APP, { branch: "main", message: "after" })

  const answer = await item(github, "repos", "branches", APP)
  expect(graphqlCalls(github)).toBe(1)
  expect(restCalls(github)).toBe(0)
  const report = answer.item as {
    default_branch: string
    counts: Record<string, number>
    branches: { name: string; ahead_by: number; behind_by: number; merged: boolean; open_pull: number | null }[]
  }
  expect(report.default_branch).toBe("main")
  expect(report.counts).toEqual({ branches: 8, read: 8, unmerged: 5, listed: 7 })
  // Merged into bulk, not into main: its work has not reached the default branch.
  expect(Object.fromEntries(report.branches.map((one) => [one.name, one])).stacked).toMatchObject({ merged: false })
  const byName = Object.fromEntries(report.branches.map((one) => [one.name, one]))
  expect(byName.spike).toMatchObject({ ahead_by: 2, behind_by: 2, merged: false, open_pull: null })
  expect(byName.theme).toMatchObject({ ahead_by: 1, merged: false, open_pull: 3 })
  // A squash merge leaves the branch's commit "ahead"; the pull request merged after it says its work landed.
  expect(byName.done).toMatchObject({ ahead_by: 1, merged: true, merged_pull: { number: 5 } })
  expect(byName.same).toMatchObject({ ahead_by: 0, merged: true })
  expect(answer.meta.complete).toBe(true)

  const unmerged = await item(github, "repos", "branches", APP, "--unmerged", "--before-time", "1h")
  expect((unmerged.item.branches as { name: string }[]).map((one) => one.name).sort()).toEqual([
    "bulk",
    "idea",
    "spike",
    "stacked",
    "theme",
  ])
  const none = await item(github, "repos", "branches", APP, "--before-time", "30d")
  expect(none.item.branches).toEqual([])
})

it("repos force-pushes counts a dropped branch's commits past the ones a merge of main brought in", async () => {
  const { github, later } = host()
  github.branch(APP, "feat", "main")
  const mine = [1, 2, 3].map((n) => {
    later(5)
    return github.commit(APP, { branch: "feat", message: `feat-${n}` })
  })
  later(5)
  const onMain = github.commit(APP, { branch: "main", message: "main moves" })
  later(5)
  const merge = github.commit(APP, { parents: [mine[2] as string, onMain], message: "Merge main into feat" })
  github.forcePush(APP, "feat", merge)
  later(5)
  const redo = github.commit(APP, { parents: [onMain], message: "feat in one" })
  github.forcePush(APP, "feat", redo)

  const pushes = (await item(github, "repos", "force-pushes", APP)).item.force_pushes as Record<string, unknown>[]
  expect(pushes[0]).toMatchObject({
    dropped_count: 4,
    dropped_complete: true,
    dropped: [{ title: "Merge main into feat" }, { title: "feat-3" }, { title: "feat-2" }, { title: "feat-1" }],
  })
})

it("repos force-pushes does not count a commit the new head may hold past the history read of it", async () => {
  const { github, later } = host()
  github.branch(APP, "long", "main")
  later(5)
  const early = github.commit(APP, { branch: "long", message: "early" })
  for (let n = 0; n < 120; n += 1) {
    later(1)
    github.commit(APP, { branch: "long", message: `long-${n}` })
  }
  later(5)
  const side = github.commit(APP, { parents: [early], message: "side" })
  github.branch(APP, "side", side)
  later(5)
  github.forcePush(APP, "side", github.commit(APP, { branch: "long", message: "last" }))

  const answer = await item(github, "repos", "force-pushes", APP)
  expect(answer.item.force_pushes).toMatchObject([
    { dropped_count: null, dropped_complete: false, why: expect.stringContaining("where they part") },
  ])
  expect(answer.meta.complete).toBe(false)
})

it("repos force-pushes names the commits each force push dropped, in two requests (gthb#32)", async () => {
  const { github, spike, later } = host()
  const main = github.branch(APP, "redo", "main")
  later(5)
  const redo = github.commit(APP, { parents: [main], message: "spike-redo" })
  github.forcePush(APP, "spike", redo, "octo-friend")
  later(5)
  const idea = github.commit(APP, { branch: "idea", message: "idea-b" })
  const other = github.commit(APP, { parents: [main], message: "idea-redo" })
  github.forcePush(APP, "idea", other)
  github.gc(APP, idea)

  const answer = await item(github, "repos", "force-pushes", APP)
  expect(restCalls(github)).toBe(1)
  expect(graphqlCalls(github)).toBe(1)
  const pushes = answer.item.force_pushes as {
    ref: string
    actor: string
    dropped_count: number | null
    dropped_complete: boolean
    dropped: { sha: string; title: string }[]
    why?: string
  }[]
  expect(pushes.map((one) => one.ref)).toEqual(["idea", "spike"])
  const [gone, dropped] = pushes
  expect(dropped).toMatchObject({ actor: "octo-friend", dropped_count: 2, dropped_complete: true })
  expect(dropped?.dropped.map((one) => one.sha)).toEqual([...spike].reverse())
  expect(dropped?.dropped.map((one) => one.title)).toEqual(["spike-b", "spike-a"])
  // The old head was collected: what it held can no longer be read, and the answer says so instead of "none".
  expect(gone).toMatchObject({ dropped_count: null, dropped_complete: false })
  expect(gone?.why).toMatch(/no longer has the old head/)
  expect(answer.item.counts).toEqual({ force_pushes: 2, dropped_commits: 2 })
  expect(answer.meta.complete).toBe(false)
  expect(answer.missing).toEqual([{ field: "force_pushes.dropped", why: expect.stringContaining("1 force pushes") }])

  const recent = await item(github, "repos", "force-pushes", APP, "--since", "1h")
  expect(recent.item.force_pushes).toEqual([])
  expect(recent.meta.complete).toBe(true)

  const limited = await item(github, "repos", "force-pushes", APP, "--limit", "1")
  expect((limited.item.force_pushes as unknown[]).length).toBe(1)
  expect(limited.meta).toMatchObject({ complete: false, truncated: true })
})

it("repos stats measures pull requests, reviews, issues, checks and releases in one request (gthb#32)", async () => {
  const { github, later } = host()
  const opened = Date.now() - 3 * DAY
  const bug = github.addIssue(APP, 20, { title: "Old bug", created_at: new Date(opened).toISOString() })
  later(60)
  github.touch(bug, {
    state: "closed",
    state_reason: "completed",
    closed_at: new Date(opened + DAY + 2 * 3_600_000).toISOString(),
  })
  const head = github.commit(APP, { branch: "main", message: "checked" })
  github.setChecks(APP, head, "FAILURE")
  const next = github.commit(APP, { branch: "main", message: "fixed" })
  github.setChecks(APP, next, "SUCCESS")

  const answer = await item(github, "repos", "stats", APP, "--since", "30d")
  expect(graphqlCalls(github)).toBe(1)
  const report = answer.item as Record<string, Record<string, unknown>>
  expect(report.pulls).toMatchObject({ opened: 4, merged: 2, open_now: 2, waiting_for_first_review: 1 })
  expect(report.pulls?.time_to_first_review).toMatchObject({ count: 2 })
  expect(report.pulls?.time_to_merge).toMatchObject({ count: 2 })
  expect(report.reviews).toEqual({ count: 3, by_person: [{ login: "octo-friend", reviews: 3 }] })
  expect(report.issues).toMatchObject({ open_now: 0, closed: 1, closed_not_planned: 0 })
  expect(report.issues).toMatchObject({ close_time: { count: 1, median_ms: DAY + 2 * 3_600_000 } })
  expect(report.checks).toMatchObject({ branch: "main", with_checks: 2, failed: 1, failure_rate: 0.5 })
  expect(report.releases).toMatchObject({ published: 1, gap: { count: 0, median_ms: null, p90_ms: null } })
  expect(answer.meta.window).toMatchObject({ since: expect.any(String), until: expect.any(String) })
  expect(answer.meta.complete).toBe(true)
})

it("people activity counts a person's pull requests, reviews and commits in the owner's repositories (gthb#32)", async () => {
  const { github } = host()
  const author = await item(github, "people", "activity", "octo-org", "--since", "14d")
  expect(graphqlCalls(github)).toBe(1)
  expect(author.item).toMatchObject({
    login: "octo-org",
    owner: "octo-org",
    pulls_opened: { count: 5 },
    pulls_merged: { count: 2 },
    pulls_reviewed: { count: 0, items: [] },
    issues_opened: { count: 0 },
  })
  const reviewer = await item(github, "people", "activity", "octo-friend")
  expect(
    (reviewer.item.pulls_reviewed as { items: { number: number }[] }).items.map((one) => one.number).sort(),
  ).toEqual([1, 3])
  // GitHub counts commits on the default branch: the squashed cache commits and unmerged branches are not in it.
  const committer = await item(github, "people", "activity", "octo-owner")
  expect(committer.item.commits).toEqual({
    count: 8,
    by_repo: [
      { repo: "octo-org/app", commits: 6 },
      { repo: "octo-org/docs", commits: 2 },
    ],
  })

  for (const args of [["no such"], ["octo-owner", "--since", "400d"]]) {
    const bad = await runCli(["personal", "people", "activity", ...args, "--json"], { service: github })
    expect(bad.code).toBe(2)
    expect(bad.json()).toMatchObject({ error: { code: "validation_error" } })
  }
})

it("api graphql answers a read query and refuses a mutation, code and an oversized read before sending (gthb#32)", async () => {
  const { github } = host()
  const viewer = await item(github, "api", "graphql", "query { viewer { login } }")
  expect(viewer.item).toEqual({ viewer: { login: "octo-owner" } })

  const refs = await item(
    github,
    "api",
    "graphql",
    'query GthbProbe($o: String!, $r: String!) { repository(owner: $o, name: $r) { refs(refPrefix: "refs/heads/", first: 2) { totalCount nodes { name } } } }',
    "--variables",
    '{"o":"octo-org","r":"app"}',
  )
  expect(refs.item).toMatchObject({
    repository: { refs: { totalCount: 5, nodes: [{ name: "bulk" }, { name: "idea" }] } },
  })
  const sent = github.calls.length

  for (const [query, reason] of [
    ['mutation { addStar(input: {starrableId: "x"}) { clientMutationId } }', "graphql.write"],
    ["subscription { viewer { login } }", "graphql.write"],
    [
      '{ repository(owner: "octo-org", name: "app") { object(expression: "HEAD:README.md") { ... on Blob { text } } } }',
      "graphql.code-field",
    ],
    ['{ repository(owner: "octo-org", name: "app") { x: tempCloneToken } }', "graphql.code-field"],
    [
      '{ search(type: ISSUE, query: "a", first: 100) { nodes { ... on PullRequest { reviews(first: 100) { nodes { body } } } } } }',
      "graphql.too-large",
    ],
    ["query { viewer { login }", "graphql.syntax"],
  ] as const) {
    const refused = await runCli(["personal", "api", "graphql", query, "--json"], { service: github })
    expect(refused.code, query).toBe(2)
    expect(refused.json(), query).toMatchObject({ error: { code: "validation_error", reason } })
  }
  expect(github.calls.length).toBe(sent)

  const partial = await runCli(
    [
      "personal",
      "api",
      "graphql",
      'query { viewer { login } repository(owner: "octo-org", name: "gone") { nameWithOwner } }',
      "--json",
    ],
    { service: github },
  )
  expect(partial.code).not.toBe(0)
  const body = JSON.parse(partial.out) as { item: unknown; missing: unknown[]; meta: { complete: boolean } }
  expect(body.item).toEqual({ viewer: { login: "octo-owner" }, repository: null })
  expect(body.missing).toEqual([{ field: "repository", why: expect.stringContaining("NOT_FOUND") }])
  expect(body.meta.complete).toBe(false)
  // GitHub's message names the repository it could not find; only its constant type is repeated.
  expect(partial.out).not.toContain("Could not resolve")
})

it("a deny on api.graphql stops it before any request", async () => {
  const { github } = host()
  const dir = process.env.WCGTHB_CONFIG_DIR ?? ""
  mkdirSync(dir, { recursive: true })
  writeFileSync(
    join(dir, "config.json"),
    JSON.stringify({ profiles: { personal: { permissions: { "api.graphql": "deny" } } } }),
  )
  try {
    const ran = await runCli(["personal", "api", "graphql", "query { viewer { login } }", "--json"], {
      service: github,
    })
    expect(ran.code).not.toBe(0)
    expect(ran.json()).toMatchObject({ error: { code: "permission_error" } })
    expect(github.calls).toEqual([])
  } finally {
    rmSync(join(dir, "config.json"))
  }
})
