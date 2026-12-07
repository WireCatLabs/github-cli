import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"
import { join, resolve } from "node:path"
import {
  apiCommandPath,
  coverageGenerator,
  definitionsGenerator,
  generate,
  manifestGenerator,
  typesGenerator,
  valibotGenerator,
  writeArtifacts,
} from "@wirecat/cli-base/codegen"
import { specModel } from "./spec-model.ts"

// The service's API description → src/generated/ and docs/dev/API_COVERAGE.md. Each correction below is read from
// the service's documentation, never guessed; cli-base docs/standards/kit-surface.md says what each one does.
const root = resolve(import.meta.dirname, "..")
// A fresh CLI has no src/generated/ yet and cannot build without it, so build runs this with --if-missing first.
if (process.argv.includes("--if-missing") && existsSync(join(root, "src/generated/manifest.ts"))) process.exit(0)
const { model, notes } = await specModel(root)
const artifacts = generate(
  model,
  [
    typesGenerator({ path: "src/generated/types.ts" }),
    valibotGenerator({ path: "src/generated/schemas.ts", typesImport: "./types.js" }),
    manifestGenerator({ path: "src/generated/manifest.ts" }),
    definitionsGenerator({ path: "src/generated/definitions.ts" }),
    coverageGenerator({
      path: "docs/dev/API_COVERAGE.md",
      title: "API coverage",
      command: (operation) => `gthb <profile> api ${apiCommandPath(operation).join(" ")}`,
    }),
  ],
  {
    banner: ["Source: spec/gthb/, checked against provenance.json", "Run: pnpm generate"],
    // scripts/spec-model.ts keeps reads and the four writes the writers send, which the read-only `api` group does not offer.
    overrides: {},
    readingPosts: false,
    // No `fromPath`: a name from the path repeats the group word (`api issues repos-issues-get`), and GitHub's
    // operation ids are unique without it (`api issues list-for-repo`).
    names: {
      groups: "tags",
      // GitHub repeats the tag in these ids (`copilot/copilot-users-usage-metrics`); WC-CMD-33 drops it.
      commands: Object.fromEntries(
        [
          "content-exclusion-for-organization",
          "enterprise-one-day-usage-metrics",
          "enterprise-repos-one-day-report",
          "enterprise-usage-metrics",
          "enterprise-user-teams-one-day-report",
          "organization-one-day-usage-metrics",
          "organization-repos-one-day-report",
          "organization-usage-metrics",
          "organization-user-teams-one-day-report",
          "organization-users-one-day-usage-metrics",
          "organization-users-usage-metrics",
          "users-one-day-usage-metrics",
          "users-usage-metrics",
        ].map((name) => [`copilot/copilot-${name}`, `copilot-${name}`]),
      ),
    },
    permissions: { group: "gthb", deletingFlags: [] },
    pagination: true,
    auth: {
      securitySchemes: { token: { type: "http", scheme: "bearer" } },
      security: [{ token: [] }],
      reason:
        "GitHub's description names no sign-in; every call sends the token as a bearer Authorization header (<https://docs.github.com/en/rest/authentication/authenticating-to-the-rest-api>)",
    },
  },
)
const coverage = artifacts.find((artifact) => artifact.path === "docs/dev/API_COVERAGE.md")
if (coverage && notes.length)
  coverage.content += ["", "## Spec corrections", "", ...notes.map((n) => `- ${n}`), ""].join("\n")
const format = (path: string, content: string) =>
  path.endsWith(".ts")
    ? execFileSync(
        process.execPath,
        [`${root}/node_modules/@biomejs/biome/bin/biome`, "check", "--write", `--stdin-file-path=${path}`],
        { cwd: root, encoding: "utf8", input: content, maxBuffer: 64 * 1024 * 1024 },
      )
    : content
const check = process.argv.includes("--check")
const stale = writeArtifacts(artifacts, { root, check, format })
if (check && stale.length) {
  process.stderr.write(`Generated files are stale: ${stale.join(", ")}; run pnpm generate\n`)
  process.exitCode = 1
}
