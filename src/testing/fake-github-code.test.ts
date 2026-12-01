import { afterEach, describe, expect, it } from "vitest"
import { githubFailure } from "../github/http.js"
import { FAKE_TOKEN, type FakeGitHub, fakeGitHub } from "./fake-github.js"

type Row = Record<string, unknown>

const fakes: FakeGitHub[] = []

afterEach(() => {
  // A test that expects a refusal takes it out of `refusals`; any other one is a call GitHub would refuse.
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

const APP = "octo-org/app"

/** A repository with three commits on main, each an hour apart on the test's clock. */
const codeRepo = () => {
  const github = fakeGitHub()
  fakes.push(github)
  github.addRepo("octo-org", "app", 101)
  let now = Date.parse("2026-11-01T09:00:00Z")
  github.setClock(() => now)
  const later = (hours = 1) => {
    now += hours * 3_600_000
  }
  const main = [1, 2, 3].map((n) => {
    later()
    return github.commit(APP, { branch: "main", message: `Main ${n}`, files: [{ filename: `main-${n}.ts` }] })
  })
  return { github, later, main }
}

const call = async (github: FakeGitHub, path: string, headers: Record<string, string> = {}) => {
  const response = await github.fetch(`https://api.github.com${path}`, {
    headers: { authorization: `Bearer ${FAKE_TOKEN}`, ...headers },
  })
  const text = await response.text()
  return { status: response.status, headers: response.headers, body: (text ? JSON.parse(text) : undefined) as never }
}

const rows = async (github: FakeGitHub, path: string) => (await call(github, path)).body as Row[]

const graphql = (github: FakeGitHub, query: string, variables: Row, token: string | null = FAKE_TOKEN) =>
  github
    .fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ query, variables }),
    })
    .then(async (response) => ({ status: response.status, body: (await response.json()) as Row }))

/** A branch off main with `count` commits, and a pull request of it. */
const pullOf = (made: ReturnType<typeof codeRepo>, number: number, count = 2) => {
  const { github, later, main } = made
  github.branch(APP, `topic-${number}`, main.at(-1) as string)
  const commits = Array.from({ length: count }, (_, n) => {
    later()
    return github.commit(APP, {
      branch: `topic-${number}`,
      message: `Topic ${number}.${n + 1}`,
      files: [{ filename: `topic-${number}-${n + 1}.ts`, additions: 2, deletions: 1 }],
    })
  })
  github.openPull(APP, { number, head: `topic-${number}`, title: `Topic ${number}` })
  return commits
}

describe("what GitHub refuses, the fake refuses", () => {
  it("refuses `since` on the pull request list, a per_page that is no number, and a call with no sign-in", async () => {
    const { github } = codeRepo()
    expect((await call(github, `/repos/${APP}/pulls?state=all&since=2026-11-01T00:00:00Z`)).status).toBe(400)
    expect((await call(github, `/repos/${APP}/commits?per_page=many`)).status).toBe(400)
    const unsigned = await github.fetch(`https://api.github.com/repos/${APP}/commits`)
    expect(unsigned.status).toBe(401)
    expect(github.refusals.splice(0)).toEqual([
      'pulls/list: no query parameter "since"',
      "query.per_page: expected an integer",
      "repos/list-commits: no sign-in where its security names it (token)",
    ])
  })

  it("takes a per_page above 100 as 100, as GitHub does", async () => {
    const made = codeRepo()
    for (let n = 0; n < 110; n++) made.github.commit(APP, { branch: "main", message: `Bulk ${n}` })
    const page = await call(made.github, `/repos/${APP}/commits?per_page=500`)
    expect(page.body).toHaveLength(100)
    expect(page.headers.get("link")).toMatch(/page=2>; rel="next"/)
  })

  it("throws on a parameter GitHub takes but the fake does not model, instead of answering wrongly", async () => {
    const { github } = codeRepo()
    await expect(call(github, `/repos/${APP}/commits?author=octo-owner`)).rejects.toThrow(/does not model/)
    await expect(call(github, `/repos/${APP}/pulls?sort=popularity`)).rejects.toThrow(/does not model/)
  })
})

