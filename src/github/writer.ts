import { CliError } from "@wirecat/cli-base"
import {
  type AccountKey,
  type MessageStore,
  type ServiceApiCall,
  TRACKER_WRITE_KEYS,
  type TrackerIssue,
  type TrackerIssueDraft,
  type TrackerIssueFields,
  type TrackerWrite,
  type TrackerWriteOptions,
  type TrackerWriter,
} from "@wirecat/cli-core"
import type { ChosenRepo } from "./chosen.js"
import { PROVIDER, repoPath } from "./http.js"
import { authorsOf, commentOf, issueOf, type WireComment, type WireIssue, type WireUser } from "./wire.js"

/** The issue writes gthb sends; each runs on a new profile, its level in src/config.ts. */
export const GITHUB_WRITES: readonly TrackerWrite[] = ["create", "update", "comment"]

/** One write of the allowlisted GitHub operations, through cli-core's guarded `serviceApiWriter`. */
export type GitHubSend = (
  operation: string,
  /** No `body` for a write that takes none, as a DELETE. */
  input: { path: Record<string, string>; body?: Record<string, unknown> },
  options: { confirmed?: TrackerWriteOptions["confirmed"]; keys: readonly string[] },
) => Promise<unknown>

/** A state of the copy (`<repo>:<key>`) as GitHub's `state` and `state_reason`. */
const STATES: Record<string, { state: "open" | "closed"; state_reason: string }> = {
  open: { state: "open", state_reason: "reopened" },
  completed: { state: "closed", state_reason: "completed" },
  not_planned: { state: "closed", state_reason: "not_planned" },
  duplicate: { state: "closed", state_reason: "duplicate" },
}

/** Fields GitHub has no place for: refused before any call, so nothing is half written. */
const UNSUPPORTED: readonly (keyof TrackerIssueFields)[] = ["priority", "project", "milestone", "dueDate", "parent"]

const refuse = (message: string, param?: string) =>
  new CliError("validation_error", message, { reason: "github.write-field", sent: false, ...(param ? { param } : {}) })

const fold = (names: readonly string[]) => new Set(names.map((one) => one.toLowerCase()))

const sameSet = (a: readonly string[], b: readonly string[]) => {
  const left = fold(a)
  const right = fold(b)
  return left.size === right.size && [...left].every((one) => right.has(one))
}

/**
 * The tracker writer over the profile's chosen repositories. References come from the copy as ids; GitHub takes names,
 * so a label's name and a user's login are read back from the copy. Every write goes through `send`, which checks the
 * command's key again; a write whose answer was lost is never sent again (only a 429, which GitHub did not act on,
 * waits and goes again). A label added or taken away sends the whole list read just before, so a label changed on
 * GitHub in between is lost.
 */
