import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { memoryKeyring } from "@wirecat/cli-base"
import { afterEach, describe, expect, it } from "vitest"
import { etagFetch, syncKept } from "./github/etag.js"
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
/** A row's values as `{ field name: value }`, for short assertions. */
const valuesOf = (row: Json) =>
  Object.fromEntries((row.values as { field: string; value: unknown }[]).map((one) => [one.field, one.value]))
const writtenRow = (ran: { json: () => Json }) => (ran.json().item as Json).item as Json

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
  const config = { WCGTHB_CONFIG_DIR: mkdtempSync(join(tmpdir(), "gthb-config-")) }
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

    const row = await roadmapItem(run)
    expect(row).toMatchObject({
      title: "Login fails after an hour",
      key: "octo-org/app#1",
      issue: "101#1",
      untrusted: expect.arrayContaining(["title", "values.*.field", "values.*.value"]),
    })
    expect(valuesOf(row)).toEqual({ Status: "Todo", Estimate: 3 })
  })

  it("reads every page of a large project and keeps a quiet resync's values", async () => {
    const { run, sync } = await synced({
      before: (github) => {
        const big = github.addProject("octo-org", 6, "Backlog")
        for (let number = 2; number <= 36; number += 1) {
          github.addIssue("octo-org/app", number, { title: `Synthetic issue ${number}` })
          github.addProjectItem(big, "octo-org/app", number, { Estimate: number })
        }
      },
    })
    expect(sync.json()).toMatchObject({ item: { documents: { projects: { organizations: [{ items: 36 }] } } } })
    const listed = itemsOf((await run(["projects", "rows", "list", "Backlog", "--json"])).json())
    expect(listed).toHaveLength(35)
    expect(listed.map((one) => valuesOf(one).Estimate).sort((a, b) => Number(a) - Number(b))).toEqual(
      Array.from({ length: 35 }, (_, at) => at + 2),
    )
  })

  it("a repository record an older gthb kept without its owner is asked for in full, not by its ETag", async () => {
    const url = "https://api.github.com/repos/octo-org/app"
    const held = new Map<string, { etag: string; answer: unknown }>([
      [url, { etag: '"old"', answer: { id: 101, name: "app" } }],
    ])
    const cache = {
      get: (key: string) => held.get(key),
      set: (key: string, value: { etag: string; answer: unknown }) => void held.set(key, value),
      forget: (key: string) => void held.delete(key),
    }
    const sent: Headers[] = []
    const fetch = etagFetch(
      async (_input, init) => {
        sent.push(new Headers(init?.headers))
        return Response.json(
          { id: 101, name: "app", owner: { login: "octo-org", type: "Organization" } },
          {
            headers: { etag: '"new"' },
          },
        )
      },
      cache,
      syncKept,
    )
    await fetch(url)
    expect(sent[0]?.has("if-none-match")).toBe(false)
    expect(held.get(url)?.answer).toMatchObject({ owner: { type: "Organization" } })
    await fetch(url)
    expect(sent[1]?.get("if-none-match")).toBe('"new"')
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
    const env = { WCGTHB_CONFIG_DIR: mkdtempSync(join(tmpdir(), "gthb-config-")) }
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

  it("lists every row past 500 by --page, and finds each by its issue's key", async () => {
    const { run } = await synced({
      before: (github) => {
        const big = github.addProject("octo-org", 6, "Backlog")
        for (let number = 2; number <= 621; number += 1) {
          github.addIssue("octo-org/app", number, { title: `Synthetic issue ${number}` })
          const item = github.addProjectItem(big, "octo-org/app", number, { Estimate: number })
          if (number > 581) item.archived_at = "2026-12-01T00:00:00Z"
        }
      },
    })
    const seen = new Set<unknown>()
    const first = (await run(["projects", "rows", "list", "Backlog", "--json"])).json()
    expect(first).toMatchObject({ page: { has_more: true, next_page: 2 } })
    const [next] = first.next as { args: Record<string, unknown>; line: string }[]
    expect(next?.args).toMatchObject({ project: "Backlog", page: 2, limit: 500 })
    const second = (await run([...(next?.line ?? "").split(" ").slice(2), "--json"])).json()
    expect(second).toMatchObject({ page: { has_more: false } })
    for (const one of [...itemsOf(first), ...itemsOf(second)]) seen.add(one.key)
    expect(seen.size).toBe(580)
    const archived = (await run(["projects", "rows", "list", "Backlog", "archived:true", "--json"])).json()
    expect(itemsOf(archived)).toHaveLength(40)
    for (const number of [2, 300, 581, 621]) {
      const planned = await run([
        ...["projects", "rows", "update", `octo-org/app#${number}`],
        ...["--field", "Estimate=1", "--dry-run", "--json"],
      ])
      expect(planned.code, planned.err).toBe(0)
    }
  }, 60_000)

  it("goes on where its request budget stopped it, and finishes over several small runs", async () => {
    const { github, run } = await synced()
    const big = github.addProject("octo-org", 6, "Backlog")
    for (let number = 2; number <= 421; number += 1) {
      github.addIssue("octo-org/app", number, { title: `Synthetic issue ${number}` })
      github.addProjectItem(big, "octo-org/app", number, { Estimate: number })
    }
    expect((await run(["sync", "--max-pages", "200", "--json"])).code).toBe(0)
    for (const item of big.items) item.values.set([...item.values.keys()][0] as number, 7)
    const gone = big.items.pop()
    const reads = () => github.calls.filter((call) => call.operation?.startsWith("projects/")).length
    github.calls.length = 0
    await run(["sync", "--max-pages", "200", "--json"])
    const whole = reads()
    const others = github.calls.length - whole
    const reportOf = (json: Json) => ((json.item as Json).documents as Json).projects as Json
    github.calls.length = 0
    let runs = 0
    let report: Json = { stopped: "requests" }
    while (report.stopped && runs < 20) {
      runs += 1
      report = reportOf((await run(["sync", "--max-pages", String(others + 2), "--json"])).json())
    }
    expect(runs).toBeGreaterThan(2)
    expect(report).toMatchObject({ organizations: [{ projects: 2, items: 420 }] })
    // Every list is read once however many runs it takes.
    expect(reads()).toBe(whole)
    const rows = itemsOf((await run(["projects", "rows", "list", "Backlog", "--json"])).json())
    expect(rows).toHaveLength(419)
    expect(rows.map((one) => one.external_id)).not.toContain(String(gone?.id))
  }, 60_000)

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
      expect(valuesOf(writtenRow(set))).toMatchObject({ [field]: shown })
    }
    // GitHub answers an add of an item already there with that item, without its values: the copy keeps them.
    const again = await run(["projects", "rows", "add", "octo-org/5", "octo-org/app#3", "--json"])
    expect(again.code, again.err).toBe(0)
    const rows = itemsOf((await run(["projects", "rows", "list", "Roadmap", "--json"])).json())
    expect(valuesOf(rows.find((one) => one.key === "octo-org/app#3") as Json)).toEqual({
      Status: "In Progress",
      Estimate: 5.5,
      Due: "2026-12-24",
      Notes: "Synthetic: a=b {{not a slot}}",
      Sprint: "Sprint 1",
    })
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
    expect(valuesOf(writtenRow(cleared))).not.toHaveProperty("Estimate")
    expect(valuesOf(writtenRow(cleared))).toMatchObject({ Status: "Done", Due: "2026-12-24" })

    const archived = await run(["projects", "rows", "archive", "octo-org/app#3", "--project", "octo-org/5", "--json"])
    expect(archived.code, archived.err).toBe(0)
    expect(writtenRow(archived).archived_at).toEqual(expect.any(String))
    // The next sync reads the archived items apart, so the row stays in the copy as archived.
    expect((await run(["sync", "--json"])).code).toBe(0)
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
    expect(writtenRow(removed).deleted).toBe(true)
    expect(itemsOf((await run(["projects", "rows", "list", "octo-org/5", "--json"])).json())).toEqual([])

    expect(writes(github).map((call) => `${call.method} ${call.url.pathname}`)).toEqual([
      "POST /orgs/octo-org/projectsV2/5/items",
      ...Array.from({ length: 5 }, () => `PATCH /orgs/octo-org/projectsV2/5/items/${pull.external_id}`),
      "POST /orgs/octo-org/projectsV2/5/items",
      `PATCH /orgs/octo-org/projectsV2/5/items/${pull.external_id}`,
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
      "Due=2026-02-31",
      "Estimate=0x10",
      "Assignees=octo-owner",
      "Title=",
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

  it("a --dry-run shows each write's change and sends nothing; under a deny it names the key", async () => {
    const { github, run } = await synced()
    const item = String((await roadmapItem(run)).external_id)
    const before = github.calls.length
    for (const argv of [
      ["projects", "rows", "add", "octo-org/5", "octo-org/app#3"],
      ["projects", "rows", "update", item, "--field", "Status=Done"],
      ["projects", "rows", "archive", item],
      ["projects", "rows", "remove", item],
    ]) {
      const ran = await run([...argv, "--dry-run", "--json"])
      expect(ran.code, `${argv.join(" ")}: ${ran.err}`).toBe(0)
      expect(JSON.stringify(ran.json()), argv.join(" ")).toMatch(/"changes":\[\{/)
    }
    expect(github.calls.slice(before).filter((call) => call.method !== "GET")).toEqual([])
    expect(writes(github)).toEqual([])
  })

  it("a deny refuses before any call to GitHub, a dry run too, naming the key", async () => {
    const { github, run } = await synced({
      levels: { "projects.rows.add": "deny", "projects.rows.update": "deny", "projects.rows.archive": "deny" },
    })
    const item = String((await roadmapItem(run)).external_id)
    const before = github.calls.length
    const dry = await run(["projects", "rows", "update", item, "--field", "Status=Done", "--dry-run", "--json"])
    expect(dry.json()).toMatchObject({
      error: { code: "permission_error", details: { permission: "projects.rows.update" } },
    })
    for (const argv of [
      ["projects", "rows", "add", "octo-org/5", "octo-org/app#3"],
      ["projects", "rows", "update", item, "--field", "Status=Done"],
      ["projects", "rows", "archive", item],
    ]) {
      const refused = await run([...argv, "--json"])
      expect(refused.json(), argv.join(" ")).toMatchObject({ error: { code: "permission_error" } })
    }
    expect(github.calls.slice(before)).toEqual([])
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
    for (const argv of [
      ["projects", "rows", "update", item, "--field", "Status=Done"],
      ["projects", "rows", "archive", item],
    ]) {
      const ran = await run([...argv, "--json"])
      expect(ran.code, argv.join(" ")).not.toBe(0)
      expect(ran.json(), argv.join(" ")).toMatchObject({
        error: { code: "permission_error", details: { sent: false } },
      })
      expect(JSON.stringify(ran.json())).toContain("organization permission Projects")
    }
    expect(writes(github)).toHaveLength(2)
  })
})
