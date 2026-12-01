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

const MODEL =
  "needs a downloaded meaning model or a configured model provider; cli-core's documents kit tests the shared command " +
  "with a fake model, and no test here downloads one"
const SHARED_DOCUMENTS =
  "cli-core's shared documents command, mounted by documentLibrary; cli-core's documents tests and " +
  "documentCommandsContract drive it, and src/documents.test.ts runs the contract over this CLI"
const leaves = (command: Node, prefix: string): { command: string; option?: string }[] => {
  const path = `${prefix} ${command.name()}`.trim()
  if (command.commands.length) return command.commands.flatMap((one) => leaves(one, path))
  const options = command.options.map((option) => option.long ?? "").filter((name) => name && name !== "--help")
  return [{ command: path }, ...options.map((option) => ({ command: path, option }))]
}
const SHARED_GROUPS = ["catalog", "relationships", "notes", "memories", "facts", "identities", "changes"]
const program = createProgram() as unknown as Node
const shared = program.commands
  .filter((command) => SHARED_GROUPS.includes(command.name()))
  .flatMap((group) => leaves(group, ""))
  .flatMap((one) => (one.command.startsWith("memories extract") ? [] : [{ ...one, reason: SHARED_DOCUMENTS }]))
const sharedDocuments = ["documents export", "documents history", "documents context"].flatMap((path) => {
  const [group, name] = path.split(" ")
  const node = program.commands.find((one) => one.name() === group)?.commands.find((one) => one.name() === name)
  return node ? leaves(node, group as string).map((one) => ({ ...one, reason: SHARED_DOCUMENTS })) : []
})
const pagingOf = [
  ["documents list", "--limit"],
  ["documents list", "--page"],
  ["search", "--limit"],
  ["search", "--page"],
  ["search", "--exact"],
].map(([command, option]) => ({ command: command as string, option, reason: SHARED_DOCUMENTS }))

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
  ...shared,
  ...sharedDocuments,
  ...pagingOf,
  {
    command: "sync",
    option: "--limit",
    reason:
      "hidden, and refused while its arguments are parsed, before a run the trace sees; cli-core's tracker " +
      "documents-sync tests check the refusal",
  },
  { command: "memories extract", reason: MODEL },
  ...["--scope", "--tab", "--yes"].map((option) => ({ command: "memories extract", option, reason: MODEL })),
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
