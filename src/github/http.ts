import { CliError, isCliError } from "@wirecat/cli-base"
import type { FetchLike } from "@wirecat/cli-base/http"

/** The registry name of the provider in cli-core: tracker, documents and code all file under it. */
export const PROVIDER = "github"

/** The GitHub instance an account lives on; an Enterprise host is another instance with its own user ids. */
export const GITHUB_HOST = "github.com"

/** Where a repository's own page is: `https://github.com/<owner>/<name>`. */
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
 * GitHub answers a secondary rate limit with 403 or 429 and a `retry-after` to wait
 * (https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#about-secondary-rate-limits).
 * cli-base's `retrying` waits on a 429 only, so the 403 is handed on as one.
 */
export const secondaryLimitWaits =
  (send: FetchLike): FetchLike =>
  async (input, init) => {
    const answer = await send(input, init)
    if (answer.status !== 403 || !answer.headers.has("retry-after")) return answer
    return new Response(answer.body, { status: 429, statusText: answer.statusText, headers: answer.headers })
  }

/**
 * GitHub answers a spent rate limit with 403, not only 429, and says so in the message:
 * https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#exceeding-the-rate-limit
 * Read as a refused permission it would hide a repository from the sync instead of waiting. GitHub's own message is
 * never repeated: what it says about a repository is not ours to show.
 */
export const githubFailure = (status: number, answer: unknown): CliError | undefined => {
  const message = (answer as { message?: unknown } | null)?.message
  if (status === 429 || (status === 403 && typeof message === "string" && /rate limit/i.test(message)))
    return new CliError("rate_limited", "GitHub's rate limit for this token is spent; run the command again later", {
      status,
      retryable: true,
      reason: "github.rate-limited",
    })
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
