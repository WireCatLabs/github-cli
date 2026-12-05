import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { memoryKeyring, resolvePaths } from "@wirecat/cli-base"
import { afterEach, expect, it, vi } from "vitest"
import { IDENTITY } from "../identity.js"
import { APP, codeHost } from "../testing/code-host.js"
import { FAKE_TOKEN, type FakeGitHub } from "../testing/fake-github.js"
import { runCli } from "../testing/harness.js"

// What `sync` hands the code engine: the engine itself is cli-core's, and its own tests hold what it does with it.
const codeRuns = vi.hoisted(() => [] as object[])
vi.mock("@wirecat/cli-core", async (original) => {
  const core = await original<typeof import("@wirecat/cli-core")>()
  return {
    ...core,
    syncCode: (...args: Parameters<typeof core.syncCode>) => {
      codeRuns.push(args[3] ?? {})
      return core.syncCode(...args)
    },
  }
})

const fakes: FakeGitHub[] = []

afterEach(() => {
  codeRuns.splice(0)
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

const chosen = async (profile: string) => {
  const { github } = codeHost(Date.now() - 7 * 86_400_000)
  fakes.push(github)
  const keyring = memoryKeyring()
  const started = await runCli([profile, "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: github,
    stdin: FAKE_TOKEN,
  })
  expect(started.code, started.err).toBe(0)
  expect((await runCli([profile, "repos", "add", APP, "--json"], { keyring, service: github })).code).toBe(0)
  return { github, keyring }
}

it("sync --allow-deletions lets the code sync's held passes through too, not only the issues'", async () => {
  const { github, keyring } = await chosen("deletions")
  const ran = await runCli(["deletions", "sync", "--allow-deletions", "3", "--json"], { keyring, service: github })
  expect(ran.code, ran.err).toBe(0)
  expect(codeRuns).toEqual([expect.objectContaining({ allowDeletions: 3 })])
})

it("a documents part that fails still leaves the code synced", async () => {
  const { github, keyring } = await chosen("readmes-broken")
  const state = join(
    resolvePaths({ appName: IDENTITY.appName, prefix: IDENTITY.envPrefix, env: process.env }).state,
    "profiles",
    "readmes-broken",
    "sync",
  )
  mkdirSync(state, { recursive: true })
  writeFileSync(join(state, "state.json"), "{ not json")
  const ran = await runCli(["readmes-broken", "sync", "--json"], { keyring, service: github })
  expect(JSON.stringify(ran.json())).toContain("state.unreadable")
  expect(codeRuns).toHaveLength(1)
})
