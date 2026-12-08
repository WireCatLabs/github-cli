import { mkdtempSync } from "node:fs"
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

const WRITES = [
  "projects/add-item-for-org",
  "projects/update-item-for-org",
  "projects/delete-item-for-org",
  "graphql:archiveProjectV2Item",
]
const writes = (github: FakeGitHub) => github.calls.filter((call) => WRITES.includes(call.operation ?? ""))

type Json = Record<string, unknown>
const itemsOf = (json: Json) => json.items as Json[]

/**
 * Profile `w` signed in, `octo-org/app` chosen, a project "Roadmap" (octo-org/5) holding issue #1 with Status Todo
 * and Estimate 3, synced. `levels` are set first, in a config folder of its own.
 */
const synced = async (options: { levels?: Record<string, string>; before?: (github: FakeGitHub) => void } = {}) => {
  const { github, later } = octoOrg()
  fakes.push(github)
  const project = github.addProject("octo-org", 5, "Roadmap")
  github.addProjectItem(project, "octo-org/app", 1, { Status: "opt-todo", Estimate: 3 })
  options.before?.(github)
  const keyring = memoryKeyring()
  const config = { GTHB_CONFIG_DIR: mkdtempSync(join(tmpdir(), "gthb-config-")) }
  const run = (argv: string[], extra: { env?: NodeJS.ProcessEnv; answer?: (q: string) => string | null } = {}) =>
    runCli(["w", ...argv], { keyring, service: github, ...extra, env: { ...config, ...extra.env } })
  const signed = await runCli(["w", "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: github,
    stdin: FAKE_TOKEN,
    env: config,
  })
  expect(signed.code, signed.err).toBe(0)
  expect((await run(["repos", "add", "octo-org/app", "--json"])).code).toBe(0)
  for (const [key, level] of Object.entries(options.levels ?? {})) {
    const set = await run(["config", "set", `permissions.${key}`, level, "--json"])
    expect(set.code, set.err).toBe(0)
  }
  const sync = await run(["sync", "--json"])
  expect(sync.code, sync.err).toBe(0)
  return { github, run, sync, project, later }
}

const roadmapItem = async (run: (argv: string[]) => ReturnType<typeof runCli>) => {
  const listed = await run(["projects", "rows", "list", "octo-org/5", "--json"])
  expect(listed.code, listed.err).toBe(0)
  return itemsOf(listed.json())[0] as Json
}

describe("projects sync and reads", () => {
  it("copies the organization's projects, their fields with choices and their items with values", async () => {
    const { run, sync } = await synced()
    expect(sync.code, sync.err).toBe(0)
    expect(sync.json()).toMatchObject({
      item: {
        documents: { projects: { organizations: [{ owner: "octo-org", projects: 1, items: 1 }], personal: [] } },
      },
    })
    const projects = await run(["projects", "list", "--json"])
    expect(itemsOf(projects.json()).map((one) => [one.external_id, one.name])).toEqual([["octo-org/5", "Roadmap"]])

    const fields = await run(["projects", "fields", "list", "Roadmap", "--json"])
    expect(fields.code, fields.err).toBe(0)
    const status = itemsOf(fields.json()).find((one) => one.name === "Status")
    expect(status).toMatchObject({
      type: "single_select",
      options: [{ name: "Todo" }, { name: "In Progress" }, { name: "Done" }],
      untrusted: expect.arrayContaining(["name", "options.*.name"]),
    })
    expect(itemsOf(fields.json()).find((one) => one.name === "Title")).toMatchObject({ type: "other" })

    expect(await roadmapItem(run)).toMatchObject({
      title: "Login fails after an hour",
      key: "octo-org/app#1",
      issue: "101#1",
      values: { Status: "Todo", Estimate: 3 },
      untrusted: expect.arrayContaining(["title", "values.*"]),
    })
  })

  it("says why an organization's projects were refused, with the fix, and keeps the rest of the sync", async () => {
    const { sync } = await synced({ before: (github) => github.refuseProjects("octo-org") })
    expect(sync.code, sync.err).toBe(0)
    expect(sync.json()).toMatchObject({
      item: {
        documents: {
          projects: { organizations: [{ owner: "octo-org", refused: { fix: expect.stringContaining("Projects") } }] },
        },
      },
      meta: {
        complete: false,
        issues: expect.arrayContaining([expect.objectContaining({ reason: "projects.refused" })]),
      },
    })
    expect(sync.err).toContain("https://github.com/organizations/octo-org/settings/installations")
  })

  it("names a personal account's projects as out of reach instead of an empty list", async () => {
    const { github } = octoOrg()
    fakes.push(github)
    github.addRepo("octo-owner", "notes", 301).personal = true
    github.addIssue("octo-owner/notes", 1, { title: "Synthetic note" })
    const keyring = memoryKeyring()
    const env = { GTHB_CONFIG_DIR: mkdtempSync(join(tmpdir(), "gthb-config-")) }
    const run = (argv: string[]) => runCli(["me", ...argv], { keyring, service: github, env })
    const signed = await runCli(["me", "session", "start", "token", "--owner", "octo-owner", "--json"], {
      keyring,
      service: github,
      stdin: FAKE_TOKEN,
      env,
    })
    expect(signed.code, signed.err).toBe(0)
    expect((await run(["repos", "add", "octo-owner/notes", "--json"])).code).toBe(0)
    const sync = await run(["sync", "--json"])
    expect(sync.code, sync.err).toBe(0)
    expect(sync.json()).toMatchObject({
      item: {
        documents: {
          projects: { personal: [{ owner: "octo-owner", why: expect.stringContaining("personal account") }] },
        },
      },
    })
    expect(github.calls.filter((call) => call.operation?.startsWith("projects/"))).toEqual([])
    const shown = await run(["projects", "rows", "list", "octo-owner/1", "--json"])
    expect(shown.code).not.toBe(0)
    expect(JSON.stringify(shown.json())).toContain("personal account")
  })

  it("marks an item removed on GitHub deleted at the next sync", async () => {
    const { github, run, project, later } = await synced()
    project.items = []
    later()
    expect((await run(["sync", "--json"])).code).toBe(0)
    expect(itemsOf((await run(["projects", "rows", "list", "octo-org/5", "--json"])).json())).toEqual([])
    expect(github.refusals).toEqual([])
  })
})

