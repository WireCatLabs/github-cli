import type { ManifestIdentity } from "@wirecat/cli-base/wcat/manifest"
import type { AppIdentity } from "@wirecat/cli-core"
import { REASONS } from "./reasons.js"
import { VERSION } from "./version.js"

export const SERVICE = "GitHub"

export const PACKAGE = "@wirecat/github-cli"

export const IDENTITY: AppIdentity = {
  command: "gthb",
  appName: "github-cli",
  envPrefix: "WCGTHB",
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
  // Every host the CLI contacts (WC-CMD-32): GitHub's REST API, and github.com for the app's sign-in and refresh.
  hosts: ["api.github.com", "github.com"],
  tagline: "GitHub issues and pull requests in your WireCat store",
  syncs: "issues, PRs, commits and READMEs",
  mcpPort: 8750,
  signIn: {
    gives:
      "Lets your agent read the repositories you choose: issues, pull requests, reviews, comments, labels, commits " +
      "with their authors' names and e-mails and changed paths, branches, releases and READMEs, not code. It " +
      "comments on, labels, closes and reopens issues and pull requests, and opens issues.",
    asks:
      "Install WireCat App on your GitHub account or organization and choose its repositories, then enter a code " +
      "on GitHub. Or paste a fine-grained token.",
    // The code lives 15 minutes; without --timeout a run under --json ends at the 5-minute headless deadline. Desktop
    // 0.12.13 and older refuse a method with `owner` or `kind` (wirecat-desktop#541): release only after a Desktop
    // that reads them.
    methods: [
      {
        id: "app",
        label: "WireCat App",
        words: ["{profile}", "session", "start", "--json", "--timeout", "15m"],
        kind: "device",
        owner: "--owner",
      },
      {
        id: "token",
        label: "Fine-grained token",
        words: ["{profile}", "session", "start", "token", "--json"],
        stdin: true,
        owner: "--owner",
      },
    ],
    links: ["github.com"],
    checksAccount: true,
  },
} satisfies ManifestIdentity

export const SKILL = new URL("../skills/github-cli/SKILL.md", import.meta.url)
