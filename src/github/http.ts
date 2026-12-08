import { CliError, isCliError } from "@wirecat/cli-base"
import type { FetchLike } from "@wirecat/cli-base/http"

/** The registry name of the provider in cli-core: tracker, documents and code all file under it. */
export const PROVIDER = "github"

/** The GitHub instance an account lives on; an Enterprise host is another instance with its own user ids. */
export const GITHUB_HOST = "github.com"

export const webPageOf = (name: string) => `https://${GITHUB_HOST}/${name}`

/**
 * What every request carries: GitHub's JSON media type and the REST version the committed description is for. Without
 * the version header GitHub answers as 2022-11-28, its oldest supported version:
 * https://docs.github.com/en/rest/about-the-rest-api/api-versions
 */
export const GITHUB_HEADERS = { accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28" }

// cli-core sends GitHub's headers with `redirect: "manual"`, so a renamed or moved repository reaches us as its 3xx
// (https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api#follow-redirects).
const MOVED = new Set([301, 302, 307, 308])

/**
 * GitHub answers a rate limit with 403 or 429, and says when to try again in `retry-after` (a secondary limit) or
 * `x-ratelimit-reset` with `x-ratelimit-remaining: 0` (the hourly one):
 * https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#exceeding-the-rate-limit
 * cli-base's `retrying` waits on 408, 429 and 5xx, never on a 403, and cli-core's refusal of a 429 keeps the wait as
 * `retry_after_ms`, so this 403 is handed on as a 429.
 */
export const secondaryLimitWaits =
  (send: FetchLike): FetchLike =>
  async (input, init) => {
    const answer = await send(input, init)
    const limited = answer.headers.has("retry-after") || answer.headers.get("x-ratelimit-remaining") === "0"
    if (answer.status !== 403 || !limited) return answer
    return new Response(answer.body, { status: 429, statusText: answer.statusText, headers: answer.headers })
  }

// https://docs.github.com/en/organizations/managing-programmatic-access-to-your-organization/setting-a-personal-access-token-policy-for-your-organization
const LIFETIME_POLICY = /forbids access via a fine-grained personal access tokens? if the token's lifetime/i
// The owner's own token page, which GitHub's refusal names; nothing else of its text is repeated.
const TOKEN_PAGE = /https:\/\/github\.com\/settings\/personal-access-tokens\/\d+/
export const TOKENS_PAGE = "https://github.com/settings/personal-access-tokens"

/** Why GitHub refused a projects call, and where the owner grants it (WC-PERM-25). */
export const projectsWriteRefused =
  "this sign-in lacks the organization permission Projects (read, and write for a change). The owner grants it on " +
  "GitHub, not here: for WireCat App, an organization owner accepts the App's requested permissions on the " +
  "installation's settings page; a fine-grained token needs the organization as its resource owner and Projects at " +
  TOKENS_PAGE

const ISSUE_WRITES = new Set([
  "issues/create",
  "issues/update",
  "issues/create-comment",
  "pulls/create-reply-for-review-comment",
])

/**
 * GitHub answers a spent rate limit with 403, not only 429, and says so in the message:
 * https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#exceeding-the-rate-limit
 * Read as a refused permission it would hide a repository from the sync instead of waiting. A 429 is left to
 * cli-core, which keeps the wait GitHub asked for. GitHub's own message is never repeated (WC-SECR-6): what it says
 * about a repository is not ours to show, so a refusal it explains is told in fixed words.
 */
export const githubFailure = (status: number, answer: unknown, operation?: { id: string }): CliError | undefined => {
  const message = (answer as { message?: unknown } | null)?.message
  if (status === 403 && typeof message === "string" && /rate limit/i.test(message))
    return new CliError("rate_limited", "GitHub's rate limit for this token is spent; run the command again later", {
      status,
      retryable: true,
      reason: "provider.rate-limited",
    })
  if (status === 403 && typeof message === "string" && LIFETIME_POLICY.test(message))
    return new CliError(
      "permission_error",
      "the organization refuses fine-grained tokens that stay valid longer than its policy allows; give the token " +
        `a shorter expiration at ${TOKEN_PAGE.exec(message)?.[0] ?? TOKENS_PAGE}, or make a new one, and sign in again`,
      { status, reason: "token.lifetime" },
    )
  // https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps: the issue writes take Issues:
  // write or, on a pull request, Pull requests: write; a reply in a review thread takes Pull requests: write only.
  if (status === 403 && operation && ISSUE_WRITES.has(operation.id))
    return new CliError(
      "permission_error",
      "GitHub refused the write (403): this sign-in may not write issues or pull requests in this repository. The " +
        "owner grants it on GitHub, not here: a fine-grained token needs Issues and Pull requests: Read and write at " +
        `${TOKENS_PAGE}; for WireCat App, accept its requested permissions on the installation's settings page, and ` +
        "the account needs triage or write access to the repository",
      { status, reason: "github.write-refused", sent: false },
    )
  // https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens lists
  // every organization project path under the organization permission "Projects", and no personal account's path.
  if (status === 403 && operation?.id.startsWith("projects/"))
    return new CliError(
      "permission_error",
      `GitHub refused the organization's projects (403): ${projectsWriteRefused}`,
      { status, reason: "github.projects-refused", sent: false },
    )
  if (status === 422) return invalidRequest(answer, operation)
  if (MOVED.has(status))
    return new CliError("not_found", `GitHub answered ${status}: the repository moved or was renamed`, {
      status,
      reason: "repo.moved",
    })
  // 410: the repository's issues are turned off; 451: GitHub blocks the repository for legal reasons. Both concern one
  // repository, as a 404 does, and the sync reads the others.
  if (status === 410)
    return new CliError("not_found", "GitHub answered 410: this part of the repository is turned off or gone", {
      status,
      reason: "repo.unavailable",
    })
  if (status === 451)
    return new CliError("not_found", "GitHub answered 451: the repository is blocked for legal reasons", {
      status,
      reason: "repo.unavailable",
    })
  return undefined
}

// https://docs.github.com/en/rest/search/search#search-issues-and-pull-requests: a GitHub App's or a fine-grained
// token's search of issues must say which of the two it wants.
const ISSUE_OR_PULL = /is:issue|is:pull[-_]request/i
const ISSUE_SEARCH = "search/issues-and-pull-requests"
// https://docs.github.com/en/rest/search/search#about-search: a page past the first 1,000 results is refused.
const SEARCH_CAP = /first 1000 search results/i

/**
 * GitHub's 422 names the field it refused and a code word for why (`q`, `invalid`):
 * https://docs.github.com/en/rest/using-the-rest-api/troubleshooting-the-rest-api#validation-failed. Those names are
 * repeated; each error's own `message` is not, as it can quote what was sent (WC-SECR-6), except that the search rule
 * it names is told in fixed words.
 */
const invalidRequest = (answer: unknown, operation?: { id: string }): CliError => {
  const body = (answer ?? {}) as { message?: unknown; errors?: unknown }
  const errors = (Array.isArray(body.errors) ? body.errors : []).filter(
    (one): one is Record<string, unknown> => typeof one === "object" && one !== null,
  )
  const word = (value: unknown) => (typeof value === "string" && /^[\w.-]{1,40}$/.test(value) ? value : undefined)
  const named = errors.flatMap((one) => {
    const parts = [word(one.field), word(one.code)].filter((part) => part !== undefined)
    return parts.length ? [parts.join(" ")] : []
  })
  const texts = [body.message, ...errors.map((one) => one.message)].filter((one) => typeof one === "string")
  const why =
    operation?.id === ISSUE_SEARCH && texts.some((one) => ISSUE_OR_PULL.test(one as string))
      ? "this sign-in's search of issues must name one kind: add is:issue or is:pr to --q, and search twice for both"
      : texts.some((one) => SEARCH_CAP.test(one as string))
        ? "GitHub serves the first 1,000 results of a search and no page past them: narrow --q, by created: or updated:"
        : `GitHub refused the request as invalid (422)${named.length ? `: ${[...new Set(named)].join(", ")}` : ""}; ` +
          "check the flags against api show"
  return new CliError("validation_error", why, { status: 422, reason: "github.invalid" })
}

/** Whether GitHub refused one repository (gone, moved, out of the token's reach) rather than the whole sign-in. */
export const refusedRepo = (error: unknown): error is CliError =>
  isCliError(error) && (error.code === "not_found" || error.code === "permission_error")

/** The HTTP status GitHub refused with, when cli-core kept it. */
export const statusOf = (error: CliError): number | undefined => {
  const status = (error.details as { status?: unknown }).status
  return typeof status === "number" ? status : undefined
}

export const isMoved = (error: CliError) => MOVED.has(statusOf(error) ?? 0)

export const PER_PAGE = "100"

/**
 * GitHub stamps `updated_at` with its own clock; a row changed while a page was read may carry a time a little before
 * the round began, so each round reads back this far before the last one.
 */
export const OVERLAP_MS = 5 * 60_000

export const hasNext = (headers: Headers) => /<[^>]*>;\s*rel="next"/.test(headers.get("link") ?? "")

/** When a round began, by GitHub's clock: GitHub stamps `updated_at` with it, not with ours. */
export const roundStart = (headers: Headers, now: () => number) => new Date(headers.get("date") ?? now()).toISOString()

/** A page token this CLI wrote; one it cannot read starts the walk again rather than failing the sync. */
export const pageOf = <T>(token: string | undefined): T | undefined => {
  if (!token) return undefined
  try {
    return JSON.parse(token) as T
  } catch {
    return undefined
  }
}

/** The path parameters of a chosen repository, from `owner/name` as GitHub named it. */
export const repoPath = (repo: { name: string; owner: string }) => ({
  owner: repo.owner,
  repo: repo.name.slice(repo.owner.length + 1),
})
