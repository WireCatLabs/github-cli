import { CliError } from "@wirecat/cli-base"

/**
 * What every request carries: GitHub's JSON media type and the REST version the committed description is for. Without
 * the version header GitHub answers as 2022-11-28, its oldest supported version:
 * https://docs.github.com/en/rest/about-the-rest-api/api-versions
 */
export const GITHUB_HEADERS = { accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28" }

/**
 * GitHub answers a spent rate limit with 403, not only 429, and says so in the message:
 * https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#exceeding-the-rate-limit
 * Read as a refused permission it would hide a repository from the sync instead of waiting.
 */
export const githubFailure = (status: number, answer: unknown): CliError | undefined => {
  const message = (answer as { message?: unknown } | null)?.message
  if (status === 403 && typeof message === "string" && /rate limit/i.test(message))
    return new CliError("rate_limited", "GitHub's rate limit for this token is spent; run the command again later", {
      status,
      retryable: true,
    })
  return undefined
}

/** The GitHub instance an account lives on; an Enterprise host is another instance with its own user ids. */
export const GITHUB_HOST = "github.com"
