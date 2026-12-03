import type { ManifestIdentity } from "@wirecat/cli-base/wcat/manifest"
import type { AppIdentity } from "@wirecat/cli-core"
import { REASONS } from "./reasons.js"
import { VERSION } from "./version.js"

export const SERVICE = "GitHub"

export const PACKAGE = "@wirecat/github-cli"

export const IDENTITY: AppIdentity = {
  command: "gthb",
  appName: "github-cli",
  envPrefix: "GTHB",
  description:
    "your chosen GitHub repositories' issues, pull requests, reviews, commits, releases and READMEs, copied for agents",
  version: VERSION,
  issues: "https://github.com/WireCatLabs/github-cli/issues/new",
  messenger: false,
  contentLanguages: ["en"],
  errors: { reasons: REASONS, details: [] },
}

// What `wcat` and WireCat Desktop show before the tool is installed. The bin passes it to wcatStart before anything else
// loads; src/wcat.ts adds the permission keys.
export const DESKTOP = {
  ...IDENTITY,
  docs: "https://github.com/WireCatLabs/github-cli#readme",
  // Every host the CLI contacts (WC-CMD-32): GitHub's REST API, and nothing else.
  hosts: ["api.github.com"],
  tagline: "GitHub issues and pull requests in your WireCat store",
  syncs: "issues, PRs, commits and READMEs",
  mcpPort: 8750,
  signIn: {
    gives:
      "Lets your agent read the repositories you choose: issues, comments, labels, milestones, pull requests, reviews, " +
      "commits with their authors' and committers' names and e-mails and the paths of the files they changed, " +
      "branches, tags, releases and READMEs. Never the code itself, and it never writes.",
    asks: "A fine-grained personal access token with read-only access to the repositories you choose.",
    // Desktop signs in from this alone: it asks for the token in its window and sends it on stdin.
    methods: [
      {
        id: "token",
        label: "GitHub fine-grained token",
        words: ["{profile}", "session", "start", "--json"],
        stdin: true,
      },
    ],
  },
} satisfies ManifestIdentity

export const SKILL = new URL("../skills/github-cli/SKILL.md", import.meta.url)
