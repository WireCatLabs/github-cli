import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { type ProgramDefinition, programFor, run as runShared, serviceApiPaths } from "@wirecat/cli-core"
import type { Command } from "commander"
import { afterEach, describe, expect, it } from "vitest"
import { API_OPTIONS, apiCommand } from "./commands/api.js"
import { graphqlCommand } from "./commands/graphql.js"
import { definition } from "./program.js"
import { signedIn } from "./testing/harness.js"

// gthb as it was before the api group became lazy: every start builds it. The lazy one must answer the same.
const whole = (): ProgramDefinition => {
  const lazy = definition()
  return {
    ...lazy,
    commands: () =>
      lazy.commands().map((one) => (one.name() === "api" ? apiCommand().addCommand(graphqlCommand()) : one)),
  }
}

const ran = async (shape: ProgramDefinition, argv: string[]) => {
  const out: string[] = []
  const err: string[] = []
  const code = await runShared(argv, shape, {
    streams: { data: (text) => out.push(text), diagnostic: (text) => err.push(text) },
    tty: false,
    keyring: signedIn(),
    fetch: async () => {
      throw new Error("this command must not call GitHub")
    },
  } as Parameters<typeof runShared>[2])
  const text = err.join("")
  return {
    code,
    out: out.join(""),
    error: text.includes('{"error"') ? JSON.parse(text.slice(text.indexOf('{"error"'))).error : undefined,
  }
}

const pathsOf = (command: Command, above: string[] = []): string[] => {
  const path = [...above, command.name()]
  return [path.join(" "), ...command.commands.flatMap((child) => pathsOf(child, path))]
}

const config = join(process.env.WCGTHB_CONFIG_DIR ?? "", "config.json")
const savePermissions = (permissions: Record<string, string>) => {
  mkdirSync(join(config, ".."), { recursive: true })
  writeFileSync(config, JSON.stringify({ profiles: { personal: { permissions } } }))
}

afterEach(() => rmSync(config, { force: true }))

describe("the lazy api group", () => {
  it("is built for a command line that names it, and holds exactly the paths it declares", () => {
    const declared = [...serviceApiPaths(API_OPTIONS), ["api", "graphql"]].map((path) => path.join(" "))
    const built = programFor(definition(), ["personal", "api", "pulls", "list"])
    const api = built.commands.find((one) => one.name() === "api") as Command
    expect(pathsOf(api).length).toBeGreaterThan(500)
    expect(new Set(pathsOf(api))).toEqual(new Set(declared))
    const unbuilt = programFor(definition(), ["personal", "status"])
    expect(unbuilt.commands.find((one) => one.name() === "api")?.commands).toEqual([])
  })

  it("leaves `commands --json` as it was", async () => {
    const lazy = await ran(definition(), ["commands", "--json"])
    expect(lazy.code).toBe(0)
    expect(lazy.out).toContain("graphql")
    expect(lazy.out).toBe((await ran(whole(), ["commands", "--json"])).out)
  })

  it.each([
    [{ "api.list": "deny", "api.pulls.list": "deny", "api.graphql": "deny" }],
    [{ "api.pulls.lsit": "deny" }],
    [{ api: "deny" }],
  ])("checks the permission keys %j as a whole build does", async (permissions) => {
    savePermissions(permissions)
    for (const argv of [
      ["personal", "status", "--json"],
      ["personal", "api", "pulls", "list", "--owner", "octo-org", "--repo", "app", "--json"],
    ]) {
      const lazy = await ran(definition(), argv)
      const before = await ran(whole(), argv)
      expect(lazy.code, argv.join(" ")).toBe(before.code)
      expect(lazy.error, argv.join(" ")).toEqual(before.error)
    }
  })

  it("refuses a mistyped api key before gthb's own command runs", async () => {
    savePermissions({ "api.pulls.lsit": "deny" })
    const refused = await ran(definition(), ["personal", "status", "--json"])
    expect(refused.error).toMatchObject({ code: "configuration_error" })
    expect(refused.error.message).toContain("api.pulls.lsit")
  })

  it("lets a profile that denies api commands run gthb's own", async () => {
    savePermissions({ "api.list": "deny", "api.pulls.list": "deny" })
    expect(await ran(definition(), ["personal", "status", "--json"])).toMatchObject({ code: 0 })
    const denied = await ran(definition(), [
      "personal",
      "api",
      "pulls",
      "list",
      "--owner",
      "octo-org",
      "--repo",
      "app",
      "--json",
    ])
    expect(denied.error).toMatchObject({ code: "permission_error" })
  })
})
