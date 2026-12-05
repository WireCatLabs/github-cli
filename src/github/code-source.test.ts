import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { type MessageStore, openStore } from "@wirecat/cli-core"
import { codeSourceContract, codeSyncContract } from "@wirecat/cli-core/testing"
import { afterEach, describe, expect, it } from "vitest"
import { APP, codeHost, codeSourceOver, DOCS } from "../testing/code-host.js"
import type { FakeGitHub } from "../testing/fake-github.js"

const fakes: FakeGitHub[] = []
const stores: MessageStore[] = []

afterEach(async () => {
  for (const store of stores.splice(0)) await store.close()
  // A call the fake refused is one GitHub would refuse: the adapter would fail on the real service.
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

const host = () => {
  const made = codeHost()
  fakes.push(made.github)
  return made
}

const headOf = async (github: FakeGitHub, name: string, branch: string) => {
  const response = await github.fetch(`https://api.github.com/repos/${name}/branches/${branch}`, {
    headers: { authorization: "Bearer github_pat_fake0token" },
  })
  return ((await response.json()) as { commit: { sha: string } }).commit.sha
}

/** Both ways the source reads pull requests: REST alone, and GraphQL with REST where GraphQL cannot answer whole. */
const READS = [
  { label: "REST", graphql: false },
  { label: "GraphQL", graphql: true },
]
/** A token without the pull request reviews permission: REST's 403 and GraphQL's FORBIDDEN alike. */
const denyReviews = (github: FakeGitHub) => {
  github.denyOperation("pulls/list-reviews")
  github.denyOperation("graphql:reviews")
}

for (const { label, graphql } of READS)
  describe(`codeSourceContract over the GitHub fake, ${label}`, () => {
    for (const { name, run } of codeSourceContract(() => {
      const { github, later } = host()
      const app = { repository: "101" }
      return {
        source: codeSourceOver(github, undefined, { graphql }),
        held: {
          repositories: { "": ["101", "102"] },
          changes: { "101": ["101#1", "101#2", "101#3", "101#4"], "102": ["102#1"] },
          refs: { "101": ["branch:idea", "branch:main", "branch:spike", "branch:theme", "branch:bulk", "tag:v1.0.0"] },
        },
        deadCursor: { stream: "changes", scope: app, cursor: "not a time" },
        faults: {
          // The adapter reads time from GitHub's `Date` header, never from this computer's clock.
          skewed: () => codeSourceOver(github, undefined, { graphql }),
          change: () => {
            later(1)
            github.touchPull(APP, 3)
            return { stream: "changes", scope: app, id: "101#3" }
          },
          remove: () => {
            github.removePull(APP, 3)
            return { stream: "changes", scope: app, id: "101#3" }
          },
          cap: () => {
            github.branch(APP, "long", "main")
            for (let at = 0; at < 251; at++) github.commit(APP, { branch: "long", message: `Long ${at}` })
            github.openPull(APP, { number: 9, head: "long" })
            return { scope: app, change: "101#9", part: "revisions" }
          },
          denyPart: () => {
            denyReviews(github)
            return { scope: app, change: "101#1", part: "reviews" }
          },
          deny: async () => {
            const head = await headOf(github, DOCS, "main")
            const docs = github.repos[1]
            if (docs) docs.refuses = 404
            return { repository: "102", head, change: "102#1" }
          },
        },
      }
    }))
      it(name, () => run())
  })

for (const { label, graphql } of READS)
  describe(`codeSyncContract over the GitHub fake, ${label}`, () => {
    for (const { name, run } of codeSyncContract(async () => {
      const { github, later, since, now, spike } = host()
      const store = await openStore({ path: join(mkdtempSync(join(tmpdir(), "code-sync-")), "store.db") })
      stores.push(store)
      const numbers = { "101": APP, "102": DOCS } as Record<string, string>
      return {
        source: codeSourceOver(github, undefined, { graphql }),
        store,
        account: { provider: "github", account: "github.com/9001/octo-org" },
        now: now(),
        since,
        faults: {
          review: () => {
            const review = github.review(APP, 3, { state: "APPROVED", user: "octo-friend" })
            return { repository: "101", change: "101#3", review: String(review.id) }
          },
          gc: async () => {
            const config = await configOf(github)
            github.gc(APP, config, { lost: true })
            return { repository: "101", revision: config }
          },
          forcePush: async () => {
            later(1)
            const main = await headOf(github, APP, "main")
            const redo = github.commit(APP, { parents: [main], message: "Spike redone" })
            github.forcePush(APP, "spike", redo)
            return {
              repository: "101",
              ref: "branch:spike",
              dropped: spike,
              reach: () => {
                github.branch(APP, "spike-kept", spike.at(-1) as string)
              },
            }
          },
          deleteRef: () => {
            github.deleteBranch(APP, "idea")
            return { repository: "101", ref: "branch:idea" }
          },
          lateMerge: async () => {
            const main = await headOf(github, APP, "main")
            const base = Date.parse(new Date(now()).toISOString())
            const late = github.commit(APP, {
              parents: [main],
              message: "Late work",
              at: new Date(base - 30 * 60_000).toISOString(),
            })
            later(1)
            github.commit(APP, { branch: "main", parents: [main, late], message: "Merge the late work" })
            return { repository: "101", revisions: [late] }
          },
          touchChange: () => {
            later(1)
            github.touchPull(APP, 4)
            return { repository: "101", change: "101#4" }
          },
          // Pages of two, oldest first: #1 and #2, then #1 goes, so the second page by offset holds #4, not #3.
          removeDuring: () => {
            github.removeDuringIds(APP, 1, 1, 2)
            return { repository: "101", removed: "101#1", skipped: "101#3" }
          },
          removeChange: ({ repository, change }) => {
            github.removePull(numbers[repository] as string, Number(change.split("#")[1]))
          },
          denyPart: () => {
            denyReviews(github)
            later(1)
            github.touchPull(APP, 3)
            return { repository: "101", change: "101#3", part: "reviews" }
          },
          deny: () => {
            const docs = github.repos[1]
            if (docs) docs.refuses = 404
            return { repository: "102" }
          },
        },
      }
    }))
      it(name, () => run())
  })

/** The `config` commit: above the floor, and the parent of the login branch and of main's merge. */
const configOf = async (github: FakeGitHub) => {
  const response = await github.fetch(`https://api.github.com/repos/${APP}/commits?per_page=100`, {
    headers: { authorization: "Bearer github_pat_fake0token" },
  })
  const rows = (await response.json()) as { sha: string; commit: { message: string } }[]
  return rows.find((row) => row.commit.message === "config")?.sha as string
}

describe("the code source", () => {
  const context = (spend: () => void) => ({ spend, gap: () => {}, truncated: () => {} })

  it("a failure of the run's budget other than a spent one stops the check, not marks a pull request deleted", async () => {
    const { github } = host()
    const broken = new Error("the run's record cannot be written")
    const exists = codeSourceOver(github).exists?.(
      "changes",
      { repository: "101" },
      "101#99",
      context(() => {
        throw broken
      }),
    )
    await expect(exists).rejects.toBe(broken)
  })

  it("a pull request and a review by a deleted account (GitHub's `user: null`) come with no author", async () => {
    const { github } = host()
    github.branch(DOCS, "ghost", "main")
    github.commit(DOCS, { branch: "ghost", message: "ghost work" })
    github.openPull(DOCS, { number: 2, head: "ghost", user: null })
    github.review(DOCS, 2, { state: "COMMENTED", user: null })
    const source = codeSourceOver(github)
    const changes = await source.changes(
      "changes",
      { repository: "102" },
      null,
      undefined,
      context(() => {}),
    )
    if (!("items" in changes)) throw new Error("a reset")
    expect(changes.items.find((one) => one.externalId === "102#2")).toMatchObject({ author: null })
    const reviews = await source.part(
      { repository: "102" },
      "102#2",
      "reviews",
      undefined,
      context(() => {}),
    )
    expect(reviews.items).toEqual([expect.objectContaining({ author: null })])
  })

  it("a page GitHub fails with 502 is a failure the engine retries next round, not an empty list", async () => {
    const { github } = host()
    const failing = {
      ...github,
      fetch: async (input: string | URL | Request, init?: RequestInit) =>
        new URL(new Request(input, init).url).pathname.endsWith("/pulls")
          ? new Response("", { status: 502 })
          : github.fetch(input, init),
    }
    const source = codeSourceOver(failing as FakeGitHub)
    const read = source.changes(
      "changes",
      { repository: "101" },
      null,
      undefined,
      context(() => {}),
    )
    await expect(read).rejects.toMatchObject({ code: "provider_unavailable" })
  })

  it("a page token it cannot read starts the list again instead of failing the sync", async () => {
    const { github } = host()
    const source = codeSourceOver(github)
    const fresh = await source.changes(
      "releases",
      { repository: "101" },
      null,
      undefined,
      context(() => {}),
    )
    const garbled = await source.changes(
      "releases",
      { repository: "101" },
      null,
      "{not json",
      context(() => {}),
    )
    expect(garbled).toEqual(fresh)
  })
})
