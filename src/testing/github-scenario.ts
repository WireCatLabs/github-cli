import { hostsFetch, serviceApiCall } from "@wirecat/cli-core"
import { API } from "../config.js"
import type { ChosenRepo } from "../github/chosen.js"
import { GITHUB_HEADERS, githubFailure } from "../github/http.js"
import { githubSource } from "../github/source.js"
import { DESKTOP } from "../identity.js"
import { FAKE_TOKEN, type FakeGitHub, fakeGitHub } from "./fake-github.js"

const HOUR = 3_600_000

/**
 * One synthetic organization with two repositories: in `octo-org/app` two issues (one closed as not planned), a pull
 * request the issues list also returns, comments on both, a label, a milestone and an assignee; `octo-org/docs` has
 * one issue and no README; `octo-org/app` has one. Every name is made up.
 */
export const octoOrg = (start = Date.parse("2026-11-20T10:00:00Z")) => {
  let now = start
  const github = fakeGitHub({ now: () => now })
  github.addRepo("octo-org", "app", 101)
  github.addRepo("octo-org", "docs", 102)
  github.addLabel("octo-org/app", 501, "bug")
  github.addMilestone("octo-org/app", 601, 1, { title: "v1.0", due_on: "2026-12-15T00:00:00Z" })
  github.addAssignee("octo-org/app", 9001, "octo-owner")
  github.addIssue("octo-org/app", 1, {
    title: "Login fails after an hour",
    labels: [{ id: 501, name: "bug" }],
    assignees: [{ id: 9001, login: "octo-owner" }],
    milestone: { id: 601, number: 1, title: "v1.0" },
  })
  github.addIssue("octo-org/app", 2, {
    title: "Dark theme",
    state: "closed",
    state_reason: "not_planned",
    closed_at: new Date(start).toISOString(),
  })
  github.addIssue("octo-org/app", 3, { title: "Refresh the token in the background" }, true)
  github.addComment("octo-org/app", 1, 7001, { body: "Seen on staging too" })
  github.addComment("octo-org/app", 3, 7002, { body: "Looks good to me" })
  github.addIssue("octo-org/docs", 1, { title: "Install guide is out of date" })
  github.setReadme("octo-org/app", { text: "# App\n\nThe zeppelin dashboard for octo-org." })
  return {
    github,
    /** Moves GitHub's clock on, so what changes next is newer than everything before. */
    later: (hours = 1) => {
      now += hours * HOUR
      return now
    },
  }
}

export const CHOSEN: ChosenRepo[] = [
  { id: 101, name: "octo-org/app", owner: "octo-org" },
  { id: 102, name: "octo-org/docs", owner: "octo-org" },
]

/** The source over the fake, through the same request path the CLI uses. */
export const sourceOver = (github: FakeGitHub, repos: readonly ChosenRepo[] = CHOSEN, now?: () => number) =>
  githubSource({
    repos,
    ...(now ? { now } : {}),
    call: serviceApiCall({
      manifest: API.manifest,
      service: API.service,
      fetch: hostsFetch(DESKTOP.hosts, github.fetch),
      token: () => FAKE_TOKEN,
      headers: () => GITHUB_HEADERS,
      failure: githubFailure,
    }).withHeaders,
  })
