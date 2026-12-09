import { memoryKeyring } from "@wirecat/cli-base"
import type { TrackerCallContext, TrackerKind, TrackerRecords, TrackerSource } from "@wirecat/cli-core"
import { trackerSourceContract } from "@wirecat/cli-core/testing"
import { afterEach, describe, expect, it } from "vitest"
import { FAKE_TOKEN, type FakeGitHub } from "./testing/fake-github.js"
import { CHOSEN, octoOrg, sourceOver } from "./testing/github-scenario.js"
import { runCli } from "./testing/harness.js"

const fakes: FakeGitHub[] = []

afterEach(() => {
  // A call the fake refused is one GitHub's description does not allow: the source would fail on the real service.
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

const scenario = () => {
  const made = octoOrg()
  fakes.push(made.github)
  return made
}

describe("trackerSourceContract over the GitHub fake", () => {
  for (const { name, run } of trackerSourceContract(() => {
    const { github, later } = scenario()
    const app = github.repos[0]
    // More than GitHub's page of 100, so the contract can cut a full list after its first page.
    for (let number = 10; number < 110; number++) github.addIssue("octo-org/app", number)
    // Every held row changed before the overlap, as the contract's fixture asks.
    later()
    return {
      source: sourceOver(github),
      deadCursor: { kind: "issue", cursor: '{"t":"2026-11-20T10:00:00Z","repos":[101]}' },
      held: {
        team: ["101", "102"],
        issue: ["101#1", "101#2", ...Array.from({ length: 100 }, (_, at) => `101#${at + 10}`), "102#1"],
        comment: ["7001"],
        label: ["501"],
        sprint: ["601"],
      },
      faults: {
        // The source reads round times from GitHub's Date header, so its own clock may be off.
        skewed: (ms) => sourceOver(github, CHOSEN, () => Date.now() + ms),
        change: () => {
          later()
          github.touch(app?.issues[0] ?? {}, { title: "Login fails after an hour, on staging" })
          return { kind: "issue", id: "101#1" }
        },
        remove: () => {
          github.removeIssue("octo-org/app", 2)
          return { kind: "issue", id: "101#2" }
        },
      },
    }
  }))
    it(name, run)
})

const listed = async <K extends TrackerKind>(
  source: TrackerSource,
  kind: K,
  cursor: string | null = null,
  context?: TrackerCallContext,
) => {
  const items: TrackerRecords[K][] = []
  let page: string | undefined
  for (let call = 0; call < 20; call++) {
    const read = await source.changes(kind, cursor, page, context)
    if (!("items" in read)) throw new Error("a reset")
    items.push(...read.items)
    if (!read.hasMore) return { items, cursor: read.cursor ?? null }
    page = read.nextCursor
  }
  throw new Error("more than 20 pages")
}

describe("the source", () => {
  it("leaves pull requests and their comments out of issues and comments", async () => {
    const { github } = scenario()
    const source = sourceOver(github)
    const issues = await listed(source, "issue")
    expect(issues.items.map((issue) => issue.key)).toEqual(["octo-org/app#1", "octo-org/app#2", "octo-org/docs#1"])
    const comments = await listed(source, "comment")
    expect(comments.items.map((comment) => comment.externalId)).toEqual(["7001"])
  })

  it("maps GitHub's state reasons to the four states of each repository", async () => {
    const { github } = scenario()
    const issues = await listed(sourceOver(github), "issue")
    expect(issues.items.map((issue) => issue.state)).toEqual(["101:open", "101:not_planned", "102:open"])
    const states = await sourceOver(github).changes("state", null)
    expect(
      "items" in states && states.items.filter((state) => state.team === "101").map((state) => state.type),
    ).toEqual(["unstarted", "completed", "canceled", "duplicate"])
  })

  it("pages by GitHub's Link header, then goes on to the next repository in the next call", async () => {
    const { github } = scenario()
    for (let number = 10; number < 115; number++) github.addIssue("octo-org/app", number)
    const source = sourceOver(github)
    const first = await source.changes("issue", null)
    if (!("items" in first)) throw new Error("a reset")
    // GitHub's page of 100 holds pull request #3 too, which the source leaves out.
    expect(first.items).toHaveLength(99)
    expect(first.hasMore).toBe(true)
    const keys = first.items.map((issue) => issue.key)
    let page = first.nextCursor
    let last: unknown
    for (let call = 0; page && call < 10; call++) {
      const sent = github.calls.length
      const read = await source.changes("issue", null, page)
      if (!("items" in read)) throw new Error("a reset")
      expect(github.calls.length - sent).toBe(1)
      keys.push(...read.items.map((issue) => issue.key))
      page = read.nextCursor
      last = read
    }
    expect(keys).toHaveLength(108)
    expect(new Set(keys).size).toBe(108)
    expect(keys.at(-1)).toBe("octo-org/docs#1")
    expect(last).toMatchObject({ hasMore: false, cursor: expect.any(String) })
  })

  it("a page whose rows were all read returns empty with a token, and the next call reads on by page", async () => {
    const { github, later } = scenario()
    const cursor = new Date(later()).toISOString()
    // 150 issues changed in the same second: the page after the first starts at that second and repeats its rows.
    for (let number = 200; number < 350; number++) github.addIssue("octo-org/app", number)
    const source = sourceOver(github, CHOSEN.slice(0, 1))
    const keys: string[] = []
    const sizes: number[] = []
    let page: string | undefined
    for (let call = 0; call < 10; call++) {
      const sent = github.calls.length
      const read = await source.changes("issue", cursor, page)
      if (!("items" in read)) throw new Error("a reset")
      expect(github.calls.length - sent).toBe(1)
      keys.push(...read.items.map((issue) => String(issue.key)))
      sizes.push(read.items.length)
      if (!read.hasMore) break
      page = read.nextCursor ?? undefined
    }
    expect(sizes).toContain(0)
    expect(sizes.at(-1)).toBeGreaterThan(0)
    expect(new Set(keys).size).toBe(keys.length)
    for (let number = 200; number < 350; number++) expect(keys).toContain(`octo-org/app#${number}`)
  })

  it("asks for issues and comments oldest change first: GitHub's own order is newest first", async () => {
    const { github } = scenario()
    const source = sourceOver(github, CHOSEN.slice(0, 1))
    await source.changes("issue", null)
    await source.changes("comment", null)
    expect(github.calls.map((call) => call.query.direction)).toEqual(["asc", "asc"])
  })

  it("one request a call: a run whose budget allows one request still moves through every repository", async () => {
    const { github } = scenario()
    github.addAssignee("octo-org/docs", 9002, "octo-writer")
    const source = sourceOver(github)
    const spent = () => {
      throw new Error("the run's budget is spent")
    }
    const users: string[] = []
    let page: string | undefined
    for (let call = 0; call < 5; call++) {
      const sent = github.calls.length
      const read = await source.changes("user", null, page, { spend: spent, gap: () => {} })
      if (!("items" in read)) throw new Error("a reset")
      expect(github.calls.length - sent).toBe(1)
      users.push(...read.items.map((user) => user.name))
      page = read.nextCursor
      if (!read.hasMore) break
    }
    expect(page).toBeUndefined()
    expect(users).toEqual(["octo-owner", "octo-writer"])
  })

  it("a cursor that is not a time answers reset, so the engine lists the kind again", async () => {
    const { github } = scenario()
    expect(await sourceOver(github).changes("issue", "not a time")).toEqual({ reset: true })
    expect(github.calls).toEqual([])
  })

  it("reads changes since the cursor, less an overlap, and an edited old comment comes back", async () => {
    const { github, later } = scenario()
    const source = sourceOver(github)
    const { cursor } = await listed(source, "comment")
    later(2)
    github.touch(github.repos[0]?.comments[0] ?? {}, { body: "Seen on staging and in production" })
    const next = await listed(source, "comment", cursor)
    expect(next.items.map((comment) => comment.body)).toEqual(["Seen on staging and in production"])
    const since = github.calls.at(-1)?.query.since
    expect(Date.parse(String(since))).toBe(Date.parse(String(cursor)) - 5 * 60_000)
  })

  it("a page token names its repository by id: one removed before the next page restarts the walk", async () => {
    const { github } = scenario()
    for (let number = 10; number < 115; number++) github.addIssue("octo-org/docs", number)
    const app = await sourceOver(github).ids("issue")
    const docs = await sourceOver(github).ids("issue", app.nextCursor)
    expect(docs.hasMore).toBe(true)
    const docsOnly: string[] = []
    let page = docs.nextCursor
    for (let call = 0; page && call < 5; call++) {
      const read = await sourceOver(github, CHOSEN.slice(1)).ids("issue", page)
      docsOnly.push(...read.items)
      page = read.nextCursor
    }
    expect(docsOnly).toContain("102#114")
    expect(docsOnly).not.toContain("102#1")
    const appOnly = await sourceOver(github, CHOSEN.slice(0, 1)).ids("issue", docs.nextCursor)
    expect(appOnly.items).toEqual(["101#1", "101#2"])
  })

  it("an issue that changes between two pages is not lost: pages follow updated_at, not page numbers", async () => {
    const { github, later } = scenario()
    for (let number = 10; number < 120; number++) {
      later()
      github.addIssue("octo-org/app", number)
    }
    const source = sourceOver(github, CHOSEN.slice(0, 1))
    const first = await source.changes("issue", null)
    if (!("items" in first)) throw new Error("a reset")
    later()
    github.touch(github.repos[0]?.issues.find((issue) => issue.number === 10) ?? {}, { title: "Moved to the end" })
    const second = await source.changes("issue", null, first.nextCursor)
    if (!("items" in second)) throw new Error("a reset")
    const keys = new Set([...first.items, ...second.items].map((issue) => issue.key))
    for (let number = 10; number < 120; number++) expect(keys.has(`octo-org/app#${number}`), `#${number}`).toBe(true)
    expect(second.items.map((issue) => issue.title)).toContain("Moved to the end")
  })

  it("a page that ends before the stamp it began at reads on, and the walk ends", async () => {
    const { github } = scenario()
    const at = Date.parse("2026-06-01T10:00:00Z")
    github.setClock(() => at)
    for (let number = 10; number < 130; number++) github.addIssue("octo-org/docs", number)
    github.setClock(() => at + 1000)
    for (let number = 130; number < 210; number++) github.addIssue("octo-org/docs", number)
    const source = sourceOver(github, CHOSEN.slice(1))
    const keys = new Set<string>()
    let page: string | undefined
    for (let call = 0; call < 10; call++) {
      const read = await source.changes("issue", null, page)
      if (!("items" in read)) throw new Error("a reset")
      for (const issue of read.items) keys.add(String(issue.key))
      page = read.nextCursor ?? undefined
      // The ids already read at the stamp ride in the token: each once, or it grows with every page.
      const held = (JSON.parse(page ?? "{}") as { x?: number[] }).x ?? []
      expect(new Set(held).size, `call ${call}`).toBe(held.length)
      if (!read.hasMore) break
    }
    expect(page).toBeUndefined()
    for (let number = 10; number < 210; number++) expect(keys.has(`octo-org/docs#${number}`), `#${number}`).toBe(true)
  })

  it("a repository whose issues are turned off (410) is a gap, not a failed sync", async () => {
    const { github } = scenario()
    const docs = github.repos[1]
    if (docs) docs.refuses = 410
    const gaps: unknown[] = []
    const issues = await listed(sourceOver(github), "issue", null, { spend: () => {}, gap: (gap) => gaps.push(gap) })
    expect(issues.items.map((issue) => issue.key)).toEqual(["octo-org/app#1", "octo-org/app#2"])
    expect(gaps).toEqual([expect.objectContaining({ kind: "issue", scope: "102" })])
  })

  it("names a repository GitHub refuses as a gap and reads the others", async () => {
    const { github, later } = scenario()
    const { cursor } = await listed(sourceOver(github), "issue")
    later()
    const docs = github.repos[1]
    if (docs) docs.refuses = 403
    const gaps: unknown[] = []
    const context = { spend: () => {}, gap: (gap: unknown) => gaps.push(gap) }
    const issues = await listed(sourceOver(github), "issue", null, context)
    expect(issues.items.map((issue) => issue.key)).toEqual(["octo-org/app#1", "octo-org/app#2"])
    expect(gaps).toEqual([expect.objectContaining({ kind: "issue", scope: "102" })])
    // The round keeps the cursor it started from, so the next one reads what the refused repository held back.
    expect(issues.cursor).toBeNull()
    expect((await listed(sourceOver(github), "issue", cursor, context)).cursor).toBe(cursor)
    const scoped = await sourceOver(github).changes("issue", cursor, undefined, { ...context, scope: "102" })
    expect(scoped).toMatchObject({ items: [], hasMore: false, cursor })
  })

  it("stops on a spent rate limit instead of hiding the repository", async () => {
    const { github } = scenario()
    github.setRateLimit(0)
    await expect(sourceOver(github).changes("issue", null)).rejects.toMatchObject({ code: "rate_limited" })
  })

  it("stops on GitHub's secondary limit (429) instead of hiding the repository", async () => {
    const { github } = scenario()
    github.secondaryLimit(1, 30, 429)
    await expect(sourceOver(github).changes("issue", null)).rejects.toMatchObject({ code: "rate_limited" })
  })

  it("stops on a revoked token instead of reading the repositories as gaps", async () => {
    const { github } = scenario()
    const revoked: FakeGitHub = {
      ...github,
      fetch: async () =>
        new Response(
          JSON.stringify({ message: "Bad credentials", documentation_url: "https://docs.github.com/rest" }),
          {
            status: 401,
            headers: { "content-type": "application/json" },
          },
        ),
    }
    const gaps: unknown[] = []
    await expect(
      sourceOver(revoked).changes("issue", null, undefined, { spend: () => {}, gap: (gap) => gaps.push(gap) }),
    ).rejects.toMatchObject({ code: "authentication_error" })
    expect(gaps).toEqual([])
  })

  it("keeps an issue and a comment whose author's account is gone (GitHub's ghost) with no author", async () => {
    const { github } = scenario()
    github.addIssue("octo-org/app", 4, { title: "Written by a deleted account", user: null })
    github.addComment("octo-org/app", 4, 7003, { user: null })
    const source = sourceOver(github)
    const issues = await source.changes("issue", null)
    expect("items" in issues && issues.items.find((one) => one.key === "octo-org/app#4")).toMatchObject({
      creator: null,
    })
    const comments = await source.changes("comment", null)
    expect("items" in comments && comments.items.find((one) => one.externalId === "7003")).toMatchObject({
      author: null,
    })
  })

  it("asks GitHub for the signed-in user once", async () => {
    const { github } = scenario()
    expect(await sourceOver(github, CHOSEN).self?.()).toBe("9001")
    expect(github.calls.map((call) => call.operation)).toEqual(["users/get-authenticated"])
  })
})

describe("gthb through its own run()", () => {
  const signIn = async (profile: string, github: FakeGitHub, keyring = memoryKeyring()) => {
    const started = await runCli([profile, "session", "start", "token", "--owner", "octo-org", "--json"], {
      keyring,
      service: github,
      stdin: FAKE_TOKEN,
    })
    expect(started.code, started.err).toBe(0)
    return keyring
  }

  it("repos add, sync and issues list: the chosen repositories' issues and no pull request", async () => {
    const { github } = scenario()
    const keyring = await signIn("work", github)
    const added = await runCli(["work", "repos", "add", "octo-org/app", "--json"], { keyring, service: github })
    expect(added.json().item).toMatchObject({ id: "101", name: "octo-org/app", added: true })
    const synced = await runCli(["work", "sync", "--json"], { keyring, service: github })
    expect(synced.code, synced.err).toBe(0)
    expect((synced.json().item as { synced: { error?: string }[] }).synced.filter((one) => one.error)).toEqual([])
    // The store's account is the host, GitHub's user id and the owner the profile reads.
    expect(synced.json().item).toMatchObject({ account: "github.com/9001/octo-org" })
    const listed = await runCli(["work", "issues", "list", "--json"], { keyring, service: github })
    expect(listed.code, listed.err).toBe(0)
    const titles = (listed.json().items as { title: string }[]).map((issue) => issue.title).sort()
    expect(titles).toEqual(["Dark theme", "Login fails after an hour"])
  })

  it("keeps who wrote an issue or a comment as a user, though GitHub lists only assignees as users", async () => {
    const { github, later } = scenario()
    github.addIssue("octo-org/app", 4, { title: "Reported from outside", user: { id: 9003, login: "octo-reporter" } })
    const keyring = await signIn("authors", github)
    await runCli(["authors", "repos", "add", "octo-org/app", "--json"], { keyring, service: github })
    const sync = (...extra: string[]) =>
      runCli(["authors", "sync", "--max-pages", "50", ...extra, "--json"], { keyring, service: github })
    expect((await sync()).code).toBe(0)
    const read = async (...words: string[]) => {
      const ran = await runCli(["authors", ...words, "--json"], { keyring })
      expect(ran.code, `${words.join(" ")}: ${ran.err}`).toBe(0)
      return ran.json()
    }
    expect((await read("issues", "show", "octo-org/app#4")).item).toMatchObject({ creator_name: "octo-reporter" })
    const comments = await read("issues", "comments", "list", "octo-org/app#1")
    expect(comments.items).toEqual([expect.objectContaining({ author_name: "octo-friend" })])
    // Users are not read by repository, so no id pass takes the authors away again.
    later()
    expect((await sync("--rescan")).code).toBe(0)
    const users = (await read("users", "list")).items as { name: string }[]
    expect(users.map((one) => one.name)).toEqual(expect.arrayContaining(["octo-friend", "octo-reporter"]))
  })

  it("the tracker's lists, show and search read the copy, a page at a time", async () => {
    const { github } = scenario()
    const keyring = await signIn("lists", github)
    await runCli(["lists", "repos", "add", "octo-org/app", "--json"], { keyring, service: github })
    expect((await runCli(["lists", "sync", "--max-pages", "50", "--json"], { keyring, service: github })).code).toBe(0)
    const sent = github.calls.length
    const read = async (...words: string[]) => {
      const ran = await runCli(["lists", ...words, "--json"], { keyring })
      expect(ran.code, `${words.join(" ")}: ${ran.err}`).toBe(0)
      return ran.json()
    }
    expect((await read("labels", "list", "--limit", "5", "--page", "1")).items).toHaveLength(1)
    expect((await read("milestones", "list", "--limit", "5", "--page", "1")).items).toHaveLength(1)
    // The assignee, and the author of the comment on issue 1, who is no assignee. Profiles of one sign-in share the
    // store's account, so the users other tests saw are listed too.
    const users = (await read("users", "list", "--limit", "5", "--page", "1")).items as { name: string }[]
    expect(users.map((one) => one.name)).toEqual(expect.arrayContaining(["octo-friend", "octo-owner"]))
    expect((await read("states", "list", "--limit", "5", "--page", "1")).items).toHaveLength(4)
    expect((await read("projects", "list", "--limit", "5", "--page", "1")).items).toEqual([])
    const page = await read("issues", "list", "--limit", "1", "--page", "2")
    expect(page.items).toHaveLength(1)
    const found = await read("issues", "search", "login", "--limit", "5", "--page", "1")
    expect((found.items as { title: string }[]).map((one) => one.title)).toEqual(["Login fails after an hour"])
    // A word that starts with dashes is searched quoted after `--`, as the skill tells an agent.
    const dashed = await runCli(["lists", "issues", "search", "--json", "--", '"--fails" login'], { keyring })
    expect(dashed.code, dashed.err).toBe(0)
    const shown = await read("issues", "show", "octo-org/app#1")
    expect(shown.item).toMatchObject({ title: "Login fails after an hour" })
    const comments = await read("issues", "comments", "list", "octo-org/app#1", "--limit", "5", "--page", "1")
    expect(comments.items).toHaveLength(1)
    expect(github.calls.length).toBe(sent)
  })

  it("a repository GitHub stops showing marks none of its issues deleted: the id pass is held", async () => {
    const { github } = scenario()
    const keyring = await signIn("held", github)
    for (const repo of ["octo-org/app", "octo-org/docs"])
      await runCli(["held", "repos", "add", repo, "--json"], { keyring, service: github })
    expect((await runCli(["held", "sync", "--json"], { keyring, service: github })).code).toBe(0)
    const docs = github.repos[1]
    if (docs) docs.refuses = 404
    const rescanned = await runCli(["held", "sync", "--rescan", "--json"], { keyring, service: github })
    expect(rescanned.code, rescanned.err).toBe(0)
    const item = rescanned.json().item as {
      synced: { kind: string; scope?: string; unlisted: number }[]
      scopes: { refused: string[] }
    }
    // The refused repository is named, and no pass in it marks anything deleted.
    expect(item.scopes.refused).toEqual(["102"])
    expect(item.synced.filter((one) => one.scope === "102" && one.unlisted > 0)).toEqual([])
    const listed = await runCli(["held", "issues", "list", "--json"], { keyring })
    expect((listed.json().items as { title: string }[]).map((one) => one.title)).toContain(
      "Install guide is out of date",
    )
  })

  it("a renamed repository (301) is a gap that says so, and the other repository syncs in full", async () => {
    const { github } = scenario()
    const keyring = await signIn("moved", github)
    for (const repo of ["octo-org/app", "octo-org/docs"])
      await runCli(["moved", "repos", "add", repo, "--json"], { keyring, service: github })
    const docs = github.repos[1]
    if (docs) docs.refuses = 301
    const synced = await runCli(["moved", "sync", "--json"], { keyring, service: github })
    expect(synced.code, synced.err).toBe(0)
    const item = synced.json().item as {
      synced: { kind: string; scope?: string; saved: number; state: string; error?: string }[]
      gaps: { message: string; scope?: string }[]
      scopes: { refused: string[] }
      documents: {
        warnings: { reason: string; message: string }[]
        code: { error?: string; gaps: { scope: { repository: string } }[] }
      }
    }
    expect(item.synced.filter((one) => one.error)).toEqual([])
    expect(item.scopes.refused).toEqual(["102"])
    expect(item.gaps).toContainEqual(
      expect.objectContaining({ scope: "102", message: expect.stringContaining("moved or was renamed") }),
    )
    expect(item.documents.code.error).toBeUndefined()
    expect(item.documents.code.gaps).toContainEqual(expect.objectContaining({ scope: { repository: "102" } }))
    expect(item.documents.warnings).toContainEqual(
      expect.objectContaining({
        reason: "repo.moved",
        message: expect.stringContaining("docs moved or was renamed"),
      }),
    )
    expect(item.synced).toContainEqual(expect.objectContaining({ kind: "issue", scope: "101", state: "complete" }))
    expect(item.synced.filter((one) => one.scope === "102" && one.saved > 0)).toEqual([])
  })

  it("repos add names a renamed repository as moved, and keeps nothing", async () => {
    const { github } = scenario()
    const keyring = await signIn("rename", github)
    const docs = github.repos[1]
    if (docs) docs.refuses = 301
    const added = await runCli(["rename", "repos", "add", "octo-org/docs", "--json"], { keyring, service: github })
    expect(added.json()).toMatchObject({ error: { code: "not_found" } })
    expect(added.err).toContain("moved or was renamed on GitHub; add it by its new name")
    expect((await runCli(["rename", "repos", "list", "--json"], { keyring })).json().items).toEqual([])
  })

  it("repos remove takes a repository out of scope: its issues leave lists and search, show still answers them", async () => {
    const { github } = scenario()
    const keyring = await signIn("scope", github)
    for (const repo of ["octo-org/app", "octo-org/docs"])
      await runCli(["scope", "repos", "add", repo, "--json"], { keyring, service: github })
    expect((await runCli(["scope", "sync", "--json"], { keyring, service: github })).code).toBe(0)
    const titles = async () =>
      ((await runCli(["scope", "issues", "list", "--json"], { keyring })).json().items as { title: string }[]).map(
        (one) => one.title,
      )
    expect(await titles()).toContain("Install guide is out of date")
    await runCli(["scope", "repos", "remove", "octo-org/docs", "--json"], { keyring })
    const synced = await runCli(["scope", "sync", "--json"], { keyring, service: github })
    expect(synced.code, synced.err).toBe(0)
    expect(synced.json().item).toMatchObject({ scopes: { removed: ["102"] } })
    expect(await titles()).not.toContain("Install guide is out of date")
    const found = await runCli(["scope", "issues", "search", "install", "--json"], { keyring })
    expect(found.json().items).toEqual([])
    const shown = await runCli(["scope", "issues", "show", "octo-org/docs#1", "--json"], { keyring })
    expect(shown.json().item).toMatchObject({ title: "Install guide is out of date" })
    await runCli(["scope", "repos", "add", "octo-org/docs", "--json"], { keyring, service: github })
    expect((await runCli(["scope", "sync", "--json"], { keyring, service: github })).code).toBe(0)
    expect(await titles()).toContain("Install guide is out of date")
  })

  it("a profile reads one owner: a repository of another owner goes to another profile", async () => {
    const { github } = scenario()
    github.addRepo("someone-else", "tool", 201)
    const keyring = await signIn("owners", github)
    await runCli(["owners", "repos", "add", "octo-org/app", "--json"], { keyring, service: github })
    const other = await runCli(["owners", "repos", "add", "someone-else/tool", "--json"], { keyring, service: github })
    expect(other.json()).toMatchObject({ error: { code: "validation_error" } })
    expect(other.err).toContain("another profile")
    // The owner stays when the last repository goes: the store's account names it.
    await runCli(["owners", "repos", "remove", "octo-org/app", "--json"], { keyring })
    const again = await runCli(["owners", "repos", "add", "someone-else/tool", "--json"], { keyring, service: github })
    expect(again.json()).toMatchObject({ error: { code: "validation_error" } })
  })

  it("repos add refuses a repository GitHub does not show this token, and keeps nothing", async () => {
    const { github } = scenario()
    const keyring = await signIn("typo", github)
    const missing = await runCli(["typo", "repos", "add", "octo-org/nope", "--json"], { keyring, service: github })
    expect(missing.json()).toMatchObject({ error: { code: "not_found" } })
    const listed = await runCli(["typo", "repos", "list", "--json"], { keyring })
    expect(listed.json().items).toEqual([])
  })

  it("repos remove forgets a repository", async () => {
    const { github } = scenario()
    const keyring = await signIn("clones", github)
    await runCli(["clones", "repos", "add", "octo-org/docs", "--json"], {
      keyring,
      service: github,
    })
    const listed = await runCli(["clones", "repos", "list", "--json"], { keyring })
    expect(listed.json().items).toEqual([{ id: "102", name: "octo-org/docs", owner: "octo-org" }])
    const removed = await runCli(["clones", "repos", "remove", "octo-org/docs", "--json"], { keyring })
    expect(removed.json().item).toMatchObject({ id: "102", removed: true })
    expect((await runCli(["clones", "repos", "list", "--json"], { keyring })).json().items).toEqual([])
  })

  it("sync on a profile never signed in names the profiles here and how to sign in; --offline sends nothing", async () => {
    const { github } = scenario()
    const keyring = memoryKeyring()
    const unsigned = await runCli(["nobody", "sync", "--json"], { keyring, service: github })
    expect(unsigned.json()).toMatchObject({ error: { code: "not_found", reason: "profile.unknown" } })
    expect(unsigned.err).toContain("session start")
    expect(github.calls).toEqual([])
    await signIn("nobody", github, keyring)
    await runCli(["nobody", "repos", "add", "octo-org/app", "--json"], { keyring, service: github })
    const sent = github.calls.length
    const offline = await runCli(["nobody", "sync", "--offline", "--json"], { keyring, service: github })
    expect(offline.json()).toMatchObject({ error: { reason: "offline.refused" } })
    expect(github.calls.length).toBe(sent)
  })

  it("repos list of a profile that does not exist names the profiles here; an empty one says how to add", async () => {
    const { github } = scenario()
    const keyring = await signIn("unchosen", github)
    const typo = await runCli(["unchsen", "repos", "list", "--json"], { keyring })
    expect(typo.code).toBe(6)
    expect(typo.json()).toMatchObject({ error: { code: "not_found", reason: "profile.unknown" } })
    const empty = await runCli(["unchosen", "repos", "list", "--json"], { keyring })
    expect(empty.json()).toMatchObject({
      items: [],
      missing: [{ field: "items", why: expect.stringContaining("gthb unchosen repos add octo-org/<name>") }],
    })
  })

  it("sync before any repository says to add one, and sends nothing", async () => {
    const { github } = scenario()
    const keyring = await signIn("empty", github)
    const sent = github.calls.length
    const synced = await runCli(["empty", "sync", "--json"], { keyring, service: github })
    expect(synced.json()).toMatchObject({ error: { code: "configuration_error" } })
    expect(synced.err).toContain("repos add")
    expect(github.calls.length).toBe(sent)
  })
})