export const githubWriter = (options: {
  repos: readonly ChosenRepo[]
  store: MessageStore
  account: AccountKey
  send: GitHubSend
  /** A read of the issue as GitHub holds it now, for a label added or taken away. */
  read: ServiceApiCall
  now?: () => number
  warn?: (message: string) => void
}): TrackerWriter => {
  const { store, account } = options
  const clock = options.now ?? Date.now

  // GitHub has already written: a failed local save must not read as a failed write, which the owner would send
  // again. The next sync keeps the author anyway.
  const keepAuthor = async (row: { user: WireUser | null }) => {
    if (!row.user) return
    try {
      await store.tracker.save(account, "user", authorsOf([row]), clock())
    } catch (error) {
      options.warn?.(
        `GitHub made the write, but its author ${row.user.login} was not kept in the copy ` +
          `(${error instanceof Error ? error.message : String(error)}); the next sync keeps it`,
      )
    }
  }

  const repoOf = (id: string | undefined): ChosenRepo => {
    const repo = options.repos.find((one) => String(one.id) === id)
    if (!repo)
      throw refuse(
        "this profile does not copy that repository; gthb writes only to the repositories it copies (repos list)",
        "--team",
      )
    return repo
  }

  const issueRef = (externalId: string) => {
    const [repo, number] = externalId.split("#")
    if (!repo || !number || !/^\d+$/.test(number)) throw refuse(`${externalId} is not an issue of this copy`)
    return { repo: repoOf(repo), number }
  }

  const nameOf = async (kind: "label" | "user", id: string, param: string): Promise<string> => {
    const found = await store.tracker.get(account, kind, id)
    const name = (found?.record as { name?: unknown } | undefined)?.name
    if (typeof name !== "string" || !name) throw refuse(`no ${kind} ${id} in the copy; run sync, then try again`, param)
    return name
  }

  const unsupported = (fields: TrackerIssueFields) => {
    for (const field of UNSUPPORTED)
      if (fields[field] !== undefined && !(field === "priority" && fields.priority === 0))
        throw refuse(`GitHub issues have no ${field === "dueDate" ? "due day" : field}; leave it out`)
  }

  const stateOf = (state: string, repo: ChosenRepo) => {
    const [owner, key] = state.split(":")
    const mapped = key === undefined ? undefined : STATES[key]
    if (owner !== String(repo.id) || !mapped) throw refuse(`${state} is not a state of ${repo.name}`, "--status")
    return mapped
  }

  /** Labels and assignees GitHub left out of its answer: it drops them without push or triage access. */
  const dropped = (sent: Record<string, unknown>, answer: WireIssue, repo: ChosenRepo) => {
    const labels = answer.labels.flatMap((one) => (typeof one === "string" ? [one] : one.name ? [one.name] : []))
    const logins = (answer.assignees ?? []).map((one) => one.login)
    const lost = [
      ...(Array.isArray(sent.labels) && !sameSet(sent.labels as string[], labels) ? ["labels"] : []),
      ...(Array.isArray(sent.assignees) && !sameSet(sent.assignees as string[], logins) ? ["assignees"] : []),
    ]
    if (lost.length === 0) return
    throw new CliError(
      "permission_error",
      `GitHub made the write to ${repo.name}#${answer.number} (${answer.html_url}) but left the ${lost.join(" and ")} as they were: this ` +
        `sign-in has no push or triage access to ${repo.name}`,
      {
        reason: "github.write-dropped",
        dropped: lost,
        sent: true,
      },
    )
  }

  const issueAnswer = async (
    answer: unknown,
    sent: Record<string, unknown>,
    repo: ChosenRepo,
  ): Promise<TrackerIssue> => {
    const issue = answer as WireIssue
    if (!issue || typeof issue.number !== "number")
      throw new CliError("invalid_response", "GitHub's answer holds no issue", { sent: true })
    dropped(sent, issue, repo)
    await keepAuthor(issue)
    return issueOf(repo.id, repo.name, issue)
  }

  const labelNames = (ids: readonly string[], param: string) => Promise.all(ids.map((id) => nameOf("label", id, param)))

  const assignees = async (assignee: string | null) =>
    assignee === null ? [] : [await nameOf("user", assignee, "--assignee")]

  return {
    provider: PROVIDER,
    writes: GITHUB_WRITES,

    createIssue: async (draft: TrackerIssueDraft, { confirmed }) => {
      unsupported(draft)
      const repo = repoOf(draft.team)
      if (draft.state != null && stateOf(draft.state, repo).state !== "open")
        throw refuse("a new GitHub issue is open; close it with issues update", "--status")
      const body: Record<string, unknown> = {
        title: draft.title,
        ...(draft.description ? { body: draft.description } : {}),
        ...(draft.labels?.length ? { labels: await labelNames(draft.labels, "--label") } : {}),
        ...(draft.assignee ? { assignees: await assignees(draft.assignee) } : {}),
      }
      const answer = await options.send(
        "issues/create",
        { path: repoPath(repo), body },
        { ...(confirmed ? { confirmed } : {}), keys: [TRACKER_WRITE_KEYS.create] },
      )
      return issueAnswer(answer, body, repo)
    },

    updateIssue: async (externalId, patch, { confirmed }) => {
      unsupported(patch)
      const { repo, number } = issueRef(externalId)
      if (patch.team !== undefined && patch.team !== String(repo.id))
        throw refuse("gthb does not move an issue to another repository", "--team")
      const body: Record<string, unknown> = {}
      if (patch.title !== undefined) body.title = patch.title
      if (patch.description !== undefined) body.body = patch.description
      if (patch.state != null) Object.assign(body, stateOf(patch.state, repo))
      if (patch.assignee !== undefined) body.assignees = await assignees(patch.assignee)
      if (patch.labels !== undefined) body.labels = await labelNames(patch.labels, "--label")
      if (patch.addLabels?.length || patch.removeLabels?.length) {
        const added = await labelNames(patch.addLabels ?? [], "--add-label")
        const removed = fold(await labelNames(patch.removeLabels ?? [], "--remove-label"))
        const now = (await options.read("issues/get", {
          path: { ...repoPath(repo), issue_number: number },
          query: {},
          headers: {},
          fields: {},
        })) as WireIssue
        const current = now.labels.flatMap((one) => (typeof one === "string" ? [one] : one.name ? [one.name] : []))
        body.labels = [...new Set([...current, ...added])].filter((one) => !removed.has(one.toLowerCase()))
      }
      if (Object.keys(body).length === 0) throw refuse("nothing GitHub keeps would change: name a field")
      const answer = await options.send(
        "issues/update",
        { path: { ...repoPath(repo), issue_number: number }, body },
        { ...(confirmed ? { confirmed } : {}), keys: [TRACKER_WRITE_KEYS.update] },
      )
      return issueAnswer(answer, body, repo)
    },

    comment: async (issue, text, { confirmed }) => {
      const { repo, number } = issueRef(issue)
      const answer = (await options.send(
        "issues/create-comment",
        { path: { ...repoPath(repo), issue_number: number }, body: { body: text } },
        { ...(confirmed ? { confirmed } : {}), keys: [TRACKER_WRITE_KEYS.comment] },
      )) as WireComment
      if (!answer || typeof answer.id !== "number")
        throw new CliError("invalid_response", "GitHub's answer holds no comment", { sent: true })
      await keepAuthor(answer)
      return commentOf(repo.id, answer)
    },
  }
}