describe("pull requests", () => {
  it("answers a pull request again with 304 when If-None-Match carries its ETag", async () => {
    const made = codeRepo()
    pullOf(made, 7)
    const first = await call(made.github, `/repos/${APP}/pulls/7`)
    const again = await call(made.github, `/repos/${APP}/pulls/7`, { "if-none-match": first.headers.get("etag") ?? "" })
    expect(again.status).toBe(304)
    made.later()
    made.github.touchPull(APP, 7)
    const changed = await call(made.github, `/repos/${APP}/pulls/7`, {
      "if-none-match": first.headers.get("etag") ?? "",
    })
    expect(changed.status).toBe(200)
  })

  it("lists newest first by default, oldest updated first when sorted by update, and filters by head", async () => {
    const made = codeRepo()
    pullOf(made, 7)
    pullOf(made, 8)
    made.later()
    made.github.touchPull(APP, 7)
    const numbers = async (query: string) =>
      (await rows(made.github, `/repos/${APP}/pulls?${query}`)).map((row) => row.number)
    expect(await numbers("state=all")).toEqual([8, 7])
    expect(await numbers("state=all&sort=updated")).toEqual([8, 7])
    expect(await numbers("state=all&sort=updated&direction=desc")).toEqual([7, 8])
    expect(await numbers("state=all&head=octo-org:topic-7")).toEqual([7])
    expect(await numbers("state=closed")).toEqual([])
  })

  it("merges with a two-parent commit, a squashed commit or replayed commits, as GitHub's three methods do", async () => {
    const made = codeRepo()
    const { github } = made
    const merged = pullOf(made, 7)
    const squashed = pullOf(made, 8)
    const rebased = pullOf(made, 9)
    made.later()
    const mergeCommit = github.mergePull(APP, 7, "merge")
    const squashCommit = github.mergePull(APP, 8, "squash")
    const rebaseTip = github.mergePull(APP, 9, "rebase")

    const commit = async (sha: string) => (await call(github, `/repos/${APP}/commits/${sha}`)).body as Row
    expect(((await commit(mergeCommit)).parents as Row[]).map((one) => one.sha)).toContain(merged.at(-1))
    const squash = await commit(squashCommit)
    expect(squash.parents).toHaveLength(1)
    expect(((squash.files as Row[]) ?? []).map((file) => file.filename)).toEqual(["topic-8-1.ts", "topic-8-2.ts"])
    expect((squash.commit as Row).message).toBe("Topic 8 (#8)")

    const pull = async (number: number) => (await call(github, `/repos/${APP}/pulls/${number}`)).body as Row
    expect((await pull(7)).merge_commit_sha).toBe(mergeCommit)
    expect((await pull(8)).merge_commit_sha).toBe(squashCommit)
    expect(await pull(9)).toMatchObject({ merged: true, state: "closed", merge_commit_sha: rebaseTip })
    // The pull request keeps its own commits; the rebase put copies with new SHAs on main.
    const own = (await rows(github, `/repos/${APP}/pulls/9/commits`)).map((row) => row.sha)
    expect(own).toEqual(rebased)
    const onMain = await rows(github, `/repos/${APP}/commits?per_page=3`)
    expect(onMain.map((row) => (row.commit as Row).message)).toEqual(["Topic 9.2", "Topic 9.1", "Topic 8 (#8)"])
    expect(onMain.map((row) => row.sha)).not.toContain(rebased[0])
    expect(squashed).toHaveLength(2)

    const pullsOf = async (sha: string) =>
      (await rows(github, `/repos/${APP}/commits/${sha}/pulls`)).map((row) => row.number)
    expect(await pullsOf(rebaseTip)).toEqual([9])
    expect(await pullsOf(rebased[0] as string)).toEqual([9])
    expect(await pullsOf(merged[0] as string)).toEqual([7])
    const issue = (await rows(github, `/repos/${APP}/issues?state=closed`)).find((row) => row.number === 9) as Row
    expect((issue.pull_request as Row).merged_at).toBe((await pull(9)).merged_at)
  })

  it("follows a force-push; the left commits stay readable by SHA until git collects them", async () => {
    const made = codeRepo()
    const { github } = made
    const [first] = pullOf(made, 7)
    made.later()
    const redo = github.commit(APP, { parents: [made.main.at(-1) as string], message: "Topic 7 redone" })
    github.forcePush(APP, "topic-7", redo)
    expect((await rows(github, `/repos/${APP}/pulls/7/commits`)).map((row) => row.sha)).toEqual([redo])
    expect((await call(github, `/repos/${APP}/commits/${first}`)).status).toBe(200)
    expect((await call(github, `/repos/${APP}/commits?sha=${first}`)).status).toBe(200)

    expect(() => github.gc(APP, redo)).toThrow(/reachable/)
    github.gc(APP, first as string)
    const gone = await call(github, `/repos/${APP}/commits/${first}`)
    expect(gone.status).toBe(422)
    expect((gone.body as Row).message).toBe(`No commit found for SHA: ${first}`)
    expect((await call(github, `/repos/${APP}/commits?sha=${first}`)).status).toBe(404)
  })

  it("answers 404 for a deleted branch while the merged pull request keeps its head", async () => {
    const made = codeRepo()
    const [, tip] = pullOf(made, 7)
    made.github.mergePull(APP, 7, "merge", { deleteBranch: true })
    expect((await call(made.github, `/repos/${APP}/branches/topic-7`)).status).toBe(404)
    expect((await rows(made.github, `/repos/${APP}/branches`)).map((row) => row.name)).toEqual(["main"])
    const head = ((await call(made.github, `/repos/${APP}/pulls/7`)).body as Row).head as Row
    expect(head).toMatchObject({ ref: "topic-7", sha: tip })
  })

  it("lists files with patches, leaving out the patch of a binary file", async () => {
    const made = codeRepo()
    made.github.branch(APP, "assets", "main")
    made.github.commit(APP, {
      branch: "assets",
      files: [
        { filename: "logo.png", status: "added", patch: null },
        { filename: "src/app.ts", additions: 3, deletions: 1 },
      ],
    })
    made.github.openPull(APP, { number: 7, head: "assets" })
    const files = await rows(made.github, `/repos/${APP}/pulls/7/files`)
    expect(files.map((file) => [file.filename, "patch" in file])).toEqual([
      ["logo.png", false],
      ["src/app.ts", true],
    ])
    expect(String(files[1]?.patch)).toMatch(/^@@ -1,1 \+1,3 @@/)
  })

  it("keeps a review from moving the pull request's updated_at, and lists line comments since a time", async () => {
    const made = codeRepo()
    const { github } = made
    pullOf(made, 7)
    const before = ((await call(github, `/repos/${APP}/pulls/7`)).body as Row).updated_at
    made.later()
    github.review(APP, 7, { state: "APPROVED", body: "" })
    expect(((await call(github, `/repos/${APP}/pulls/7`)).body as Row).updated_at).toBe(before)
    github.reviewComment(APP, 7, { path: "topic-7-1.ts", body: "Early" })
    made.later()
    const since = new Date(Date.parse(String(before)) + 2 * 3_600_000).toISOString()
    github.reviewComment(APP, 7, { path: "topic-7-2.ts", body: "Late" })
    const comments = await rows(github, `/repos/${APP}/pulls/comments?since=${since}`)
    expect(comments.map((row) => row.body)).toEqual(["Late"])
    expect(comments[0]?.diff_hunk).toMatch(/^@@ /)
    const reviews = await rows(github, `/repos/${APP}/pulls/7/reviews`)
    expect(reviews.map((row) => row.state)).toEqual(["APPROVED", "COMMENTED", "COMMENTED"])
  })

  it("lists a pull request's conversation comments by its issue number", async () => {
    const made = codeRepo()
    pullOf(made, 7)
    made.github.addComment(APP, 7, 9001)
    expect((await rows(made.github, `/repos/${APP}/issues/7/comments`)).map((row) => row.id)).toEqual([9001])
    expect((await call(made.github, `/repos/${APP}/issues/70/comments`)).status).toBe(404)
  })
})

