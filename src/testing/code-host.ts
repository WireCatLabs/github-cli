import { hostsFetch, serviceApiCall } from "@wirecat/cli-core"
import { GRAPHQL_MANIFEST } from "../commands/api.js"
import { API } from "../config.js"
import type { ChosenRepo } from "../github/chosen.js"
import { graphqlFailure } from "../github/code-graphql.js"
import { githubCodeSource } from "../github/code-source.js"
import { GITHUB_HEADERS, githubFailure } from "../github/http.js"
import { DESKTOP } from "../identity.js"
import { FAKE_TOKEN, type FakeGitHub, fakeGitHub } from "./fake-github.js"

const MINUTE = 60_000
export const APP = "octo-org/app"
export const DOCS = "octo-org/docs"
export const CODE_REPOS: ChosenRepo[] = [
  { id: 101, name: APP, owner: "octo-org" },
  { id: 102, name: DOCS, owner: "octo-org" },
]

/**
 * The code source over the fake, through the same request path the CLI uses: REST alone, as before gthb#18, or with
 * GraphQL for the pull requests, as the CLI reads them.
 */
export const codeSourceOver = (
  github: FakeGitHub,
  repos: readonly ChosenRepo[] = CODE_REPOS,
  { graphql = false }: { graphql?: boolean } = {},
) => {
  const fetch = hostsFetch(DESKTOP.hosts, github.fetch)
  return githubCodeSource({
    repos,
    call: serviceApiCall({
      manifest: API.manifest,
      service: API.service,
      fetch,
      token: () => FAKE_TOKEN,
      headers: () => GITHUB_HEADERS,
      failure: githubFailure,
    }).withHeaders,
    ...(graphql
      ? {
          graphql: serviceApiCall({
            manifest: GRAPHQL_MANIFEST,
            service: API.service,
            fetch,
            token: () => FAKE_TOKEN,
            failure: graphqlFailure,
          }).withHeaders,
        }
      : {}),
  })
}

/**
 * A synthetic code host: in `octo-org/app` two old commits below the floor, then a history with a merge-commit
 * merge (#1, reviewed and line-commented), a squash merge (#2), an open pull request (#3) with a review and a
 * conversation comment, one with 150 files (#4), a release, a spike branch and an idea branch; `octo-org/docs` has
 * two commits and one open pull request. Every name is made up. Everything happens two hours before `now`, so a
 * change after it is past any overlap.
 */
export const codeHost = (start = Date.parse("2026-11-01T09:00:00Z")) => {
  let clock = start
  const github = fakeGitHub({ now: () => clock })
  github.addRepo("octo-org", "app", 101)
  github.addRepo("octo-org", "docs", 102)
  const later = (minutes = 60) => {
    clock += minutes * MINUTE
    return clock
  }
  const commit = (name: string, branch: string, message: string, files = [{ filename: `${message}.ts` }]) => {
    later(10)
    return github.commit(name, { branch, message, files })
  }

  commit(APP, "main", "root")
  commit(APP, "main", "base")
  later(24 * 60)
  const since = clock
  const tagged = commit(APP, "main", "config")

  github.branch(APP, "login", "main")
  commit(APP, "login", "login-form")
  github.openPull(APP, { number: 1, head: "login", title: "Add the login form", body: "Closes #7" })
  github.review(APP, 1, { state: "APPROVED", user: "octo-friend" })
  github.reviewComment(APP, 1, { path: "login-form.ts", body: "Name this field after the form." })
  later(10)
  github.mergePull(APP, 1, "merge", { deleteBranch: true })

  github.branch(APP, "cache", "main")
  commit(APP, "cache", "cache-a")
  commit(APP, "cache", "cache-b")
  github.openPull(APP, { number: 2, head: "cache", title: "Fix the cache" })
  later(10)
  github.mergePull(APP, 2, "squash", { deleteBranch: true })

  github.branch(APP, "theme", "main")
  commit(APP, "theme", "theme")
  github.openPull(APP, { number: 3, head: "theme", title: "Dark theme" })
  github.review(APP, 3, { state: "COMMENTED", body: "Looks close." })
  github.addComment(APP, 3, 7003, { body: "Ready for another look" })

  github.branch(APP, "bulk", "main")
  later(10)
  github.commit(APP, {
    branch: "bulk",
    message: "Rename the assets",
    files: Array.from({ length: 150 }, (_, at) => ({ filename: `assets/${at}.svg` })),
  })
  github.openPull(APP, { number: 4, head: "bulk", title: "Rename the assets" })

  later(10)
  github.release(APP, { tag: "v1.0.0", target: tagged })
  github.branch(APP, "spike", "main")
  const spike = [commit(APP, "spike", "spike-a"), commit(APP, "spike", "spike-b")]
  github.branch(APP, "idea", "main")
  commit(APP, "idea", "idea")

  commit(DOCS, "main", "install")
  commit(DOCS, "main", "usage")
  github.branch(DOCS, "typo", "main")
  commit(DOCS, "typo", "typo")
  github.openPull(DOCS, { number: 1, head: "typo", title: "Fix a typo" })

  later(120)
  return { github, later, since, now: () => clock, spike }
}
