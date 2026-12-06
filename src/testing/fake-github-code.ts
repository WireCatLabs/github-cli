import { createHash } from "node:crypto"
import type { FakeAnswer, FakeCall } from "@wirecat/cli-base/codegen"
import type { FakeRepo } from "./fake-github.js"
import { type FakePullRows, graphqlFake, notModelled } from "./fake-github-graphql.js"

type Row = Record<string, unknown>

/** What the code fake borrows from `fakeGitHub`: its clock, its answers with ETag and rate-limit headers, its rows. */
export interface FakeKit {
  now: () => number
  iso: (ms: number) => string
  sample: (schema: string, values: Row) => Row
  answer: (call: FakeCall, body: unknown, extra?: Record<string, string>) => FakeAnswer
  paged: (call: FakeCall, rows: Row[]) => FakeAnswer
  links: (call: FakeCall, total: number, perPage: number, page: number) => Record<string, string>
  refused: (repo: FakeRepo | undefined) => FakeAnswer | undefined
  repoOf: (call: FakeCall) => FakeRepo | undefined
  repoNamed: (name: string) => FakeRepo
  addIssue: (name: string, number: number, values: Row, pull: boolean) => Row
  token: string
  /** Whether `denyOperation` refused an operation, `graphql:<field>` for a GraphQL field. */
  denied: (operation: string) => boolean
  /** Puts a call the REST fake never saw, and why it was refused, into the fake's `calls` and `refusals`. */
  record: (call: FakeCall, refusal?: string) => void
}

export type DiffStatus = "added" | "removed" | "modified" | "renamed" | "copied" | "changed" | "unchanged"

/** A changed file; `patch: null` is a binary file, which GitHub answers without a `patch`. */
export interface FakeFile {
  filename: string
  status?: DiffStatus
  additions?: number
  deletions?: number
  patch?: string | null
  previous_filename?: string
}

export interface FakePerson {
  name: string
  email: string
  /** The GitHub account the email belongs to; without one GitHub answers `author: null`. */
  login?: string
}

export interface FakeCommit {
  sha: string
  parents: string[]
  message: string
  at: string
  committedAt: string
  author: FakePerson
  committer: FakePerson
  files: FakeFile[]
  seq: number
}

export type MergeMethod = "merge" | "squash" | "rebase"

interface FakePull {
  number: number
  id: number
  title: string
  body: string | null
  user: string | null
  head: string
  base: string
  fork?: string
  draft: boolean
  state: "open" | "closed"
  created_at: string
  updated_at: string
  closed_at: string | null
  merged_at: string | null
  merge_commit_sha: string | null
  merged_by: string | null
  /** Frozen when merged: the head's commits and the commits the merge put on the base branch. */
  merged?: { commits: string[]; headSha: string; landed: string[] }
  closes: number[]
  issue: Row
}

interface CodeState {
  commits: Map<string, FakeCommit>
  gone: Set<string>
  branches: Map<string, string>
  protectedBranches: Set<string>
  tags: Map<string, string>
  pulls: FakePull[]
  reviews: Row[]
  reviewComments: Row[]
  releases: Row[]
}

const OWNER: FakePerson = { name: "Octo Owner", email: "owner@example.com", login: "octo-owner" }

const sha1 = (text: string) => createHash("sha1").update(text).digest("hex")
const idOf = (text: string) => Number.parseInt(sha1(text).slice(0, 7), 16)
const older = (a: FakeCommit, b: FakeCommit) => Date.parse(a.committedAt) - Date.parse(b.committedAt) || a.seq - b.seq
const notFound = { status: 404, body: { message: "Not Found", documentation_url: "https://docs.github.com/rest" } }

/**
 * The code streams of the fake GitHub: commits, branches, tags, pull requests with their reviews and line comments,
 * releases, and GraphQL `closingIssuesReferences`. Every answer follows GitHub's REST description
 * (https://github.com/github/rest-api-description) and the docs page cited at it; the fake checks each 2xx answer
 * against the description's schema, so a shape can only be GitHub's.
 */