describe("GitHub's caps", () => {
  it("lists at most 3000 files of a pull request and pages a commit's files 300 at a time", async () => {
    const made = codeRepo()
    const files = Array.from({ length: 3001 }, (_, n) => ({ filename: `big/${n}.ts` }))
    made.github.branch(APP, "big", "main")
    const sha = made.github.commit(APP, { branch: "big", files })
    made.github.openPull(APP, { number: 7, head: "big" })
    const last = await call(made.github, `/repos/${APP}/pulls/7/files?per_page=100&page=30`)
    expect(last.body).toHaveLength(100)
    expect(last.headers.get("link")).toBeNull()
    const commit = await call(made.github, `/repos/${APP}/commits/${sha}`)
    expect((commit.body as Row).files).toHaveLength(300)
    expect(commit.headers.get("link")).toMatch(/page=2>; rel="next", <[^>]*page=10>; rel="last"/)
  })

  it("lists at most 250 commits of a pull request", async () => {
    const made = codeRepo()
    pullOf(made, 7, 251)
    expect(await rows(made.github, `/repos/${APP}/pulls/7/commits?per_page=100&page=3`)).toHaveLength(50)
  })

  it("compares with the 250 most recent commits unpaged, and with files only on the first page when paged", async () => {
    const made = codeRepo()
    const { github } = made
    github.branch(APP, "long", "main")
    github.commit(APP, { branch: "long", files: Array.from({ length: 301 }, (_, n) => ({ filename: `f/${n}.ts` })) })
    let tip = ""
    for (let n = 0; n < 259; n++) tip = github.commit(APP, { branch: "long", message: `Long ${n}` })
    const whole = (await call(github, `/repos/${APP}/compare/main...long`)).body as Row
    expect(whole).toMatchObject({ status: "ahead", ahead_by: 260, behind_by: 0, total_commits: 260 })
    expect((whole.commits as Row[]).at(-1)?.sha).toBe(tip)
    expect(whole.commits).toHaveLength(250)
    expect(whole.files).toHaveLength(300)
    const second = await call(github, `/repos/${APP}/compare/main...long?per_page=100&page=2`)
    expect((second.body as Row).commits).toHaveLength(100)
    expect((second.body as Row).files).toBeUndefined()
  })
})

