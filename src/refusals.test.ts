import { memoryKeyring } from "@wirecat/cli-base"
import { afterEach, describe, expect, it } from "vitest"
import { FAKE_TOKEN, type FakeGitHub, fakeGitHub } from "./testing/fake-github.js"
import { octoOrg } from "./testing/github-scenario.js"
import { runCli } from "./testing/harness.js"

const fakes: FakeGitHub[] = []

afterEach(() => {
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

const errorOf = (ran: { json: () => Record<string, unknown> }) =>
  ran.json().error as { code: string; reason?: string; message: string; details?: Record<string, unknown> }

const signIn = (service: FakeGitHub, keyring = memoryKeyring(), token = FAKE_TOKEN) =>
  runCli(["personal", "session", "start", "token", "--owner", "octo-org", "--json"], { keyring, service, stdin: token })

describe("sign-in", () => {
  it("refuses a classic token with the page that makes a fine-grained one and the permissions to give it", async () => {
    const service = fakeGitHub()
    fakes.push(service)
    const refused = await signIn(service, memoryKeyring(), "ghp_classic0token")
    expect(refused.code).not.toBe(0)
    expect(errorOf(refused)).toMatchObject({ reason: "session.token-kind" })
    expect(errorOf(refused).message).toContain("https://github.com/settings/personal-access-tokens/new")
    expect(errorOf(refused).message).toContain("Metadata, Contents, Issues, Pull requests and Actions")
    expect(service.calls).toEqual([])
  })

  it("asks the owner's repositories too: an organization whose token policy refuses the token is refused at sign-in", async () => {
    const service = fakeGitHub()
    fakes.push(service)
    service.forbidLongTokens("octo-org")
    const keyring = memoryKeyring()
    const refused = await signIn(service, keyring)
    expect(refused.code).not.toBe(0)
    expect(errorOf(refused)).toMatchObject({ code: "permission_error", reason: "token.lifetime" })
    // The owner's own token page is named; nothing else of GitHub's text is repeated (WC-SECR-6).
    expect(errorOf(refused).message).toContain("https://github.com/settings/personal-access-tokens/4242")
    expect(errorOf(refused).message).not.toContain("366")
    expect(service.calls.map((call) => call.operation)).toEqual(["users/get-authenticated", "repos/list-for-org"])
    const status = await runCli(["personal", "session", "status", "--json"], { keyring })
    expect(status.json().item).toMatchObject({ state: "missing" })
  })

  it("doctor --online asks whether the profile's token reads its owner", async () => {
    const github = fakeGitHub()
    fakes.push(github)
    const keyring = memoryKeyring()
    expect((await signIn(github, keyring)).code).toBe(0)
    // doctor --online also asks npm for the newest version, which is not GitHub's to answer.
    const service = {
      fetch: async (input: string | URL | Request, init?: RequestInit) =>
        new URL(input instanceof Request ? input.url : input).host === "registry.npmjs.org"
          ? new Response(JSON.stringify({ "dist-tags": { latest: "0.1.0" }, versions: {} }), { status: 200 })
          : github.fetch(input, init),
    }
    const fine = await runCli(["personal", "doctor", "--online", "--json"], { keyring, service })
    expect(fine.json().item, fine.out).toMatchObject({ online: { ok: true, account: "octo-owner", owner: "octo-org" } })
    github.forbidLongTokens("octo-org")
    const refused = await runCli(["personal", "doctor", "--online", "--json"], { keyring, service })
    expect(refused.json().item).toMatchObject({ online: { ok: false, error_code: "permission_error" } })
    expect(JSON.stringify(refused.json())).toContain("shorter expiration")
    // Without a profile there is no token to ask about: the check is the version alone, and it passes.
    const bare = await runCli(["doctor", "--online", "--json"], { keyring, service })
    expect(bare.json().item, bare.out).toMatchObject({ online: { ok: true } })
  })
})

describe("GitHub's refusals", () => {
  it("names an organization's token policy in fixed words instead of a bare 'denied'", async () => {
    const { github } = octoOrg()
    fakes.push(github)
    github.forbidLongTokens("octo-org")
    const ran = await runCli(["personal", "api", "repos", "get", "--owner", "octo-org", "--repo", "app", "--json"], {
      service: github,
    })
    expect(ran.code).not.toBe(0)
    expect(errorOf(ran)).toMatchObject({ code: "permission_error", reason: "token.lifetime" })
    expect(errorOf(ran).message).not.toContain("forbids")
  })

  it("a secondary limit longer than the run waits says when to try again", async () => {
    const { github } = octoOrg()
    fakes.push(github)
    github.secondaryLimit(1, 600, 429)
    const ran = await runCli(["personal", "api", "repos", "get", "--owner", "octo-org", "--repo", "app", "--json"], {
      service: github,
    })
    expect(errorOf(ran)).toMatchObject({ code: "rate_limited", details: { retry_after_ms: 600_000 } })
  })

  it("a spent hourly limit says when it resets", async () => {
    const { github } = octoOrg()
    fakes.push(github)
    // GitHub's reset is a wall-clock time, which the wait is read against.
    github.setClock(Date.now)
    github.setRateLimit(0)
    const ran = await runCli(["personal", "api", "repos", "get", "--owner", "octo-org", "--repo", "app", "--json"], {
      service: github,
    })
    expect(errorOf(ran).code).toBe("rate_limited")
    expect(errorOf(ran).details?.retry_after_ms).toBeGreaterThan(3_000_000)
  })
})
