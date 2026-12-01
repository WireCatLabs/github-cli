import { CliError, isCliError } from "@wirecat/cli-base"
import type { ServiceApiCall } from "@wirecat/cli-core"
import type { DocumentWarning, FeedlessDocumentSource, SourceFile } from "@wirecat/cli-core/documents"
import { type ChosenRepo, detailsOf, type RepoDetails } from "../repos.js"

export interface GitHubFile extends SourceFile {
  providerMetadata:
    | { kind: "repo"; repo: number }
    | { kind: "readme"; repo: number; path: string; ref: string | null; sha: string }
}

/** The README answer's fields the ETag cache keeps, beside the repository's: never `content` or `download_url`. */
export const KEPT = [
  "id",
  "full_name",
  "description",
  "topics",
  "default_branch",
  "homepage",
  "language",
  "visibility",
  "archived",
  "html_url",
  "pushed_at",
  "name",
  "path",
  "sha",
  "size",
  "url",
] as const

const FOLDER = "repo-"
const README = "readme-"

export const folderId = (repo: number) => `${FOLDER}${repo}`
export const readmeId = (repo: number) => `${README}${repo}`
export const isFolder = (file: GitHubFile) => file.providerMetadata.kind === "repo"

const repoIdOf = (id: string, prefix: string) => {
  const repo = id.startsWith(prefix) ? Number(id.slice(prefix.length)) : Number.NaN
  return Number.isSafeInteger(repo) && repo > 0 ? repo : undefined
}

export const repoFolder = (repo: ChosenRepo, url = `https://github.com/${repo.name}`): GitHubFile => ({
  id: folderId(repo.id),
  name: repo.name,
  mime: "inode/directory",
  parents: [],
  url,
  trashed: false,
  canDownload: false,
  providerMetadata: { kind: "repo", repo: repo.id },
})

interface Answer {
  name?: unknown
  path?: unknown
  sha?: unknown
  size?: unknown
  url?: unknown
  html_url?: unknown
  content?: unknown
  encoding?: unknown
}

const text = (value: unknown) => (typeof value === "string" && value ? value : undefined)

// GitHub names the branch the README was read from only in the answer's API link: `…/contents/README.md?ref=main`.
const refOf = (url: unknown) => {
  try {
    return typeof url === "string" ? new URL(url).searchParams.get("ref") : null
  } catch {
    return null
  }
}

const readmeFile = (repo: ChosenRepo, answer: Answer): GitHubFile => {
  const path = text(answer.path)
  const sha = text(answer.sha)
  if (!path || !sha)
    throw new CliError("invalid_response", `GitHub answered the README of ${repo.name} without its path or sha`, {
      reason: "source.no-id",
    })
  const ref = refOf(answer.url)
  return {
    id: readmeId(repo.id),
    name: `${repo.name}: ${path}`,
    mime: "text/markdown",
    parents: [folderId(repo.id)],
    // A rename or a new default branch with the same text keeps the blob's sha, and is still a change of the README.
    version: `${sha} ${ref ?? ""} ${path}`,
    url: text(answer.html_url) ?? `https://github.com/${repo.name}`,
    trashed: false,
    canDownload: true,
    ...(typeof answer.size === "number" ? { size: answer.size } : {}),
    providerMetadata: { kind: "readme", repo: repo.id, path, ref, sha },
  }
}

// GitHub answers a file over 1 MB with `encoding: "none"` and no text
// (https://docs.github.com/en/rest/repos/contents#get-repository-content).
const tooLarge = (answer: Answer) => answer.encoding === "none"

const decoded = (repo: ChosenRepo, answer: Answer) => {
  if (tooLarge(answer)) return ""
  if (typeof answer.content !== "string" || answer.encoding !== "base64")
    throw new CliError("invalid_response", `GitHub answered the README of ${repo.name} without its text`, {
      reason: "source.no-text",
    })
  return Buffer.from(answer.content, "base64").toString("utf8")
}

const missing = (error: unknown) => isCliError(error) && error.code === "not_found"

// GitHub's answer about one repository (403, 404, a 301 for a renamed one, 410, 451): the sync reads the others, as
// the tracker does. A spent limit, a refused token or a failed connection stops the whole run.
// A 400, 408 or 422 says the request or the connection failed, not that one repository is out of reach.
const REFUSALS = new Set([301, 302, 307, 308, 403, 404, 410, 451])

const refusedRepo = (error: unknown) => {
  if (!isCliError(error) || error.code === "rate_limited" || error.code === "authentication_error") return undefined
  const status = (error.details as { status?: unknown }).status
  return typeof status === "number" && REFUSALS.has(status) ? status : undefined
}

