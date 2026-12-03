import { defineReasons } from "@wirecat/cli-base/standards"
import { CORE_REASONS } from "@wirecat/cli-core"

/** cli-core's registry refuses a reason listed twice, and core adds reasons of its own over time; its entry wins. */
const CORE = new Set(CORE_REASONS.map((one) => one.reason))

/** gthb's own reasons; the shared ones (`session.missing`, `folder.not-chosen`, `item.not-found`) are cli-core's. */
const OWN: [reason: string, code: string, message: string][] = [
  ["repos.none", "configuration_error", "the profile copies no repository yet; repos add chooses one"],
  ["session.token-kind", "validation_error", "gthb takes only a fine-grained personal access token"],
  ["readme.none", "not_found", "the repository has no README, or the token cannot read it"],
  ["readme.refused", "permission_error", "GitHub refused the README's repository: gone, moved or out of reach"],
  ["code.sync", "provider_error", "the code sync failed; the issues and READMEs of the run stand"],
  ["repo.moved", "not_found", "the repository moved or was renamed on GitHub; repos add takes it by its new name"],
  ["repo.unavailable", "not_found", "GitHub turned this part of the repository off, or blocks it (410, 451)"],
  ["github.rate-limited", "rate_limited", "GitHub's rate limit for this token is spent; run the command again later"],
]

export const REASONS = defineReasons(
  OWN.filter(([reason]) => !CORE.has(reason)).map(([reason, code, message]) => ({
    reason,
    code,
    message,
    details: [],
  })),
)
