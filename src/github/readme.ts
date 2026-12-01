import { CliError } from "@wirecat/cli-base"
import type { ServiceApiCall } from "@wirecat/cli-core"
import type { DocumentWarning, FeedlessDocumentSource, SourceFile } from "@wirecat/cli-core/documents"
import type { ChosenRepo } from "../repos.js"
import { isMoved, refusedRepo, repoPath, statusOf } from "./http.js"
import { detailsOf, type RepoDetails } from "./wire.js"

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
      throw new CliError("not_found", `the profile no longer copies repository ${id}`, { reason: "folder.not-chosen" })
    return repo
  }
  const input = (repo: ChosenRepo) => ({ path: repoPath(repo), query: {}, headers: {}, fields: {} })

  const readmeRepo = (id: string) => {
    const repo = repoIdOf(id, README)
    if (!repo) throw new CliError("not_found", `${id} is not a README`, { reason: "document.not-found" })
    return repoNamed(repo)
  }

  /**
   * GitHub's refusal of one repository or of its README: the sync reads the others, as the tracker does. A spent
   * limit, a refused token or a failed connection stops the whole run.
   */
  const skipped = (repo: ChosenRepo, error: unknown, of: "repository" | "readme"): GitHubFile[] => {
    if (!refusedRepo(error)) throw error
    // An empty repository or one without a README answers 404 to the README alone; its issues still sync.
    const none = of === "readme" && statusOf(error) === 404
    options.warn({
      id: readmeId(repo.id),
      code: error.code,
      reason: none ? "readme.none" : "readme.refused",
      message: isMoved(error)
        ? `${repo.name} moved or was renamed; run repos add with its new name`
        : none
          ? `${repo.name} has no README, or this token cannot read it`
          : `GitHub refused ${of === "repository" ? repo.name : `the README of ${repo.name}`}: ${error.message}`,
    })
    return []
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
          if (!refusedRepo(error)) throw error
          return repoFolder(repo, repo.details?.url ?? undefined)
        })
      }
      const ofReadme = repoIdOf(id, README)
      if (ofReadme) return readme(repoNamed(ofReadme))
      throw new CliError("not_found", `${id} is not a repository or a README this profile copies`, {
        reason: "document.not-found",
      })
    },
    children: async (id) => {
      const inFolder = repoIdOf(id, FOLDER)
      if (!inFolder) return []
      const repo = repoNamed(inFolder)
      try {
        await folder(repo)
      } catch (error) {
        return skipped(repo, error, "repository")
      }
      try {
        return [await readme(repo)]
      } catch (error) {
        return skipped(repo, error, "readme")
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
