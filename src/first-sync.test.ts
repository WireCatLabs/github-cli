import { tmpdir } from "node:os"
import { join } from "node:path"
import { memoryKeyring } from "@wirecat/cli-base"
import { afterEach, expect, it } from "vitest"
import { APP, codeHost } from "./testing/code-host.js"
import { FAKE_TOKEN, type FakeGitHub } from "./testing/fake-github.js"
import { runCli } from "./testing/harness.js"

const fakes: FakeGitHub[] = []

afterEach(() => {
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

const DAY_MINUTES = 24 * 60
const RECENT = 160

interface Code {
  synced: { stream: string; repository: string | null; saved: number }[]
  estimates?: { repository: string; pull_requests: number; read: string; asked: boolean }[]
  complete: boolean
}

/**
 * `octo-org/app` with its 4 pull requests 200 days old and 160 opened in the last days: 164 in all, seven GraphQL
 * pages, more than a whole run of `--max-pages 6`.
 */
const manyPulls = async (profile: string) => {
  const { github, later } = codeHost(Date.now() - 200 * 86_400_000)
  fakes.push(github)
  later(195 * DAY_MINUTES)
  for (let number = 100; number < 100 + RECENT; number++) github.openPull(APP, { number, head: "spike" })
  later(60)
  const keyring = memoryKeyring()
  // Every profile signs in to the same synthetic account, whose copy would hold the code sync of the test before.
  // CI is cleared: the runner's own CI would keep the question from being asked at all.
  const env = { MESSAGING_STORE: join(tmpdir(), `first-sync-${profile}.db`), CI: "" }
  await runCli([profile, "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: github,
    stdin: FAKE_TOKEN,
    env,
  })
  const add = async (...flags: string[]) => {
    const added = await runCli([profile, "repos", "add", APP, ...flags, "--json"], { keyring, service: github, env })
    expect(added.code, added.err).toBe(0)
  }
  await add()
  const sync = async (flags: string[], answer?: (question: string) => string, more: Record<string, string> = {}) => {
    const ran = await runCli([profile, "sync", ...flags], {
      keyring,
      service: github,
      env: { ...env, ...more },
      ...(answer ? { answer } : {}),
    })
    expect(ran.code, ran.err).toBe(0)
    const code = (ran.json().item as { documents: { code: Code } }).documents.code
    return { code, err: ran.err }
  }
  /** Syncs until the code part is complete; the pull requests each run saved, summed. */
  const settle = async (flags: string[] = []) => {
    let pulls = 0
    for (let run = 0; run < 10; run++) {
      const { code } = await sync(flags)
      pulls += changesSaved(code)
      if (code.complete) return pulls
    }
    throw new Error("the code sync did not finish in 10 runs")
  }
  const status = async () => {
    const ran = await runCli([profile, "status", "--json"], { keyring, env })
    expect(ran.code, ran.err).toBe(0)
    return (ran.json().item as { code: Record<string, unknown>[] }).code
  }
  return { add, sync, settle, status }
}

const changesSaved = (code: Code) =>
  code.synced.filter((one) => one.stream === "changes").reduce((sum, one) => sum + one.saved, 0)

it("a large first sync nobody can answer reads every pull request and says how many (gthb#18)", async () => {
  const { sync, settle } = await manyPulls("quiet")
  const never = () => {
    throw new Error("asked where nobody can answer")
  }
  const first = await sync(["--max-pages", "6", "--json"], never)
  expect(first.code.estimates).toEqual([
    expect.objectContaining({ repository: APP, pull_requests: RECENT + 4, read: "all", asked: false }),
  ])
  expect(first.err).toContain(`${APP}: about ${RECENT + 4} pull requests`)
  expect(first.err).toContain("reading them all")
  expect(first.err).not.toContain("the first copy of its code")
  // The answer is kept with the repository: the runs that finish the first round do not count again.
  const again = await sync(["--max-pages", "6", "--json"])
  expect(again.code.estimates).toBeUndefined()
  expect(await settle(["--json"])).toBeGreaterThanOrEqual(RECENT)
})

it("never asks under CI, even in text", async () => {
  const { sync } = await manyPulls("ci")
  const first = await sync(
    ["--max-pages", "6"],
    () => {
      throw new Error("asked under CI")
    },
    { CI: "1" },
  )
  expect(first.code.estimates).toEqual([expect.objectContaining({ read: "all", asked: false })])
})

it("asks at the terminal; a no reads the last 90 days until repos add --pull-requests all widens it", async () => {
  const { add, sync, settle } = await manyPulls("asked")
  const questions: string[] = []
  const first = await sync(["--max-pages", "6"], (question) => {
    questions.push(question)
    return "n"
  })
  expect(questions).toEqual([expect.stringContaining(`${APP} has about ${RECENT + 4} pull requests`)])
  expect(first.code.estimates).toEqual([expect.objectContaining({ read: "recent", asked: true })])
  expect(changesSaved(first.code) + (await settle())).toBe(RECENT)
  // The old ones come once the owner asks for them: the finished round starts over from no cursor.
  // Twice before a sync, as a person may: the second still widens.
  await add("--pull-requests", "all")
  await add("--pull-requests", "all")
  expect(await settle()).toBeGreaterThanOrEqual(4)
})

it("repos add --pull-requests answers before the question is asked", async () => {
  const { add, sync, settle } = await manyPulls("chosen")
  await add("--pull-requests", "recent")
  const first = await sync(["--max-pages", "6"], () => {
    throw new Error("asked although repos add answered")
  })
  expect(first.code.estimates).toBeUndefined()
  expect(changesSaved(first.code) + (await settle())).toBe(RECENT)
})

it("a large first copy nobody was asked about says once, in text, what it reads and why it takes minutes", async () => {
  const { add, sync, settle, status } = await manyPulls("told")
  await add("--pull-requests", "all")
  const first = await sync(["--max-pages", "6"])
  expect(first.err.match(/the first copy of its code/g)).toHaveLength(1)
  expect(first.err).toContain(`${APP}: the first copy of its code reads about ${RECENT + 4} pull requests`)
  expect(first.err).toContain("told status shows it too")
  // Between the runs of a first round, as while one runs, status says how far the copy is.
  const [between] = await status()
  expect(between).toMatchObject({ repository: APP, total: RECENT + 4, state: expect.not.stringMatching(/^complete$/) })
  expect(between?.done).toBeLessThan(RECENT + 4)
  const again = await sync(["--max-pages", "6"])
  expect(again.err).not.toContain("the first copy of its code")
  await settle()
  expect((await status())[0]).toMatchObject({ done: RECENT + 4, total: RECENT + 4, state: "complete" })
})
