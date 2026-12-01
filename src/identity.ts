import type { ManifestIdentity } from "@wirecat/cli-base/wcat/manifest"
import type { AppIdentity } from "@wirecat/cli-core"
import { VERSION } from "./version.js"

export const SERVICE = "GitHub v3 REST"

export const PACKAGE = "@wirecat/github-cli"

export const IDENTITY: AppIdentity = {
  command: "gthb",
  appName: "github-cli",
  envPrefix: "GTHB",
  description: "a new WireCat CLI, started from cli-template",
  version: VERSION,
  issues: "https://github.com/WireCatLabs/github-cli/issues/new",
  messenger: false,
  contentLanguages: ["en"],
}

// What `wcat` and WireCat Desktop show before the tool is installed: rewrite the tagline and the sign-in texts for
// yours. The bin passes it to wcatStart before anything else loads; src/wcat.ts adds the permission keys.
export const DESKTOP = {
  ...IDENTITY,
  docs: "https://github.com/WireCatLabs/github-cli#readme",
  // SAMPLE: every host the CLI contacts (WC-CMD-32); src/sample/transport.ts reaches only these.
  hosts: ["comments.example.invalid", "api.github.com"],
  tagline: "A new WireCat CLI, started from cli-template",
  signIn: {
    gives: "Lets your agent read and change your account through gthb.",
    asks: "An API token or key from the service.",
    // Desktop signs in from this alone: it asks for the token in its window and sends it on stdin.
    methods: [{ id: "token", label: "API token", words: ["{profile}", "session", "start", "--json"], stdin: true }],
  },
} satisfies ManifestIdentity

export const SKILL = new URL("../skills/github-cli/SKILL.md", import.meta.url)
