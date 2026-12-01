import type {
  CodeActor,
  CodeChange,
  CodeComment,
  CodeFile,
  CodeRef,
  CodeRelease,
  CodeRepository,
  CodeReview,
  CodeRevision,
} from "@wirecat/cli-core"
import { GITHUB_HOST } from "./http.js"

type Row = Record<string, unknown>

const time = (value: unknown) => {
  const at = typeof value === "string" ? Date.parse(value) : Number.NaN
  return Number.isNaN(at) ? null : at
}
const text = (value: unknown) => (typeof value === "string" && value ? value : null)
const count = (value: unknown) => (typeof value === "number" ? value : null)
const id = (value: unknown) => (value === null || value === undefined ? null : String(value))

/** A GitHub account as GitHub answers it on a pull request, review or comment. */
export const actorOf = (user: unknown): CodeActor | null => {
  if (!user || typeof user !== "object") return null
  const one = user as Row
  return { externalId: String(one.id), kind: one.type === "Bot" ? "bot" : "user", login: text(one.login) }
}

/** A commit's author or committer: the signature's name and e-mail, and the GitHub account GitHub matched, if any. */
const signatureOf = (signature: unknown, account: unknown): CodeActor | null => {
  if (!signature || typeof signature !== "object") return null
  const one = signature as Row
  const user = account && typeof account === "object" ? (account as Row) : undefined
  return {
    kind: user ? (user.type === "Bot" ? "bot" : "user") : "signature",
    externalId: id(user?.id),
    login: text(user?.login),
    name: text(one.name),
    email: text(one.email),
  }
}

export const repositoryOf = (repo: Row): CodeRepository => {
  const visibility = text(repo.visibility)
  const parent = repo.parent as Row | undefined
  const license = repo.license as Row | null | undefined
  return {
    externalId: String(repo.id),
    nodeId: text(repo.node_id),
    host: GITHUB_HOST,
    fullName: String(repo.full_name),
    vcs: "git",
    defaultRef: text(repo.default_branch),
    visibility: visibility === "public" || visibility === "private" || visibility === "internal" ? visibility : null,
    archived: repo.archived === true,
    forkOf: id(parent?.id),
    description: text(repo.description),
    language: text(repo.language),
    license: text(license?.spdx_id),
    url: text(repo.html_url),
    createdAt: time(repo.created_at),
    updatedAt: time(repo.updated_at),
    pushedAt: time(repo.pushed_at),
  }
}

export const refOf = (kind: "branch" | "tag", row: Row): CodeRef => ({
  externalId: `${kind}:${row.name}`,
  kind,
  name: String(row.name),
  head: String((row.commit as Row).sha),
})

/** A commit from a list: its parents and no files, which cost one request each (`files`). */
export const revisionOf = (row: Row): CodeRevision => {
  const commit = row.commit as Row
  const message = String(commit.message ?? "")
  const [title = "", ...rest] = message.split("\n")
  const body = rest.join("\n").trim()
  const author = commit.author as Row | null
  const committer = commit.committer as Row | null
  return {
    externalId: String(row.sha),
    author: signatureOf(author, row.author),
    authoredAt: time(author?.date),
    committer: signatureOf(committer, row.committer),
    committedAt: time(committer?.date) ?? 0,
    title,
    body: body || null,
    parents: ((row.parents ?? []) as Row[]).map((parent) => String(parent.sha)),
    url: text(row.html_url),
  }
}

const FILE_STATUS: Record<string, CodeFile["status"]> = {
  added: "added",
  removed: "removed",
  modified: "modified",
  renamed: "renamed",
  copied: "copied",
  changed: "changed",
  unchanged: "changed",
}

/** A changed file's path and line counts: GitHub's `patch` stays behind. */
export const fileOf = (row: Row): CodeFile => ({
  path: String(row.filename),
  oldPath: text(row.previous_filename),
  status: FILE_STATUS[String(row.status)] ?? "changed",
  additions: count(row.additions),
  deletions: count(row.deletions),
})

/**
 * A pull request's id: its repository's id and its number, as an issue's (`101#12`). The store keeps a change's id
 * unique in the account, and a part is read by number, so the REST id would need a lookup the number does not.
 */
