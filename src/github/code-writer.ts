import { CliError, isCliError } from "@wirecat/cli-base"
import {
  CODE_WRITES,
  type CodeChangeFields,
  type CodeWriteOptions,
  type CodeWriter,
  type CodeWriteTarget,
  type CodeWritten,
  codeWriteKeys,
  type ServiceApiCall,
} from "@wirecat/cli-core"
import type { ChosenRepo } from "./chosen.js"
import { PROVIDER, repoPath } from "./http.js"
import type { WireComment, WireIssue } from "./wire.js"
import type { GitHubSend } from "./writer.js"

const KEYS = codeWriteKeys("pulls")

const refuse = (message: string, param?: string) =>
  new CliError("validation_error", message, { reason: "github.write-field", sent: false, ...(param ? { param } : {}) })

const fold = (name: string) => name.toLowerCase()

const labelsOf = (issue: WireIssue) =>
  issue.labels.flatMap((one) => (typeof one === "string" ? [one] : one.name ? [one.name] : []))

const loginsOf = (issue: WireIssue) => (issue.assignees ?? []).map((one) => one.login)

/** `now` with `added` put in and `removed` taken out, in any letter case, each name once. */
const merged = (now: readonly string[], added: readonly string[] = [], removed: readonly string[] = []) => {
  const gone = new Set(removed.map(fold))
  const seen = new Set<string>()
  return [...now, ...added].filter((one) => {
    const key = fold(one)
    if (gone.has(key) || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

const sameSet = (a: readonly string[], b: readonly string[]) => {
  const left = new Set(a.map(fold))
  const right = new Set(b.map(fold))
  return left.size === right.size && [...left].every((one) => right.has(one))
}

const statusOf = (issue: WireIssue) =>
  issue.pull_request?.merged_at ? "merged" : issue.state === "closed" ? "closed" : "open"

/**
 * The pull request writes over the profile's chosen repositories (`pulls comments create`, `pulls comments reply`,
 * `pulls update`). GitHub keeps a pull request's conversation, labels, assignees and state on its issue, so a comment
 * and an update go to the issue endpoints (Pull requests: write is enough, as Issues: write is); a reply goes to the
 * review comment's thread. No merge, no review verdict, nothing under the repository's contents.
 */
export const githubCodeWriter = (options: {
  repos: readonly ChosenRepo[]
  send: GitHubSend
  /** A read of the pull request's issue as GitHub holds it now. */
  read: ServiceApiCall
}): CodeWriter => {
  const repoOf = (target: CodeWriteTarget): ChosenRepo => {
    const repo = options.repos.find((one) => String(one.id) === target.repository)
    if (!repo)
      throw refuse(
        `this profile does not copy ${target.repositoryName}; gthb writes only to the repositories it copies (repos list)`,
      )
    return repo
  }

  const issuePath = (repo: ChosenRepo, target: CodeWriteTarget) => ({
    ...repoPath(repo),
    issue_number: String(target.number),
  })

  const sent = (
    operation: string,
    path: Record<string, string>,
    body: Record<string, unknown>,
    key: string,
    { confirmed }: CodeWriteOptions,
  ) => options.send(operation, { path, body }, { ...(confirmed ? { confirmed: [...confirmed] } : {}), keys: [key] })

  const commentAnswer = (answer: unknown, inReplyTo?: string): CodeWritten => {
    const comment = answer as WireComment | null
    if (!comment || typeof comment.id !== "number")
      throw new CliError("invalid_response", "GitHub's answer holds no comment", { sent: true })
    return {
      url: comment.html_url ?? null,
      comment: { externalId: String(comment.id), body: comment.body ?? "", ...(inReplyTo ? { inReplyTo } : {}) },
    }
  }

  /** Each label must be one the repository has now: GitHub would make a new one for a name it does not know. */
  const knownLabels = async (repo: ChosenRepo, names: readonly string[]) => {
    const found: string[] = []
    for (const name of names) {
      const label = (await options
        .read("issues/get-label", { path: { ...repoPath(repo), name }, query: {}, headers: {}, fields: {} })
        .catch((error: unknown) => {
          if (isCliError(error) && error.code === "not_found") return undefined
          throw error
        })) as { name?: unknown } | undefined
      if (typeof label?.name !== "string") throw refuse(`${repo.name} has no label ${name}`, "--add-label")
      found.push(label.name)
    }
    return found
  }

  return {
    provider: PROVIDER,
    writes: CODE_WRITES,

    comment: async (target, body, writeOptions) => {
      const repo = repoOf(target)
      const answer = await sent("issues/create-comment", issuePath(repo, target), { body }, KEYS.comment, writeOptions)
      return commentAnswer(answer)
    },

    reply: async (target, comment, body, writeOptions) => {
      const repo = repoOf(target)
      if (!/^\d+$/.test(comment)) throw refuse(`${comment} is not a review comment's id`, "<comment>")
      const answer = await sent(
        "pulls/create-reply-for-review-comment",
        { ...repoPath(repo), pull_number: String(target.number), comment_id: comment },
        { body },
        KEYS.reply,
        writeOptions,
      )
      return commentAnswer(answer, comment)
    },

    updateChange: async (target, fields: CodeChangeFields, writeOptions) => {
      const repo = repoOf(target)
      const added = await knownLabels(repo, fields.addLabels ?? [])
      const now = (await options.read("issues/get", {
        path: issuePath(repo, target),
        query: {},
        headers: {},
        fields: {},
      })) as WireIssue
      if (!now?.pull_request) throw refuse(`${target.repositoryName}#${target.number} is not a pull request on GitHub`)
      // GitHub reopens or closes a merged pull request's issue never: the copy may be older than the merge.
      if (fields.status !== undefined && statusOf(now) === "merged")
        throw refuse(
          `${target.repositoryName}#${target.number} is merged; it can be neither closed nor reopened`,
          "--status",
        )
      const body: Record<string, unknown> = {}
      if (fields.status !== undefined) body.state = fields.status
      if (fields.addLabels || fields.removeLabels) body.labels = merged(labelsOf(now), added, fields.removeLabels)
      if (fields.addAssignees || fields.removeAssignees)
        body.assignees = merged(loginsOf(now), fields.addAssignees, fields.removeAssignees)
      const answer = (await sent(
        "issues/update",
        issuePath(repo, target),
        body,
        KEYS.update,
        writeOptions,
      )) as WireIssue
      if (!answer || typeof answer.number !== "number")
        throw new CliError("invalid_response", "GitHub's answer holds no pull request", { sent: true })
      const lost = [
        ...(body.state !== undefined && answer.state !== body.state ? ["state"] : []),
        ...(Array.isArray(body.labels) && !sameSet(body.labels, labelsOf(answer)) ? ["labels"] : []),
        ...(Array.isArray(body.assignees) && !sameSet(body.assignees, loginsOf(answer)) ? ["assignees"] : []),
      ]
      // GitHub drops labels and assignees it will not set (no push or triage access, an assignee who cannot be one)
      // and still answers 200: https://docs.github.com/en/rest/issues/issues#update-an-issue
      if (lost.length)
        throw new CliError(
          "permission_error",
          `GitHub made the write to ${repo.name}#${answer.number} (${answer.html_url}) but left the ${lost.join(" and ")} as they were: ` +
            `this sign-in has no push or triage access to ${repo.name}, or a login cannot be assigned there`,
          {
            reason: "github.write-dropped",
            dropped: lost,
            sent: true,
          },
        )
      return {
        url: answer.html_url ?? null,
        change: { status: statusOf(answer), labels: labelsOf(answer), assignees: loginsOf(answer) },
      }
    },
  }
}
