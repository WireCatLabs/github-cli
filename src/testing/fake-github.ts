import { createHash } from "node:crypto"
import { type FakeAnswer, type FakeCall, fakeApi, sampleOf } from "@wirecat/cli-base/codegen"
import { manifestBaseUrl } from "@wirecat/cli-core"
import { API } from "../config.js"
import { definitions } from "../generated/definitions.js"
import { codeFake } from "./fake-github-code.js"
import { projectsFake } from "./fake-github-projects.js"
import { summariesFake } from "./fake-github-summaries.js"

/** The token the fake takes; never a real one (WC-TEST-2). */
export const FAKE_TOKEN = "github_pat_fake0token"

type Row = Record<string, unknown>

/** A record as GitHub's description shapes the answer, every field present, with the test's values on top. */
const samples = new Map<string, Row>()
const sample = (schema: string, values: Row): Row => {
  let base = samples.get(schema)
  if (!base) {
    const body = sampleOf({ type: "ref", ref: schema }, definitions)
    base = (Array.isArray(body) ? body[0] : body) as Row
    samples.set(schema, base)
  }
  return { ...structuredClone(base), ...values }
}

const iso = (ms: number) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, "Z")

export interface FakeRepo {
  id: number
  owner: string
  name: string
  issues: Row[]
  comments: Row[]
  labels: Row[]
  milestones: Row[]
  assignees: Row[]
  readme?: Row
  branch?: string
  /**
   * GitHub's answer for this repository instead of its rows: 404 when it is gone, 403 out of the token's reach, 301
   * renamed or moved, 410 its issues turned off (the issues list alone).
   */
  refuses?: 301 | 403 | 404 | 410
  /** Its owner is a person, not an organization. */
  personal?: boolean
}

/**
 * A synthetic GitHub with one user, built from the answers GitHub's REST description gives: every row is the
 * description's sample of its schema with a few fields set. It answers as https://docs.github.com/en/rest describes:
 * `Link` paging, `since` on `updated_at`, an `ETag` that a matching `If-None-Match` turns into a 304, the rate-limit
 * headers, and 403/404 for a repository out of reach. Its clock is the test's.
 */
