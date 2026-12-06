import { memoryKeyring } from "@wirecat/cli-base"
import { afterEach, describe, expect, it } from "vitest"
import { FAKE_TOKEN, type FakeGitHub } from "./testing/fake-github.js"
import { octoOrg } from "./testing/github-scenario.js"
import { runCli } from "./testing/harness.js"

const fakes: FakeGitHub[] = []

afterEach(() => {
  // A call the fake refused is one GitHub's description does not allow.
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

const WRITE_OPERATIONS = ["issues/create", "issues/update", "issues/create-comment"]
const writes = (github: FakeGitHub) => github.calls.filter((call) => WRITE_OPERATIONS.includes(call.operation ?? ""))

/** Profile `w` signed in, `octo-org/app` chosen and synced; `allow` sets each key's level first. */
const synced = async (levels: Record<string, string> = {}) => {
  const { github } = octoOrg()
  fakes.push(github)
  const keyring = memoryKeyring()
  const run = (argv: string[], extra: { env?: NodeJS.ProcessEnv; answer?: (q: string) => string | null } = {}) =>
    runCli(["w", ...argv], { keyring, service: github, ...extra })
  expect(
    (
      await runCli(["w", "session", "start", "token", "--owner", "octo-org", "--json"], {
        keyring,
        service: github,
        stdin: FAKE_TOKEN,
      })
    ).code,
  ).toBe(0)
  expect((await run(["repos", "add", "octo-org/app", "--json"])).code).toBe(0)
  for (const [key, level] of Object.entries(levels)) {
    const set = await run(["config", "set", `permissions.${key}`, level, "--json"])
    expect(set.code, set.err).toBe(0)
  }
  const sync = await run(["sync", "--json"])
  expect(sync.code, sync.err).toBe(0)
  return { github, run }
}

const COMMANDS = [
  ["issues", "create", "--title", "Synthetic: export fails", "--team", "octo-org/app"],
  ["issues", "update", "octo-org/app#1", "--title", "Synthetic: login fails"],
  ["issues", "update", "octo-org/app#1", "--status", "Closed"],
  ["issues", "comments", "create", "octo-org/app#1", "--text", "Synthetic note"],
]

describe("off by default", () => {
  it("refuses every write at the built-in levels and sends nothing, --yes or not", async () => {
    const { github, run } = await synced()
    for (const argv of COMMANDS) {
      const ran = await run([...argv, "--yes", "--json"])
      expect(ran.code, argv.join(" ")).not.toBe(0)
      expect(JSON.stringify(ran.json())).toMatch(/permission|denied|deny/i)
    }
    expect(writes(github)).toEqual([])
  })

  it("keeps the built-in deny under a broader allow: the switch is the write's own key", async () => {
    const { github, run } = await synced({ issues: "allow" })
    const ran = await run([...(COMMANDS[3] as string[]), "--yes", "--json"])
    expect(ran.code).not.toBe(0)
    expect(writes(github)).toEqual([])
  })

  it("a --dry-run names the key that stops the write and sends nothing", async () => {
    const { github, run } = await synced()
    const ran = await run([...(COMMANDS[1] as string[]), "--dry-run", "--json"])
    expect(ran.code).not.toBe(0)
    expect(ran.json()).toMatchObject({ error: { code: "permission_error", details: { permission: "issues.update" } } })
    expect(writes(github)).toEqual([])
  })

  it("a --dry-run of a write switched on previews the change and sends nothing", async () => {
    const { github, run } = await synced({ "issues.update": "ask" })
    const ran = await run([...(COMMANDS[2] as string[]), "--dry-run", "--json"])
    expect(ran.code, ran.err).toBe(0)
    expect(ran.out).toContain("Closed")
    expect(writes(github)).toEqual([])
  })

  it("at ask, a run with nobody to answer and no --yes is refused", async () => {
    const { github, run } = await synced({ "issues.comments.create": "ask" })
    const ran = await run([...(COMMANDS[3] as string[]), "--json"])
    expect(ran.code).not.toBe(0)
    expect(writes(github)).toEqual([])
  })

  it("GTHB_READ_ONLY refuses a write the profile allows", async () => {
    const { github, run } = await synced({ "issues.comments.create": "allow" })
    const ran = await run([...(COMMANDS[3] as string[]), "--json"], { env: { GTHB_READ_ONLY: "1" } })
    expect(ran.code).not.toBe(0)
    expect(writes(github)).toEqual([])
  })
})

describe("switched on", () => {
  const ON = { "issues.create": "allow", "issues.update": "allow", "issues.comments.create": "allow" }

  it("comments at ask with --yes, once, and stores GitHub's answer with its text untrusted", async () => {
    const { github, run } = await synced({ "issues.comments.create": "ask" })
    const ran = await run([...(COMMANDS[3] as string[]), "--yes", "--json"])
    expect(ran.code, ran.err).toBe(0)
    const sent = writes(github)
    expect(sent.map((call) => call.operation)).toEqual(["issues/create-comment"])
    expect(sent[0]?.body).toEqual({ body: "Synthetic note" })
    expect(ran.out).toContain("Synthetic note")
    expect(ran.out).toContain("comment.body")
    const shown = await run(["issues", "show", "octo-org/app#1", "--json"])
    expect(shown.out).toContain("Synthetic note")
  })

  it("sends text as one JSON value, never read as flags or a command", async () => {
    const { github, run } = await synced(ON)
    const text = '--yes; rm -rf ~ $(whoami) `id` "quoted"\n--status Closed'
    const ran = await run(["issues", "comments", "create", "octo-org/app#1", "--text", text, "--json"])
    expect(ran.code, ran.err).toBe(0)
    expect(writes(github).map((call) => call.body)).toEqual([{ body: text }])
  })

  it("creates an issue with a label and an assignee by name, and stores it", async () => {
    const { github, run } = await synced(ON)
    const ran = await run([
      "issues",
      "create",
      "--title",
      "Synthetic: export fails",
      "--team",
      "octo-org/app",
      "--label",
      "bug",
      "--assignee",
      "octo-owner",
      "--description",
      "Steps to repeat",
      "--json",
    ])
    expect(ran.code, ran.err).toBe(0)
    expect(writes(github)[0]?.body).toEqual({
      title: "Synthetic: export fails",
      body: "Steps to repeat",
      labels: ["bug"],
      assignees: ["octo-owner"],
    })
    expect(ran.out).toContain("octo-org/app#4")
    const shown = await run(["issues", "show", "octo-org/app#4", "--json"])
    expect(shown.code, shown.err).toBe(0)
    expect(shown.out).toContain("Synthetic: export fails")
  })

  it("closes as not planned and reopens through state and state_reason", async () => {
    const { github, run } = await synced(ON)
    const closed = await run(["issues", "update", "octo-org/app#1", "--status", "Closed as not planned", "--json"])
    expect(closed.code, closed.err).toBe(0)
    const opened = await run(["issues", "update", "octo-org/app#1", "--status", "Open", "--json"])
    expect(opened.code, opened.err).toBe(0)
    expect(writes(github).map((call) => call.body)).toEqual([
      { state: "closed", state_reason: "not_planned" },
      { state: "open", state_reason: "reopened" },
    ])
  })

  it("changes the text, adds a label and sets the one assignee in one PATCH", async () => {
    const { github, run } = await synced(ON)
    const ran = await run([
      ...["issues", "update", "octo-org/app#1", "--description", "Synthetic steps", "--add-label", "bug"],
      ...["--assignee", "", "--team", "octo-org/app", "--json"],
    ])
    expect(ran.code, ran.err).toBe(0)
    expect(writes(github)[0]?.body).toEqual({ body: "Synthetic steps", assignees: [], labels: ["bug"] })
  })

  it("adds and removes a label from the issue as GitHub holds it now", async () => {
    const { github, run } = await synced(ON)
    github.addLabel("octo-org/app", 502, "docs")
    const app = github.repos[0]
    // Someone added `docs` on GitHub after the sync: a write from the copy's old list would drop it.
    github.touch(app?.issues[0] ?? {}, {
      labels: [
        { id: 501, name: "bug" },
        { id: 502, name: "docs" },
      ],
    })
    const ran = await run(["issues", "update", "octo-org/app#1", "--remove-label", "bug", "--json"])
    expect(ran.code, ran.err).toBe(0)
    expect(writes(github)[0]?.body).toEqual({ labels: ["docs"] })
  })

  it("says so when GitHub drops the labels of a sign-in without push access", async () => {
    const { github, run } = await synced(ON)
    github.withoutPushAccess()
    const ran = await run(["issues", "update", "octo-org/app#1", "--label", "", "--json"])
    expect(ran.code).not.toBe(0)
    expect(ran.json()).toMatchObject({ error: { code: "permission_error", details: { sent: true } } })
    expect(ran.err).toContain("left the labels as they were")
  })

  it("explains GitHub's 403 for a read-only token", async () => {
    const { github, run } = await synced(ON)
    github.issuesReadOnly()
    const ran = await run([...(COMMANDS[3] as string[]), "--json"])
    expect(ran.code).not.toBe(0)
    expect(ran.json()).toMatchObject({ error: { code: "permission_error", details: { status: 403, sent: false } } })
    expect(ran.err).toContain("Issues: Read and write")
  })

  it("never follows GitHub's redirect for an issue transferred since the sync", async () => {
    const { github, run } = await synced(ON)
    github.transferIssue("octo-org/app#1", "someone-else/other#5")
    for (const argv of [
      ["issues", "update", "octo-org/app#1", "--title", "Synthetic"],
      ["issues", "comments", "create", "octo-org/app#1", "--text", "Synthetic note"],
    ]) {
      const before = github.calls.length
      const ran = await run([...argv, "--json"])
      expect(ran.code, argv.join(" ")).not.toBe(0)
      expect(github.calls.slice(before).map((call) => call.url.pathname)).not.toContain(
        "/repos/someone-else/other/issues/5",
      )
    }
    expect(writes(github)).toHaveLength(2)
  })

  it("asks once at a terminal when the api group is at ask too", async () => {
    const { github, run } = await synced({ "issues.comments.create": "ask", api: "ask" })
    const questions: string[] = []
    const ran = await run([...(COMMANDS[3] as string[])], {
      answer: (question) => {
        questions.push(question)
        return "y"
      },
    })
    expect(ran.code, ran.err).toBe(0)
    expect(questions).toHaveLength(1)
    expect(writes(github)).toHaveLength(1)
  })

  it("offers no raw write in the api group", async () => {
    const { github, run } = await synced({ ...ON, api: "allow" })
    const ran = await run(["api", "issues", "create", "--owner", "octo-org", "--repo", "app", "--json"])
    expect(ran.code).not.toBe(0)
    expect(writes(github)).toEqual([])
  })

  it("refuses fields GitHub has no place for, and moving an issue, before any call", async () => {
    const { github, run } = await synced(ON)
    const create = ["issues", "create", "--title", "Synthetic", "--team", "octo-org/app"]
    for (const argv of [
      ["issues", "update", "octo-org/app#1", "--priority", "high"],
      ["issues", "update", "octo-org/app#1", "--due", "2026-12-10"],
      ["issues", "update", "octo-org/app#1", "--project", ""],
      ["issues", "update", "octo-org/app#1", "--parent", ""],
      ["issues", "update", "octo-org/app#1", "--team", "octo-org/docs"],
      [...create, "--status", "Closed"],
      [...create, "--priority", "high"],
      [...create, "--project", ""],
      [...create, "--due", "2026-12-10"],
      [...create, "--parent", ""],
    ]) {
      const ran = await run([...argv, "--json"])
      expect(ran.code, argv.join(" ")).not.toBe(0)
    }
    expect(writes(github)).toEqual([])
  })
})
