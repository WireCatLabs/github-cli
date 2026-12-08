import { memoryKeyring } from "@wirecat/cli-base"
import { expect, it } from "vitest"
import { APP, codeHost } from "./testing/code-host.js"
import { FAKE_TOKEN } from "./testing/fake-github.js"
import { runCli } from "./testing/harness.js"

// A file of its own: every fake host gets new commit hashes, so another test's sync in the same store would add its
// commits to these lists.
it("pulls list, commits list and releases list read the copy by state, author, date and path (gthb#17)", async () => {
  const { github, since } = codeHost(Date.now() - 7 * 86_400_000)
  const keyring = memoryKeyring()
  await runCli(["code", "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: github,
    stdin: FAKE_TOKEN,
  })
  await runCli(["code", "repos", "add", APP, "--json"], { keyring, service: github })
  expect((await runCli(["code", "sync", "--json"], { keyring, service: github })).code).toBe(0)
  const list = async (...args: string[]) => {
    const ran = await runCli(["code", ...args, "--json"], { keyring })
    expect(ran.code, ran.err).toBe(0)
    return ran.json().items as Record<string, unknown>[]
  }
  const at = (minutes: number) => `"${new Date(since + minutes * 60_000).toISOString()}"`

  expect((await list("pulls", "list", "state:open")).map((one) => one.number)).toEqual([4, 3])
  expect((await list("pulls", "list", "state:merged", "repo:app")).map((one) => one.number)).toEqual([2, 1])
  // #1 merges 30 minutes after `since`, #2 an hour after.
  expect((await list("pulls", "list", `merged>=${at(45)}`)).map((one) => one.number)).toEqual([2])
  const mine = await list("pulls", "list", "author:Octo-Org", `repo:"${APP}"`)
  expect(mine).toHaveLength(4)
  expect(mine[0]).toMatchObject({ kind: "change", repository: APP, author: "octo-org" })
  // A pull request's commit and its merge commit hold no files of their own in the copy: they match by its files.
  const login = await list("commits", "list", 'path:"login-form.ts"')
  expect(login.map((one) => one.title)).toEqual(["Merge pull request #1 from octo-org/login", "login-form"])
  const all = (await list("commits", "list", "repo:app")).map((one) => one.title)
  const recent = (await list("commits", "list", "repo:app", `date>=${at(0)}`)).map((one) => one.title)
  // `spike` and `idea` are branches with no pull request: the walk starts at every branch head, not the default one.
  expect(all).toEqual(expect.arrayContaining(["base", "config", "spike-a", "spike-b", "idea"]))
  expect(recent).toContain("config")
  expect(recent).not.toContain("base")
  expect(await list("releases", "list", "repo:app")).toEqual([
    expect.objectContaining({ kind: "release", repository: APP, tag_name: "v1.0.0" }),
  ])
  const pages = async (...args: string[]) => {
    const [first, second] = [
      await list(...args, "--limit", "1", "--page", "1"),
      await list(...args, "--limit", "1", "--page", "2"),
    ]
    return [...first, ...second].map((one) =>
      one.kind === "change" ? one.number : one.kind === "release" ? one.tag_name : one.title,
    )
  }
  expect(await pages("pulls", "list", "state:merged")).toEqual([2, 1])
  expect(await pages("commits", "list", 'path:"login-form.ts"')).toEqual([
    "Merge pull request #1 from octo-org/login",
    "login-form",
  ])
  expect(await pages("releases", "list")).toEqual(["v1.0.0"])
  const unknown = await runCli(["code", "pulls", "list", "author:nobody", "--json"], { keyring })
  expect(unknown.code).not.toBe(0)
  expect(unknown.err).toContain("no author nobody in the copy")
  const elsewhere = await runCli(["code", "releases", "list", "repo:nowhere", "--json"], { keyring })
  expect(elsewhere.code).not.toBe(0)
  expect(elsewhere.err).toContain(APP)
  expect(github.refusals).toEqual([])
})
