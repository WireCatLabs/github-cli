import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { CliError, memoryKeyring } from "@wirecat/cli-base"
import { writeRedirectCases } from "@wirecat/cli-core/testing"
import { afterEach, describe, expect, it } from "vitest"
import { APP, codeHost } from "./testing/code-host.js"
import { FAKE_TOKEN, type FakeGitHub } from "./testing/fake-github.js"
import { runCli } from "./testing/harness.js"

// A file of its own: every fake host gets new commit hashes, so another test's sync in the same store would mix them.
const fakes: FakeGitHub[] = []

afterEach(() => {
  // A call the fake refused is one GitHub's description does not allow.
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

const WRITE_OPERATIONS = ["issues/update", "issues/create-comment", "pulls/create-reply-for-review-comment"]
const writes = (github: FakeGitHub) => github.calls.filter((call) => WRITE_OPERATIONS.includes(call.operation ?? ""))

const ALL_ON = { "pulls.comments.create": "allow", "pulls.comments.reply": "allow", "pulls.update": "allow" }

/** Profile `code` signed in, octo-org/app chosen and synced, with a review thread on the open #3. */
const synced = async (levels: Record<string, string> = {}) => {
  const { github } = codeHost(Date.now() - 7 * 86_400_000)
  fakes.push(github)
  github.addLabel(APP, 501, "bug")
  github.addAssignee(APP, 9001, "octo-owner")
  const start = github.reviewComment(APP, 3, { path: "theme.ts", body: "Synthetic: name the colour" })
  const keyring = memoryKeyring()
  // A config folder of its own, so a level never reaches the next test.
  const env = { WCGTHB_CONFIG_DIR: mkdtempSync(join(tmpdir(), "gthb-config-")) }
  const run = (argv: string[], extra: { service?: FakeGitHub | { fetch: FakeGitHub["fetch"] } } = {}) =>
    runCli(["code", ...argv], { keyring, service: github, env, ...extra })
  const signed = await runCli(["code", "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: github,
    stdin: FAKE_TOKEN,
    env,
  })
  expect(signed.code, signed.err).toBe(0)
  expect((await run(["repos", "add", APP, "--json"])).code).toBe(0)
  for (const [key, level] of Object.entries(levels)) {
    const set = await run(["config", "set", `permissions.${key}`, level, "--json"])
    expect(set.code, set.err).toBe(0)
  }
  const sync = await run(["sync", "--json"])
  expect(sync.code, sync.err).toBe(0)
  return { github, run, thread: String(start.id) }
}

const commands = (thread: string) => [
  ["pulls", "comments", "create", `${APP}#3`, "--text", "Synthetic: looks good"],
  ["pulls", "comments", "reply", `${APP}#3`, thread, "--text", "Synthetic: renamed"],
  ["pulls", "update", `${APP}#3`, "--status", "closed"],
]

describe("pull request writes", () => {
  it("run on a new profile with no level set and no --yes, each sent once", async () => {
    const { github, run, thread } = await synced()
    for (const argv of commands(thread)) {
      const ran = await run([...argv, "--json"])
      expect(ran.code, `${argv.join(" ")}: ${ran.err}`).toBe(0)
    }
    expect(writes(github).map((call) => call.operation)).toEqual([
      "issues/create-comment",
      "pulls/create-reply-for-review-comment",
      "issues/update",
    ])
  })

  it("a broader ask holds: with nobody to answer and no --yes, nothing is sent", async () => {
    const { github, run, thread } = await synced({ pulls: "ask" })
    for (const argv of commands(thread)) {
      const ran = await run([...argv, "--json"])
      expect(ran.code, argv.join(" ")).not.toBe(0)
    }
    expect(writes(github)).toEqual([])
  })

  it("a broader deny stops every one, and a --dry-run names the key, sending nothing", async () => {
    const { github, run, thread } = await synced({ pulls: "deny" })
    for (const argv of commands(thread)) {
      const ran = await run([...argv, "--yes", "--json"])
      expect(ran.code, argv.join(" ")).not.toBe(0)
      expect(ran.json()).toMatchObject({ error: { code: "permission_error" } })
    }
    const previewed = await run([...(commands(thread)[2] as string[]), "--dry-run", "--json"])
    expect(JSON.stringify(previewed.json())).toContain("pulls.update")
    expect(writes(github)).toEqual([])
  })

  it("comments on the conversation and replies in a review thread, each once", async () => {
    const { github, run, thread } = await synced(ALL_ON)
    const [comment, reply] = commands(thread) as [string[], string[]]
    const made = await run([...comment, "--json"])
    expect(made.code, made.err).toBe(0)
    expect(made.json()).toMatchObject({
      item: { change: { repository: APP, number: 3 }, comment: { body: "Synthetic: looks good" } },
    })
    const replied = await run([...reply, "--json"])
    expect(replied.code, replied.err).toBe(0)
    expect(replied.json()).toMatchObject({ item: { comment: { in_reply_to: thread, body: "Synthetic: renamed" } } })
    expect(writes(github).map((call) => `${call.method} ${call.url.pathname}`)).toEqual([
      "POST /repos/octo-org/app/issues/3/comments",
      `POST /repos/octo-org/app/pulls/3/comments/${thread}/replies`,
    ])
  })

  it("update reads the pull request fresh and sends state, labels and assignees in one PATCH", async () => {
    const { github, run } = await synced(ALL_ON)
    const ran = await run(
      [
        "pulls",
        "update",
        `${APP}#3`,
        "--status",
        "closed",
        "--add-label",
        "Bug",
        "--add-assignee",
        "octo-owner",
      ].concat("--json"),
    )
    expect(ran.code, ran.err).toBe(0)
    expect(ran.json()).toMatchObject({
      item: { change: { status: "closed", labels: ["bug"], assignees: ["octo-owner"] } },
    })
    expect(writes(github)).toHaveLength(1)
    expect(writes(github)[0]?.body).toEqual({ state: "closed", labels: ["bug"], assignees: ["octo-owner"] })
    const removed = await run([
      "pulls",
      "update",
      `${APP}#3`,
      "--remove-label",
      "bug",
      "--remove-assignee",
      "octo-owner",
    ])
    expect(removed.code, removed.err).toBe(0)
    expect(writes(github)[1]?.body).toMatchObject({ labels: [], assignees: [] })
  })

  it("refuses before any request what GitHub cannot do", async () => {
    const { github, run } = await synced(ALL_ON)
    const refused = [
      [["pulls", "update", `${APP}#1`, "--status", "open"], "merged"],
      [["pulls", "update", `${APP}#3`, "--add-label", "no-such-label"], "has no label no-such-label"],
      [["pulls", "comments", "reply", `${APP}#3`, "7003", "--text", "x"], "no threads"],
      [["pulls", "comments", "create", "octo-org/docs#1", "--text", "x"], "run sync"],
      [["pulls", "merge", `${APP}#3`], "unknown command"],
    ] as const
    for (const [argv, message] of refused) {
      const ran = await run([...argv, "--json"])
      expect(ran.code, argv.join(" ")).not.toBe(0)
      expect(`${ran.out}${ran.err}`, argv.join(" ")).toContain(message)
    }
    expect(writes(github)).toEqual([])
  })

  it("says so when GitHub drops a label without push access, and when a read-only token is refused", async () => {
    const { github, run } = await synced(ALL_ON)
    github.withoutPushAccess()
    const dropped = await run(["pulls", "update", `${APP}#3`, "--add-label", "bug", "--json"])
    expect(dropped.code).not.toBe(0)
    expect(dropped.json()).toMatchObject({ error: { code: "permission_error", details: { sent: true } } })
    expect(dropped.err).toContain("left the labels as they were")
    github.issuesReadOnly()
    const refused = await run([...(commands("1")[0] as string[]), "--json"])
    expect(refused.json()).toMatchObject({ error: { code: "permission_error", details: { status: 403, sent: false } } })
    expect(refused.err).toContain("Pull requests: Read and write")
  })

  // GitHub cannot transfer a pull request; a renamed or moved repository answers the same 301.
  it("never follows GitHub's redirect when the pull request's address moved since the sync", async () => {
    const { github, run } = await synced(ALL_ON)
    github.transferIssue(`${APP}#3`, "someone-else/other#5")
    const ran = await run([...(commands("1")[0] as string[]), "--json"])
    expect(ran.code).not.toBe(0)
    expect(github.calls.map((call) => call.url.pathname)).not.toContain("/repos/someone-else/other/issues/5/comments")
  })

  // The shared contract (cli-core#3798) over gthb's own write path: the command, its token and its fetch.
  const redirects = writeRedirectCases({
    movedTo: "https://api.github.com/repos/someone-else/other/issues/5/comments?token=example",
    write: async (fetch) => {
      const { run } = await synced(ALL_ON)
      const ran = await run([...(commands("1")[0] as string[]), "--json"], { service: { fetch } })
      if (ran.code === 0) return ran.json()
      const { error } = ran.json() as { error: { code: string; message: string; details?: Record<string, unknown> } }
      throw new CliError(error.code as never, error.message, error.details ?? {})
    },
  })
  for (const { name, run } of redirects) it(name, run)
})
