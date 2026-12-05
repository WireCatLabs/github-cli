import { memoryKeyring } from "@wirecat/cli-base"
import { afterEach, expect, it } from "vitest"
import { APP, codeHost, DOCS } from "./testing/code-host.js"
import { FAKE_TOKEN, type FakeGitHub } from "./testing/fake-github.js"
import { runCli } from "./testing/harness.js"

const fakes: FakeGitHub[] = []

afterEach(() => {
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

/** Two repositories with issues, comments, a README, pull requests, refs and a release; every answer logged. */
const twoRepos = async () => {
  const { github, later } = codeHost(Date.now() - 7 * 86_400_000)
  fakes.push(github)
  github.addIssue(APP, 20, { title: "An issue" })
  github.addComment(APP, 20, 7100, { body: "A comment" })
  github.setReadme(APP, { text: "# App" })
  const keyring = memoryKeyring()
  const answered: { operation: string; status: number }[] = []
  const service = {
    fetch: async (input: string | URL | Request, init?: RequestInit) => {
      const before = github.calls.length
      const response = await github.fetch(input, init)
      answered.push({ operation: github.calls[before]?.operation ?? "", status: response.status })
      return response
    },
  }
  const started = await runCli(["cost", "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service,
    stdin: FAKE_TOKEN,
  })
  expect(started.code, started.err).toBe(0)
  for (const repo of [APP, DOCS])
    expect((await runCli(["cost", "repos", "add", repo, "--json"], { keyring, service })).code).toBe(0)
  const sync = async () => {
    answered.splice(0)
    const ran = await runCli(["cost", "sync", "--json"], { keyring, service })
    expect(ran.code, ran.err).toBe(0)
    const sent = [...answered]
    const of = (operation: string) => sent.filter((one) => one.operation === operation)
    return {
      sent,
      of,
      // A 304 is free against GitHub's REST limit, and GraphQL has a limit of its own.
      counted: sent.filter((one) => one.status !== 304 && one.operation !== "graphql"),
    }
  }
  return { github, later, sync }
}

it("an unchanged sync costs no REST request but the README GitHub has not got (gthb#33)", async () => {
  const { later, sync } = await twoRepos()
  // The feeds read back 5 minutes past their cursor, so the round after a change still answers its rows once, and the
  // one after that asks a new URL whose empty answer the next rounds get as a 304.
  for (const _ of [1, 2, 3]) {
    await sync()
    later(60)
  }
  const quiet = await sync()
  expect(quiet.counted).toEqual([{ operation: "repos/get-readme", status: 404 }])
  // One record per repository a run, shared by the issues, the READMEs and the code; no GraphQL page with no change.
  expect(quiet.of("repos/get")).toHaveLength(2)
  expect(quiet.of("graphql")).toEqual([])
})

it("a pull request changed since the last sync is read again through GraphQL", async () => {
  const { github, later, sync } = await twoRepos()
  await sync()
  later(60)
  await sync()
  later(60)
  github.touchPull(APP, 3)
  const changed = await sync()
  expect(changed.of("pulls/list")).toEqual([
    { operation: "pulls/list", status: 200 },
    { operation: "pulls/list", status: 304 },
  ])
  expect(changed.of("graphql")).toHaveLength(1)
})
