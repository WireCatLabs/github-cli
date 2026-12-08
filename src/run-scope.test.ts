import { Readable } from "node:stream"
import { apiCommandPath } from "@wirecat/cli-base/codegen"
import { neverAnswers, runScopeCases } from "@wirecat/cli-core/testing"
import { describe, it } from "vitest"
import { definition } from "./program.js"
import { FAKE_TOKEN, fakeGitHub } from "./testing/fake-github.js"
import { fakeGitHubApp } from "./testing/fake-github-app.js"
import { signedIn } from "./testing/harness.js"
import { offeredOperations } from "./testing/offered.js"

const stdin = () => Object.assign(Readable.from([FAKE_TOKEN]), { isTTY: false })

describe("each remote command runs inside cli-core's run", () => {
  const cases = runScopeCases({
    definition: definition(),
    commands: {
      "repos add": ["personal", "repos", "add", "octo-org/app"],
      "session start": ["personal", "session", "start"],
      "session start token": ["personal", "session", "start", "token", "--owner", "octo-org"],
      "session status": ["personal", "session", "status", "--check"],
      "repos branches": ["personal", "repos", "branches", "octo-org/app"],
      "repos force-pushes": ["personal", "repos", "force-pushes", "octo-org/app"],
      "repos stats": ["personal", "repos", "stats", "octo-org/app"],
      "people activity": ["personal", "people", "activity", "octo-owner"],
      "api graphql": ["personal", "api", "graphql", "query { viewer { login } }"],
    },
    skip: {
      ...Object.fromEntries(
        offeredOperations.map((operation) => [
          `api ${apiCommandPath(operation).join(" ")}`,
          "cli-core's serviceApiCommand runs it in its run; src/api.test.ts sends each one",
        ]),
      ),
      "mcp serve": "listens until stopped",
      "memories extract": "needs a synced document and a model; cli-core's documents kit runs it in its run",
      sync: "cli-core's addTrackerCommands runs it in its run; src/tracker.test.ts syncs",
      ...Object.fromEntries(
        ["issues create", "issues update", "issues comments create"].map((name) => [
          name,
          "cli-core's addTrackerCommands runs it in its run, and it is deny by default; src/writes.test.ts writes",
        ]),
      ),
      ...Object.fromEntries(
        ["pulls update", "pulls comments create", "pulls comments reply"].map((name) => [
          name,
          "cli-core's addCodeCommands runs it in its run, and it is deny by default; src/pull-writes.test.ts writes",
        ]),
      ),
      ...Object.fromEntries(
        ["projects rows add", "projects rows update", "projects rows archive", "projects rows remove"].map((name) => [
          name,
          "inCommandRun runs it; it needs a synced project, so src/projects.test.ts writes each",
        ]),
      ),
      doctor:
        "cli-core's appDoctorCommand answers --online outside a run of its own; drop this once core runs it inside",
    },
    answering: () => {
      const app = fakeGitHubApp({ installations: [{ id: 11, owner: "octo-org" }] })
      const github = fakeGitHub()
      github.addRepo("octo-org", "app", 1)
      // A token only the app's sign-in carries goes to the app's fake; the rest to the fine-grained token's.
      const fetch = (input: string | URL | Request, init?: RequestInit) => {
        const request = new Request(input, init)
        const host = new URL(request.url).hostname
        const appToken = /synthetic-access/.test(request.headers.get("authorization") ?? "")
        return host === "github.com" || appToken ? app.fetch(input, init) : github.fetch(input, init)
      }
      return { keyring: signedIn(), fetch, stdin: stdin(), sleep: async () => {} }
    },
    silent: () => ({ keyring: signedIn(), fetch: neverAnswers, stdin: stdin() }),
  })
  // cli-core's device sign-in ends a silent run as `timeout`, not `outcome_unknown`: nothing is kept before GitHub
  // answers with a token, so no write may have landed here. cli-core decides that answer, not gthb.
  const DEVICE_TIMEOUT = "session start ends in outcome_unknown at --timeout when the service never answers"
  for (const one of cases) (one.name === DEVICE_TIMEOUT ? it.skip : it)(one.name, () => one.run())
})