describe("projects item writes", () => {
  it("add, set every field type, clear, archive and remove, each sent once and kept in the copy", async () => {
    const { github, run } = await synced()
    const added = await run(["projects", "rows", "add", "octo-org/5", "octo-org/app#3", "--json"])
    expect(added.code, added.err).toBe(0)
    expect(added.json()).toMatchObject({ item: { written: "add", item: { key: "octo-org/app#3" } } })
    const pull = (added.json().item as Json).item as Json

    for (const [field, value, shown] of [
      ["Status", "in progress", "In Progress"],
      ["Estimate", "5.5", 5.5],
      ["Due", "2026-12-24", "2026-12-24"],
      ["Notes", "Synthetic: a=b {{not a slot}}", "Synthetic: a=b {{not a slot}}"],
      ["Sprint", "Sprint 1", "Sprint 1"],
    ] as const) {
      const set = await run([
        "projects",
        "rows",
        "update",
        String(pull.external_id),
        "--field",
        `${field}=${value}`,
        "--json",
      ])
      expect(set.code, `${field}: ${set.err}`).toBe(0)
      expect(((set.json().item as Json).item as Json).values).toMatchObject({ [field]: shown })
    }
    const cleared = await run([
      "projects",
      "rows",
      "update",
      "octo-org/app#3",
      "--field",
      "estimate=",
      "--field",
      "Status=Done",
      "--project",
      "Roadmap",
      "--json",
    ])
    expect(cleared.code, cleared.err).toBe(0)
    expect(((cleared.json().item as Json).item as Json).values).not.toHaveProperty("Estimate")
    expect(((cleared.json().item as Json).item as Json).values).toMatchObject({ Status: "Done", Due: "2026-12-24" })

    const archived = await run(["projects", "rows", "archive", "octo-org/app#3", "--project", "octo-org/5", "--json"])
    expect(archived.code, archived.err).toBe(0)
    expect(((archived.json().item as Json).item as Json).archived_at).toEqual(expect.any(String))
    const archivedOnly = await run(["projects", "rows", "list", "octo-org/5", "archived:true", "--json"])
    expect(archivedOnly.code, archivedOnly.err).toBe(0)
    expect(itemsOf(archivedOnly.json()).map((one) => one.key)).toEqual(["octo-org/app#3"])
    const selects = await run(["projects", "fields", "list", "octo-org/5", "type:single_select", "--json"])
    expect(itemsOf(selects.json()).map((one) => one.name)).toEqual(["Status"])

    const item = await roadmapItem(run)
    const removed = await run([
      "projects",
      "rows",
      "remove",
      String(item.external_id),
      "--project",
      "Roadmap",
      "--yes",
      "--json",
    ])
    expect(removed.code, removed.err).toBe(0)
    expect(((removed.json().item as Json).item as Json).deleted).toBe(true)
    expect(itemsOf((await run(["projects", "rows", "list", "octo-org/5", "--json"])).json())).toEqual([])

    expect(writes(github).map((call) => `${call.method} ${call.url.pathname}`)).toEqual([
      "POST /orgs/octo-org/projectsV2/5/items",
      ...Array.from({ length: 6 }, () => `PATCH /orgs/octo-org/projectsV2/5/items/${pull.external_id}`),
      "POST /graphql",
      `DELETE /orgs/octo-org/projectsV2/5/items/${item.external_id}`,
    ])
  })

  it("remove asks: with nobody to answer and no --yes, nothing is sent", async () => {
    const { github, run } = await synced()
    const item = await roadmapItem(run)
    const ran = await run(["projects", "rows", "remove", String(item.external_id), "--json"])
    expect(ran.code).not.toBe(0)
    expect(ran.json()).toMatchObject({ error: { code: "confirmation_required" } })
    expect(writes(github)).toEqual([])
  })

  it("refuses a value, a field or a choice the copy cannot place, before anything is sent", async () => {
    const { github, run } = await synced()
    const item = String((await roadmapItem(run)).external_id)
    for (const pair of [
      "Status=Shipped",
      "Estimate=three",
      "Due=24.12.2026",
      "Assignees=octo-owner",
      "Colour=red",
      "Status",
    ]) {
      const ran = await run([
        "projects",
        "rows",
        "update",
        item,
        "--field",
        "Due=2026-12-24",
        "--field",
        pair,
        "--json",
      ])
      expect(ran.code, pair).not.toBe(0)
      expect(ran.json()).toMatchObject({ error: { param: "--field", details: { sent: false } } })
    }
    const outside = await run(["projects", "rows", "add", "octo-org/5", "octo-org/docs#1", "--json"])
    expect(outside.json()).toMatchObject({ error: { details: { sent: false } } })
    expect(writes(github)).toEqual([])
  })

  it("a --dry-run names what would change and the key a deny sets, sending nothing", async () => {
    const { github, run } = await synced({ levels: { "projects.rows.update": "deny" } })
    const item = String((await roadmapItem(run)).external_id)
    const ran = await run(["projects", "rows", "update", item, "--field", "Status=Done", "--dry-run", "--json"])
    expect(JSON.stringify(ran.json())).toContain("projects.rows.update")
    const refused = await run(["projects", "rows", "update", item, "--field", "Status=Done", "--json"])
    expect(refused.json()).toMatchObject({ error: { code: "permission_error" } })
    expect(writes(github)).toEqual([])
  })

  it("config set writes off stops every project write", async () => {
    const { github, run } = await synced()
    const env = { WIRECAT_CONFIG_DIR: mkdtempSync(join(tmpdir(), "wirecat-")) }
    expect((await run(["config", "set", "writes", "off", "--json"], { env })).code).toBe(0)
    const item = String((await roadmapItem(run)).external_id)
    for (const argv of [
      ["projects", "rows", "add", "octo-org/5", "octo-org/app#3"],
      ["projects", "rows", "update", item, "--field", "Status=Done"],
      ["projects", "rows", "archive", item],
      ["projects", "rows", "remove", item],
    ]) {
      const ran = await run([...argv, "--yes", "--json"], { env })
      expect(ran.json(), argv.join(" ")).toMatchObject({ error: { reason: "permission.ceiling" } })
    }
    expect(writes(github)).toEqual([])
  })

  it("a sign-in without Projects write is told where the owner grants it", async () => {
    const { github, run } = await synced({ before: (fake) => fake.projectsReadOnly() })
    const item = String((await roadmapItem(run)).external_id)
    const ran = await run(["projects", "rows", "update", item, "--field", "Status=Done", "--json"])
    expect(ran.code).not.toBe(0)
    expect(ran.json()).toMatchObject({ error: { code: "permission_error" } })
    expect(JSON.stringify(ran.json())).toContain("Projects")
    expect(writes(github)).toHaveLength(1)
  })
})
