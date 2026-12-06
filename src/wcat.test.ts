import { describeProgram } from "@wirecat/cli-base/commands"
import { buildManifest, manifestSchema } from "@wirecat/cli-base/wcat/manifest"
import * as v from "valibot"
import { describe, expect, it } from "vitest"
import { createProgram } from "./program.js"
import { WCAT } from "./wcat.js"

describe("WCAT", () => {
  it("builds a manifest WireCat Desktop accepts", () => {
    const manifest = buildManifest({
      identity: WCAT,
      commands: describeProgram(createProgram()),
      pkg: {
        name: "@wirecat/github-cli",
        bin: { gthb: "dist/bin/gthb.js", "wcat-github": "dist/bin/gthb.js", "wcat-gthb": "dist/bin/gthb.js" },
      },
      skills: true,
    })

    expect(v.safeParse(manifestSchema, manifest).issues).toBeUndefined()
    expect(manifest.desktop.tagline).toBe(WCAT.tagline)
    expect(manifest.desktop.mcpServer).toMatchObject({ port: 8750 })
    expect(manifest.desktop.signIn?.methods).toEqual(WCAT.signIn?.methods)
    expect(manifest.desktop.signIn?.methods?.map((m) => [m.id, m.kind, m.stdin, m.owner])).toEqual([
      ["app", "device", undefined, "--owner"],
      ["token", undefined, true, "--owner"],
    ])
  })
})
