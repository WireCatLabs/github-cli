import { existsSync, readFileSync } from "node:fs"
import { memoryKeyring } from "@wirecat/cli-base"
import { storePath } from "@wirecat/cli-core"
import { afterEach, expect, it } from "vitest"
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
