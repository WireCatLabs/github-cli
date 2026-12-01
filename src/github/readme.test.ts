import { hostsFetch, serviceApiCall } from "@wirecat/cli-core"
import type { DocumentWarning } from "@wirecat/cli-core/documents"
import { documentSourceContract } from "@wirecat/cli-core/testing"
import { afterEach, describe, expect, it } from "vitest"
import { API } from "../config.js"
import { DESKTOP } from "../identity.js"
import { FAKE_TOKEN, type FakeGitHub } from "../testing/fake-github.js"
import { CHOSEN, octoOrg } from "../testing/github-scenario.js"
import { type EtagCache, etagFetch } from "./etag.js"
import { GITHUB_HEADERS, githubFailure } from "./http.js"
import { isFolder, KEPT, readmeSource } from "./readme.js"

const fakes: FakeGitHub[] = []

afterEach(() => {
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

const memoryCache = (): EtagCache => {
  const held = new Map<string, { etag: string; answer: Record<string, unknown> }>()
  return { get: (url) => held.get(url), set: (url, one) => held.set(url, one), forget: (url) => held.delete(url) }
}

const sourceOver = (github: FakeGitHub, warnings: DocumentWarning[] = [], cache = memoryCache()) => {
  const fetch = hostsFetch(DESKTOP.hosts, github.fetch)
  const call = (send: typeof fetch) =>
    serviceApiCall({
      manifest: API.manifest,
      service: API.service,
      fetch: send,
      token: () => FAKE_TOKEN,
      headers: () => GITHUB_HEADERS,
      failure: githubFailure,
    })
  return readmeSource({
    account: "github.com/9001/octo-org",
    repos: () => CHOSEN,
    listing: call(etagFetch(fetch, cache, KEPT)),
    read: call(fetch),
    saveDetails: () => {},
    warn: (one) => warnings.push(one),
  })
}

const scenario = () => {
  const made = octoOrg()
  fakes.push(made.github)
  return made
}

describe("documentSourceContract over the GitHub fake", () => {
  for (const c of documentSourceContract(() => {
    const { github, later } = scenario()
    return {
      source: sourceOver(github),
      root: "repo-101",
      isFolder,
      change: async () => {
        later()
        github.setReadme("octo-org/app", { text: "# App\n\nThe zeppelin dashboard, now with alerts." })
      },
      remove: async () => {
        github.setReadme("octo-org/app")
        return "readme-101"
      },
      missing: "readme-999",
    }
  }))
    it(c.name, c.run)
})

describe("the README source", () => {
  it("names the account the tracker reads, so one sync holds both halves", async () => {
    expect(await sourceOver(scenario().github).identity()).toBe("github.com/9001/octo-org")
  })

  it("an unchanged README is asked with its ETag, answered 304, and keeps its version", async () => {
    const { github } = scenario()
    const cache = memoryCache()
    const first = await sourceOver(github, [], cache).children("repo-101")
    const sent = github.calls.length
    const second = await sourceOver(github, [], cache).children("repo-101")
    expect(second.map((one) => one.version)).toEqual(first.map((one) => one.version))
    const asked = github.calls.slice(sent)
    expect(asked.every((call) => call.headers.has("if-none-match"))).toBe(true)
    // The 304 brought no text, so the text is one plain read more.
    const reading = sourceOver(github, [], cache)
    await reading.children("repo-101")
    const before = github.calls.length
    expect((await reading.content("readme-101")).markdown).toContain("zeppelin dashboard")
    expect(github.calls.slice(before).map((call) => [call.operation, call.headers.has("if-none-match")])).toEqual([
      ["repos/get-readme", false],
    ])
  })

  it("a repository without a README has no document and a warning, not a failure", async () => {
    const { github } = scenario()
    const warnings: DocumentWarning[] = []
    expect(await sourceOver(github, warnings).children("repo-102")).toEqual([])
    expect(warnings).toEqual([expect.objectContaining({ id: "readme-102", reason: "readme.none" })])
  })

  it("a repository GitHub refuses stays a chosen folder, and its README is a warning", async () => {
    const { github } = scenario()
    const docs = github.repos[1]
    if (docs) docs.refuses = 403
    const warnings: DocumentWarning[] = []
    const source = sourceOver(github, warnings)
    expect(await source.metadata("repo-102")).toMatchObject({ id: "repo-102", name: "octo-org/docs" })
    expect(await source.children("repo-102")).toEqual([])
    expect(warnings).toEqual([expect.objectContaining({ reason: "readme.refused" })])
  })

  it("a spent rate limit stops the run instead of hiding a README", async () => {
    const { github } = scenario()
    github.setRateLimit(0)
    await expect(sourceOver(github).children("repo-101")).rejects.toMatchObject({ code: "rate_limited" })
  })
})
