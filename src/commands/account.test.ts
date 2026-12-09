import { existsSync } from "node:fs"
import { join } from "node:path"
import { memoryKeyring, resolvePaths } from "@wirecat/cli-base"
import { ProfileTokenStore } from "@wirecat/cli-core"
import { expect, it } from "vitest"
import { appSignedIn } from "../app-sign-in.js"
import { IDENTITY } from "../identity.js"
import { FAKE_TOKEN, fakeGitHub } from "../testing/fake-github.js"
import { fakeGitHubApp } from "../testing/fake-github-app.js"
import { runCli } from "../testing/harness.js"

const instantly = async () => {}

it("account remove forgets either sign-in; --keep-data keeps the chosen repositories, --delete-data deletes them", async () => {
  const keyring = memoryKeyring()
  const service = fakeGitHubApp({ installations: [{ id: 11, owner: "octo-org" }] })
  service.github.addRepo("octo-org", "app", 1)
  const run = (argv: string[], stdin?: string) =>
    runCli(["personal", ...argv, "--json"], { keyring, service, sleep: instantly, ...(stdin ? { stdin } : {}) })
  const app = () => appSignedIn({ profile: "personal", env: process.env, keyring })
  const token = () => new ProfileTokenStore({ app: IDENTITY, keyring }).signedIn("personal")
  const repos = async () => ((await run(["repos", "list"])).json().items as unknown[]).length

  expect((await run(["session", "start"])).code).toBe(0)
  expect((await run(["repos", "add", "octo-org/app"])).code).toBe(0)

  const unchosen = await run(["account", "remove", "--yes"])
  expect(unchosen.json()).toMatchObject({ error: { code: "validation_error", reason: "account-remove.no-choice" } })
  const dry = await run(["account", "remove", "--delete-data", "--dry-run"])
  expect(dry.code, dry.err).toBe(0)
  expect(app()).toBe(true)
  expect(await repos()).toBe(1)

  const kept = await run(["account", "remove", "--keep-data", "--yes"])
  expect(kept.code, kept.err).toBe(0)
  expect(kept.json().item).toMatchObject({
    data: "kept",
    revoked: null,
    removed: expect.arrayContaining([{ kind: "sign_in", target: "the WireCat App sign-in of personal" }]),
  })
  expect(app()).toBe(false)

  const restarted = await runCli(["personal", "session", "start", "token", "--owner", "octo-org", "--json"], {
    keyring,
    service: fakeGitHub(),
    stdin: FAKE_TOKEN,
  })
  expect(restarted.code, restarted.err).toBe(0)
  expect(await repos()).toBe(1)
  const deleted = await run(["account", "remove", "--delete-data", "--yes"])
  expect(deleted.code, deleted.err).toBe(0)
  expect(deleted.json().item).toMatchObject({
    data: "deleted",
    removed: expect.arrayContaining([{ kind: "sign_in", target: "the GitHub token of personal" }]),
  })
  expect(token()).toBe(false)
  const config = resolvePaths({ appName: IDENTITY.appName, prefix: IDENTITY.envPrefix, env: process.env }).config
  expect(existsSync(join(config, "repos", "personal.json"))).toBe(false)
  expect((await run(["session", "status"])).json().item).toMatchObject({ state: "missing" })
})
