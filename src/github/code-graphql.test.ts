import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { graphqlDocument } from "@wirecat/cli-base/codegen/runtime"
import { type MessageStore, openStore, runBudget, syncCode } from "@wirecat/cli-core"
import { afterEach, describe, expect, it } from "vitest"
import { codeHost, codeSourceOver } from "../testing/code-host.js"
import type { FakeGitHub } from "../testing/fake-github.js"
import { graphqlCost } from "../testing/fake-github-graphql.js"
import { GRAPHQL_REPOSITORY, graphqlChangeOf, graphqlFailure, pullsPage } from "./code-graphql.js"

const fakes: FakeGitHub[] = []
const stores: MessageStore[] = []
const account = { provider: "github", account: "github.com/9001/octo-org" }

afterEach(async () => {
  for (const store of stores.splice(0)) await store.close()
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

const opened = async () => {
  const store = await openStore({ path: join(mkdtempSync(join(tmpdir(), "code-graphql-")), "store.db") })
  stores.push(store)
  return store
}

const host = () => {
  const made = codeHost()
  fakes.push(made.github)
  return made
}

/** The REST operations that read one pull request's parts, and GitHub's per-commit read. */
const PART_READS = [
  "pulls/list-files",
  "pulls/list-commits",
  "pulls/list-reviews",
  "pulls/list-review-comments",
  "issues/list-comments",
]
const called = (github: FakeGitHub) => {
  const operations = github.calls.map((call) => call.operation ?? "")
  const graphql = github.calls.filter((call) => call.operation === "graphql")
  const query = (call: (typeof github.calls)[number]) => String((call.body as { query?: unknown } | undefined)?.query)
  return {
    parts: github.calls
      .filter((call) => PART_READS.includes(call.operation ?? ""))
      .map((call) => `${call.operation} ${call.path.pull_number ?? call.path.issue_number}`),
    pages: graphql.filter((call) => query(call).includes("pullRequests(")).length,
    singles: graphql.filter((call) => query(call).includes("pullRequest(")).length,
    commits: operations.filter((one) => one === "repos/get-commit").length,
  }
}

const document = (selection: string) => graphqlDocument(GRAPHQL_REPOSITORY.binding as never, selection)

describe("the GraphQL query", () => {
  it("costs GitHub 14 points a page of 25 pull requests with their parts, and asks for no code", () => {
    const page = graphqlCost(document(pullsPage(null)), { owner: "octo-org", name: "app" })
    expect(page).toEqual({ points: 14, nodes: expect.any(Number) })
    expect(page.nodes).toBeLessThan(500_000)
    for (const query of [pullsPage(null), pullsPage("Y3Vyc29yOnYyOjI0")]) expect(query).not.toMatch(/diffHunk|patch/i)
  })
})

describe("GraphQL answers read as REST's", () => {
  it("a bot's login keeps REST's [bot] suffix, which GraphQL leaves out (live, tj/commander.js#2699)", () => {
    const node = {
      fullDatabaseId: "1",
      number: 1,
      title: "Bump",
      state: "OPEN",
      createdAt: "2026-11-01T10:00:00Z",
      updatedAt: "2026-11-01T10:00:00Z",
      author: { __typename: "Bot", login: "dependabot", databaseId: 49699333 },
    }
    expect(graphqlChangeOf("101", node).author).toEqual({
      externalId: "49699333",
      kind: "bot",
      login: "dependabot[bot]",
    })
  })

  it("a refusal answered with an HTTP status, not 200, reads as REST's: a secondary limit is a rate limit", () => {
    const failure = graphqlFailure(403, { message: "You have exceeded a secondary rate limit." })
    expect(failure?.code).toBe("rate_limited")
  })
})

describe("the code sync over GraphQL", () => {
  it("reads every pull request's parts with its page of cards: no request per pull request", async () => {
    const { github, now, since } = host()
    const report = await syncCode(codeSourceOver(github, undefined, { graphql: true }), await opened(), account, {
      now: now(),
      since,
    })
    expect(report.synced.filter((one) => one.error)).toEqual([])
    expect(report.complete).toBe(true)
    // #4 changes 150 files, more than one GraphQL page of them: only that list comes from REST, in two pages of 100.
    expect(called(github)).toMatchObject({
      parts: ["pulls/list-files 4", "pulls/list-files 4"],
      pages: 2,
      singles: 0,
    })
  })

  it("stores what the REST read stores", async () => {
    const rest = host()
    const plain = await opened()
    await syncCode(codeSourceOver(rest.github), plain, account, { now: rest.now(), since: rest.since })
    const viaGraphql = host()
    const given = await opened()
    await syncCode(codeSourceOver(viaGraphql.github, undefined, { graphql: true }), given, account, {
      now: viaGraphql.now(),
      since: viaGraphql.since,
    })
    const pulls = [
      ["101", "1"],
      ["101", "2"],
      ["101", "3"],
      ["101", "4"],
      ["102", "1"],
    ] as const
    const read = (store: MessageStore) =>
      Promise.all(
        pulls.map(async ([repository, number]) => ({
          card: (await store.code.change(account, repository, number))?.record,
          parts: await store.code.changeParts(account, repository, number),
        })),
      )
    const stored = await read(given)
    expect(stored.every((one) => one.card !== undefined)).toBe(true)
    expect(stored).toEqual(await read(plain))
  })

  it("gives each part beside its card field for field as the REST reads give it", async () => {
    const { github } = host()
    const context = { spend: () => {}, gap: () => {}, truncated: () => {} }
    const rest = codeSourceOver(github)
    const viaGraphql = codeSourceOver(github, undefined, { graphql: true })
    let compared = 0
    for (const repository of ["101", "102"]) {
      const scope = { repository }
      const page = await viaGraphql.changes("changes", scope, null, undefined, context)
      if (!("items" in page)) throw new Error("a reset")
      for (const card of page.items) {
        for (const [part, items] of Object.entries(card.parts ?? {})) {
          const all: unknown[] = []
          let next: string | undefined
          do {
            const read = await rest.part(scope, card.externalId, part as never, next, context)
            all.push(...(read.items ?? []))
            next = read.hasMore ? read.nextCursor : undefined
          } while (next)
          expect({ change: card.externalId, part, items }).toEqual({ change: card.externalId, part, items: all })
          compared += 1
        }
      }
    }
    // Five pull requests, four parts each, less #4's files and the parts after them.
    expect(compared).toBe(16)
  })

  it("a run stopped right after the cards leaves only the pull request GraphQL could not give whole", async () => {
    const { github, now, since } = host()
    const store = await opened()
    // 16 requests: the repositories, their refs and both pages of cards, and no part read.
    const first = await syncCode(codeSourceOver(github, undefined, { graphql: true }), store, account, {
      now: now(),
      since,
      budget: runBudget({ requests: 16 }),
    })
    expect(first.complete).toBe(false)
    expect(called(github).parts).toEqual([])
    const pulls: [string, string][] = [
      ["101", "1"],
      ["101", "2"],
      ["101", "3"],
      ["102", "1"],
    ]
    const read = await Promise.all(
      pulls.map(
        async ([repository, number]) =>
          (await store.code.changeParts(account, repository, `${repository}#${number}`))?.readAt,
      ),
    )
    expect(read).toEqual([expect.any(Number), expect.any(Number), expect.any(Number), expect.any(Number)])
    // A new process holds nothing from the first: #4, whose 150 files outgrow a GraphQL page, is read through REST.
    const second = await syncCode(codeSourceOver(github, undefined, { graphql: true }), store, account, {
      now: now() + 60_000,
      since,
    })
    expect(second.complete).toBe(true)
    expect(called(github)).toMatchObject({
      parts: [
        "pulls/list-files 4",
        "pulls/list-files 4",
        "pulls/list-commits 4",
        "pulls/list-reviews 4",
        "pulls/list-review-comments 4",
        "issues/list-comments 4",
      ],
      singles: 0,
    })
  })

  it("reads the file lists only of commits no pull request holds or merged as", async () => {
    const { github, now, since } = host()
    const store = await opened()
    await syncCode(codeSourceOver(github, undefined, { graphql: true }), store, account, { now: now(), since })
    const messages = await Promise.all(
      github.calls
        .filter((call) => call.operation === "repos/get-commit")
        .map(async (call) => {
          const repository = call.path.repo === "app" ? "101" : "102"
          return (await store.code.revision(account, repository, String(call.path.ref)))?.record.title
        }),
    )
    // config was pushed to main; spike and idea are branches without a pull request; docs has no merged one.
    expect(messages.sort()).toEqual(["config", "idea", "install", "spike-a", "spike-b", "usage"])
  })

  it("reads a page through REST when GitHub's GraphQL times out", async () => {
    const { github, now, since } = host()
    github.graphqlTimesOut(1)
    const report = await syncCode(codeSourceOver(github, undefined, { graphql: true }), await opened(), account, {
      now: now(),
      since,
    })
    expect({ errors: report.synced.filter((one) => one.error), gaps: report.gaps, tasks: report.tasks }).toEqual({
      errors: [],
      gaps: [],
      tasks: expect.objectContaining({ failed: 0, givenUp: 0 }),
    })
    expect(report.complete).toBe(true)
    expect(github.calls.filter((call) => call.operation === "pulls/list")).not.toHaveLength(0)
  })

  it("runs of one request each, each its own process, still finish", async () => {
    const { github, now, since } = host()
    const store = await opened()
    let runs = 0
    let complete = false
    while (!complete && runs < 400) {
      runs += 1
      // The CLI builds its source anew for every run: nothing held carries over.
      const report = await syncCode(codeSourceOver(github, undefined, { graphql: true }), store, account, {
        now: now() + runs * 60_000,
        since,
        budget: runBudget({ requests: 1 }),
      })
      complete = report.complete
    }
    expect(complete).toBe(true)
  })

  it("a part the sign-in may not read through GraphQL costs one GraphQL request a run, not one a page", async () => {
    const { github, now, since } = host()
    github.denyOperation("graphql:reviews")
    github.denyOperation("pulls/list-reviews")
    await syncCode(codeSourceOver(github, undefined, { graphql: true }), await opened(), account, { now: now(), since })
    // One refused page in each of the two repositories, then REST for the rest of the run.
    expect(github.calls.filter((call) => call.operation === "graphql")).toHaveLength(2)
  })
})
