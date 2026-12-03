import { Readable } from "node:stream"
import { apiCommandPath } from "@wirecat/cli-base/codegen"
import { neverAnswers, runScopeCases } from "@wirecat/cli-core/testing"
import { describe, it } from "vitest"
import { definition } from "./program.js"
import { FAKE_TOKEN, fakeGitHub } from "./testing/fake-github.js"
import { signedIn } from "./testing/harness.js"
import { offeredOperations } from "./testing/offered.js"

const stdin = () => Object.assign(Readable.from([FAKE_TOKEN]), { isTTY: false })

describe("each remote command runs inside cli-core's run", () => {
  const cases = runScopeCases({
    definition: definition(),
    commands: {
      "repos add": ["personal", "repos", "add", "octo-org/app"],
      "session start": ["personal", "session", "start", "--owner", "octo-org"],
      "session status": ["personal", "session", "status", "--check"],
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
      doctor:
        "cli-core's appDoctorCommand answers --online outside a run of its own; drop this once core runs it inside",
    },
    answering: () => {
      const github = fakeGitHub()
      github.addRepo("octo-org", "app", 1)
      return { keyring: signedIn(), fetch: github.fetch, stdin: stdin() }
    },
    silent: () => ({ keyring: signedIn(), fetch: neverAnswers, stdin: stdin() }),
  })
  for (const one of cases) it(one.name, () => one.run())
})
