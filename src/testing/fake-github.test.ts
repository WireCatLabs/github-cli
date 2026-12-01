import { expect, it } from "vitest"
import { FAKE_TOKEN } from "./fake-github.js"
import { octoOrg } from "./github-scenario.js"

const get = (fetch: typeof globalThis.fetch, path: string, headers: Record<string, string> = {}) =>
  fetch(`https://api.github.com${path}`, { headers: { authorization: `Bearer ${FAKE_TOKEN}`, ...headers } })

// The fake is what every source test trusts, so it answers as GitHub's documentation says or the tests prove nothing.
it("answers a fixed URL again with 304 and no body when If-None-Match carries its ETag", async () => {
  const { github } = octoOrg()
  const first = await get(github.fetch, "/repos/octo-org/app")
  const etag = first.headers.get("etag")
  expect(etag).toMatch(/^"[0-9a-f]+"$/)
  const again = await get(github.fetch, "/repos/octo-org/app", { "if-none-match": etag ?? "" })
  expect(again.status).toBe(304)
  expect(await again.text()).toBe("")
  // GitHub counts a 304 against no limit: https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api#use-conditional-requests-if-appropriate
  expect(again.headers.get("x-ratelimit-remaining")).toBe(first.headers.get("x-ratelimit-remaining"))
})

it("pages a list with a Link header that names the next and the last page", async () => {
  const { github } = octoOrg()
  for (let number = 10; number < 15; number++) github.addIssue("octo-org/app", number)
  const first = await get(github.fetch, "/repos/octo-org/app/issues?per_page=3&state=all")
  expect((await first.json()) as unknown[]).toHaveLength(3)
  expect(first.headers.get("link")).toMatch(/[?&]page=2>; rel="next", <[^>]*[?&]page=3>; rel="last"/)
  const last = await get(github.fetch, "/repos/octo-org/app/issues?per_page=3&state=all&page=3")
  expect(last.headers.get("link")).toBeNull()
})

it("lists pull requests among issues, as GitHub does, each with its pull_request field", async () => {
  const { github } = octoOrg()
  const issues = (await (await get(github.fetch, "/repos/octo-org/app/issues?state=all")).json()) as {
    number: number
    pull_request?: unknown
  }[]
  expect(issues.filter((issue) => issue.pull_request).map((issue) => issue.number)).toEqual([3])
})

it("sends the rate-limit headers, and 403 with GitHub's message once the limit is spent", async () => {
  const { github } = octoOrg()
  const ok = await get(github.fetch, "/user")
  expect(ok.headers.get("x-ratelimit-limit")).toBe("5000")
  expect(Number(ok.headers.get("x-ratelimit-reset"))).toBeGreaterThan(0)
  github.setRateLimit(0)
  const spent = await get(github.fetch, "/user")
  expect(spent.status).toBe(403)
  expect(((await spent.json()) as { message: string }).message).toContain("rate limit exceeded")
})

it("answers 404 for a repository it does not hold and 403 for one out of the token's reach", async () => {
  const { github } = octoOrg()
  expect((await get(github.fetch, "/repos/octo-org/nope")).status).toBe(404)
  const docs = github.repos[1]
  if (docs) docs.refuses = 403
  const refused = await get(github.fetch, "/repos/octo-org/docs/issues")
  expect(refused.status).toBe(403)
  expect(refused.headers.get("x-accepted-github-permissions")).toBe("issues=read")
})

it("answers 301 with the new address for a renamed repository, and 410 only on the issues of one without them", async () => {
  const { github } = octoOrg()
  const [app, docs] = github.repos
  if (app) app.refuses = 301
  const moved = await get(github.fetch, "/repos/octo-org/app/issues")
  expect(moved.status).toBe(301)
  expect(moved.headers.get("location")).toBe("https://api.github.com/repositories/101")
  if (docs) docs.refuses = 410
  expect((await get(github.fetch, "/repos/octo-org/docs/issues")).status).toBe(410)
  expect((await get(github.fetch, "/repos/octo-org/docs")).status).toBe(200)
  expect((await get(github.fetch, "/repos/octo-org/docs/labels")).status).toBe(200)
})

it("lists a repository's comments by ascending id unless asked to sort", async () => {
  const { github, later } = octoOrg()
  later()
  github.addComment("octo-org/app", 1, 6999)
  const comments = (await (await get(github.fetch, "/repos/octo-org/app/issues/comments")).json()) as { id: number }[]
  expect(comments.map((one) => one.id)).toEqual([6999, 7001, 7002])
})

it("refuses a call without the token and a parameter GitHub's description does not have", async () => {
  const { github } = octoOrg()
  expect((await github.fetch("https://api.github.com/user")).status).toBe(401)
  await get(github.fetch, "/repos/octo-org/app/issues?nope=1")
  expect(github.refusals).toEqual([
    expect.stringContaining("users/get-authenticated: no sign-in"),
    expect.stringContaining("nope"),
  ])
})