describe("history", () => {
  it("compares as identical, ahead, behind or diverged", async () => {
    const made = codeRepo()
    const { github } = made
    github.branch(APP, "side", "main")
    const status = async (basehead: string) =>
      ((await call(github, `/repos/${APP}/compare/${basehead}`)).body as Row).status
    expect(await status("main...side")).toBe("identical")
    github.commit(APP, { branch: "side" })
    expect(await status("main...side")).toBe("ahead")
    expect(await status("side...main")).toBe("behind")
    github.commit(APP, { branch: "main" })
    expect(await status("main...side")).toBe("diverged")
    expect((await call(github, `/repos/${APP}/compare/main...nowhere`)).status).toBe(404)
  })

  it("walks commits from a SHA or a branch, bounded by since and until on the committer date", async () => {
    const made = codeRepo()
    const { github, main } = made
    const messages = async (query: string) =>
      (await rows(github, `/repos/${APP}/commits?${query}`)).map((row) => (row.commit as Row).message)
    expect(await messages("")).toEqual(["Main 3", "Main 2", "Main 1"])
    expect(await messages(`sha=${main[1]}`)).toEqual(["Main 2", "Main 1"])
    expect(await messages("since=2026-11-01T10:30:00Z")).toEqual(["Main 3", "Main 2"])
    expect(await messages("since=2026-11-01T10:30:00Z&until=2026-11-01T11:30:00Z")).toEqual(["Main 2"])
    const [listed] = await rows(github, `/repos/${APP}/commits?per_page=1`)
    expect(listed).not.toHaveProperty("files")
  })

  it("answers 409 for the commits of an empty repository", async () => {
    const github = fakeGitHub()
    fakes.push(github)
    github.addRepo("octo-org", "empty", 103)
    expect((await call(github, "/repos/octo-org/empty/commits")).status).toBe(409)
  })

  it("pages branches and tags by offset and lists releases newest first", async () => {
    const made = codeRepo()
    const { github } = made
    github.branch(APP, "b-one", "main")
    github.branch(APP, "a-one", "main", { protected: true })
    const page2 = await call(github, `/repos/${APP}/branches?per_page=1&page=2`)
    expect((page2.body as Row[]).map((row) => row.name)).toEqual(["b-one"])
    expect((await rows(github, `/repos/${APP}/branches?protected=true`)).map((row) => row.name)).toEqual(["a-one"])
    github.release(APP, { tag: "v1.0.0" })
    made.later()
    github.release(APP, { tag: "v1.1.0", prerelease: true })
    github.tag(APP, "plain", "main")
    expect((await rows(github, `/repos/${APP}/releases`)).map((row) => row.tag_name)).toEqual(["v1.1.0", "v1.0.0"])
    expect((await rows(github, `/repos/${APP}/tags?per_page=2&page=2`)).map((row) => row.name)).toEqual(["v1.0.0"])
  })
})

