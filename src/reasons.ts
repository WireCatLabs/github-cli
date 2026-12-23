import { defineReasons } from "@wirecat/cli-base/standards"
import { CORE_REASONS } from "@wirecat/cli-core"

/** cli-core's registry refuses a reason listed twice, and core adds reasons of its own over time; its entry wins. */
const CORE = new Set(CORE_REASONS.map((one) => one.reason))

/** gthb's own reasons; the shared ones (`session.missing`, `folder.not-chosen`, `item.not-found`) are cli-core's. */
const OWN: [reason: string, code: string, message: string, details?: string[]][] = [
  [
    "github.app-not-installed",
    "permission_error",
    "WireCat App is not installed on that owner",
    ["install_url", "owners"],
  ],
  [
    "github.owner-choice",
    "validation_error",
    "WireCat App reads several owners; session start --owner names one",
    ["owners"],
  ],
  ["github.repo-not-granted", "permission_error", "WireCat App was not given this repository", ["configure_url"]],
  ["repos.none", "configuration_error", "the profile copies no repository yet; repos add chooses one"],
  ["session.token-kind", "validation_error", "gthb takes only a fine-grained personal access token"],
  ["token.lifetime", "permission_error", "the organization refuses fine-grained tokens valid longer than it allows"],
  ["readme.refused", "permission_error", "GitHub refused the README's repository: gone, moved or out of reach"],
  ["code.sync", "provider_error", "the code sync failed; the issues and READMEs of the run stand"],
  ["repo.moved", "not_found", "the repository moved or was renamed on GitHub; repos add takes it by its new name"],
  ["repo.unavailable", "not_found", "GitHub turned this part of the repository off, or blocks it (410, 451)"],
  ["graphql.write", "validation_error", "gthb never writes: a GraphQL mutation or subscription is refused"],
  ["graphql.code-field", "validation_error", "the GraphQL field serves code, a diff or a credential; it is refused"],
  ["graphql.too-large", "validation_error", "the GraphQL query asks for more nodes than gthb reads in one request"],
  ["graphql.syntax", "validation_error", "the text is not a GraphQL query document"],
  ["graphql.invalid", "validation_error", "GitHub refused the GraphQL query against its schema", ["errors"]],
  ["graphql.not-found", "not_found", "GitHub found no object the GraphQL query names", ["errors"]],
  ["graphql.forbidden", "permission_error", "the sign-in may not read what the GraphQL query names", ["errors"]],
  ["graphql.refused", "provider_error", "GitHub refused the GraphQL query", ["errors"]],
  ["github.no-user", "not_found", "GitHub has no user with that login"],
  ["github.invalid", "validation_error", "GitHub refused the request's parameters (422)", ["status"]],
  ["github.write-field", "validation_error", "a field or value GitHub does not take; nothing was sent"],
  ["github.write-dropped", "permission_error", "GitHub made the write but left labels or assignees out", ["dropped"]],
  ["github.write-refused", "permission_error", "the sign-in may not write issues or pull requests there", ["status"]],
  ["github.projects-refused", "permission_error", "the sign-in may not write the organization's projects", ["status"]],
  ["github.project", "validation_error", "a project is named as <organization>/<number>"],
  [
    "github.project-write",
    "validation_error",
    "a project write GitHub does not take as it was asked; nothing was sent",
  ],
]

export const REASONS = defineReasons(
  OWN.filter(([reason]) => !CORE.has(reason)).map(([reason, code, message, details = []]) => ({
    reason,
    code,
    message,
    details,
  })),
)
