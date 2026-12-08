import {
  type Configuration,
  codeWriteKeys,
  commandPermissions,
  type ServiceApiPermissionsInput,
  serviceApiOperations,
  serviceApiPermissions,
  settingsFor,
  TRACKER_WRITE_DEFAULTS,
  TRACKER_WRITE_EXTRA_KEYS,
  TRACKER_WRITE_KEYS,
  trackerAlsoChecks,
} from "@wirecat/cli-core"
import * as manifest from "./generated/manifest.js"
import { PROJECT_WRITE_DEFAULTS } from "./github/project-writer.js"
import { GITHUB_WRITES } from "./github/writer.js"
import { IDENTITY, SERVICE } from "./identity.js"

/**
 * GitHub's REST API as the `api` group and the sync read it: the GET operations (scripts/spec-model.ts), less what
 * `limits` leaves out. Each command is checked against its own path (`repos.add`).
 *
 * The group shows no code and no secret (plan 6.1, SEC-209): no path that serves files, git objects, archives, gists
 * or logs, or redirects to a signed download (`archive`, `fetch-report`, an artifact's zip); no code search, which
 * would tell whether a string is in private code; no webhooks, whose URL is itself a secret (a Slack or Teams hook),
 * and whose deliveries hold whole payloads; no Actions variables, which teams fill with endpoints and keys; no
 * README, which the documents sync reads through its own call, and no LICENSE file's text; no CODEOWNERS errors,
 * whose `source` and `message` quote the file's line; no Copilot Space resources, whose `metadata` holds a file's or
 * a note's text; no check-run annotations, whose `raw_details` quote what a linter read; no private registries,
 * whose entries name the organization's registry secrets and their key; no SBOM `generate-report`, a GET that starts
 * work on GitHub's side and answers with a download link. No answer keeps a diff
 * (`patch`, `diff_hunk`), a check run's `output.text` or `output.summary` (a linter's or a test's report, which can
 * quote code), a deployment's `payload` (whatever the deployer sent, keys included; an event's is kept, see
 * `ACTIVITY_EVENTS`), a `secret`, a
 * runner download's `temp_download_token`, a repository's `temp_clone_token` (a Git credential for a private
 * repository), or a link that may carry a token (`download_url`, `artifact_url`, `bundle_url`). The sync keeps only
 * the fields the wire files map, which hold none of them.
 */
// GitHub numbers pages from 1 (https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api),
// which its description does not say; told here, `--all` reads from the first page without `--page 1`.
const fromPageOne = (operations: ReturnType<typeof serviceApiOperations>["offered"]) =>
  operations.map((operation) =>
    operation.pagination?.style === "page" && operation.pagination.start === undefined
      ? { ...operation, pagination: { ...operation.pagination, start: 1 } }
      : operation,
  )

/**
 * The Events API's lists (https://docs.github.com/en/rest/using-the-rest-api/github-event-types): an event's `payload`
 * is what happened (the pull request and its action, the ref and the commits before and after a push), so they keep
 * it, less the `patch` and `diff_hunk` removed everywhere. A deployment's `payload` stays out: its deployer wrote it.
 * Named one by one, so an operation GitHub adds later keeps nothing until it is read and listed here.
 */
export const ACTIVITY_EVENTS = [
  "activity/list-public-events",
  "activity/list-public-events-for-repo-network",
  "activity/list-public-org-events",
  "activity/list-repo-events",
  "activity/list-events-for-authenticated-user",
  "activity/list-org-events-for-authenticated-user",
  "activity/list-public-events-for-user",
  "activity/list-received-events-for-user",
  "activity/list-received-public-events-for-user",
]

/** https://docs.github.com/en/rest/search/search#about-search: up to 1,000 results for each search. */
export const SEARCHES = manifest.operations
  .filter((operation) => operation.id.startsWith("search/"))
  .map((operation) => operation.id)

export const API = {
  manifest: { ...manifest, operations: fromPageOne(serviceApiOperations(manifest).offered) },
  service: SERVICE,
  limits: {
    effects: ["read"],
    leftOutPaths: [
      "contents",
      "git",
      "tarball",
      "zipball",
      "gists",
      "logs",
      "archive",
      "fetch-report",
      "artifacts/{artifact_id}/{archive_format}",
      "search/code",
      "hooks",
      "hook",
      "variables",
      "organization-variables",
      "readme",
      "license",
      "codeowners",
      "copilot-spaces/{space_number}/resources",
      "annotations",
      "private-registries",
      "generate-report",
    ],
    removedFields: [
      "patch",
      "diff_hunk",
      "output.text",
      "output.summary",
      "payload",
      "secret",
      "download_url",
      "artifact_url",
      "bundle_url",
      "temp_download_token",
      "temp_clone_token",
    ],
    keptFields: Object.fromEntries(ACTIVITY_EVENTS.map((id) => [id, ["payload"]])),
    mostResults: Object.fromEntries(SEARCHES.map((id) => [id, 1000])),
  },
} satisfies ServiceApiPermissionsInput & { service: string }

const GITHUB_WRITE_KEYS = [
  ...GITHUB_WRITES.map((write) => TRACKER_WRITE_KEYS[write]),
  ...Object.values(codeWriteKeys("pulls")),
]

/**
 * Every issue and pull request write runs on a new profile (owner, NEED-3027, replacing NEED-3013's `deny`). cli-core
 * builds the pull request writes in at `deny`, so each key is named here. A built-in `allow` never loosens the owner's
 * broader level (WC-PERM-7): `pulls: ask` still asks. Assigning someone else to an issue stays `deny` (cli-core's
tracker guard); cli-core's code writes have no such key, so `pulls.update` alone decides a pull request's assignees.
 * A project item's add, update and archive run too; its removal asks, since it drops the item's values for good.
 */
export const WRITE_DEFAULTS = {
  ...Object.fromEntries(GITHUB_WRITE_KEYS.map((key) => [key, "allow" as const])),
  ...TRACKER_WRITE_DEFAULTS,
  ...PROJECT_WRITE_DEFAULTS,
}

const api = serviceApiPermissions(API)

export const permissions = commandPermissions({
  extra: [...api.extra, ...TRACKER_WRITE_EXTRA_KEYS],
  defaults: { ...api.defaults, ...WRITE_DEFAULTS },
  alsoChecks: (path) => [...api.alsoChecks(path), ...trackerAlsoChecks()(path)],
})

export const configuration: Configuration = settingsFor(IDENTITY, { permissions })
