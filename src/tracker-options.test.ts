import { memoryKeyring } from "@wirecat/cli-base"
import { afterEach, expect, it } from "vitest"
import { FAKE_TOKEN, type FakeGitHub } from "./testing/fake-github.js"
import { octoOrg } from "./testing/github-scenario.js"
import { runCli } from "./testing/harness.js"

const fakes: FakeGitHub[] = []

afterEach(() => {
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

const chosen = async (profile: string, service?: { fetch: FakeGitHub["fetch"] }) => {
  const { github } = octoOrg()
  fakes.push(github)
  const keyring = memoryKeyring()
  const through = service ?? github
  const started = await runCli([profile, "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: github,
    stdin: FAKE_TOKEN,
  })
  expect(started.code, started.err).toBe(0)
  const added = await runCli([profile, "repos", "add", "octo-org/app", "--json"], { keyring, service: github })
  expect(added.code, added.err).toBe(0)
  const waits: number[] = []
  const run = (argv: string[], env?: NodeJS.ProcessEnv) =>
    runCli([profile, ...argv, "--json"], {
      keyring,
      service: through,
      sleep: async (ms) => {
        waits.push(ms)
      },
      ...(env ? { env } : {}),
    })
  return { github, run, waits }
}

it("every option of the tracker commands runs over a synced copy", async () => {
  const { run } = await chosen("options")
  const synced = await run(["sync", "--rescan", "--max-pages", "50"])
  expect(synced.code, synced.err).toBe(0)
  for (const argv of [
    ["sync", "--allow-deletions", "5"],
    ["issues", "list", "--limit", "1", "--page", "1"],
    ["issues", "show", "octo-org/app#1"],
    ["issues", "search", "login", "--limit", "1", "--page", "1"],
    ["issues", "assign", "octo-org/app#1", "--due", "3d"],
    ["issues", "context", "octo-org/app#1"],
    ...["projects", "milestones", "users", "states", "labels"].map((group) => [
      group,
      "list",
      "--limit",
      "1",
      "--page",
      "1",
    ]),
  ]) {
    const answer = await run(argv)
    expect(answer.code, `${argv.join(" ")}: ${answer.err}`).toBe(0)
  }
})

it("waits out GitHub's secondary limit when it answers 403 with a minute's retry-after, then syncs", async () => {
  const { github, run, waits } = await chosen("secondary")
  github.secondaryLimit(1, 60, 403)
  const synced = await run(["sync"])
  expect(synced.code, synced.err).toBe(0)
  expect(synced.json().item).toMatchObject({ complete: true })
  expect(waits).toContain(60_000)
})

it("sends a read again after GitHub's 502 and 503, then syncs", async () => {
  const { github } = octoOrg()
  fakes.push(github)
  const failures = [502, 503]
  const flaky = {
    fetch: async (input: string | URL | Request, init?: RequestInit) => {
      const status = new URL(new Request(input, init).url).pathname.endsWith("/issues") ? failures.shift() : undefined
      return status ? new Response("", { status }) : github.fetch(input, init)
    },
  }
  const { run, waits } = await chosen("flaky", flaky)
  const synced = await run(["sync"])
  expect(synced.code, synced.err).toBe(0)
  expect(failures).toEqual([])
  expect(waits.length).toBeGreaterThan(0)
})

it("a token GitHub no longer takes (401) fails every kind and names no repository as refused", async () => {
  const revoked = {
    fetch: async () =>
      new Response(JSON.stringify({ message: "Bad credentials" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      }),
  }
  const { run } = await chosen("revoked", revoked)
  const synced = await run(["sync"])
  const answer = synced.json() as {
    item: {
      complete: boolean
      gaps: unknown[]
      scopes: { refused: string[] }
      synced: { kind: string; error?: string }[]
    }
    meta: { issues: { code: string; source: string }[] }
  }
  expect(answer.item.complete).toBe(false)
  expect(answer.item.gaps).toEqual([])
  expect(answer.item.scopes.refused).toEqual([])
  expect(answer.item.synced.filter((one) => one.kind !== "state" && !one.error)).toEqual([])
  expect(answer.meta.issues).toContainEqual(
    expect.objectContaining({ code: "authentication_error", source: "documents" }),
  )
})

it("marks issue and README text in a scheduled agent's run", async () => {
  const { run } = await chosen("marked")
  expect((await run(["sync"])).code).toBe(0)
  const MARK = "0123456789abcdef"
  const locked = { WCGTHB_READ_ONLY: "1", WCGTHB_UNTRUSTED_MARK: MARK }
  const marked = (text: string) => new RegExp(`^⟦untrusted:${MARK} source=[^⟧]+⟧${text}⟦/untrusted:${MARK}⟧$`)
  const shown = (await run(["issues", "show", "octo-org/app#1"], locked)).json() as { item: { title: string } }
  expect(shown.item.title).toMatch(marked("Login fails after an hour"))
  const context = (await run(["issues", "context", "octo-org/app#1"], locked)).json() as {
    item: { card: { title: string } }
  }
  expect(context.item.card.title).toMatch(marked("Login fails after an hour"))
  const readme = (await run(["documents", "show", "readme-101"], locked)).json() as { item: { text: string } }
  expect(readme.item.text).toMatch(marked("[\\s\\S]*zeppelin dashboard[\\s\\S]*"))
})