describe("the secondary rate limit", () => {
  it("answers 403 with retry-after and GitHub's message, which the CLI reads as rate_limited", async () => {
    const { github } = codeRepo()
    github.secondaryLimit(1, 30)
    const limited = await call(github, `/repos/${APP}/commits`)
    expect(limited.status).toBe(403)
    expect(limited.headers.get("retry-after")).toBe("30")
    expect(githubFailure(limited.status, limited.body)?.code).toBe("rate_limited")
    expect((await call(github, `/repos/${APP}/commits`)).status).toBe(200)
  })
})

describe("GraphQL closingIssuesReferences", () => {
  const QUERY = `query($owner: String!, $name: String!, $number: Int!, $first: Int!, $after: String) {
    repository(owner: $owner, name: $name) {
      pullRequest(number: $number) {
        closingIssuesReferences(first: $first, after: $after) {
          totalCount
          pageInfo { hasNextPage endCursor }
          nodes { number title state url repository { nameWithOwner } }
        }
      }
    }
  }`

  const closing = () => {
    const made = codeRepo()
    made.github.addIssue(APP, 1)
    made.github.addIssue(APP, 2)
    pullOf(made, 7)
    made.github.closes(APP, 7, [1, 2])
    return made.github
  }

  it("pages the issues a pull request closes", async () => {
    const github = closing()
    const variables = { owner: "octo-org", name: "app", number: 7, first: 1 }
    const first = await graphql(github, QUERY, variables)
    expect(first.status).toBe(200)
    const connection = (body: Row) =>
      ((body.data as Row).repository as Row).pullRequest as { closingIssuesReferences: Row }
    const page = connection(first.body).closingIssuesReferences
    expect(page).toMatchObject({
      totalCount: 2,
      pageInfo: { hasNextPage: true },
      nodes: [
        { number: 1, state: "OPEN", url: `https://github.com/${APP}/issues/1`, repository: { nameWithOwner: APP } },
      ],
    })
    const after = (page.pageInfo as Row).endCursor
    const second = connection((await graphql(github, QUERY, { ...variables, after })).body).closingIssuesReferences
    expect(second).toMatchObject({ pageInfo: { hasNextPage: false }, nodes: [{ number: 2 }] })
  })

  it("answers a refused query with 200 and errors, as GitHub does, and 401 without a sign-in", async () => {
    const github = closing()
    const variables = { owner: "octo-org", name: "app", number: 7, first: 101 }
    const tooMany = await graphql(github, QUERY, variables)
    expect(tooMany.status).toBe(200)
    expect(tooMany.body.errors).toEqual([expect.objectContaining({ type: "EXCESSIVE_PAGINATION" })])
    const wrongArgument = QUERY.replace("after: $after", "since: $after")
    const unknown = await graphql(github, wrongArgument, { ...variables, first: 1 })
    expect(JSON.stringify(unknown.body.errors)).toContain("doesn't accept argument 'since'")
    const missing = await graphql(github, QUERY, { ...variables, first: 1, number: 70 })
    expect(missing.body.errors).toEqual([expect.objectContaining({ type: "NOT_FOUND" })])
    expect((await graphql(github, QUERY, { ...variables, first: 1 }, null)).status).toBe(401)
    expect(github.refusals.splice(0)).toHaveLength(3)
  })
})