export const fakeGitHub = (options: { token?: string; now?: () => number; rateLimit?: number } = {}) => {
  let clock = options.now ?? (() => Date.parse("2026-11-20T10:00:00Z"))
  let remaining = options.rateLimit ?? 5000
  const user = sample("UsersGetAuthenticatedResponse", { id: 9001, login: "octo-owner", name: "Octo Owner" })
  const repos: FakeRepo[] = []

  const headers = (body: unknown): Record<string, string> => ({
    date: new Date(clock()).toUTCString(),
    etag: `"${createHash("sha256").update(JSON.stringify(body)).digest("hex").slice(0, 32)}"`,
    "x-ratelimit-limit": "5000",
    "x-ratelimit-remaining": String(remaining),
    "x-ratelimit-used": String(5000 - remaining),
    "x-ratelimit-reset": String(Math.floor(clock() / 1000) + 3600),
    "x-ratelimit-resource": "core",
  })

  const spent = (): FakeAnswer => ({
    status: 403,
    body: { message: `API rate limit exceeded for user ID ${user.id}.`, documentation_url: "https://docs.github.com" },
    headers: headers(null),
  })

  const answer = (call: FakeCall, body: unknown, extra: Record<string, string> = {}): FakeAnswer => {
    if (remaining <= 0) return spent()
    const fresh = headers(body)
    if (call.headers.get("if-none-match") === fresh.etag) return { status: 304, headers: { ...fresh, ...extra } }
    remaining--
    return { body, headers: { ...headers(body), ...extra } }
  }

  const repoOf = (call: FakeCall) =>
    repos.find(
      (repo) => `${repo.owner}/${repo.name}`.toLowerCase() === `${call.path.owner}/${call.path.repo}`.toLowerCase(),
    )

  const longTokensForbidden = new Set<string>()
  /**
   * An organization whose token policy refuses this token's lifetime, in GitHub's words for it: every call on its
   * resources answers 403
   * (https://docs.github.com/en/organizations/managing-programmatic-access-to-your-organization/setting-a-personal-access-token-policy-for-your-organization).
   */
  const lifetimeRefused = (owner: string | undefined): FakeAnswer | undefined =>
    owner && longTokensForbidden.has(owner.toLowerCase())
      ? {
          status: 403,
          body: {
            message:
              `The '${owner}' organization forbids access via a fine-grained personal access tokens if the token's ` +
              "lifetime is greater than 366 days. Please adjust your token's lifetime at the following URL: " +
              "https://github.com/settings/personal-access-tokens/4242",
            documentation_url: "https://docs.github.com/rest",
          },
          headers: headers(null),
        }
      : undefined

  // A spent limit answers first, as GitHub counts it before it looks at the repository.
  const refused = (repo: FakeRepo | undefined, issues = false): FakeAnswer | undefined => {
    if (remaining <= 0) return spent()
    const policy = lifetimeRefused(repo?.owner)
    if (policy) return policy
    if (!repo || repo.refuses === 404)
      return { status: 404, body: { message: "Not Found", documentation_url: "https://docs.github.com/rest" } }
    if (repo.refuses === 403)
      return {
        status: 403,
        body: { message: "Resource not accessible by personal access token" },
        headers: { ...headers(null), "x-accepted-github-permissions": "issues=read" },
      }
    // https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api#follow-redirects
    if (repo.refuses === 301) {
      const moved = `https://api.github.com/repositories/${repo.id}`
      return {
        status: 301,
        body: { message: "Moved Permanently", url: moved, documentation_url: "https://docs.github.com/rest" },
        headers: { location: moved },
      }
    }
    if (repo.refuses === 410 && issues) return { status: 410, body: { message: "Issues are disabled for this repo" } }
    return undefined
  }

  /** GitHub's `Link` header for one page of `total` rows: `next` and `last` while more follow. */
  const links = (call: FakeCall, total: number, perPage: number, page: number): Record<string, string> => {
    if (page * perPage >= total) return {}
    const link = new URL(call.url)
    link.searchParams.set("page", String(page + 1))
    const next = `<${link}>; rel="next"`
    link.searchParams.set("page", String(Math.ceil(total / perPage)))
    return { link: `${next}, <${link}>; rel="last"` }
  }

  /** One page of `rows`, by `per_page` (30 when absent; GitHub takes more than 100 as 100) and `page`. */
  const paged = (call: FakeCall, rows: Row[]) => {
    const perPage = Math.min(Number(call.query.per_page ?? 30), 100)
    const page = Number(call.query.page ?? 1)
    return answer(call, rows.slice((page - 1) * perPage, page * perPage), links(call, rows.length, perPage, page))
  }

  /**
   * Rows changed since `since`, in the order asked. Unsorted, GitHub lists issues newest first and a repository's
   * comments by ascending id (https://docs.github.com/en/rest/issues/comments#list-issue-comments-for-a-repository).
   * Sorted, issues go `desc` unless asked otherwise (https://docs.github.com/en/rest/issues/issues#list-repository-issues).
   */
  const since = (call: FakeCall, rows: Row[], unsorted: "newest" | "id" = "newest") => {
    const from = call.query.since ? Date.parse(String(call.query.since)) : Number.NEGATIVE_INFINITY
    const kept = rows.filter((row) => Date.parse(String(row.updated_at)) >= from)
    const byUpdate = call.query.sort === "updated"
    const sorted = byUpdate
      ? [...kept].sort((a, b) => Date.parse(String(a.updated_at)) - Date.parse(String(b.updated_at)))
      : unsorted === "id"
        ? [...kept].sort((a, b) => Number(a.id) - Number(b.id))
        : [...kept].sort((a, b) => Date.parse(String(b.created_at)) - Date.parse(String(a.created_at)))
    const direction = call.query.direction ?? (unsorted === "newest" ? "desc" : undefined)
    if (byUpdate && direction === undefined)
      throw new Error("GitHub documents no default direction for this list: the call must name one")
    return direction === "desc" && byUpdate ? sorted.reverse() : sorted
  }

  const listing =
    (rows: (repo: FakeRepo) => Row[], filter = (_call: FakeCall, all: Row[]) => all, issues = false) =>
    (call: FakeCall) => {
      const repo = repoOf(call)
      return refused(repo, issues) ?? paged(call, filter(call, rows(repo as FakeRepo)))
    }

  const repoNamed = (name: string) => {
    const repo = repos.find((one) => `${one.owner}/${one.name}` === name)
    if (!repo) throw new Error(`the fake has no repository ${name}`)
    return repo
  }

  /** An issue, or with `pull` a pull request as the issues list returns it. */
  const addIssue = (name: string, number: number, values: Row = {}, pull = false) => {
    const repo = repoNamed(name)
    const at = iso(clock())
    const people = ((values.assignees ?? []) as Row[]).map((one) => sample("SimpleUser", one))
    const milestone = values.milestone ? sample("Milestone", values.milestone as Row) : null
    const row = sample("Issue", {
      id: repo.id * 1000 + number,
      number,
      title: `Issue ${number}`,
      body: `Text of issue ${number}`,
      state: "open",
      state_reason: null,
      user: sample("SimpleUser", { id: 9001, login: "octo-owner" }),
      labels: [],
      created_at: at,
      updated_at: at,
      closed_at: null,
      html_url: `https://github.com/${name}/${pull ? "pull" : "issues"}/${number}`,
      url: `https://api.github.com/repos/${name}/issues/${number}`,
      repository_url: `https://api.github.com/repos/${name}`,
      ...values,
      assignees: people,
      assignee: people[0] ?? null,
      ...(values.user ? { user: sample("SimpleUser", values.user as Row) } : {}),
      milestone,
    })
    if (!pull) delete row.pull_request
    else {
      const page = `https://github.com/${name}/pull/${number}`
      row.pull_request = {
        url: `https://api.github.com/repos/${name}/pulls/${number}`,
        html_url: page,
        diff_url: `${page}.diff`,
        patch_url: `${page}.patch`,
        merged_at: null,
      }
    }
    repo.issues.push(row)
    return row
  }

  const token = options.token ?? FAKE_TOKEN
  const code = codeFake({
    now: () => clock(),
    iso,
    sample,
    answer,
    paged,
    links,
    refused,
    repoOf,
    repoNamed,
    addIssue,
    token,
    denied: (operation) => denied.has(operation),
    record: (call, refusal) => {
      fake.calls.push(call)
      if (refusal) fake.refusals.push(refusal)
    },
  })

  /** GitHub's activity list of each repository, oldest first: here only its force pushes. */
  const activities = new Map<FakeRepo, Row[]>()

  const summaries = summariesFake(
    {
      now: () => clock(),
      token,
      record: (call, refusal) => {
        fake.calls.push(call)
        if (refusal) fake.refusals.push(refusal)
      },
    },
    () => repos,
    code,
    () => String(user.login),
  )

  const denied = new Set<string>()
  /** A fine-grained token without the permission an operation needs, as GitHub answers it (`denyOperation`). */
  const deniable = (answers: Record<string, (call: FakeCall) => FakeAnswer>) =>
    Object.fromEntries(
      Object.entries(answers).map(([operation, answerOf]) => [
        operation,
        (call: FakeCall): FakeAnswer =>
          denied.has(operation)
            ? {
                status: 403,
                body: {
                  message: "Resource not accessible by personal access token",
                  documentation_url:
                    "https://docs.github.com/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens",
                },
                headers: { ...headers(null), "x-accepted-github-permissions": "pull_requests=read" },
              }
            : answerOf(call),
      ]),
    )

  const projects = projectsFake({
    now: () => clock(),
    iso,
    sample,
    answer,
    repoNamed,
    token,
    record: (call, refusal) => {
      fake.calls.push(call)
      if (refusal) fake.refusals.push(refusal)
    },
  })

  const notFound = (): FakeAnswer => ({
    status: 404,
    body: { message: "Not Found", documentation_url: "https://docs.github.com/rest" },
  })

  /** The sign-in may open issues and comment, but has no push or triage access: labels and assignees are dropped. */
  let pushAccess = true
  /** A read-only token: every write is a 403 that names the permission it lacks. */
  let issuesReadOnly = false

  /** Issues transferred to another repository: GitHub answers their old address with 301 (`issues/get`'s description). */
  const transferred = new Map<string, string>()

  const movedAway = (call: FakeCall): FakeAnswer | undefined => {
    const to = transferred.get(`${call.path.owner}/${call.path.repo}#${call.path.issue_number}`.toLowerCase())
    return to
      ? {
          status: 301,
          body: { message: "Moved Permanently", url: to, documentation_url: "https://docs.github.com/rest" },
          headers: { location: to },
        }
      : undefined
  }

  const writeRefused = (repo: FakeRepo | undefined, call?: FakeCall): FakeAnswer | undefined =>
    (call && movedAway(call)) ??
    refused(repo, true) ??
    (issuesReadOnly
      ? {
          status: 403,
          body: {
            message: "Resource not accessible by personal access token",
            documentation_url: "https://docs.github.com/rest/issues/issues#update-an-issue",
          },
          headers: { ...headers(null), "x-accepted-github-permissions": "issues=write" },
        }
      : undefined)

  // GitHub makes a label it does not know; the writer only sends names from the copy, so the fake refuses one.
  const labelsNamed = (repo: FakeRepo, names: unknown): Row[] =>
    ((names ?? []) as string[]).map((name) => {
      const found = repo.labels.find((one) => String(one.name).toLowerCase() === name.toLowerCase())
      if (!found) throw new Error(`the fake has no label ${name} in ${repo.name}`)
      return { id: found.id, name: found.name }
    })

  const assigneesNamed = (repo: FakeRepo, logins: unknown): Row[] =>
    ((logins ?? []) as string[]).flatMap((login) =>
      repo.assignees.filter((one) => String(one.login).toLowerCase() === login.toLowerCase()),
    )

  const fake = fakeApi({
    operations: API.manifest.operations,
    definitions,
    baseUrl: manifestBaseUrl(API.manifest),
    security: API.manifest.security,
    securitySchemes: API.manifest.securitySchemes,
    token,
    answers: {
      ...deniable(code.answers),
      ...projects.answers,
      "users/get-authenticated": (call) => answer(call, user),
      // Only organizations answer here; a user's name is a 404, as on GitHub.
      "repos/list-for-org": (call) => {
        const org = String(call.path.org).toLowerCase()
        const owned = repos.filter((repo) => repo.owner.toLowerCase() === org)
        if (!owned.length && !longTokensForbidden.has(org))
          return { status: 404, body: { message: "Not Found", documentation_url: "https://docs.github.com/rest" } }
        return (
          lifetimeRefused(String(call.path.org)) ??
          paged(
            call,
            owned.map((repo) =>
              sample("MinimalRepository", {
                id: repo.id,
                name: repo.name,
                full_name: `${repo.owner}/${repo.name}`,
              }),
            ),
          )
        )
      },
      "repos/get": (call) => {
        const repo = repoOf(call)
        return (
          refused(repo) ??
          answer(
            call,
            sample("FullRepository", {
              id: repo?.id,
              name: repo?.name,
              full_name: `${repo?.owner}/${repo?.name}`,
              owner: sample("SimpleUser", { login: repo?.owner, type: repo?.personal ? "User" : "Organization" }),
              archived: false,
              created_at: "2026-01-05T09:00:00Z",
              updated_at: "2026-01-05T09:00:00Z",
              html_url: `https://github.com/${repo?.owner}/${repo?.name}`,
              description: `The ${repo?.name} repository`,
              topics: ["synthetic", "fixture"],
              default_branch: repo?.branch ?? "main",
              homepage: null,
              language: "TypeScript",
              visibility: "private",
            }),
          )
        )
      },
      // https://docs.github.com/rest/repos/repos#list-repository-activities: newest first unless `direction=asc`,
      // paged by the cursor in `after` that the `Link` header's next page carries (read live, 2026-12-06).
      "repos/list-activities": (call) => {
        const repo = repoOf(call)
        const refusal = refused(repo)
        if (refusal) return refusal
        for (const name of ["before", "ref", "actor", "time_period"])
          if (call.query[name] !== undefined) throw new Error(`the GitHub fake does not model list-activities ${name}`)
        const type = call.query.activity_type
        const rows = (activities.get(repo as FakeRepo) ?? []).filter((row) => !type || row.activity_type === type)
        const ordered = call.query.direction === "asc" ? rows : [...rows].reverse()
        const perPage = Math.min(Number(call.query.per_page ?? 30), 100)
        const start = call.query.after ? Number(Buffer.from(String(call.query.after), "base64url").toString()) : 0
        const link = new URL(call.url)
        link.searchParams.set("after", Buffer.from(String(start + perPage)).toString("base64url"))
        const more = start + perPage < ordered.length
        return answer(call, ordered.slice(start, start + perPage), more ? { link: `<${link}>; rel="next"` } : {})
      },
      "repos/get-readme": (call) => {
        const repo = repoOf(call)
        return refused(repo) ?? (repo?.readme ? answer(call, repo.readme) : (refused(undefined) as FakeAnswer))
      },
      "issues/list-for-repo": listing(
        (repo) => repo.issues,
        (call, rows) => {
          const state = call.query.state ?? "open"
          return since(
            call,
            rows.filter((row) => state === "all" || row.state === state),
          )
        },
        true,
      ),
      "issues/list-comments-for-repo": listing(
        (repo) => repo.comments,
        (call, rows) => since(call, rows, "id"),
      ),
      "issues/list-labels-for-repo": listing((repo) => repo.labels),
      "issues/get-label": (call) => {
        const repo = repoOf(call)
        const name = String(call.path.name).toLowerCase()
        const label = repo?.labels.find((one) => String(one.name).toLowerCase() === name)
        return refused(repo) ?? (label ? answer(call, label) : notFound())
      },
      "issues/list-milestones": listing(
        (repo) => repo.milestones,
        (call, rows) => rows.filter((row) => (call.query.state ?? "open") === "all" || row.state === call.query.state),
      ),
      "issues/list-assignees": listing((repo) => repo.assignees),
      "issues/get": (call) => {
        const repo = repoOf(call)
        const issue = repo?.issues.find((one) => String(one.number) === String(call.path.issue_number))
        return movedAway(call) ?? refused(repo, true) ?? (issue ? answer(call, issue) : notFound())
      },
      "issues/create": (call) => {
        const repo = repoOf(call)
        const refusal = writeRefused(repo)
        if (refusal) return refusal
        const sent = call.body as Row
        const number = Math.max(0, ...(repo as FakeRepo).issues.map((one) => Number(one.number))) + 1
        const row = addIssue(`${repo?.owner}/${repo?.name}`, number, {
          title: String(sent.title),
          body: (sent.body as string | undefined) ?? null,
          user: sample("SimpleUser", { id: user.id, login: user.login }),
          labels: pushAccess ? labelsNamed(repo as FakeRepo, sent.labels) : [],
          assignees: pushAccess ? assigneesNamed(repo as FakeRepo, sent.assignees) : [],
        })
        return { ...answer(call, row), status: 201 }
      },
      "issues/update": (call) => {
        const repo = repoOf(call)
        const refusal = writeRefused(repo, call)
        if (refusal) return refusal
        const issue = repo?.issues.find((one) => String(one.number) === String(call.path.issue_number))
        if (!issue) return notFound()
        const sent = call.body as Row
        const changes: Row = {}
        if (sent.title !== undefined) changes.title = sent.title
        if (sent.body !== undefined) changes.body = sent.body
        // "Ignored unless state is changed": https://docs.github.com/en/rest/issues/issues#update-an-issue
        if (sent.state !== undefined && sent.state !== issue.state) {
          changes.state = sent.state
          changes.state_reason = sent.state === "open" ? "reopened" : (sent.state_reason ?? "completed")
          changes.closed_at = sent.state === "open" ? null : iso(clock())
        }
        // Without push access GitHub drops label and assignee changes silently (the same page).
        if (pushAccess && sent.labels !== undefined) changes.labels = labelsNamed(repo as FakeRepo, sent.labels)
        if (pushAccess && sent.assignees !== undefined) {
          const people = assigneesNamed(repo as FakeRepo, sent.assignees)
          changes.assignees = people
          changes.assignee = people[0] ?? null
        }
        // A pull request is an issue too: its state follows, and a merged one keeps its own.
        const pull = issue.pull_request
          ? code.stateOf(repo as FakeRepo).pulls.find((one) => one.number === issue.number)
          : undefined
        if (pull?.merged_at && changes.state !== undefined)
          return { status: 422, body: { message: "Validation Failed", errors: [{ field: "state", code: "invalid" }] } }
        Object.assign(issue, changes, { updated_at: iso(clock()) })
        if (pull && changes.state !== undefined)
          Object.assign(pull, { state: changes.state, closed_at: changes.closed_at, updated_at: iso(clock()) })
        return answer(call, issue)
      },
      // https://docs.github.com/en/rest/pulls/comments#create-a-reply-for-a-review-comment: "replies to replies are
      // not supported", so only a thread's first comment takes one.
      "pulls/create-reply-for-review-comment": (call) => {
        const repo = repoOf(call)
        const refusal = writeRefused(repo)
        if (refusal) return refusal
        const number = Number(call.path.pull_number)
        const state = code.stateOf(repo as FakeRepo)
        const start = state.reviewComments.find(
          (one) =>
            String(one.id) === String(call.path.comment_id) &&
            String(one.pull_request_url).endsWith(`/pulls/${number}`) &&
            one.in_reply_to_id === undefined,
        )
        if (!start) return notFound()
        const row = code.builders.reviewComment(`${repo?.owner}/${repo?.name}`, number, {
          path: String(start.path),
          line: Number(start.line),
          body: String((call.body as Row).body),
          user: String(user.login),
          review: Number(start.pull_request_review_id),
          replyTo: Number(start.id),
        })
        return { ...answer(call, row), status: 201 }
      },
      "issues/create-comment": (call) => {
        const repo = repoOf(call)
        const refusal = writeRefused(repo, call)
        if (refusal) return refusal
        const name = `${repo?.owner}/${repo?.name}`
        const number = Number(call.path.issue_number)
        if (!repo?.issues.some((one) => one.number === number)) return notFound()
        const id = 70_000 + repo.comments.length
        const at = iso(clock())
        const row = sample("IssueComment", {
          id,
          body: String((call.body as Row).body),
          user: sample("SimpleUser", { id: user.id, login: user.login }),
          created_at: at,
          updated_at: at,
          html_url: `https://github.com/${name}/issues/${number}#issuecomment-${id}`,
          issue_url: `https://api.github.com/repos/${name}/issues/${number}`,
        })
        repo.comments.push(row)
        return { ...answer(call, row), status: 201 }
      },
    },
  })

  let secondary = { calls: 0, retryAfter: 60, status: 403 }
  let graphqlDown = 0

  /**
   * GitHub's REST fake with GraphQL and the secondary rate limit in front of it: a limit GitHub applies to a burst of
   * calls, answered with 403 or 429, `retry-after` and this message:
   * https://docs.github.com/rest/using-the-rest-api/rate-limits-for-the-rest-api#about-secondary-rate-limits
   */
  const fetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const request = new Request(input, init)
    const url = new URL(request.url)
    if (graphqlDown > 0 && url.origin === "https://api.github.com" && url.pathname === "/graphql") {
      graphqlDown--
      fake.calls.push({
        method: request.method,
        url,
        operation: "graphql",
        path: {},
        query: {},
        headers: request.headers,
      })
      // GitHub ends a query at its 10 s limit with a 502 (https://docs.github.com/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api#timeouts).
      return new Response(JSON.stringify({ message: "Server Error" }), {
        status: 502,
        headers: { "content-type": "application/json" },
      })
    }
    if (secondary.calls > 0 && url.origin === "https://api.github.com") {
      secondary.calls--
      fake.calls.push({ method: request.method, url, path: {}, query: {}, headers: request.headers })
      const body = {
        message:
          "You have exceeded a secondary rate limit. Please wait a few minutes before you try again. If you reach out " +
          "to GitHub Support for help, please include the request ID.",
        documentation_url:
          "https://docs.github.com/rest/using-the-rest-api/rate-limits-for-the-rest-api#about-secondary-rate-limits",
      }
      return new Response(JSON.stringify(body), {
        status: secondary.status,
        headers: { "content-type": "application/json", ...headers(null), "retry-after": String(secondary.retryAfter) },
      })
    }
    return (
      (await projects.graphql(request.clone())) ??
      (await summaries.graphql(request.clone())) ??
      (await code.graphql(request.clone())) ??
      fake.fetch(request)
    )
  }

  return {
    ...fake,
    fetch,
    ...code.builders,
    ...projects.builders,
    /** `git push --force`, as the code fake's, and the entry GitHub's activity list keeps of it. */
    forcePush: (name: string, branch: string, sha: string, actor = "octo-owner") => {
      const repo = repoNamed(name)
      const before = code.stateOf(repo).branches.get(branch)
      code.builders.forcePush(name, branch, sha)
      const id = 80_000 + (activities.get(repo)?.length ?? 0)
      const row = sample("Activity", {
        id,
        node_id: `RA_${id}`,
        before,
        after: sha,
        ref: `refs/heads/${branch}`,
        timestamp: iso(clock()),
        activity_type: "force_push",
        actor: sample("SimpleUser", { login: actor }),
      })
      activities.set(repo, [...(activities.get(repo) ?? []), row])
    },
    /** The combined state of the checks on a commit, as `statusCheckRollup` answers it. */
    setChecks: (name: string, sha: string, state: "SUCCESS" | "FAILURE" | "ERROR" | "PENDING") =>
      summaries.setChecks(repoNamed(name), sha, state),
    /** Every call of `operation` answers 403 from now on, as for a token without the permission it needs. */
    denyOperation: (operation: string) => {
      if (!(operation in code.answers) && !operation.startsWith("graphql:"))
        throw new Error(`the code fake has no operation ${operation}`)
      denied.add(operation)
    },
    /** The organization's token policy refuses this token's lifetime from now on: every call on its resources is a 403. */
    forbidLongTokens: (owner: string) => {
      longTokensForbidden.add(owner.toLowerCase())
    },
    /** The next `calls` calls meet GitHub's secondary rate limit. */
    /** The next `calls` GraphQL queries end at GitHub's time limit, a 502. */
    graphqlTimesOut: (calls: number) => {
      graphqlDown = calls
    },
    secondaryLimit: (calls: number, retryAfter = 60, status: 403 | 429 = 403) => {
      secondary = { calls, retryAfter, status }
    },
    /** From now on the sign-in has no push or triage access: GitHub drops label and assignee changes silently. */
    withoutPushAccess: () => {
      pushAccess = false
    },
    /** From now on the token is read-only for issues: every issue write is a 403. */
    /** The issue now lives in `to` (`owner/name#number`); its old address answers 301 to the new one. */
    transferIssue: (from: string, to: string) => {
      const [name, number] = to.split("#")
      transferred.set(from.toLowerCase(), `https://api.github.com/repos/${name}/issues/${number}`)
    },
    issuesReadOnly: () => {
      issuesReadOnly = true
    },
    user,
    repos,
    setClock: (next: () => number) => {
      clock = next
    },
    setRateLimit: (left: number) => {
      remaining = left
    },
    addRepo: (owner: string, name: string, id: number): FakeRepo => {
      const repo: FakeRepo = { id, owner, name, issues: [], comments: [], labels: [], milestones: [], assignees: [] }
      repos.push(repo)
      return repo
    },
    addIssue,
    addComment: (name: string, number: number, id: number, values: Row = {}) => {
      const repo = repoNamed(name)
      const pull = repo.issues.some((issue) => issue.number === number && issue.pull_request)
      const at = iso(clock())
      const row = sample("IssueComment", {
        id,
        body: `Comment ${id}`,
        user: sample("SimpleUser", { id: 9002, login: "octo-friend" }),
        created_at: at,
        updated_at: at,
        html_url: `https://github.com/${name}/${pull ? "pull" : "issues"}/${number}#issuecomment-${id}`,
        issue_url: `https://api.github.com/repos/${name}/issues/${number}`,
        ...values,
      })
      repo.comments.push(row)
      return row
    },
    addLabel: (name: string, id: number, label: string) =>
      repoNamed(name).labels.push(sample("Label", { id, name: label })),
    addMilestone: (name: string, id: number, number: number, values: Row = {}) =>
      repoNamed(name).milestones.push(
        sample("Milestone", {
          id,
          number,
          title: `Milestone ${number}`,
          state: "open",
          due_on: null,
          closed_at: null,
          created_at: iso(clock()),
          updated_at: iso(clock()),
          ...values,
        }),
      ),
    addAssignee: (name: string, id: number, login: string) =>
      repoNamed(name).assignees.push(sample("SimpleUser", { id, login })),
    /** The README GitHub answers for the repository's default branch; `undefined` takes it away. */
    setReadme: (name: string, readme?: { text: string; path?: string; branch?: string }) => {
      const repo = repoNamed(name)
      if (!readme) {
        delete repo.readme
        return
      }
      const path = readme.path ?? "README.md"
      const branch = readme.branch ?? repo.branch ?? "main"
      repo.branch = branch
      const sha = createHash("sha1")
        .update(`blob ${Buffer.byteLength(readme.text)}\0${readme.text}`)
        .digest("hex")
      repo.readme = sample("ContentFile", {
        type: "file",
        encoding: "base64",
        size: Buffer.byteLength(readme.text),
        name: path.slice(path.lastIndexOf("/") + 1),
        path,
        content: Buffer.from(readme.text).toString("base64"),
        sha,
        url: `https://api.github.com/repos/${name}/contents/${path}?ref=${branch}`,
        html_url: `https://github.com/${name}/blob/${branch}/${path}`,
        download_url: `https://raw.githubusercontent.com/${name}/${branch}/${path}?token=FAKETOKEN`,
      })
    },
    /** Changes a row on GitHub's side: it gets GitHub's time now as `updated_at`. */
    touch: (row: Row, values: Row = {}) => Object.assign(row, values, { updated_at: iso(clock()) }),
    /** Deletes an issue outright, as a repository admin can. */
    removeIssue: (name: string, number: number) => {
      const repo = repoNamed(name)
      repo.issues = repo.issues.filter((issue) => issue.number !== number)
    },
  }
}

export type FakeGitHub = ReturnType<typeof fakeGitHub>
