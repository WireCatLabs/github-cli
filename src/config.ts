import {
  type Configuration,
  commandPermissions,
  type ServiceApiPermissionsInput,
  serviceApiOperations,
  serviceApiPermissions,
  settingsFor,
} from "@wirecat/cli-core"
import * as manifest from "./generated/manifest.js"
import { IDENTITY, SERVICE } from "./identity.js"

/**
 * GitHub's REST API as the `api` group and the sync read it: reads only (scripts/spec-model.ts), less an operation that
 * answers with a credential. Each command is checked against its own path (`repos.add`).
 *
 * The group shows no code and no secret (plan 6.1, SEC-209): no path that serves files, git objects, archives, gists
 * or logs, or redirects to a signed download (`archive`, `fetch-report`, an artifact's zip); and no diff or secret in
 * any answer (`patch` in commits, compare and pull request files, `diff_hunk` in review comments, events and
 * timelines, `secret` in hook configs and secret scanning alerts), and no `download_url`, which for a private
 * repository's file may carry a temporary token: a secret link. The sync keeps only the fields src/github/wire.ts maps,
 * which hold none of them.
 */
export const API = {
  manifest: { ...manifest, operations: serviceApiOperations(manifest).offered },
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
    ],
    removedFields: ["patch", "diff_hunk", "secret", "download_url"],
  },
} satisfies ServiceApiPermissionsInput & { service: string }

export const permissions = commandPermissions(serviceApiPermissions(API))

export const configuration: Configuration = settingsFor(IDENTITY, { permissions })