export const changeId = (repository: string, number: number | string) => `${repository}#${number}`

/** The number in a change's id. */
export const numberOf = (change: string) => change.slice(change.indexOf("#") + 1)

/** A pull request's card, from the list or from `pulls/<n>`. */
export const changeOf = (repository: string, row: Row): CodeChange => {
  const head = row.head as Row
  const base = row.base as Row
  const headRepo = head.repo as Row | null
  const merged = text(row.merged_at)
  return {
    externalId: changeId(repository, String(row.number)),
    nodeId: text(row.node_id),
    number: Number(row.number),
    title: String(row.title),
    body: text(row.body),
    status: merged ? "merged" : row.state === "open" ? "open" : "closed",
    draft: row.draft === true,
    author: actorOf(row.user),
    sourceRef: text(head.ref),
    sourceRepository: headRepo && String(headRepo.id) !== repository ? String(headRepo.id) : null,
    sourceRevision: text(head.sha),
    targetRef: text(base.ref),
    targetRevision: text(base.sha),
    // An open pull request's merge_commit_sha is GitHub's test merge, not a commit on any branch.
    mergeRevision: merged ? text(row.merge_commit_sha) : null,
    createdAt: time(row.created_at) ?? 0,
    updatedAt: time(row.updated_at) ?? 0,
    mergedAt: time(row.merged_at),
    closedAt: time(row.closed_at),
    url: text(row.html_url),
  }
}

const REVIEW_STATUS: Record<string, CodeReview["status"]> = {
  APPROVED: "approved",
  CHANGES_REQUESTED: "changes-requested",
  COMMENTED: "commented",
  DISMISSED: "dismissed",
  PENDING: "pending",
}

export const reviewOf = (change: string, row: Row): CodeReview => ({
  externalId: String(row.id),
  change,
  status: REVIEW_STATUS[String(row.state)] ?? "commented",
  author: actorOf(row.user),
  body: text(row.body),
  revision: text(row.commit_id),
  submittedAt: time(row.submitted_at),
  url: text(row.html_url),
})

/** A comment on a line of a pull request's diff; its `diff_hunk` is code and stays behind. */
export const lineCommentOf = (change: string, row: Row): CodeComment => {
  const replyTo = id(row.in_reply_to_id)
  const side = text(row.side)
  return {
    externalId: String(row.id),
    kind: "line",
    on: { type: "change", externalId: change },
    review: id(row.pull_request_review_id),
    thread: replyTo ?? String(row.id),
    replyTo,
    author: actorOf(row.user),
    body: String(row.body ?? ""),
    path: text(row.path),
    side: side === "LEFT" ? "left" : side === "RIGHT" ? "right" : null,
    line: count(row.line),
    startLine: count(row.start_line),
    originalLine: count(row.original_line),
    revision: text(row.commit_id),
    originalRevision: text(row.original_commit_id),
    // A comment on a whole file has no line by design; only a line comment that lost its line is outdated.
    outdated: row.line === null && row.subject_type !== "file",
    url: text(row.html_url),
    createdAt: time(row.created_at) ?? 0,
    updatedAt: time(row.updated_at),
  }
}

/** A comment in a pull request's conversation, which GitHub keeps as an issue comment. */
export const conversationCommentOf = (change: string, row: Row): CodeComment => ({
  externalId: String(row.id),
  kind: "conversation",
  on: { type: "change", externalId: change },
  author: actorOf(row.user),
  body: String(row.body ?? ""),
  url: text(row.html_url),
  createdAt: time(row.created_at) ?? 0,
  updatedAt: time(row.updated_at),
})

export const releaseOf = (row: Row): CodeRelease => {
  const target = text(row.target_commitish)
  return {
    externalId: String(row.id),
    tagName: String(row.tag_name),
    name: text(row.name),
    body: text(row.body),
    // target_commitish names a branch unless the release was made at a commit.
    target: target && /^[0-9a-f]{40}$/.test(target) ? target : null,
    prerelease: row.prerelease === true,
    author: actorOf(row.author),
    publishedAt: time(row.published_at),
    createdAt: time(row.created_at),
    url: text(row.html_url),
  }
}
