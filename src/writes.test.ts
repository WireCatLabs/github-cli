import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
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

/**
 * Profile `w` signed in, `octo-org/app` chosen and synced; `levels` sets each key's level first, in a config folder of
 * its own, so a level never reaches the next test.
 */
const synced = async (levels: Record<string, string> = {}) => {
  const { github } = octoOrg()
  fakes.push(github)
  const keyring = memoryKeyring()
  const config = { WCGTHB_CONFIG_DIR: mkdtempSync(join(tmpdir(), "gthb-config-")) }
  const run = (argv: string[], extra: { env?: NodeJS.ProcessEnv; answer?: (q: string) => string | null } = {}) =>
    runCli(["w", ...argv], { keyring, service: github, ...extra, env: { ...config, ...extra.env } })
  expect(
    (
      await runCli(["w", "session", "start", "token", "--owner", "octo-org", "--json"], {
        keyring,
        service: github,
        stdin: FAKE_TOKEN,
        env: config,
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

/** WireCat's shared config with the first-run answer "read only", the switch over every tool's writes. */
const readOnlySetup = () => {
  const dir = mkdtempSync(join(tmpdir(), "wirecat-"))
  writeFileSync(join(dir, "config.json"), JSON.stringify({ setup: { permissions: "readonly" } }))
  return { WIRECAT_CONFIG_DIR: dir }
}

describe("on by default", () => {
  it("a new profile writes with no level set and no --yes, each sent once", async () => {
    const { github, run } = await synced()
    for (const argv of COMMANDS) {
      const ran = await run([...argv, "--json"])
      expect(ran.code, `${argv.join(" ")}: ${ran.err}`).toBe(0)
    }
    expect(writes(github).map((call) => call.operation)).toEqual([
      "issues/create",
      "issues/update",
      "issues/update",
      "issues/create-comment",
    ])
  })

  it("a broader deny stops every write and sends nothing, --yes or not", async () => {
    const { github, run } = await synced({ issues: "deny" })
    for (const argv of COMMANDS) {
      const ran = await run([...argv, "--yes", "--json"])
      expect(ran.code, argv.join(" ")).not.toBe(0)
      expect(ran.json()).toMatchObject({ error: { code: "permission_error" } })
    }
    expect(writes(github)).toEqual([])
  })

  it("WireCat's read-only switch refuses a write the profile allows, and session status says writes are off", async () => {
    const { github, run } = await synced()
    const env = readOnlySetup()
    const ran = await run([...(COMMANDS[3] as string[]), "--yes", "--json"], { env })
    expect(ran.code).not.toBe(0)
    expect(ran.json()).toMatchObject({ error: { code: "permission_error" } })
    expect(writes(github)).toEqual([])
    const status = await run(["session", "status", "--json"], { env })
    expect(status.json()).toMatchObject({ item: { writes: "off", can_write: null } })
    expect((await run(["session", "status", "--json"])).json()).toMatchObject({ item: { writes: "on" } })
  })

  it("config set writes off refuses every write with permission.ceiling and the line that turns them on", async () => {
    const { github, run } = await synced()
    const env = { WIRECAT_CONFIG_DIR: mkdtempSync(join(tmpdir(), "wirecat-")) }
    const off = await run(["config", "set", "writes", "off", "--json"], { env })
    expect(off.code, off.err).toBe(0)
    for (const argv of COMMANDS) {
      const ran = await run([...argv, "--yes", "--json"], { env })
      expect(ran.code, argv.join(" ")).toBe(5)
      expect(ran.json()).toMatchObject({ error: { code: "permission_error", reason: "permission.ceiling" } })
      expect(JSON.stringify(ran.json())).toContain("gthb config set writes on")
    }
    expect(writes(github)).toEqual([])
    const status = await run(["session", "status", "--json"], { env })
    expect(status.json()).toMatchObject({ item: { writes: "off", writes_fix: expect.stringContaining("writes on") } })
  })

  it("a --dry-run names the key that stops the write and sends nothing", async () => {
    const { github, run } = await synced({ "issues.update": "deny" })
    const ran = await run([...(COMMANDS[1] as string[]), "--dry-run", "--json"])
    expect(ran.code).not.toBe(0)
    expect(ran.json()).toMatchObject({ error: { code: "permission_error", details: { permission: "issues.update" } } })
    expect(writes(github)).toEqual([])
  })

  it("a --dry-run at the built-in level previews the change and sends nothing", async () => {
    const { github, run } = await synced()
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

  it("WCGTHB_READ_ONLY refuses a write the profile allows", async () => {
    const { github, run } = await synced()
    const ran = await run([...(COMMANDS[3] as string[]), "--json"], { env: { WCGTHB_READ_ONLY: "1" } })
    expect(ran.code).not.toBe(0)
    expect(writes(github)).toEqual([])
    const status = await run(["session", "status", "--json"], { env: { WCGTHB_READ_ONLY: "1" } })
    expect(status.json()).toMatchObject({ item: { writes: "off" } })
  })
})

describe("writing", () => {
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

  it("keeps the author of a written issue and comment as a user, though no sync listed them", async () => {
    const { github, run } = await synced(ON)
    // An account the copy never met as an assignee: GitHub names it as the author of what it writes now.
    Object.assign(github.user, { id: 9010, login: "octo-writer" })
    const comment = await run([...(COMMANDS[3] as string[]), "--json"])
    expect(comment.code, comment.err).toBe(0)
    const created = await run([...(COMMANDS[0] as string[]), "--json"])
    expect(created.code, created.err).toBe(0)
    const comments = await run(["issues", "comments", "list", "octo-org/app#1", "--json"])
    expect(comments.json().items).toContainEqual(expect.objectContaining({ author_name: "octo-writer" }))
    const issues = await run(["issues", "list", "--json"])
    expect(issues.json().items).toContainEqual(
      expect.objectContaining({ title: "Synthetic: export fails", creator_name: "octo-writer" }),
    )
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

  it("names the issue GitHub made when it drops the labels, so the owner does not make it twice", async () => {
    const { github, run } = await synced(ON)
    github.withoutPushAccess()
    const made = ["issues", "create", "--team", "octo-org/app", "--title", "Synthetic", "--label", "bug", "--json"]
    const ran = await run(made)
    expect(ran.code).not.toBe(0)
    const { error } = ran.json() as { error: { message: string; details: Record<string, unknown> } }
    expect(error.details).toMatchObject({ sent: true })
    expect(error.message).toMatch(/octo-org\/app#(\d+) \(https:\/\/github\.com\/octo-org\/app\/issues\/\1\)/)
  })

  it("explains GitHub's 403 for a read-only token", async () => {
    const { github, run } = await synced(ON)
    github.issuesReadOnly()
    const ran = await run([...(COMMANDS[3] as string[]), "--json"])
    expect(ran.code).not.toBe(0)
    expect(ran.json()).toMatchObject({ error: { code: "permission_error", details: { status: 403, sent: false } } })
    expect(ran.err).toContain("Issues and Pull requests: Read and write at https://github.com/settings/")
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
