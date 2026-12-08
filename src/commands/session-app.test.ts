import { memoryKeyring } from "@wirecat/cli-base"
import { ProfileTokenStore } from "@wirecat/cli-core"
import { describe, expect, it } from "vitest"
import { IDENTITY } from "../identity.js"
import { FAKE_TOKEN, fakeGitHub } from "../testing/fake-github.js"
import { type FakeInstallation, fakeGitHubApp } from "../testing/fake-github-app.js"
import { runCli } from "../testing/harness.js"

const instantly = async () => {}

const signIn = async (
  installations: FakeInstallation[],
  { argv = [] as string[], keyring = memoryKeyring(), polls = undefined as Parameters<typeof fakeGitHubApp>[0] } = {},
) => {
  const service = fakeGitHubApp({ installations, ...polls })
  const started = await runCli(["personal", "session", "start", ...argv, "--json"], {
    keyring,
    service,
    sleep: instantly,
  })
  return { started, service, keyring }
}

const events = (err: string) =>
  err
    .split("\n")
    .filter((line) => line.startsWith("{"))
    .map((line) => JSON.parse(line) as Record<string, unknown>)

/** The error comes after the sign-in's steps, each a line of its own on stderr. */
const failure = (ran: { err: string }) => events(ran.err).at(-1)

