import type {
  TrackerComment,
  TrackerIssue,
  TrackerLabel,
  TrackerRecords,
  TrackerState,
  TrackerTeam,
  TrackerUser,
} from "@wirecat/cli-core"

// GitHub's answers as https://docs.github.com/en/rest/issues describes them; no wire type leaves this file.
interface WireUser {
  id: number
  login: string
}
export interface WireRepo {
  id: number
  full_name: string
  owner: WireUser
  description?: string | null
  archived?: boolean
  created_at?: string | null
  updated_at?: string | null
}
interface WireLabel {
  id: number
  name: string
}
interface WireMilestone {
  id: number
  number: number
  title: string
  description?: string | null
  state: "open" | "closed"
  due_on?: string | null
  closed_at?: string | null
  created_at: string
  updated_at: string
}
export interface WireIssue {
  number: number
  title: string
  body?: string | null
  state: string
  state_reason?: string | null
  user?: WireUser | null
  labels?: (WireLabel | string)[]
  assignees?: WireUser[] | null
  milestone?: WireMilestone | null
  created_at: string
  updated_at: string
  closed_at?: string | null
  html_url: string
  /** Present on a pull request: the issues list carries both, and a pull request is not an issue. */
  pull_request?: unknown
}
export interface WireComment {
  id: number
  body?: string
  user?: WireUser | null
  created_at: string
  updated_at: string
  html_url: string
  issue_url: string
}

const time = (value: string | null | undefined) => (value ? Date.parse(value) : null)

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

export const isPull = (issue: WireIssue) => issue.pull_request !== undefined && issue.pull_request !== null

export const issueOf = (repo: WireRepo, issue: WireIssue): TrackerIssue => {
  const state = stateKeyOf(issue)
  const closed = time(issue.closed_at)
  return {
    externalId: issueId(repo.id, issue.number),
    key: `${repo.full_name}#${issue.number}`,
    title: issue.title,
    description: issue.body ?? null,
    state: `${repo.id}:${state}`,
    team: String(repo.id),
    sprint: issue.milestone ? String(issue.milestone.id) : null,
    // The tracker keeps one assignee; GitHub's first is the one its lists show first.
    assignee: issue.assignees?.[0] ? String(issue.assignees[0].id) : null,
    creator: issue.user ? String(issue.user.id) : null,
    labels: (issue.labels ?? []).flatMap((label) => (typeof label === "string" ? [] : [String(label.id)])),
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