/**
 * Each chosen repository as a folder that holds its README, the one document this slice syncs (plan, section 7). A
 * README keeps its id across renames and branch changes. `listing` is the call with the ETag cache, so a sync whose
 * READMEs did not change costs no rate limit; `read` fetches the text when the version changed.
 */
export const readmeSource = (options: {
  account: string
  repos: () => readonly ChosenRepo[]
  listing: ServiceApiCall
  read: ServiceApiCall
  saveDetails: (repo: number, details: RepoDetails) => void
  warn: (warning: DocumentWarning) => void
  now?: () => number
}): FeedlessDocumentSource<GitHubFile> => {
  const now = options.now ?? Date.now
  // Text a listing brought in this run: the version changed, so the sync reads it right after.
  const fresh = new Map<number, Answer>()

  const repoNamed = (id: number) => {
    const repo = options.repos().find((one) => one.id === id)
    if (!repo)
      throw new CliError("not_found", `the profile no longer copies repository ${id}`, { reason: "source.not-chosen" })
    return repo
  }
  const pathOf = (repo: ChosenRepo) => {
    const [owner, name] = repo.name.split("/")
    return { owner: owner as string, repo: name as string }
  }
  const input = (repo: ChosenRepo) => ({ path: pathOf(repo), query: {}, headers: {}, fields: {} })

  const readmeRepo = (id: string) => {
    const repo = repoIdOf(id, README)
    if (!repo) throw new CliError("not_found", `${id} is not a README`, { reason: "source.unknown-id" })
    return repoNamed(repo)
  }

  const readme = async (repo: ChosenRepo) => {
    const answer = (await options.listing("repos/get-readme", input(repo))) as Answer
    if (typeof answer.content === "string") fresh.set(repo.id, answer)
    return readmeFile(repo, answer)
  }

  const folder = async (repo: ChosenRepo) => {
    const answer = (await options.listing("repos/get", input(repo))) as Record<string, unknown>
    options.saveDetails(repo.id, detailsOf(answer, now()))
    return repoFolder(repo, text(answer.html_url))
  }

  return {
    identity: async () => options.account,
    metadata: async (id) => {
      const inFolder = repoIdOf(id, FOLDER)
      if (inFolder) {
        const repo = repoNamed(inFolder)
        // A refused repository stays a chosen folder as repos add saved it; its children name the refusal.
        return folder(repo).catch((error: unknown) => {
          if (refusedRepo(error) === undefined) throw error
          return repoFolder(repo, repo.details?.url ?? undefined)
        })
      }
      const ofReadme = repoIdOf(id, README)
      if (ofReadme) return readme(repoNamed(ofReadme))
      throw new CliError("not_found", `${id} is not a repository or a README this profile copies`, {
        reason: "source.unknown-id",
      })
    },
    children: async (id) => {
      const inFolder = repoIdOf(id, FOLDER)
      if (!inFolder) return []
      const repo = repoNamed(inFolder)
      try {
        await folder(repo)
        return [await readme(repo)]
      } catch (error) {
        const status = refusedRepo(error)
        if (status === undefined) throw error
        // An empty repository or one without a README answers 404 to the README alone; the issues of it still sync.
        const none = missing(error) && status === 404
        options.warn({
          id: readmeId(repo.id),
          code: isCliError(error) ? error.code : "provider_error",
          reason: none ? "readme.none" : "readme.refused",
          message:
            status >= 300 && status < 400
              ? `${repo.name} moved; run repos add with its new name`
              : none
                ? `${repo.name} has no README, or this token cannot read it`
                : `GitHub refused the README of ${repo.name} (HTTP ${status})`,
        })
        return []
      }
    },
    content: async (id, maxChars, file) => {
      const repo = readmeRepo(id)
      const answer = fresh.get(repo.id) ?? ((await options.read("repos/get-readme", input(repo))) as Answer)
      fresh.delete(repo.id)
      const markdown = decoded(repo, answer)
      const kept = maxChars === undefined ? markdown : markdown.slice(0, maxChars)
      return {
        metadata: file ?? readmeFile(repo, answer),
        markdown: kept,
        text: kept,
        tabs: [],
        ...(tooLarge(answer)
          ? { notRead: "the README is larger than the 1 MB GitHub's API answers with its text" }
          : kept.length < markdown.length
            ? { notRead: `the README is longer than ${maxChars} characters` }
            : {}),
      }
    },
    bytes: async (id) => {
      const repo = readmeRepo(id)
      return new TextEncoder().encode(decoded(repo, (await options.read("repos/get-readme", input(repo))) as Answer))
    },
  }
}