describe("session start through WireCat App", () => {
  it("shows the code and GitHub's page, keeps the sign-in and reads the only owner the app is installed on", async () => {
    const { started, service, keyring } = await signIn([{ id: 11, owner: "octo-org" }])
    expect(started.code).toBe(0)
    expect(started.json().item).toMatchObject({
      signed_in: true,
      method: "app",
      name: "octo-owner",
      owner: "octo-org",
      repositories: 7,
      repository_selection: "all",
    })
    const steps = events(started.err)
    expect(steps).toContainEqual(expect.objectContaining({ event: "pairing_code", code: service.device.userCode }))
    expect(service.device.calls[0]?.form.get("client_id")).toBe("Iv23licI7epJMz8AKrPC")
    for (const text of [started.out, started.err]) {
      expect(text).not.toContain("synthetic-access")
      expect(text).not.toContain("synthetic-refresh")
      expect(text).not.toContain(service.device.deviceCode)
    }
    // A token entry left from before goes: one sign-in per profile.
    expect(new ProfileTokenStore({ app: IDENTITY, keyring }).signedIn("personal")).toBe(false)

    const status = await runCli(["personal", "session", "status", "--json"], { keyring })
    expect(status.json().item).toMatchObject({ method: "app", state: "saved", owner: "octo-org", verified: false })
    expect(status.json().item).toHaveProperty("refresh_expires_at")
    const checked = await runCli(["personal", "session", "status", "--check", "--json"], { keyring, service })
    expect(checked.json().item).toMatchObject({
      method: "app",
      verified: true,
      owner: "octo-org",
      repositories: 7,
      can_write: true,
      writes: "on",
    })
    expect(checked.json().item).not.toHaveProperty("grant_write_at")
    expect((await runCli(["session", "list", "--json"], { keyring })).json().items).toContainEqual(
      expect.objectContaining({ profile: "personal", signed_in: true, method: "app" }),
    )

    service.github.addRepo("octo-org", "app", 1)
    const added = await runCli(["personal", "repos", "add", "octo-org/app", "--json"], { keyring, service })
    expect(added.json().item).toMatchObject({ name: "octo-org/app", added: true })
    expect(service.used.every((token) => token === "synthetic-access-1")).toBe(true)

    const ended = await runCli(["personal", "session", "end", "--json"], { keyring })
    expect(ended.json().item).toMatchObject({
      ended: true,
      revoke_url: "https://github.com/settings/apps/authorizations",
    })
    expect((await runCli(["personal", "session", "status", "--json"], { keyring })).json().item).toMatchObject({
      state: "missing",
    })
  })

  it("status --check and doctor --online say an installation given read only cannot write, and where to grant it", async () => {
    const { started, service, keyring } = await signIn([{ id: 12, owner: "octo-org", readOnly: true }])
    expect(started.code, started.err).toBe(0)
    const page = "https://github.com/organizations/octo-org/settings/installations/12"
    const checked = await runCli(["personal", "session", "status", "--check", "--json"], { keyring, service })
    expect(checked.json().item).toMatchObject({ can_write: false, grant_write_at: page })
    const doctor = await runCli(["personal", "doctor", "--online", "--json"], { keyring, service })
    expect(doctor.out).toContain(page)
  })

  it("signs in with the owner's own app into a private file, opening no browser", async () => {
    const { started, service, keyring } = await signIn([{ id: 11, owner: "octo-org" }], {
      argv: ["--client-id", "Iv1.own0app", "--credential-storage", "file", "--no-browser", "--answer-stdin"],
    })
    expect(started.json().item).toMatchObject({ signed_in: true, owner: "octo-org" })
    expect(service.device.calls[0]?.form.get("client_id")).toBe("Iv1.own0app")
    expect(keyring.entries.size).toBe(0)
    const status = await runCli(["personal", "session", "status", "--json"], { keyring })
    expect(status.json().item).toMatchObject({ method: "app", state: "saved" })
    const ended = await runCli(["personal", "session", "end", "--json"], { keyring })
    expect(ended.json().item).toMatchObject({ ended: true, removed: ["file"] })
  })

  it("names the install page and keeps nothing when the app is installed nowhere", async () => {
    const { started, keyring } = await signIn([])
    expect(failure(started)).toMatchObject({
      error: {
        code: "permission_error",
        reason: "github.app-not-installed",
        details: { install_url: "https://github.com/apps/wirecat-app/installations/new" },
      },
    })
    const status = await runCli(["personal", "session", "status", "--json"], { keyring })
    expect(status.json().item).toMatchObject({ state: "missing" })
  })

  it("asks which owner when the app is installed on several, and never takes the first", async () => {
    const two = [
      { id: 11, owner: "octo-org" },
      { id: 12, owner: "octo-owner" },
    ]
    const { started, keyring } = await signIn(two)
    expect(failure(started)).toMatchObject({
      error: {
        code: "validation_error",
        reason: "github.owner-choice",
        details: { owners: ["octo-org", "octo-owner"] },
      },
    })
    expect((await runCli(["personal", "session", "status", "--json"], { keyring })).json().item).toMatchObject({
      state: "missing",
    })
    const chosen = await signIn(two, { argv: ["--owner", "Octo-Owner"] })
    expect(chosen.started.json().item).toMatchObject({ owner: "octo-owner" })
    const other = await signIn(two, { argv: ["--owner", "elsewhere"] })
    expect(failure(other.started)).toMatchObject({
      error: { reason: "github.app-not-installed", details: { owners: ["octo-org", "octo-owner"] } },
    })
  })

  it("ends without a sign-in when the code expires or the person declines", async () => {
    for (const [poll, reason] of [
      ["expired", "oauth.timeout"],
      ["denied", "oauth.declined"],
    ] as const) {
      const { started, keyring } = await signIn([{ id: 11, owner: "octo-org" }], { polls: { polls: [poll] } })
      expect(failure(started)).toMatchObject({ error: { reason } })
      const status = await runCli(["personal", "session", "status", "--json"], { keyring })
      expect(status.json().item).toMatchObject({ state: "missing" })
    }
  })

  it("refuses a repository the installation was not given, also a public one, with the page that adds it", async () => {
    const { service, keyring } = await signIn([{ id: 11, owner: "octo-org", repositories: [1] }])
    service.github.addRepo("octo-org", "app", 1)
    service.github.addRepo("octo-org", "public", 2)
    const notGranted = {
      error: {
        reason: "github.repo-not-granted",
        details: { configure_url: "https://github.com/organizations/octo-org/settings/installations/11" },
      },
    }
    for (const name of ["octo-org/public", "octo-org/missing"]) {
      const refused = await runCli(["personal", "repos", "add", name, "--json"], { keyring, service })
      expect(refused.json()).toMatchObject(notGranted)
    }
    const added = await runCli(["personal", "repos", "add", "octo-org/app", "--json"], { keyring, service })
    expect(added.json().item).toMatchObject({ added: true })
    expect((await runCli(["personal", "session", "end", "--json"], { keyring })).code).toBe(0)
  })

  it("WCGTHB_TOKEN wins over a kept app sign-in", async () => {
    const { keyring } = await signIn([{ id: 11, owner: "octo-org" }])
    const status = await runCli(["personal", "session", "status", "--json"], {
      keyring,
      env: { WCGTHB_TOKEN: FAKE_TOKEN, WCGTHB_TOKEN_OWNER: "octo-org" },
    })
    expect(status.json().item).toMatchObject({ method: "token", token_from: "environment", owner: "octo-org" })
  })

  it("a run with moved folders never refreshes the owner's sign-in, which GitHub rotates", async () => {
    const service = fakeGitHubApp({ installations: [{ id: 11, owner: "octo-org" }], accessExpiresIn: 1 })
    const keyring = memoryKeyring()
    await runCli(["personal", "session", "start", "--json"], { keyring, service, sleep: instantly })
    const kept = new Map(keyring.entries)
    const refused = await runCli(["personal", "api", "users", "get-authenticated", "--json"], { keyring, service })
    expect(refused.json()).toMatchObject({ error: { reason: "oauth.moved-rotating" } })
    expect(service.device.calls.some((call) => call.form.get("grant_type") === "refresh_token")).toBe(false)
    expect(keyring.entries).toEqual(kept)
  })

  it("session start token replaces an app sign-in with a fine-grained token", async () => {
    const { keyring } = await signIn([{ id: 11, owner: "octo-org" }])
    const token = await runCli(["personal", "session", "start", "token", "--owner", "octo-org", "--json"], {
      keyring,
      service: fakeGitHub(),
      stdin: FAKE_TOKEN,
    })
    expect(token.json().item).toMatchObject({ verified: true, owner: "octo-org" })
    const status = await runCli(["personal", "session", "status", "--json"], { keyring })
    expect(status.json().item).toMatchObject({ method: "token", owner: "octo-org", token_from: "keyring" })
  })
})
