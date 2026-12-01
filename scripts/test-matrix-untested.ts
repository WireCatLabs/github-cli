import { createProgram } from "./command-program.ts"

type Node = { name(): string; commands: readonly Node[]; options: readonly { long?: string; mandatory?: boolean }[] }

const API_OPTION =
  "src/api.test.ts sends each operation once with the parameters it requires; cli-core's serviceApiCommand turns " +
  "every optional flag into the request the same way, and its own tests drive that"
const api = (createProgram() as unknown as Node).commands.find((command) => command.name() === "api")
const apiOptions = (api?.commands ?? []).flatMap((command) =>
  command.options
    .filter((option) => !option.mandatory)
    .map((option) => option.long ?? "")
    .filter((name) => name && name !== "--help")
    .map((option) => ({ command: `api ${command.name()}`, option, reason: API_OPTION })),
)

const SHARED_MCP =
  "cli-core's appMcpCommand; its app-mcp-command and mcp-server-command tests drive it, and src/mcp.test.ts runs " +
  "this CLI's own server, config, revoke and refusals"
const SHARED_REPORTS = "cli-core's appDoctorCommand; its app-mcp-command test creates and shows a report"
const LONG_RUNNING = `starts an HTTP server or a background process that runs until stopped; ${SHARED_MCP}`

const SHADOWED =
  "its path parameter is named version, and the program's --version answers first, so the command never runs " +
  "(a cli-core gap); src/api.test.ts pins these three"
const shadowed = [
  ["orgs-actions-hosted-runners-images-custom-versions-get", "--org", "--image-definition-id", "--version"],
  ["orgs-actions-runners-deprecations-get", "--org", "--version"],
  ["repos-actions-runners-deprecations-get", "--owner", "--repo", "--version"],
].flatMap(([name, ...options]) => [
  { command: `api ${name}`, reason: SHADOWED },
  ...options.map((option) => ({ command: `api ${name}`, option, reason: SHADOWED })),
])
const TRACKER =
  "cli-core's addTrackerCommands; its tracker tests drive it with a fake source, and src/tracker.test.ts runs sync, " +
  "the lists, show and search over this CLI's source"

export const UNTESTED: { command: string; option?: string; reason: string }[] = [
  ...apiOptions,
  ...shadowed,
  { command: "sync", option: "--allow-deletions", reason: TRACKER },
  {
    command: "sync",
    option: "--embed",
    reason: `needs a downloaded meaning model or a configured model provider; ${TRACKER}`,
  },
  { command: "issues assign", reason: `a task on this computer only; ${TRACKER}` },
  { command: "issues assign", option: "--due", reason: `a task on this computer only; ${TRACKER}` },
  {
    command: "",
    option: "--help-all",
    reason: "Commander answers before any command runs, so the trace never sees it; contracts/help.snap covers help",
  },
  {
    command: "",
    option: "--version",
    reason: "Commander answers before any command runs, so the trace never sees it; `pnpm version:check` checks it",
  },
  {
    command: "mcp server start",
    reason:
      "starts a detached `mcp serve --http` from the built entry; cli-core tests mcpServerCommand, and the background run was checked by hand against dist/",
  },
  {
    command: "mcp server start",
    option: "--port",
    reason:
      "starts a detached `mcp serve --http` from the built entry; cli-core tests mcpServerCommand, and the background run was checked by hand against dist/",
  },
  {
    command: "mcp server start",
    option: "--public-url",
    reason:
      "starts a detached `mcp serve --http` from the built entry; cli-core tests mcpServerCommand, and the background run was checked by hand against dist/",
  },
  {
    command: "mcp server stop",
    reason:
      "stops the detached server that `mcp server start` wrote a pid file for; cli-core tests mcpServerCommand, and no live scenario starts a server to stop",
  },
  ...["--http", "--port", "--public-url"].map((option) => ({ command: "mcp serve", option, reason: LONG_RUNNING })),
  { command: "doctor reports show", reason: SHARED_REPORTS },
  { command: "doctor reports create", reason: SHARED_REPORTS },
  { command: "doctor reports create", option: "--run", reason: SHARED_REPORTS },
  { command: "doctor reports create", option: "--output", reason: SHARED_REPORTS },
  { command: "mcp server status", reason: LONG_RUNNING },
  { command: "mcp server status", option: "--profiles", reason: LONG_RUNNING },
  { command: "mcp revoke", option: "--profiles", reason: SHARED_MCP },
  ...[undefined, "--allow-writes", "--permission"].map((option) => ({
    command: "mcp add",
    ...(option ? { option } : {}),
    reason: `writes Codex's or Claude Code's own MCP settings; ${SHARED_MCP}`,
  })),
  ...[undefined, "--permission"].map((option) => ({
    command: "mcp check",
    ...(option ? { option } : {}),
    reason: `starts the installed CLI as a child process, as the agent would; ${SHARED_MCP}`,
  })),
]

const SHARED_STORE =
  "cli-core's createProgram mounts it on every CLI (cli-core #3525); its program, store-migrate and store tests drive it"
UNTESTED.push(
  { command: "store info", reason: SHARED_STORE },
  { command: "store recover", reason: SHARED_STORE },
  { command: "store recover run", reason: SHARED_STORE },
  { command: "store migrate", reason: SHARED_STORE },
  { command: "store migrate", option: "--no-backup", reason: SHARED_STORE },
)
