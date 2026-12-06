import { existsSync, readFileSync } from "node:fs"
import { memoryKeyring } from "@wirecat/cli-base"
import { storePath } from "@wirecat/cli-core"
import { afterEach, expect, it } from "vitest"
import { PROVIDER_ENTRY } from "./commands/documents.js"
import { APP, codeHost } from "./testing/code-host.js"
import { FAKE_TOKEN, type FakeGitHub } from "./testing/fake-github.js"
import { runCli } from "./testing/harness.js"

const fakes: FakeGitHub[] = []

afterEach(() => {
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

interface CodeReport {
  complete: boolean
  progress: { saved: number }
  synced: { stream: string; repository: string | null; saved: number; error?: string }[]
  repositories: { repository: string; backfillDone: boolean }[]
}

it("sync copies the chosen repositories' pull requests, refs, commits and releases after the issues", async () => {
  // The CLI's first sync reads 30 days back from the real clock, so the fake's history must be newer than that.
  const { github, later } = codeHost(Date.now() - 7 * 86_400_000)
  fakes.push(github)
  const keyring = memoryKeyring()
  const started = await runCli(["code", "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: github,
    stdin: FAKE_TOKEN,
  })
  expect(started.code, started.err).toBe(0)
  await runCli(["code", "repos", "add", APP, "--json"], { keyring, service: github })
  const sync = async () => {
    const ran = await runCli(["code", "sync", "--json"], { keyring, service: github })
    expect(ran.code, ran.err).toBe(0)
    return (ran.json().item as { documents: { code: CodeReport } }).documents.code
  }
  const first = await sync()
  expect(first.synced.filter((one) => one.error)).toEqual([])
  expect(first.complete).toBe(true)
  const saved = (stream: string) =>
    first.synced.filter((one) => one.stream === stream).reduce((sum, one) => sum + one.saved, 0)
  expect({
    repositories: saved("repositories"),
    refs: saved("refs"),
    changes: saved("changes"),
    releases: saved("releases"),
  }).toEqual({ repositories: 1, refs: 6, changes: 4, releases: 1 })
  expect(first.progress.saved).toBeGreaterThan(12)
  expect(first.repositories).toEqual([expect.objectContaining({ repository: "101", backfillDone: true })])
  const status = await runCli(["code", "status", "--json"], { keyring })
  expect(status.code, status.err).toBe(0)
  const [code] = (status.json().item as { code: Record<string, unknown>[] }).code
  expect(code).toMatchObject({
    repository: APP,
    job: `code ${APP} pull requests`,
    done: 4,
    total: 4,
    queued: 0,
    state: "complete",
  })
  expect(code?.revisions).toBeGreaterThan(0)
  expect(code?.line).toMatch(
    /^code octo-org\/app pull requests code: 4 of 4 \(100%\), 0 left — complete, .*; \d+ commits, 0 reads queued$/,
  )
  // The fake answers every file and line comment with its diff: none of it may reach the store's files.
  const store = storePath(process.env)
  const held = [store, `${store}-wal`]
    .filter((path) => existsSync(path))
    .map((path) => readFileSync(path).toString("latin1"))
    .join("")
  expect(held).toContain("octo-org/app")
  expect(held).not.toContain("+new line 1")
  expect(held).not.toContain("@@ -1,")
  later(1)
  expect((await sync()).progress.saved).toBe(0)
})

it("pulls search finds synced pull requests and their comments by words, and pulls show opens each hit (gthb#17)", async () => {
  const { github } = codeHost(Date.now() - 7 * 86_400_000)
  fakes.push(github)
  const keyring = memoryKeyring()
  await runCli(["code", "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: github,
    stdin: FAKE_TOKEN,
  })
  await runCli(["code", "repos", "add", APP, "--json"], { keyring, service: github })
  const synced = await runCli(["code", "sync", "--json"], { keyring, service: github })
  expect(synced.code, synced.err).toBe(0)
  const read = async (...args: string[]) => {
    const ran = await runCli(["code", "pulls", ...args, "--json"], { keyring })
    expect(ran.code, ran.err).toBe(0)
    return ran.json()
  }

  const found = (await read("search", "login", "form")).items as Record<string, unknown>[]
  expect(found[0]).toMatchObject({ kind: "change", repository: APP, number: 1, title: "Add the login form" })
  expect(found[0]?.untrusted).toEqual(expect.arrayContaining(["title", "excerpt"]))
  const comment = ((await read("search", "name", "field")).items as Record<string, unknown>[])[0]
  expect(comment).toMatchObject({ kind: "comment", number: 1 })

  for (const given of [`${APP}#1`, found[0]?.ref as string, comment?.ref as string])
    expect((await read("show", given)).item, given).toMatchObject({
      kind: "change",
      number: 1,
      title: "Add the login form",
      reviews: expect.arrayContaining([expect.objectContaining({ status: "approved" })]),
      comments: [expect.objectContaining({ kind: "line", body: "Name this field after the form." })],
    })

  const review = ((await read("search", "looks", "close")).items as Record<string, unknown>[])[0]
  expect(review).toMatchObject({ kind: "review", number: 3 })
  expect((await read("show", review?.ref as string)).item).toMatchObject({ kind: "change", number: 3 })
  const release = ((await read("search", "release")).items as Record<string, unknown>[]).find(
    (hit) => hit.kind === "release",
  )
  expect((await read("show", release?.ref as string)).item).toMatchObject({ kind: "release", tag_name: "v1.0.0" })

  const first = await read("search", "the", "--limit", "1", "--page", "1")
  const second = await read("search", "the", "--limit", "1", "--page", "2")
  expect(first.items).toHaveLength(1)
  expect(second.items).toHaveLength(1)
  expect(second.items).not.toEqual(first.items)
  // wcat's search all opens a code hit with the command cli-core's github entry names.
  expect(PROVIDER_ENTRY.opens?.code).toBe("pulls show")

  const missing = await runCli(["code", "pulls", "show", `${APP}#99`, "--json"], { keyring })
  expect(missing.code).not.toBe(0)
  expect(missing.err).toContain(`no pull request ${APP}#99 in the copy`)
})

it("pulls list, commits list and releases list read the copy by state, author, date and path (gthb#17)", async () => {
  const { github } = codeHost(Date.now() - 7 * 86_400_000)
  fakes.push(github)
  const keyring = memoryKeyring()
  await runCli(["code", "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: github,
    stdin: FAKE_TOKEN,
  })
  await runCli(["code", "repos", "add", APP, "--json"], { keyring, service: github })
  expect((await runCli(["code", "sync", "--json"], { keyring, service: github })).code).toBe(0)
  const list = async (...args: string[]) => {
    const ran = await runCli(["code", ...args, "--json"], { keyring })
    expect(ran.code, ran.err).toBe(0)
    return ran.json().items as Record<string, unknown>[]
  }

  expect((await list("pulls", "list", "state:open")).map((one) => one.number).sort()).toEqual([3, 4])
  expect((await list("pulls", "list", "state:merged", "repo:app")).map((one) => one.number)).toEqual([2, 1])
  const mine = await list("pulls", "list", "author:Octo-Org", `repo:"${APP}"`)
  expect(mine).toHaveLength(4)
  expect(mine[0]).toMatchObject({ kind: "change", repository: APP, author: "octo-org" })
  // A commit inside a pull request has no files of its own in the copy: it matches by the pull request's.
  const login = await list("commits", "list", 'path:"login-form.ts"')
  expect(login.map((one) => one.title)).toContain("login-form")
  expect((await list("commits", "list", "repo:app")).length).toBeGreaterThan(5)
  expect(await list("releases", "list")).toEqual([
    expect.objectContaining({ kind: "release", repository: APP, tag_name: "v1.0.0" }),
  ])
  const unknown = await runCli(["code", "pulls", "list", "author:nobody", "--json"], { keyring })
  expect(unknown.code).not.toBe(0)
  expect(unknown.err).toContain("no author nobody in the copy")
})

it("a sync whose code part alone stops at its budget says what is left and how to go on (gthb#18)", async () => {
  const { github } = codeHost(Date.now() - 7 * 86_400_000)
  fakes.push(github)
  const keyring = memoryKeyring()
  await runCli(["budget", "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: github,
    stdin: FAKE_TOKEN,
  })
  await runCli(["budget", "repos", "add", APP, "--json"], { keyring, service: github })
  const ran = await runCli(["budget", "sync", "--max-pages", "20", "--json"], { keyring, service: github })
  expect(ran.code, ran.err).toBe(0)
  const answer = ran.json()
  const item = answer.item as { state: string; documents: { complete: boolean; code: Record<string, unknown> } }
  expect(item.state).toBe("complete")
  expect(item.documents.complete).toBe(true)
  expect(item.documents.code).toMatchObject({
    stopped: "requests",
    left: { queued: expect.any(Number), repositories: [expect.objectContaining({ repository: APP })] },
  })
  expect(answer.next).toEqual([
    expect.objectContaining({ step: "tracker.sync", args: { max_pages: 20 }, line: "gthb budget sync --max-pages 20" }),
  ])
  expect(ran.err).toMatch(
    /the code sync stopped at its request budget with \d+ queued reads? left .*; to go on, run gthb budget sync --max-pages 20$/m,
  )

  const text = await runCli(["budget", "sync", "--max-pages", "4"], { keyring, service: github })
  expect(text.code, text.err).toBe(0)
  expect(text.err).toContain(`queued reads left (${APP} `)
  expect(text.err).toContain("to go on, run gthb budget sync --max-pages 4\n")
})
