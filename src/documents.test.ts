import { rmSync } from "node:fs"
import { memoryKeyring } from "@wirecat/cli-base"
import { pacePathFor } from "@wirecat/cli-core"
import { documentCommandsContract } from "@wirecat/cli-core/testing"
import { afterEach, describe, expect, it } from "vitest"
import { WORDS } from "./commands/documents.js"
import { IDENTITY } from "./identity.js"
import { createProgram } from "./program.js"
import { FAKE_TOKEN, type FakeGitHub } from "./testing/fake-github.js"
import { octoOrg } from "./testing/github-scenario.js"
import { runCli } from "./testing/harness.js"

const fakes: FakeGitHub[] = []

afterEach(() => {
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

/** Profile `profile` signed in to the octo-org fake, with both repositories chosen. */
const chosen = async (profile: string) => {
  const { github, later } = octoOrg()
  fakes.push(github)
  const keyring = memoryKeyring()
  // A sync sends more than the pace's burst, and the rest would wait for real.
  const service = {
    fetch: (input: string | URL | Request, init?: RequestInit) => {
      rmSync(pacePathFor(IDENTITY, profile, process.env), { force: true })
      return github.fetch(input, init)
    },
  }
  const started = await runCli([profile, "session", "start", "--owner", "octo-org", "--json"], {
    keyring,
    service,
    stdin: FAKE_TOKEN,
  })
  expect(started.code, started.err).toBe(0)
  const run = async (...argv: string[]) => {
    const ran = await runCli([profile, ...argv, "--json"], { keyring, service })
    return ran
  }
  for (const repo of ["octo-org/app", "octo-org/docs"]) expect((await run("repos", "add", repo)).code).toBe(0)
  return { github, later, run }
}

const readmeCalls = (github: FakeGitHub, from = 0) =>
  github.calls.slice(from).filter((call) => call.operation === "repos/get-readme")

describe("READMEs as documents", () => {
  it("one sync copies issues and READMEs; the next asks with the ETag and reads no text again", async () => {
    const { github, run } = await chosen("readmes")
    const synced = await run("sync")
    expect(synced.code, synced.err).toBe(0)
    const listed = await run("documents", "list")
    expect(listed.json().items).toEqual([
      expect.objectContaining({ id: "readme-101", name: "octo-org/app: README.md", path: "README.md" }),
    ])
    const shown = await run("documents", "show", "readme-101")
    expect(shown.code, shown.err).toBe(0)
    expect(shown.out).toContain("zeppelin dashboard")
    // octo-org/docs has no README: a warning, and its issues are still copied.
    expect(JSON.stringify(synced.json())).toContain("octo-org/docs has no README")
    expect((await run("issues", "show", "octo-org/docs#1")).code).toBe(0)

    const before = github.calls.length
    const again = await run("sync")
    expect(again.code, again.err).toBe(0)
    const asked = readmeCalls(github, before)
    expect(asked.length).toBeGreaterThan(0)
    expect(asked.filter((call) => call.path.repo === "app").every((call) => call.headers.has("if-none-match"))).toBe(
      true,
    )
  })

  it("a repository GitHub refuses is a warning: the other READMEs and every issue still sync", async () => {
    const { github, run } = await chosen("refused")
    const docs = github.repos[1]
    if (docs) docs.refuses = 403
    const synced = await run("sync")
    expect(synced.code, synced.err).toBe(0)
    expect(JSON.stringify(synced.json())).toContain("readme.refused")
    expect((await run("documents", "list")).json().items).toEqual([expect.objectContaining({ id: "readme-101" })])
  })

  it("keeps no README text and no download link in the ETag cache", async () => {
    const { run } = await chosen("cache")
    expect((await run("sync")).code).toBe(0)
    const { readdirSync, readFileSync, statSync } = await import("node:fs")
    const { join } = await import("node:path")
    const { resolvePaths } = await import("@wirecat/cli-base")
    const dir = join(
      resolvePaths({ appName: IDENTITY.appName, prefix: IDENTITY.envPrefix, env: process.env }).state,
      "etags",
    )
    const file = join(dir, "cache.json")
    expect(readdirSync(dir)).toContain("cache.json")
    expect(statSync(file).mode & 0o777).toBe(0o600)
    const held = readFileSync(file, "utf8")
    expect(held).toContain('"sha"')
    expect(held).not.toContain('"content"')
    expect(held).not.toContain("FAKETOKEN")
  })

  it("reads a README again when its path or branch changes, though its text and sha stay", async () => {
    const { github, run, later } = await chosen("moved")
    expect((await run("sync")).code).toBe(0)
    later()
    github.setReadme("octo-org/app", {
      text: "# App\n\nThe zeppelin dashboard for octo-org.",
      path: "docs/README.md",
      branch: "trunk",
    })
    const before = github.calls.length
    expect((await run("sync")).code).toBe(0)
    // The listing saw a new answer, so the text came with it: no second read of the README.
    expect(readmeCalls(github, before).filter((call) => call.path.repo === "app")).toHaveLength(1)
    const shown = await run("repos", "show", "octo-org/app")
    expect(shown.json().item).toMatchObject({
      readme: { id: "readme-101", path: "docs/README.md", ref: "trunk" },
      default_branch: "trunk",
    })
    expect((await run("documents", "list")).json().items).toEqual([
      expect.objectContaining({ id: "readme-101", path: "docs/README.md" }),
    ])
  })

  it("the api group leaves the README out; its text reaches only the store", async () => {
    const { run } = await chosen("apiread")
    const shown = await run("api", "show", "repos-readme-list")
    expect(shown.code).not.toBe(0)
    expect(shown.err).toContain("leaves out readme")
  })

  it("repos remove takes the repository's README folder out of the next sync", async () => {
    const { run } = await chosen("chosenfolders")
    expect((await run("folders", "list")).json().items).toHaveLength(2)
    expect((await run("repos", "remove", "octo-org/docs")).code).toBe(0)
    expect((await run("folders", "list")).json().items).toEqual([expect.objectContaining({ id: "repo-101" })])
  })
})

describe("repos show and --clone", () => {
  it("shows what GitHub said of the repository and its README, from this computer", async () => {
    const { github, run } = await chosen("show")
    expect((await run("sync")).code).toBe(0)
    const sent = github.calls.length
    const shown = await run("repos", "show", "octo-org/app")
    expect(shown.code, shown.err).toBe(0)
    expect(shown.json().item).toMatchObject({
      id: "101",
      name: "octo-org/app",
      description: "The app repository",
      topics: ["synthetic", "fixture"],
      default_branch: "main",
      readme: { id: "readme-101", path: "README.md", ref: "main" },
      missing: [{ what: "latest_release" }],
      untrusted: expect.arrayContaining(["description", "topics"]),
    })
    const docs = await run("repos", "show", "octo-org/docs")
    expect(docs.json().item).toMatchObject({ readme: null, missing: [{ what: "readme" }, { what: "latest_release" }] })
    expect(github.calls.length).toBe(sent)
    expect((await run("repos", "show", "octo-org/nope")).json()).toMatchObject({ error: { code: "not_found" } })
  })

  it("repos add --clone keeps the clone, and adding the repository again keeps it", async () => {
    const { run } = await chosen("clone")
    const added = await run("repos", "add", "octo-org/app", "--clone", "/tmp/octo-app")
    expect(added.json().item).toMatchObject({ clone: "/tmp/octo-app" })
    await run("repos", "add", "octo-org/app")
    expect((await run("repos", "list")).json().items).toEqual(
      expect.arrayContaining([expect.objectContaining({ name: "octo-org/app", clone: "/tmp/octo-app" })]),
    )
  })
})

describe("issues context", () => {
  it("packs the card, comments and relations from the copy, and names what slice 1 does not hold", async () => {
    const { github, run } = await chosen("context")
    expect((await run("sync")).code).toBe(0)
    const sent = github.calls.length
    const packed = await run("issues", "context", "octo-org/app#1")
    expect(packed.code, packed.err).toBe(0)
    const item = packed.json().item as Record<string, unknown>
    expect(item.card).toMatchObject({
      key: "octo-org/app#1",
      title: "Login fails after an hour",
      repo: "octo-org/app",
      state_name: "Open",
      untrusted: expect.arrayContaining(["title", "description"]),
    })
    expect(item.comments).toEqual([
      expect.objectContaining({ body: "Seen on staging too", untrusted: ["body", "author_name"] }),
    ])
    expect(item.relations).toMatchObject({ milestone: "v1.0", labels: ["bug"], assignee_name: "octo-owner" })
    expect((item.missing as { what: string }[]).map((one) => one.what)).toContain("pull_requests")
    expect(item.truncated).toEqual([])
    expect(github.calls.length).toBe(sent)
  })

  it("keeps the newest comments by creation, an old one edited since included, and says it cut the rest", async () => {
    const { github, run, later } = await chosen("bounded")
    const notes = []
    for (let id = 1; id <= 25; id++) {
      later()
      notes.push(github.addComment("octo-org/app", 1, 8000 + id, { body: `Note ${id}` }))
    }
    later()
    github.touch(notes[0] ?? {}, { body: "Note 1, edited" })
    expect((await run("sync")).code).toBe(0)
    const item = (await run("issues", "context", "octo-org/app#1")).json().item as Record<string, unknown>
    const comments = item.comments as { body: string }[]
    expect(comments).toHaveLength(20)
    expect(comments.at(-1)?.body).toBe("Note 25")
    expect(comments.map((one) => one.body)).not.toContain("Note 1, edited")
    expect(item.truncated).toEqual([expect.objectContaining({ what: "comments", kept: 20 })])
  })

  it("refuses an issue the copy does not hold", async () => {
    const { run } = await chosen("absent")
    expect((await run("sync")).code).toBe(0)
    expect((await run("issues", "context", "octo-org/app#99")).json()).toMatchObject({ error: { code: "not_found" } })
  })
})

describe("documentCommandsContract over gthb's mounted commands", () => {
  let profile = 0
  for (const c of documentCommandsContract(async () => {
    const { run } = await chosen(`contract${++profile}`)
    return {
      program: createProgram(),
      words: WORDS,
      run: async (argv) => {
        const answer = await run(...argv)
        return { exit: answer.code, stdout: answer.out }
      },
      document: "readme-101",
      word: "zeppelin",
      sourceFolders: true,
    }
  }))
    it(c.name, c.run, 60_000)
})
