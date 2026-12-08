import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { CliError, isCliError } from "@wirecat/cli-base"
import { hostsFetch, serviceApiCall } from "@wirecat/cli-core"
import { type DocumentWarning, documentProfile, syncDocuments } from "@wirecat/cli-core/documents"
import { type DocumentFaultRun, documentSourceContract } from "@wirecat/cli-core/testing"
import { afterEach, describe, expect, it } from "vitest"
import { API } from "../config.js"
import { DESKTOP, IDENTITY } from "../identity.js"
import { FAKE_TOKEN, type FakeGitHub } from "../testing/fake-github.js"
import { CHOSEN, octoOrg } from "../testing/github-scenario.js"
import { type EtagCache, etagFetch, syncKept } from "./etag.js"
import { GITHUB_HEADERS, githubFailure } from "./http.js"
import { type GitHubFile, isFolder, readmeSource } from "./readme.js"

const fakes: FakeGitHub[] = []

afterEach(() => {
  expect(fakes.splice(0).flatMap((fake) => fake.refusals)).toEqual([])
})

const memoryCache = (): EtagCache => {
  const held = new Map<string, Parameters<EtagCache["set"]>[1]>()
  return { get: (url) => held.get(url), set: (url, one) => held.set(url, one), forget: (url) => held.delete(url) }
}

const recordOf = (call: ReturnType<typeof serviceApiCall>) => (repo: (typeof CHOSEN)[number]) =>
  call("repos/get", {
    path: { owner: repo.owner, repo: repo.name.slice(repo.owner.length + 1) },
    query: {},
    headers: {},
    fields: {},
  }) as Promise<Record<string, unknown>>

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
  const listing = call(etagFetch(fetch, cache, syncKept))
  return readmeSource({
    account: "github.com/9001/octo-org",
    repos: () => CHOSEN,
    listing,
    repository: recordOf(listing),
    read: call(fetch),
    saveDetails: () => {},
    warn: (one) => warnings.push(one),
  })
}

// The README answered as GitHub refuses a malformed request, through the same request path.
const readmeSourceFailing = (github: FakeGitHub, warnings: DocumentWarning[], status: number) => {
  const fetch = hostsFetch(DESKTOP.hosts, async (input, init) =>
    String(input).endsWith("/readme")
      ? new Response(JSON.stringify({ message: "Validation Failed" }), {
          status,
          headers: { "content-type": "application/json" },
        })
      : github.fetch(input, init),
  )
  const call = serviceApiCall({
    manifest: API.manifest,
    service: API.service,
    fetch,
    token: () => FAKE_TOKEN,
    headers: () => GITHUB_HEADERS,
    failure: githubFailure,
  })
  return readmeSource({
    account: "github.com/9001/octo-org",
    repos: () => CHOSEN,
    listing: call,
    repository: recordOf(call),
    read: call,
    saveDetails: () => {},
    warn: (one) => warnings.push(one),
  })
}

const scenario = () => {
  const made = octoOrg()
  fakes.push(made.github)
  return made
}

/** The sync cli-core runs, over the profile's state files in a folder of its own and an index in memory. */
const syncer = (github: FakeGitHub) => {
  const dir = mkdtempSync(join(tmpdir(), "gthb-readmes-"))
  const env = { WCGTHB_STATE_DIR: join(dir, "state"), WCGTHB_CONFIG_DIR: join(dir, "config") }
  const state = documentProfile<GitHubFile>(IDENTITY, env, "personal").state("github.com/9001/octo-org")
  const held = new Map<string, string>()
  const source = sourceOver(github)
  return async (run: Partial<DocumentFaultRun<GitHubFile>> = {}) => {
    const result = await syncDocuments<GitHubFile>({
      source: run.wrap ? run.wrap(source) : source,
      index: {
        save: async (_principal, content) => {
          held.set(content.metadata.id, content.markdown)
          return `document:${held.size}`
        },
        remove: async (_principal, id) => {
          held.delete(id)
        },
        openPictures: async () => {
          throw new CliError("not_found", "no pictures")
        },
      },
      state,
      principal: "github.com/9001/octo-org",
      roots: ["repo-101", "repo-102"],
      textLimit: 1_000_000,
      max: 1_000,
      maxEntries: 1_000,
      isFolder,
      skipReason: () => undefined,
      retryable: () => false,
      errorOf: (error) => (isCliError(error) ? error : new CliError("provider_error", String(error))),
      assertHeld: () => undefined,
      storeVersion: "test",
      ...(run.budget ? { budget: run.budget } : {}),
      ...(run.deadline ? { deadline: run.deadline } : {}),
      ...(run.signal ? { signal: run.signal } : {}),
    })
    return { result, saved: [...held.keys()] }
  }
}

describe("documentSourceContract over the GitHub fake", () => {
  for (const c of documentSourceContract(() => {
    const { github, later } = scenario()
    // The fault cases' sync reads both chosen repositories: one folder's single README is too small a tree to cut.
    github.setReadme("octo-org/docs", { text: "# Docs\n\nHow to install the app." })
    return {
      source: sourceOver(github),
      root: "repo-101",
      isFolder,
      change: async () => {
        later()
        github.setReadme("octo-org/app", { text: "# App\n\nThe zeppelin dashboard, now with alerts." })
      },
      remove: async () => {
        github.setReadme("octo-org/docs")
        return "readme-102"
      },
      missing: "readme-999",
      // No `deny`: a repository's folder holds its README alone, and the case needs a second document that answers.
      faults: { sync: syncer(github), sameToken: () => sourceOver(github) },
    }
  }))
    it(c.name, c.run)
})

describe("the README source", () => {
  it("names a repository GitHub no longer shows as refused, not as one without a README", async () => {
    const { github } = scenario()
    const docs = github.repos[1]
    if (docs) docs.refuses = 404
    const warnings: DocumentWarning[] = []
    expect(await sourceOver(github, warnings).children("repo-102")).toEqual([])
    expect(warnings).toEqual([
      expect.objectContaining({
        reason: "readme.refused",
        message: expect.stringMatching(/^GitHub refused octo-org\/docs:/),
      }),
    ])
  })

  it("keeps a README over GitHub's 1 MB by name, without text, instead of failing", async () => {
    const { github } = scenario()
    const app = github.repos[0]
    if (app?.readme) Object.assign(app.readme, { content: "", encoding: "none", size: 2_000_000 })
    const source = sourceOver(github)
    await source.children("repo-101")
    const read = await source.content("readme-101")
    expect(read.markdown).toBe("")
    expect(read.notRead).toContain("1 MB")
  })

  it("a request GitHub cannot take stops the run: only a refused repository is a warning", async () => {
    const { github } = scenario()
    const warnings: DocumentWarning[] = []
    const source = readmeSourceFailing(github, warnings, 422)
    await expect(source.children("repo-101")).rejects.toMatchObject({ details: { status: 422 } })
    expect(warnings).toEqual([])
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

  it("a repository without a README has no document and no warning: it is the repository's normal state", async () => {
    const { github } = scenario()
    const warnings: DocumentWarning[] = []
    expect(await sourceOver(github, warnings).children("repo-102")).toEqual([])
    expect(warnings).toEqual([])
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
