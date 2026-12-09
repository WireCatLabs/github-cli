import type {
  TrackerComment,
  TrackerIssue,
  TrackerLabel,
  TrackerRecords,
  TrackerState,
  TrackerTeam,
  TrackerUser,
} from "@wirecat/cli-core"
import type { FullRepository, Issue, IssueComment, Label, Milestone, SimpleUser } from "../generated/types.js"
import { text, time } from "./values.js"

// GitHub's answers, as much of each as the mappers read; no wire type leaves the github folder.
export type WireUser = Pick<SimpleUser, "id" | "login">
export type WireRepo = Pick<FullRepository, "id" | "full_name" | "archived" | "created_at" | "updated_at">
export type WireLabel = Pick<Label, "id" | "name">
export type WireMilestone = Pick<
  Milestone,
  "id" | "number" | "title" | "description" | "state" | "due_on" | "closed_at" | "created_at" | "updated_at"
>
export type WireIssue = Pick<
  Issue,
  | "number"
  | "title"
  | "body"
  | "state"
  | "state_reason"
  | "labels"
  | "assignees"
  | "created_at"
  | "updated_at"
  | "closed_at"
  | "html_url"
  | "pull_request"
> & { user: WireUser | null; milestone: WireMilestone | null }
export type WireComment = Pick<IssueComment, "id" | "body" | "created_at" | "updated_at" | "html_url" | "issue_url"> & {
  user: WireUser | null
}

/** What `repos show` keeps of a repository: its own fields, none of them code; its description is someone's text. */
export interface RepoDetails {
  description: string | null
  topics: string[]
  default_branch: string | null
  homepage: string | null
  language: string | null
  visibility: string | null
  archived: boolean
  url: string | null
  pushed_at: string | null
  checked_at: string
}

export const detailsOf = (answer: Record<string, unknown>, now: number): RepoDetails => ({
  description: text(answer.description),
  topics: Array.isArray(answer.topics) ? answer.topics.filter((one): one is string => typeof one === "string") : [],
  default_branch: text(answer.default_branch),
  homepage: text(answer.homepage),
  language: text(answer.language),
  visibility: text(answer.visibility),
  archived: answer.archived === true,
  url: text(answer.html_url),
  pushed_at: text(answer.pushed_at),
  checked_at: new Date(now).toISOString(),
})

/** The repository's own id and the number: what a comment's `issue_url` names, and the same for every account. */
export const issueId = (repo: number, number: number) => `${repo}#${number}`

export const repoOf = (repo: WireRepo): TrackerTeam => ({
  externalId: String(repo.id),
  name: repo.full_name,
  key: repo.full_name,
  createdAt: time(repo.created_at),
  updatedAt: time(repo.updated_at),
  archivedAt: repo.archived ? time(repo.updated_at) : null,
})

export const userOf = (user: WireUser): TrackerUser => ({ externalId: String(user.id), name: user.login })

/**
 * The people who wrote the rows, once each. GitHub lists only assignees as a repository's users, so an author who was
 * never assigned would be an id with no one behind it; a deleted account (GitHub's ghost) has no user and is left out.
 */
export const authorsOf = (rows: readonly { user: WireUser | null }[]): TrackerUser[] => [
  ...new Map(rows.flatMap((row) => (row.user ? [[row.user.id, userOf(row.user)] as const] : []))).values(),
]

/** GitHub has no workflow states: an issue is open, or closed as completed, as not planned or as a duplicate. */
const STATES = [
  { key: "open", name: "Open", type: "unstarted" },
  { key: "completed", name: "Closed", type: "completed" },
  { key: "not_planned", name: "Closed as not planned", type: "canceled" },
  { key: "duplicate", name: "Closed as duplicate", type: "duplicate" },
] as const

export const statesOf = (repo: number): TrackerState[] =>
  STATES.map((state, position) => ({
    externalId: `${repo}:${state.key}`,
    name: state.name,
    type: state.type,
    team: String(repo),
    position,
  }))

const stateKeyOf = (issue: WireIssue) =>
  issue.state === "open"
    ? "open"
    : issue.state_reason === "not_planned" || issue.state_reason === "duplicate"
      ? issue.state_reason
      : "completed"

export const labelOf = (repo: number, label: WireLabel): TrackerLabel => ({
  externalId: String(label.id),
  name: label.name,
  team: String(repo),
})

export const milestoneOf = (repo: number, milestone: WireMilestone): TrackerRecords["sprint"] => ({
  externalId: String(milestone.id),
  name: milestone.title,
  number: milestone.number,
  description: milestone.description ?? null,
  team: String(repo),
  endsAt: time(milestone.due_on),
  completedAt: milestone.state === "closed" ? time(milestone.closed_at) : null,
  createdAt: time(milestone.created_at),
  updatedAt: time(milestone.updated_at),
})

/** The issues list carries pull requests too, marked by `pull_request`; a pull request is not an issue. */
export const isPull = (issue: WireIssue) => issue.pull_request !== undefined && issue.pull_request !== null

export const issueOf = (repo: number, fullName: string, issue: WireIssue): TrackerIssue => {
  const state = stateKeyOf(issue)
  const closed = time(issue.closed_at)
  return {
    externalId: issueId(repo, issue.number),
    key: `${fullName}#${issue.number}`,
    title: issue.title,
    description: issue.body ?? null,
    state: `${repo}:${state}`,
    team: String(repo),
    sprint: issue.milestone ? String(issue.milestone.id) : null,
    // The tracker keeps one assignee; GitHub's first is the one its lists show first.
    assignee: issue.assignees?.[0] ? String(issue.assignees[0].id) : null,
    creator: issue.user ? String(issue.user.id) : null,
    labels: issue.labels.flatMap((label) =>
      typeof label === "string" || label.id === undefined ? [] : [String(label.id)],
    ),
    completedAt: state === "completed" ? closed : null,
    canceledAt: state === "not_planned" || state === "duplicate" ? closed : null,
    createdAt: time(issue.created_at),
    updatedAt: time(issue.updated_at),
    url: issue.html_url,
  }
}

// A pull request's conversation comment is listed with the issues' ones; its page is under /pull/.
export const isPullComment = (comment: WireComment) => /\/pull\/\d+/.test(comment.html_url)

export const commentOf = (repo: number, comment: WireComment): TrackerComment => ({
  externalId: String(comment.id),
  issue: issueId(repo, Number(comment.issue_url.slice(comment.issue_url.lastIndexOf("/") + 1))),
  body: comment.body ?? "",
  author: comment.user ? String(comment.user.id) : null,
  createdAt: time(comment.created_at),
  updatedAt: time(comment.updated_at),
  url: comment.html_url,
})
