import { brokenKeyring, memoryKeyring } from "@wirecat/cli-base"
import { ProfileTokenStore } from "@wirecat/cli-core"
import { expect, it } from "vitest"
import { IDENTITY } from "../identity.js"
import { FAKE_TOKEN, fakeGitHub } from "../testing/fake-github.js"
import { runCli } from "../testing/harness.js"

it("session start reads the token from stdin and checks it before keeping it; status, list and end", async () => {
  const keyring = memoryKeyring()
  const service = fakeGitHub()
  const started = await runCli(["personal", "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service,
    stdin: FAKE_TOKEN,
  })
  expect(started.json().item).toMatchObject({ verified: true, id: "9001", name: "octo-owner" })
  expect(service.calls.map((call) => call.operation)).toEqual(["users/get-authenticated", "repos/list-for-org"])
  expect(service.refusals).toEqual([])
  const status = await runCli(["personal", "session", "status", "--check", "--json"], { keyring, service })
  expect(status.json().item).toMatchObject({
    state: "saved",
    token_from: "keyring",
    verified: true,
    can_write: null,
    grant_write_at: "https://github.com/settings/personal-access-tokens",
    writes: "on",
  })
  expect((await runCli(["session", "list", "--json"], { keyring })).json().items).toContainEqual(
    expect.objectContaining({ profile: "personal", signed_in: true }),
  )
  expect((await runCli(["personal", "session", "end", "--json"], { keyring })).code).toBe(0)
  const ended = await runCli(["personal", "session", "status", "--json"], { keyring })
  expect(ended.json().item).toMatchObject({ state: "missing" })
})

it("session start --credential-storage file keeps the token in a private file instead of the keyring", async () => {
  const keyring = memoryKeyring()
  const started = await runCli(
    ["personal", "session", "start", "token", "--owner", "octo-org", "--credential-storage", "file", "--json"],
    {
      keyring,
      service: fakeGitHub(),
      stdin: FAKE_TOKEN,
    },
  )
  expect(started.json().item).toMatchObject({ stored_in: "file" })
  const status = await runCli(["personal", "session", "status", "--json"], { keyring })
  expect(status.json().item).toMatchObject({ token_from: "file" })
  expect((await runCli(["personal", "session", "end", "--json"], { keyring })).json().item).toMatchObject({
    ended: true,
    removed: expect.arrayContaining(["file"]),
  })
})

it("session start without a working keyring keeps the token in a private file, and says so on stderr", async () => {
  const keyring = brokenKeyring()
  const started = await runCli(["personal", "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: fakeGitHub(),
    stdin: FAKE_TOKEN,
  })
  expect(started.json().item).toMatchObject({ stored_in: "file" })
  expect(started.err).toContain("keyring")
  expect(new ProfileTokenStore({ app: IDENTITY, keyring }).signedIn("personal")).toBe(true)
  expect((await runCli(["personal", "session", "end", "--json"], { keyring })).code).toBe(0)
  expect(new ProfileTokenStore({ app: IDENTITY, keyring }).signedIn("personal")).toBe(false)
})

it("session end with a locked keyring says so, not that nothing was signed in", async () => {
  const { code, out, json } = await runCli(["personal", "session", "end", "--json"], { keyring: brokenKeyring() })
  expect(code).not.toBe(0)
  expect(out).toBe("")
  expect(json()).toMatchObject({ error: { code: "provider_unavailable", reason: "credentials.unreachable" } })
})

it("session start refuses a storage it does not know, before asking for the token", async () => {
  const { code, err } = await runCli([
    "personal",
    "session",
    "start",
    "token",
    "--owner",
    "octo-org",
    "--credential-storage",
    "vault",
    "--json",
  ])
  expect(code).toBe(2)
  expect(err).toContain("--credential-storage takes keyring or file")
})

it("session start refuses a classic or OAuth token before asking GitHub, and keeps nothing", async () => {
  const keyring = memoryKeyring()
  const service = fakeGitHub()
  for (const token of ["ghp_fake0classic0token", "gho_fake0oauth0token"]) {
    const refused = await runCli(["personal", "session", "start", "token", "--owner", "octo-org", "--json"], {
      keyring,
      service,
      stdin: token,
    })
    expect(refused.json()).toMatchObject({ error: { code: "validation_error", reason: "session.token-kind" } })
    expect(refused.err).not.toContain(token)
  }
  expect(service.calls).toEqual([])
  const status = await runCli(["personal", "session", "status", "--json"], { keyring })
  expect(status.json().item).toMatchObject({ state: "missing" })
})

it("a classic token in WCGTHB_TOKEN is refused before any request", async () => {
  const service = fakeGitHub()
  const refused = await runCli(["personal", "api", "repos", "get", "--owner", "octo-org", "--repo", "app", "--json"], {
    keyring: memoryKeyring(),
    service,
    env: { WCGTHB_TOKEN: "ghp_fake0classic0token", WCGTHB_TOKEN_OWNER: "octo-org" },
  })
  expect(refused.json()).toMatchObject({ error: { code: "validation_error", reason: "session.token-kind" } })
  expect(service.calls).toEqual([])
})

it("session start keeps nothing when the service refuses the token", async () => {
  const keyring = memoryKeyring()
  const refused = await runCli(["personal", "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: fakeGitHub(),
    stdin: "github_pat_wrong0token",
  })
  expect(refused.json()).toMatchObject({ error: { code: "authentication_error" } })
  const status = await runCli(["personal", "session", "status", "--json"], { keyring })
  expect(status.json().item).toMatchObject({ state: "missing" })
})