export const codeFake = (kit: FakeKit) => {
  const states = new WeakMap<FakeRepo, CodeState>()
  let seq = 0
  let nextId = 50_000
  // Set by `removeDuringIds`: the pull request list in pages of `size`, and one pull request deleted once `page` is read.
  let duringIds: { name: string; number: number; page: number; size: number } | null = null

  const stateOf = (repo: FakeRepo): CodeState => {
    let state = states.get(repo)
    if (!state) {
      state = {
        commits: new Map(),
        gone: new Set(),
        branches: new Map(),
        protectedBranches: new Set(),
        tags: new Map(),
        pulls: [],
        reviews: [],
        reviewComments: [],
        releases: [],
      }
      states.set(repo, state)
    }
    return state
  }

  const fullName = (repo: FakeRepo) => `${repo.owner}/${repo.name}`
  const apiOf = (repo: FakeRepo) => `https://api.github.com/repos/${fullName(repo)}`
  const webOf = (repo: FakeRepo) => `https://github.com/${fullName(repo)}`
  const defaultBranch = (repo: FakeRepo) => repo.branch ?? "main"
  // GitHub answers `user: null` for an account deleted since (its ghost).
  const userRow = (login: string | null) =>
    login === null ? null : kit.sample("SimpleUser", { login, id: idOf(login) })

  const reach = (state: CodeState, from: string | undefined): Set<string> => {
    const seen = new Set<string>()
    const stack = from ? [from] : []
    while (stack.length > 0) {
      const sha = stack.pop() as string
      const commit = state.commits.get(sha)
      if (seen.has(sha) || state.gone.has(sha) || !commit) continue
      seen.add(sha)
      stack.push(...commit.parents)
    }
    return seen
  }

  const chronological = (state: CodeState, shas: Iterable<string>) =>
    [...shas].map((sha) => state.commits.get(sha) as FakeCommit).sort(older)

  /** A branch, a tag, a full SHA or an abbreviated one of 7 characters or more, as GitHub takes a ref. */
  const resolve = (state: CodeState, ref: string): string | undefined => {
    const named = state.branches.get(ref) ?? state.tags.get(ref)
    if (named) return named
    const live = (sha: string) => state.commits.has(sha) && !state.gone.has(sha)
    if (live(ref)) return ref
    if (!/^[0-9a-f]{7,39}$/.test(ref)) return undefined
    const matches = [...state.commits.keys()].filter((sha) => sha.startsWith(ref) && live(sha))
    return matches.length === 1 ? matches[0] : undefined
  }

  const patchOf = (file: FakeFile) => {
    const added = file.additions ?? 1
    const removed = file.deletions ?? 0
    const lines = [
      ...Array.from({ length: removed }, (_, n) => `-old line ${n + 1}`),
      ...Array.from({ length: added }, (_, n) => `+new line ${n + 1}`),
    ]
    return `@@ -1,${removed} +1,${added} @@\n${lines.join("\n")}`
  }

  const diffRow = (repo: FakeRepo, sha: string, file: FakeFile): Row => {
    const additions = file.additions ?? 1
    const deletions = file.deletions ?? 0
    const row = kit.sample("DiffEntry", {
      sha: file.status === "removed" ? null : sha1(`blob ${sha} ${file.filename}`),
      filename: file.filename,
      status: file.status ?? "modified",
      additions,
      deletions,
      changes: additions + deletions,
      blob_url: `${webOf(repo)}/blob/${sha}/${file.filename}`,
      raw_url: `${webOf(repo)}/raw/${sha}/${file.filename}`,
      contents_url: `${apiOf(repo)}/contents/${file.filename}?ref=${sha}`,
      patch: file.patch === null ? undefined : (file.patch ?? patchOf(file)),
      previous_filename: file.previous_filename,
    })
    if (row.patch === undefined) delete row.patch
    if (row.previous_filename === undefined) delete row.previous_filename
    return row
  }

  /** The net change of several commits by file, as GitHub's compare and a pull request's files show it. */
  const netFiles = (commits: FakeCommit[]): FakeFile[] => {
    const byName = new Map<string, FakeFile>()
    for (const commit of commits)
      for (const file of commit.files) {
        const before = byName.get(file.filename)
        byName.set(
          file.filename,
          before
            ? {
                ...file,
                status: before.status === "added" ? "added" : file.status,
                additions: (before.additions ?? 1) + (file.additions ?? 1),
                deletions: (before.deletions ?? 0) + (file.deletions ?? 0),
                patch:
                  before.patch === null || file.patch === null
                    ? null
                    : `${before.patch ?? patchOf(before)}\n${file.patch ?? patchOf(file)}`,
              }
            : file,
        )
      }
    return [...byName.values()]
  }

  const commitRow = (repo: FakeRepo, commit: FakeCommit): Row => {
    const base = kit.sample("Commit", {})
    const person = (one: FakePerson, date: string) => ({ name: one.name, email: one.email, date })
    const row: Row = {
      ...base,
      url: `${apiOf(repo)}/commits/${commit.sha}`,
      sha: commit.sha,
      node_id: `C_${Buffer.from(commit.sha).toString("base64url").slice(0, 24)}`,
      html_url: `${webOf(repo)}/commit/${commit.sha}`,
      comments_url: `${apiOf(repo)}/commits/${commit.sha}/comments`,
      commit: {
        ...(base.commit as Row),
        url: `${apiOf(repo)}/git/commits/${commit.sha}`,
        author: person(commit.author, commit.at),
        committer: person(commit.committer, commit.committedAt),
        message: commit.message,
        comment_count: 0,
        tree: { sha: sha1(`tree ${commit.sha}`), url: `${apiOf(repo)}/git/trees/${sha1(`tree ${commit.sha}`)}` },
      },
      author: commit.author.login ? userRow(commit.author.login) : null,
      committer: commit.committer.login ? userRow(commit.committer.login) : null,
      parents: commit.parents.map((sha) => ({
        sha,
        url: `${apiOf(repo)}/commits/${sha}`,
        html_url: `${webOf(repo)}/commit/${sha}`,
      })),
    }
    delete row.stats
    delete row.files
    return row
  }

  const headOf = (state: CodeState, pull: FakePull) =>
    pull.merged?.headSha ?? state.branches.get(pull.fork ? `${pull.fork}:${pull.head}` : pull.head)

  /** An open pull request's commits are its head's commits that its base lacks, so a force-push changes them. */
  const pullCommits = (state: CodeState, pull: FakePull): FakeCommit[] => {
    if (pull.merged) return chronological(state, pull.merged.commits)
    const base = reach(state, state.branches.get(pull.base))
    return chronological(
      state,
      [...reach(state, headOf(state, pull))].filter((sha) => !base.has(sha)),
    )
  }

  const repoRow = (repo: FakeRepo, owner = repo.owner) => ({
    ...kit.sample("Repository", {}),
    id: owner === repo.owner ? repo.id : idOf(`${owner}/${repo.name}`),
    node_id: `R_${owner}_${repo.name}`,
    name: repo.name,
    full_name: `${owner}/${repo.name}`,
    owner: userRow(owner),
    private: true,
    fork: owner !== repo.owner,
    html_url: `https://github.com/${owner}/${repo.name}`,
    url: `https://api.github.com/repos/${owner}/${repo.name}`,
    default_branch: defaultBranch(repo),
  })

  const pullRow = (repo: FakeRepo, pull: FakePull, full: boolean): Row => {
    const state = stateOf(repo)
    const api = apiOf(repo)
    const page = `${webOf(repo)}/pull/${pull.number}`
    const headSha = headOf(state, pull) ?? (pull.merged?.headSha as string)
    const headOwner = pull.fork ?? repo.owner
    const side = (ref: string, sha: string, owner: string) => ({
      label: `${owner}:${ref}`,
      ref,
      sha,
      user: userRow(owner),
      repo: repoRow(repo, owner),
    })
    const values: Row = {
      url: `${api}/pulls/${pull.number}`,
      id: pull.id,
      node_id: `PR_${pull.id}`,
      html_url: page,
      diff_url: `${page}.diff`,
      patch_url: `${page}.patch`,
      issue_url: `${api}/issues/${pull.number}`,
      commits_url: `${api}/pulls/${pull.number}/commits`,
      review_comments_url: `${api}/pulls/${pull.number}/comments`,
      review_comment_url: `${api}/pulls/comments{/number}`,
      comments_url: `${api}/issues/${pull.number}/comments`,
      statuses_url: `${api}/statuses/${headSha}`,
      number: pull.number,
      state: pull.state,
      locked: false,
      title: pull.title,
      user: userRow(pull.user),
      body: pull.body,
      labels: [],
      milestone: null,
      active_lock_reason: null,
      created_at: pull.created_at,
      updated_at: pull.updated_at,
      closed_at: pull.closed_at,
      merged_at: pull.merged_at,
      merge_commit_sha: pull.merge_commit_sha,
      assignee: null,
      assignees: [],
      requested_reviewers: [],
      requested_teams: [],
      head: side(pull.head, headSha, headOwner),
      base: side(pull.base, (state.branches.get(pull.base) ?? pull.merged?.landed.at(-1)) as string, repo.owner),
      author_association: pull.user === repo.owner ? "OWNER" : "CONTRIBUTOR",
      auto_merge: null,
      draft: pull.draft,
    }
    if (!full) {
      const row = kit.sample("PullRequestSimple", values)
      delete row.stack
      return row
    }
    const commits = pullCommits(state, pull)
    const files = netFiles(commits)
    const row = kit.sample("PullRequest", {
      ...values,
      merged: pull.merged_at !== null,
      mergeable: null,
      rebaseable: null,
      mergeable_state: "unknown",
      merged_by: pull.merged_by ? userRow(pull.merged_by) : null,
      comments: kit.repoNamed(fullName(repo)).comments.filter((one) => one.issue_url === values.issue_url).length,
      review_comments: state.reviewComments.filter((one) => one.pull_request_url === values.url).length,
      maintainer_can_modify: false,
      commits: commits.length,
      additions: files.reduce((sum, file) => sum + (file.additions ?? 1), 0),
      deletions: files.reduce((sum, file) => sum + (file.deletions ?? 0), 0),
      changed_files: files.length,
    })
    delete row.stack
    return row
  }

  const inRepo = (call: FakeCall, then: (repo: FakeRepo, state: CodeState) => FakeAnswer): FakeAnswer => {
    const repo = kit.repoOf(call)
    return kit.refused(repo) ?? then(repo as FakeRepo, stateOf(repo as FakeRepo))
  }

  const pullOf = (state: CodeState, call: FakeCall) =>
    state.pulls.find((pull) => pull.number === Number(call.path.pull_number))

  const pullAnswer = (call: FakeCall, then: (repo: FakeRepo, state: CodeState, pull: FakePull) => FakeAnswer) =>
    inRepo(call, (repo, state) => {
      const pull = pullOf(state, call)
      return pull ? then(repo, state, pull) : notFound
    })

  const noCommit = (sha: string) => ({
    status: 422,
    body: { message: `No commit found for SHA: ${sha}`, documentation_url: "https://docs.github.com/rest" },
  })

  const byDate = (field: string) => (a: Row, b: Row) => Date.parse(String(a[field])) - Date.parse(String(b[field]))
  const byId = (a: Row, b: Row) => Number(a.id) - Number(b.id)
  const sinceOf = (call: FakeCall) =>
    call.query.since ? Date.parse(String(call.query.since)) : Number.NEGATIVE_INFINITY

  const answers: Record<string, (call: FakeCall) => FakeAnswer> = {
    // https://docs.github.com/rest/pulls/pulls#list-pull-requests: no `since`; `direction` defaults to desc when
    // sorting by `created` or not sorting, else asc.
    "pulls/list": (call) =>
      inRepo(call, (repo, state) => {
        const sort = String(call.query.sort ?? "created")
        if (sort !== "created" && sort !== "updated") notModelled(`pulls sorted by ${sort}`)
        const direction = call.query.direction ?? (sort === "created" ? "desc" : "asc")
        const wanted = String(call.query.state ?? "open")
        const field = sort === "created" ? "created_at" : "updated_at"
        const rows = state.pulls
          .filter((pull) => wanted === "all" || pull.state === wanted)
          .filter((pull) => !call.query.base || pull.base === call.query.base)
          .filter((pull) => !call.query.head || `${pull.fork ?? repo.owner}:${pull.head}` === call.query.head)
          .map((pull) => pullRow(repo, pull, false))
          .sort(byDate(field))
        const fault = duringIds?.name === `${repo.owner}/${repo.name}` && sort === "created" ? duringIds : null
        if (!fault) return kit.paged(call, direction === "desc" ? rows.reverse() : rows)
        const answer = kit.paged({ ...call, query: { ...call.query, per_page: String(fault.size) } }, rows)
        if (Number(call.query.page ?? 1) === fault.page) {
          duringIds = null
          faults.removePull(fault.name, fault.number)
        }
        return answer
      }),
    // https://docs.github.com/rest/pulls/pulls#get-a-pull-request: after a rebase merge `merge_commit_sha` is the
    // commit the base branch was updated to; after a squash, the squashed commit.
    "pulls/get": (call) => pullAnswer(call, (repo, _state, pull) => kit.answer(call, pullRow(repo, pull, true))),
    // https://docs.github.com/rest/pulls/pulls#list-pull-requests-files: at most 3000 files.
    "pulls/list-files": (call) =>
      pullAnswer(call, (repo, state, pull) => {
        const headSha = headOf(state, pull) as string
        const files = netFiles(pullCommits(state, pull)).slice(0, 3000)
        return kit.paged(
          call,
          files.map((file) => diffRow(repo, headSha, file)),
        )
      }),
    // https://docs.github.com/rest/pulls/pulls#list-commits-on-a-pull-request: at most 250 commits, oldest first.
    "pulls/list-commits": (call) =>
      pullAnswer(call, (repo, state, pull) =>
        kit.paged(
          call,
          pullCommits(state, pull)
            .slice(0, 250)
            .map((commit) => commitRow(repo, commit)),
        ),
      ),
    // https://docs.github.com/rest/pulls/reviews#list-reviews-for-a-pull-request: chronological order.
    "pulls/list-reviews": (call) =>
      pullAnswer(call, (repo, _state, pull) =>
        kit.paged(
          call,
          stateOf(repo)
            .reviews.filter((row) => row.pull_request_url === `${apiOf(repo)}/pulls/${pull.number}`)
            .sort(byDate("submitted_at")),
        ),
      ),
    // https://docs.github.com/rest/pulls/comments#list-review-comments-on-a-pull-request: ascending by id unless sorted.
    "pulls/list-review-comments": (call) =>
      pullAnswer(call, (repo, state, pull) => {
        if (call.query.sort) notModelled("review comments of a pull request sorted")
        const from = sinceOf(call)
        return kit.paged(
          call,
          state.reviewComments
            .filter((row) => row.pull_request_url === `${apiOf(repo)}/pulls/${pull.number}`)
            .filter((row) => Date.parse(String(row.updated_at)) >= from)
            .sort((a, b) => Number(a.id) - Number(b.id)),
        )
      }),
    // https://docs.github.com/rest/releases/releases#get-a-release
    "repos/get-release": (call) =>
      inRepo(call, (_repo, state) => {
        const row = state.releases.find((one) => one.id === Number(call.path.release_id))
        return row ? kit.answer(call, row) : notFound
      }),
    // https://docs.github.com/rest/pulls/comments#list-review-comments-in-a-repository: ascending by id unless
    // sorted; `direction` is ignored without `sort`, and its default is not documented (the fake takes asc).
    "pulls/list-review-comments-for-repo": (call) =>
      inRepo(call, (_repo, state) => {
        const from = sinceOf(call)
        const kept = state.reviewComments.filter((row) => Date.parse(String(row.updated_at)) >= from)
        const sort = call.query.sort
        const rows = sort
          ? kept.sort(byDate(sort === "updated" ? "updated_at" : "created_at"))
          : kept.sort((a, b) => Number(a.id) - Number(b.id))
        return kit.paged(call, sort && call.query.direction === "desc" ? rows.reverse() : rows)
      }),
    // https://docs.github.com/rest/issues/comments#list-issue-comments: a pull request's conversation, ascending by
    // id; `since` is on `updated_at`.
    "issues/list-comments": (call) =>
      inRepo(call, (repo) => {
        const url = `${apiOf(repo)}/issues/${call.path.issue_number}`
        if (!repo.issues.some((issue) => issue.number === Number(call.path.issue_number))) return notFound
        const from = sinceOf(call)
        return kit.paged(
          call,
          repo.comments
            .filter((row) => row.issue_url === url && Date.parse(String(row.updated_at)) >= from)
            .sort((a, b) => Number(a.id) - Number(b.id)),
        )
      }),
    // https://docs.github.com/rest/commits/commits#list-commits: from `sha` (a SHA or a branch, else the default
    // branch); `since` and `until` bound the committer date. An empty repository answers 409.
    "repos/list-commits": (call) =>
      inRepo(call, (repo, state) => {
        for (const name of ["path", "author", "committer"]) if (call.query[name]) notModelled(`commits by ${name}`)
        if (state.commits.size === 0)
          return { status: 409, body: { message: "Git Repository is empty.", documentation_url: "" } }
        const ref = String(call.query.sha ?? defaultBranch(repo))
        const start = resolve(state, ref)
        if (!start) return notFound
        const from = sinceOf(call)
        const until = call.query.until ? Date.parse(String(call.query.until)) : Number.POSITIVE_INFINITY
        const rows = chronological(state, reach(state, start))
          .filter((commit) => Date.parse(commit.committedAt) >= from && Date.parse(commit.committedAt) <= until)
          .reverse()
          .map((commit) => commitRow(repo, commit))
        return kit.paged(call, rows)
      }),
    // https://docs.github.com/rest/commits/commits#get-a-commit: files past 300 are paged by Link headers, up to 3000.
    // The page size for files is GitHub's 300; how `per_page` changes it is not documented, and the fake ignores it.
    // A SHA GitHub no longer has answers 422 "No commit found for SHA", as commonly observed (the spec lists 422).
    "repos/get-commit": (call) =>
      inRepo(call, (repo, state) => {
        const sha = resolve(state, call.path.ref as string)
        if (!sha) return noCommit(call.path.ref as string)
        const commit = state.commits.get(sha) as FakeCommit
        const page = Number(call.query.page ?? 1)
        const files = commit.files.slice(0, 3000)
        const row = commitRow(repo, commit)
        const additions = files.reduce((sum, file) => sum + (file.additions ?? 1), 0)
        const deletions = files.reduce((sum, file) => sum + (file.deletions ?? 0), 0)
        row.stats = { additions, deletions, total: additions + deletions }
        row.files = files.slice((page - 1) * 300, page * 300).map((file) => diffRow(repo, sha, file))
        return kit.answer(call, row, kit.links(call, files.length, 300, page))
      }),
    // https://docs.github.com/rest/commits/commits#compare-two-commits: chronological; without `per_page` or `page`
    // the 250 most recent commits; with them, pages, and files only on the first page; 300 files at most.
    "repos/compare-commits": (call) =>
      inRepo(call, (repo, state) => {
        const basehead = call.path.basehead as string
        const [baseRef, headRef] = basehead.split("...")
        if (headRef === undefined || baseRef?.includes(":") || headRef.includes(":")) notModelled(`compare ${basehead}`)
        const base = resolve(state, baseRef as string)
        const head = resolve(state, headRef as string)
        if (!base || !head) return notFound
        const fromBase = reach(state, base)
        const fromHead = reach(state, head)
        const ahead = chronological(
          state,
          [...fromHead].filter((sha) => !fromBase.has(sha)),
        )
        const behind = [...fromBase].filter((sha) => !fromHead.has(sha)).length
        const common = chronological(
          state,
          [...fromHead].filter((sha) => fromBase.has(sha)),
        ).at(-1)
        if (!common) notModelled("a compare without a common ancestor")
        const pagedCall = call.query.per_page !== undefined || call.query.page !== undefined
        const perPage = Math.min(Number(call.query.per_page ?? 30), 100)
        const page = Number(call.query.page ?? 1)
        const commits = pagedCall ? ahead.slice((page - 1) * perPage, page * perPage) : ahead.slice(-250)
        const status =
          ahead.length === 0 && behind === 0
            ? "identical"
            : behind === 0
              ? "ahead"
              : ahead.length === 0
                ? "behind"
                : "diverged"
        const short = (sha: string) => `${repo.owner}:${sha.slice(0, 7)}`
        const body: Row = {
          url: `${apiOf(repo)}/compare/${basehead}`,
          html_url: `${webOf(repo)}/compare/${basehead}`,
          permalink_url: `${webOf(repo)}/compare/${short(base)}...${short(head)}`,
          diff_url: `${webOf(repo)}/compare/${basehead}.diff`,
          patch_url: `${webOf(repo)}/compare/${basehead}.patch`,
          base_commit: commitRow(repo, state.commits.get(base) as FakeCommit),
          merge_base_commit: commitRow(repo, common as FakeCommit),
          status,
          ahead_by: ahead.length,
          behind_by: behind,
          total_commits: ahead.length,
          commits: commits.map((commit) => commitRow(repo, commit)),
        }
        if (!pagedCall || page === 1)
          body.files = netFiles(ahead)
            .slice(0, 300)
            .map((file) => diffRow(repo, head, file))
        return kit.answer(call, body, pagedCall ? kit.links(call, ahead.length, perPage, page) : {})
      }),
    // https://docs.github.com/rest/branches/branches#list-branches: by name; `protected` filters.
    "repos/list-branches": (call) =>
      inRepo(call, (repo, state) => {
        const only = call.query.protected
        const rows = [...state.branches.keys()]
          .filter((name) => !name.includes(":"))
          .filter((name) => only === undefined || state.protectedBranches.has(name) === (only === "true"))
          .sort()
          .map((name) => {
            const row = kit.sample("ShortBranch", {
              name,
              commit: { sha: state.branches.get(name), url: `${apiOf(repo)}/commits/${state.branches.get(name)}` },
              protected: state.protectedBranches.has(name),
              protection_url: `${apiOf(repo)}/branches/${name}/protection`,
            })
            delete row.protection
            return row
          })
        return kit.paged(call, rows)
      }),
    // https://docs.github.com/rest/branches/branches#get-a-branch: a deleted branch answers 404.
    "repos/get-branch": (call) =>
      inRepo(call, (repo, state) => {
        const name = call.path.branch as string
        const sha = name.includes(":") ? undefined : state.branches.get(name)
        if (!sha) return { status: 404, body: { message: "Branch not found", documentation_url: "" } }
        return kit.answer(
          call,
          kit.sample("BranchWithProtection", {
            name,
            commit: commitRow(repo, state.commits.get(sha) as FakeCommit),
            _links: { html: `${webOf(repo)}/tree/${name}`, self: `${apiOf(repo)}/branches/${name}` },
            protected: state.protectedBranches.has(name),
            protection_url: `${apiOf(repo)}/branches/${name}/protection`,
          }),
        )
      }),
    // https://docs.github.com/rest/repos/repos#list-repository-tags: the order is not documented; the fake answers
    // the newest tag first.
    "repos/list-tags": (call) =>
      inRepo(call, (repo, state) =>
        kit.paged(
          call,
          [...state.tags.entries()].reverse().map(([name, sha]) =>
            kit.sample("Tag", {
              name,
              commit: { sha, url: `${apiOf(repo)}/commits/${sha}` },
              zipball_url: `${apiOf(repo)}/zipball/refs/tags/${name}`,
              tarball_url: `${apiOf(repo)}/tarball/refs/tags/${name}`,
              node_id: `REF_${Buffer.from(name).toString("base64url")}`,
            }),
          ),
        ),
      ),
    // https://docs.github.com/rest/releases/releases#list-releases: newest first; plain tags are not releases, and
    // drafts show to users with push access, as the fake's user has to its own repositories.
    "repos/list-releases": (call) =>
      inRepo(call, (_repo, state) => kit.paged(call, [...state.releases].sort(byDate("created_at")).reverse())),
    // https://docs.github.com/rest/commits/commits#list-pull-requests-associated-with-a-commit: on the default branch,
    // the merged pull request that brought the commit; elsewhere, merged and open ones that hold it. `commit_sha` may
    // name a branch.
    "repos/list-pull-requests-associated-with-commit": (call) =>
      inRepo(call, (repo, state) => {
        const sha = resolve(state, call.path.commit_sha as string)
        if (!sha) return noCommit(call.path.commit_sha as string)
        const onDefault = reach(state, state.branches.get(defaultBranch(repo))).has(sha)
        const rows = state.pulls
          .filter((pull) =>
            onDefault
              ? pull.merged && (pull.merged.commits.includes(sha) || pull.merged.landed.includes(sha))
              : pullCommits(state, pull).some((commit) => commit.sha === sha),
          )
          .map((pull) => pullRow(repo, pull, false))
        return kit.paged(call, rows)
      }),
  }

  const builders = {
    /**
     * A commit pushed to `branch` (its parent is the branch's tip, the branch moves to it) or, with `parents`, a commit
     * made anywhere. Returns its SHA.
     */
    commit: (
      name: string,
      values: {
        branch?: string
        parents?: string[]
        message?: string
        at?: string
        committedAt?: string
        author?: FakePerson
        committer?: FakePerson
        files?: FakeFile[]
      },
    ): string => {
      const state = stateOf(kit.repoNamed(name))
      const tip = values.branch ? state.branches.get(values.branch) : undefined
      const parents = values.parents ?? (tip ? [tip] : [])
      for (const parent of parents) if (!state.commits.has(parent)) throw new Error(`no commit ${parent} in ${name}`)
      seq++
      const at = values.at ?? kit.iso(kit.now())
      const message = values.message ?? `Change ${seq}`
      const sha = sha1(`commit ${seq} ${parents.join(" ")} ${message} ${at}`)
      state.commits.set(sha, {
        sha,
        parents,
        message,
        at,
        committedAt: values.committedAt ?? at,
        author: values.author ?? OWNER,
        committer: values.committer ?? values.author ?? OWNER,
        files: values.files ?? [{ filename: `file-${seq}.txt`, status: "added", additions: 1 }],
        seq,
      })
      if (values.branch) state.branches.set(values.branch, sha)
      return sha
    },
    /** A branch at a commit or at another branch's tip; `fork` puts it in a fork owned by that account. */
    branch: (name: string, branch: string, from: string, options: { fork?: string; protected?: boolean } = {}) => {
      const state = stateOf(kit.repoNamed(name))
      const sha = resolve(state, from)
      if (!sha) throw new Error(`no ref ${from} in ${name}`)
      state.branches.set(options.fork ? `${options.fork}:${branch}` : branch, sha)
      if (options.protected) state.protectedBranches.add(branch)
      return sha
    },
    /** `git push --force`: the branch points at `sha`; the commits it left stay readable by SHA until `gc`. */
    forcePush: (name: string, branch: string, sha: string) => {
      const state = stateOf(kit.repoNamed(name))
      if (!state.branches.has(branch)) throw new Error(`no branch ${branch} in ${name}`)
      if (!state.commits.has(sha)) throw new Error(`no commit ${sha} in ${name}`)
      state.branches.set(branch, sha)
    },
    deleteBranch: (name: string, branch: string) => {
      stateOf(kit.repoNamed(name)).branches.delete(branch)
    },
    tag: (name: string, tag: string, from: string) => {
      const state = stateOf(kit.repoNamed(name))
      const sha = resolve(state, from)
      if (!sha) throw new Error(`no ref ${from} in ${name}`)
      state.tags.set(tag, sha)
      return sha
    },
    /** Git's garbage collection of a commit no branch or tag reaches any more, as after a force-push. */
    gc: (name: string, sha: string, options: { lost?: boolean } = {}) => {
      const state = stateOf(kit.repoNamed(name))
      const live = [...state.branches.values(), ...state.tags.values()]
      // `lost` drops a commit a branch still names as a parent, as a damaged or grafted history does.
      if (!options.lost && live.some((tip) => reach(state, tip).has(sha)))
        throw new Error(`${sha} is reachable; git keeps it`)
      state.gone.add(sha)
    },
    /** A pull request from `head` into `base` (the default branch); it is also an issue of the same number. */
    openPull: (
      name: string,
      values: {
        number: number
        head: string
        base?: string
        fork?: string
        title?: string
        body?: string | null
        user?: string | null
        draft?: boolean
        closes?: number[]
      },
    ) => {
      const repo = kit.repoNamed(name)
      const state = stateOf(repo)
      const at = kit.iso(kit.now())
      const title = values.title ?? `Pull request ${values.number}`
      const user = values.user === undefined ? repo.owner : values.user
      const issue = kit.addIssue(name, values.number, { title, body: values.body ?? null, user: userRow(user) }, true)
      const pull: FakePull = {
        number: values.number,
        id: repo.id * 100_000 + values.number,
        title,
        body: values.body ?? null,
        user,
        head: values.head,
        base: values.base ?? defaultBranch(repo),
        fork: values.fork,
        draft: values.draft ?? false,
        state: "open",
        created_at: at,
        updated_at: at,
        closed_at: null,
        merged_at: null,
        merge_commit_sha: null,
        merged_by: null,
        closes: values.closes ?? [],
        issue,
      }
      if (!headOf(state, pull)) throw new Error(`no branch ${values.head} in ${name}`)
      state.pulls.push(pull)
      return pull
    },
    /**
     * Merges as GitHub's three methods do (https://docs.github.com/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github):
     * a merge commit with two parents, one squashed commit, or each commit replayed onto the base with a new SHA.
     */
    mergePull: (name: string, number: number, method: MergeMethod, options: { deleteBranch?: boolean } = {}) => {
      const repo = kit.repoNamed(name)
      const state = stateOf(repo)
      const pull = state.pulls.find((one) => one.number === number)
      if (pull?.state !== "open") throw new Error(`no open pull request ${number} in ${name}`)
      const commits = pullCommits(state, pull)
      const headSha = headOf(state, pull) as string
      const at = kit.iso(kit.now())
      let tip = state.branches.get(pull.base) as string
      const landed: string[] = []
      const make = (values: { parents: string[]; message: string; files: FakeFile[]; author?: FakePerson }) => {
        tip = builders.commit(name, { ...values, at, committer: OWNER })
        landed.push(tip)
      }
      if (method === "merge")
        make({
          parents: [tip, headSha],
          message: `Merge pull request #${number} from ${pull.fork ?? repo.owner}/${pull.head}`,
          files: netFiles(commits),
        })
      else if (method === "squash")
        make({ parents: [tip], message: `${pull.title} (#${number})`, files: netFiles(commits) })
      else
        for (const commit of commits)
          make({ parents: [tip], message: commit.message, files: commit.files, author: commit.author })
      state.branches.set(pull.base, tip)
      Object.assign(pull, {
        state: "closed",
        merged_at: at,
        closed_at: at,
        updated_at: at,
        merge_commit_sha: tip,
        merged_by: repo.owner,
        merged: { commits: commits.map((commit) => commit.sha), headSha, landed },
      })
      Object.assign(pull.issue, {
        state: "closed",
        closed_at: at,
        updated_at: at,
        pull_request: { ...(pull.issue.pull_request as Row), merged_at: at },
      })
      if (options.deleteBranch) state.branches.delete(pull.fork ? `${pull.fork}:${pull.head}` : pull.head)
      return tip
    },
    /** Moves the pull request's `updated_at` to now, as an edit or a push does. */
    touchPull: (name: string, number: number) => {
      const pull = stateOf(kit.repoNamed(name)).pulls.find((one) => one.number === number)
      if (!pull) throw new Error(`no pull request ${number} in ${name}`)
      pull.updated_at = kit.iso(kit.now())
    },
    /**
     * A submitted review. It leaves the pull request's `updated_at` alone unless `touch` says otherwise: a sync must not
     * rely on a review moving it (cli-core RISK-2349).
     */
    review: (
      name: string,
      number: number,
      values: {
        state: "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED"
        body?: string
        user?: string | null
        touch?: boolean
      },
    ) => {
      const repo = kit.repoNamed(name)
      const state = stateOf(repo)
      const pull = state.pulls.find((one) => one.number === number)
      if (!pull) throw new Error(`no pull request ${number} in ${name}`)
      const id = ++nextId
      const page = `${webOf(repo)}/pull/${number}`
      const row = kit.sample("PullRequestReview", {
        id,
        node_id: `PRR_${id}`,
        user: userRow(values.user === undefined ? "octo-friend" : values.user),
        body: values.body ?? "",
        state: values.state,
        html_url: `${page}#pullrequestreview-${id}`,
        pull_request_url: `${apiOf(repo)}/pulls/${number}`,
        _links: {
          html: { href: `${page}#pullrequestreview-${id}` },
          pull_request: { href: `${apiOf(repo)}/pulls/${number}` },
        },
        submitted_at: kit.iso(kit.now()),
        commit_id: headOf(state, pull) ?? null,
        author_association: "COLLABORATOR",
      })
      delete row.body_html
      delete row.body_text
      state.reviews.push(row)
      if (values.touch) pull.updated_at = kit.iso(kit.now())
      return row
    },
    /** A comment on a line of the pull request's diff; without `review` it comes in a review of its own. */
    reviewComment: (
      name: string,
      number: number,
      values: { path: string; line?: number; body?: string; user?: string; review?: number; replyTo?: number },
    ) => {
      const repo = kit.repoNamed(name)
      const state = stateOf(repo)
      const pull = state.pulls.find((one) => one.number === number)
      if (!pull) throw new Error(`no pull request ${number} in ${name}`)
      const user = values.user ?? "octo-friend"
      const reviewId = values.review ?? (builders.review(name, number, { state: "COMMENTED", user }).id as number)
      const file = netFiles(pullCommits(state, pull)).find((one) => one.filename === values.path)
      if (!file) throw new Error(`pull request ${number} does not change ${values.path}`)
      const id = ++nextId
      const at = kit.iso(kit.now())
      const commitId = headOf(state, pull) as string
      const pullUrl = `${apiOf(repo)}/pulls/${number}`
      const html = `${webOf(repo)}/pull/${number}#discussion_r${id}`
      const row = kit.sample("PullRequestReviewComment", {
        url: `${apiOf(repo)}/pulls/comments/${id}`,
        id,
        node_id: `PRRC_${id}`,
        pull_request_review_id: reviewId,
        diff_hunk: (file.patch ?? patchOf(file)).split("\n").slice(0, 4).join("\n"),
        path: values.path,
        commit_id: commitId,
        original_commit_id: commitId,
        in_reply_to_id: values.replyTo,
        user: userRow(user),
        body: values.body ?? `Line comment ${id}`,
        created_at: at,
        updated_at: at,
        html_url: html,
        pull_request_url: pullUrl,
        author_association: "COLLABORATOR",
        _links: {
          self: { href: `${apiOf(repo)}/pulls/comments/${id}` },
          html: { href: html },
          pull_request: { href: pullUrl },
        },
        line: values.line ?? 1,
        original_line: values.line ?? 1,
        side: "RIGHT",
        subject_type: "line",
      })
      for (const field of [
        "in_reply_to_id",
        "body_html",
        "body_text",
        "start_line",
        "original_start_line",
        "start_side",
      ])
        if (field !== "in_reply_to_id" || values.replyTo === undefined) delete row[field]
      state.reviewComments.push(row)
      return row
    },
    /** A release of a tag; the tag is made at `target` (a branch or SHA) when it does not exist. */
    release: (
      name: string,
      values: { tag: string; target?: string; name?: string; body?: string; draft?: boolean; prerelease?: boolean },
    ) => {
      const repo = kit.repoNamed(name)
      const state = stateOf(repo)
      const target = values.target ?? defaultBranch(repo)
      if (!values.draft && !state.tags.has(values.tag)) builders.tag(name, values.tag, target)
      const id = ++nextId
      const at = kit.iso(kit.now())
      const row = kit.sample("Release", {
        url: `${apiOf(repo)}/releases/${id}`,
        html_url: `${webOf(repo)}/releases/tag/${values.tag}`,
        assets_url: `${apiOf(repo)}/releases/${id}/assets`,
        upload_url: `https://uploads.github.com/repos/${fullName(repo)}/releases/${id}/assets{?name,label}`,
        tarball_url: `${apiOf(repo)}/tarball/${values.tag}`,
        zipball_url: `${apiOf(repo)}/zipball/${values.tag}`,
        id,
        node_id: `RE_${id}`,
        tag_name: values.tag,
        target_commitish: target,
        name: values.name ?? values.tag,
        body: values.body ?? `Release ${values.tag}`,
        draft: values.draft ?? false,
        prerelease: values.prerelease ?? false,
        immutable: false,
        created_at: at,
        published_at: values.draft ? null : at,
        updated_at: at,
        author: userRow(repo.owner),
        assets: [],
      })
      for (const field of ["body_html", "body_text", "mentions_count", "discussion_url", "reactions"]) delete row[field]
      state.releases.push(row)
      return row
    },
    /** The issues a pull request will close when merged, as GraphQL `closingIssuesReferences` lists them. */
    closes: (name: string, number: number, issues: number[]) => {
      const pull = stateOf(kit.repoNamed(name)).pulls.find((one) => one.number === number)
      if (!pull) throw new Error(`no pull request ${number} in ${name}`)
      pull.closes = issues
    },
  }

  const graphql = graphqlFake(
    kit,
    (repo): FakePullRows[] => {
      const state = stateOf(repo)
      return state.pulls.map((pull) => {
        const [url, issueUrl] = [`${apiOf(repo)}/pulls/${pull.number}`, `${apiOf(repo)}/issues/${pull.number}`]
        const commits = pullCommits(state, pull)
        const files = netFiles(commits).slice(0, 3000)
        return {
          row: pullRow(repo, pull, false),
          files: files.map((file) => diffRow(repo, headOf(state, pull) as string, file)),
          commits: commits.slice(0, 250).map((commit) => commitRow(repo, commit)),
          reviews: state.reviews.filter((row) => row.pull_request_url === url).sort(byDate("submitted_at")),
          lineComments: state.reviewComments.filter((row) => row.pull_request_url === url).sort(byId),
          comments: repo.comments.filter((row) => row.issue_url === issueUrl).sort(byId),
          closes: pull.closes.map((issue) => repo.issues.find((row) => row.number === issue) as Row),
        }
      })
    },
    (field) => kit.denied(`graphql:${field}`),
    (repo) => ({ commits: stateOf(repo).commits, head: stateOf(repo).branches.get(defaultBranch(repo)) }),
  )

  const faults = {
    /** A pull request deleted outright, with its issue, reviews and line comments (GitHub Support can do it). */
    removePull: (name: string, number: number) => {
      const repo = kit.repoNamed(name)
      const state = stateOf(repo)
      const url = `${apiOf(repo)}/pulls/${number}`
      state.pulls = state.pulls.filter((one) => one.number !== number)
      state.reviews = state.reviews.filter((one) => one.pull_request_url !== url)
      state.reviewComments = state.reviewComments.filter((one) => one.pull_request_url !== url)
      repo.issues = repo.issues.filter((one) => one.number !== number)
    },
    /**
     * Lists `name`'s pull requests by creation in pages of `size`, standing in for a list longer than GitHub's 100, and
     * deletes `number` right after page `page` is read: the next page by offset then skips a row that still exists.
     */
    removeDuringIds: (name: string, number: number, page: number, size: number) => {
      duringIds = { name, number, page, size }
    },
  }

  return { answers, builders: { ...builders, ...faults }, graphql, stateOf, reach, chronological, defaultBranch }
}
