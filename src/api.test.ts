import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { apiCommandPath, fakeApi, sampleOf } from "@wirecat/cli-base/codegen"
import { apiFlagOf, manifestBaseUrl, pacePathFor, type ServiceApiManifest, sendsBytes } from "@wirecat/cli-core"
import { afterEach, expect, it } from "vitest"
import { ACTIVITY_EVENTS, API } from "./config.js"
import { definitions } from "./generated/definitions.js"
import { IDENTITY } from "./identity.js"
import { FAKE_TOKEN } from "./testing/fake-github.js"
import { runCli } from "./testing/harness.js"
import { offeredOperations } from "./testing/offered.js"

const configFile = join(process.env.GTHB_CONFIG_DIR ?? "", "config.json")
const upload = join(process.env.GTHB_CONFIG_DIR ?? "", "..", "upload.bin")
const withPermissions = (permissions: Record<string, string>) => {
  mkdirSync(join(configFile, ".."), { recursive: true })
  writeFileSync(configFile, JSON.stringify({ profiles: { personal: { permissions } } }))
}
// Every case shares the profile's pace file, and a few hundred operations would wait for real past its burst.
afterEach(() => {
  rmSync(configFile, { force: true })
  rmSync(upload, { force: true })
  rmSync(pacePathFor(IDENTITY, "personal", process.env), { force: true })
})

type Operation = (typeof API.manifest.operations)[number]

const offered = offeredOperations

// A spec without sign-in, such as PokeAPI's, gives the manifest no securitySchemes.
const { security, securitySchemes }: ServiceApiManifest = API.manifest

// The fake checks each call's path, parameters and body, and the token where its security, else the spec's, names it.
const fake = () =>
  fakeApi({
    operations: API.manifest.operations,
    definitions,
    baseUrl: manifestBaseUrl(API.manifest),
    ...(security ? { security } : {}),
    ...(securitySchemes ? { securitySchemes } : {}),
    token: FAKE_TOKEN,
  })

const deleteKeys = [
  ...new Set(
    API.manifest.operations.flatMap((operation) =>
      (operation.permissions ?? []).map((permission) => permission.key).filter((key) => key.endsWith(".delete")),
    ),
  ),
]

const argsOf = (operation: Operation) => [
  ...operation.parameters
    // A required parameter with a default is left out: the command sends the default itself.
    .filter((parameter) => parameter.required && parameter.schema.default === undefined)
    .flatMap((parameter) => [`--${apiFlagOf(parameter.name)}`, String(sampleOf(parameter.schema, definitions))]),
  ...(sendsBytes(operation) ? ["--body-file", upload] : []),
  ...(operation.request?.schema
    ? ["--body", JSON.stringify(sampleOf({ type: "ref", ref: operation.request.schema }, definitions))]
    : []),
  ...(operation.effect === "destructive" ? ["--yes"] : []),
]

// One operation each part of `limits` must leave out, so dropping a part from src/config.ts fails here.
const LEFT_OUT = {
  contents: "repos/get-content",
  git: "git/get-blob",
  tarball: "repos/download-tarball-archive",
  zipball: "repos/download-zipball-archive",
  gists: "gists/get",
  logs: "actions/download-job-logs-for-workflow-run",
  archive: "migrations/download-archive-for-org",
  "fetch-report": "dependency-graph/fetch-sbom-report",
  "artifacts/{artifact_id}/{archive_format}": "actions/download-artifact",
  "search/code": "search/code",
  hooks: "repos/get-webhook-config-for-repo",
  hook: "apps/get-webhook-config-for-app",
  variables: "actions/list-repo-variables",
  "organization-variables": "actions/list-repo-organization-variables",
  readme: "repos/get-readme",
  license: "licenses/get-for-repo",
  annotations: "checks/list-annotations",
  codeowners: "repos/codeowners-errors",
  "copilot-spaces/{space_number}/resources": "copilot-spaces/get-resource-for-user",
  "private-registries": "private-registries/list-org-private-registries",
  "generate-report": "dependency-graph/generate-sbom-report",
}

const pathOf = (id: string) => {
  const operation = API.manifest.operations.find((one) => one.id === id)
  if (!operation) throw new Error(`no operation ${id}`)
  return apiCommandPath(operation)
}

it("the api group offers reads, and none that serves code, a secret or a signed download", () => {
  expect(offered.length).toBeGreaterThan(500)
  expect(offered.every((operation) => operation.effect === "read")).toBe(true)
  const ids = new Set(offered.map((operation) => operation.id))
  const all = new Set(API.manifest.operations.map((operation) => operation.id))
  for (const [part, id] of Object.entries(LEFT_OUT)) {
    expect(all.has(id), `${id} is in the spec`).toBe(true)
    expect(ids.has(id), `${part} leaves out ${id}`).toBe(false)
  }
  expect(Object.keys(LEFT_OUT).sort()).toEqual([...(API.limits.leftOutPaths ?? [])].sort())
  expect(ids.has("issues/list-for-repo")).toBe(true)
})

it("api show names why an operation that serves code is not offered", async () => {
  const shown = await runCli(["personal", "api", "show", pathOf("repos/get-content").join(" "), "--json"])
  expect(shown.code).not.toBe(0)
  expect(shown.err).toContain("this CLI leaves out contents")
})

it("an answer keeps no diff: patch is taken out of a commit and named under missing", async () => {
  withPermissions({ api: "allow" })
  const service = fakeApi({
    operations: API.manifest.operations,
    definitions,
    baseUrl: manifestBaseUrl(API.manifest),
    ...(security ? { security } : {}),
    ...(securitySchemes ? { securitySchemes } : {}),
    token: FAKE_TOKEN,
    answers: {
      "repos/get-commit": () => ({
        body: {
          ...(sampleOf({ type: "ref", ref: "Commit" }, definitions) as Record<string, unknown>),
          files: [
            {
              ...(sampleOf({ type: "ref", ref: "DiffEntry" }, definitions) as Record<string, unknown>),
              filename: "src/auth.ts",
              patch: "@@ -1 +1 @@",
            },
          ],
        },
      }),
    },
  })
  const ran = await runCli(
    [
      "personal",
      "api",
      ...pathOf("repos/get-commit"),
      "--owner",
      "octo-org",
      "--repo",
      "app",
      "--ref",
      "abc",
      "--json",
    ],
    { service },
  )
  expect(ran.code, ran.err).toBe(0)
  expect(ran.out).not.toContain("@@ -1 +1 @@")
  expect(ran.out).toContain("src/auth.ts")
  expect(JSON.stringify(ran.json().missing)).toContain("patch")
})

it("a 422 names GitHub's refused field and its code word, and says what the issue search needs", async () => {
  withPermissions({ api: "allow" })
  const refusing = (errors: Record<string, unknown>[]) =>
    fakeApi({
      operations: API.manifest.operations,
      definitions,
      baseUrl: manifestBaseUrl(API.manifest),
      ...(security ? { security } : {}),
      ...(securitySchemes ? { securitySchemes } : {}),
      token: FAKE_TOKEN,
      // The shape GitHub documents for a 422; the messages are made up and quote what was sent.
      answers: {
        "search/issues-and-pull-requests": () => ({
          status: 422,
          body: { message: "Validation Failed", errors, documentation_url: "https://docs.github.com/rest" },
        }),
      },
    })
  const search = (service: ReturnType<typeof refusing>) =>
    runCli(["personal", "api", ...pathOf("search/issues-and-pull-requests"), "--q", "secret words", "--json"], {
      service,
    })
  const kind = await search(
    refusing([
      {
        resource: "Search",
        field: "q",
        code: "invalid",
        message: "Query must include 'is:issue' or 'is:pull-request'",
      },
    ]),
  )
  expect(kind.code).not.toBe(0)
  expect(kind.json().error).toMatchObject({
    code: "validation_error",
    reason: "github.invalid",
    message: expect.stringContaining("add is:issue or is:pr to --q"),
  })
  const other = await search(
    refusing([{ resource: "Search", field: "q", code: "invalid", message: "secret words: bad" }]),
  )
  expect(other.json().error).toMatchObject({ message: expect.stringContaining("(422): q invalid") })
  expect(other.err).not.toContain("secret words")
})

it("--all reads from GitHub's first page without --page 1", async () => {
  withPermissions({ api: "allow" })
  const pages: string[] = []
  const service = fakeApi({
    operations: API.manifest.operations,
    definitions,
    baseUrl: manifestBaseUrl(API.manifest),
    ...(security ? { security } : {}),
    ...(securitySchemes ? { securitySchemes } : {}),
    token: FAKE_TOKEN,
    answers: {
      "search/issues-and-pull-requests": (call) => {
        pages.push(String(call.query.page ?? "first"))
        return {
          body: {
            ...(sampleOf({ type: "ref", ref: "SearchIssuesAndPullRequestsResponse" }, definitions) as object),
            items: [],
          },
        }
      },
    },
  })
  const ran = await runCli(
    ["personal", "api", ...pathOf("search/issues-and-pull-requests"), "--q", "is:issue login", "--all", "--json"],
    { service },
  )
  expect(ran.code, ran.err).toBe(0)
  expect(ran.json().items).toEqual([])
  expect(pages).toEqual(["first"])
})

const faking = (answers: Parameters<typeof fakeApi>[0]["answers"]) =>
  fakeApi({
    operations: API.manifest.operations,
    definitions,
    baseUrl: manifestBaseUrl(API.manifest),
    ...(security ? { security } : {}),
    ...(securitySchemes ? { securitySchemes } : {}),
    token: FAKE_TOKEN,
    answers,
  })

it("names only operations GitHub's description has, so a rename cannot leave an event's payload out unseen", () => {
  const ids = new Set(API.manifest.operations.map((operation) => operation.id))
  expect(ACTIVITY_EVENTS.filter((id) => !ids.has(id))).toEqual([])
})

it("an event keeps its payload, the pull request and the push's SHAs, without a diff (gthb#21)", async () => {
  withPermissions({ api: "allow" })
  const event = sampleOf({ type: "ref", ref: "Event" }, definitions) as Record<string, unknown>
  const review = sampleOf({ type: "ref", ref: "PullRequestReviewCommentEvent" }, definitions) as {
    comment: Record<string, unknown>
  }
  const push = { repository_id: 101, push_id: 7, ref: "refs/heads/main", before: "a1b2c3", head: "d4e5f6" }
  const service = faking({
    "activity/list-repo-events": () => ({
      body: [
        { ...event, type: "PushEvent", payload: push },
        {
          ...event,
          type: "PullRequestReviewCommentEvent",
          payload: { ...review, comment: { ...review.comment, diff_hunk: "@@ -1 +1 @@ fake0hunk" } },
        },
      ],
    }),
  })
  const argv = ["api", ...pathOf("activity/list-repo-events"), "--owner", "octo-org", "--repo", "app", "--json"]
  const ran = await runCli(["personal", ...argv], { service })
  expect(service.refusals).toEqual([])
  expect(ran.code, ran.err).toBe(0)
  expect((ran.json().item as Record<string, unknown>[])[0]?.payload).toEqual(push)
  expect(ran.out).not.toContain("fake0hunk")
  expect(ran.json().missing).toEqual([
    { field: "payload.comment.diff_hunk", why: "gthb removes it from every api answer" },
  ])
})

it("a deployment still loses its payload, named where it was", async () => {
  withPermissions({ api: "allow" })
  const deployment = sampleOf({ type: "ref", ref: "Deployment" }, definitions) as Record<string, unknown>
  const service = faking({
    "repos/get-deployment": () => ({ body: { ...deployment, payload: { deploy_key: "fake0deploy0marker" } } }),
  })
  const argv = ["api", ...pathOf("repos/get-deployment"), "--owner", "octo-org", "--repo", "app"]
  const ran = await runCli(["personal", ...argv, "--deployment-id", "1", "--json"], { service })
  expect(ran.code, ran.err).toBe(0)
  expect(ran.out).not.toContain("fake0deploy0marker")
  expect(ran.json().missing).toEqual([{ field: "payload", why: "gthb removes it from every api answer" }])
})

it("--all on a search stops at GitHub's 1,000 results with has_more, and says the sign-in sees granted repositories", async () => {
  withPermissions({ api: "allow" })
  const pages: string[] = []
  const service = faking({
    "search/issues-and-pull-requests": (call) => {
      pages.push(String(call.query.page ?? "1"))
      const page = Number(call.query.page ?? 1)
      const issue = sampleOf({ type: "ref", ref: "IssueSearchResultItem" }, definitions) as Record<string, unknown>
      return {
        body: {
          ...(sampleOf({ type: "ref", ref: "SearchIssuesAndPullRequestsResponse" }, definitions) as object),
          total_count: 4321,
          items: Array.from({ length: 100 }, (_, at) => ({ ...issue, number: (page - 1) * 100 + at + 1 })),
        },
      }
    },
  })
  const argv = ["api", ...pathOf("search/issues-and-pull-requests"), "--q", "is:issue login", "--per-page", "100"]
  const ran = await runCli(["personal", ...argv, "--all", "--json=number"], { service })
  expect(service.refusals).toEqual([])
  expect(ran.code, ran.err).toBe(0)
  expect(ran.json().items).toHaveLength(1000)
  expect(pages).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"])
  expect(ran.json().page).toMatchObject({ has_more: true })
  // The sample hit's repository also loses its temp_clone_token, named under its own path.
  const gaps = (answer: Record<string, unknown>) =>
    (answer.missing as { field: string; why: string }[]).filter((one) => one.field === "items")
  expect(gaps(ran.json())).toEqual([
    {
      field: "items",
      why: "GitHub serves only the first 1,000 results, of 4,321 that match; narrow the query to read the rest",
    },
    { field: "items", why: expect.stringContaining("sees public repositories and the ones it was granted") },
  ])
  const one = await runCli(["personal", ...argv, "--json"], { service })
  expect(gaps(one.json())).toEqual([
    { field: "items", why: expect.stringContaining("sees public repositories and the ones it was granted") },
  ])
})

it("a page past a search's 1,000 results says so and how to narrow it", async () => {
  withPermissions({ api: "allow" })
  const service = faking({
    "search/issues-and-pull-requests": () => ({
      status: 422,
      body: {
        message: "Only the first 1000 search results are available",
        documentation_url: "https://docs.github.com",
      },
    }),
  })
  const argv = ["api", ...pathOf("search/issues-and-pull-requests"), "--q", "is:issue login", "--page", "11", "--json"]
  const ran = await runCli(["personal", ...argv], { service })
  expect(ran.code).not.toBe(0)
  expect(ran.json().error).toMatchObject({
    reason: "github.invalid",
    message: expect.stringContaining("GitHub serves the first 1,000 results of a search"),
  })
})

// Pinned here, not read from src/config.ts: a field dropped there must fail a test, not lose its own.
const REMOVED = [
  "patch",
  "diff_hunk",
  "output.text",
  "output.summary",
  "payload",
  "secret",
  "download_url",
  "artifact_url",
  "bundle_url",
  "temp_download_token",
  "temp_clone_token",
]

it("removes every pinned field from api answers", () => {
  expect([...(API.limits.removedFields ?? [])].sort()).toEqual([...REMOVED].sort())
})

it.each(REMOVED.map((field) => [field]))("an answer keeps no %s, at any depth", async (field) => {
  withPermissions({ api: "allow" })
  const repo = sampleOf({ type: "ref", ref: "FullRepository" }, definitions) as Record<string, unknown>
  const marker = `fake0${field.replace(/\W/g, "0")}0marker`
  const [outer, inner] = field.split(".")
  const held = inner ? { [String(outer)]: { title: "kept title", [inner]: marker } } : { [field]: marker }
  // The answer is GitHub's repository with the field added where no schema has it: fakeApi would refuse that.
  const body = { ...repo, full_name: "octo-org/app", ...held, parent: { ...repo, ...held } }
  const service = {
    fetch: async () => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } }),
  }
  const argv = ["personal", "api", ...pathOf("repos/get"), "--owner", "octo-org", "--repo", "app", "--json"]
  const ran = await runCli(argv, { service })
  expect(ran.code, ran.err).toBe(0)
  expect(ran.out).toContain("octo-org/app")
  expect(ran.out).not.toContain(marker)
})

it("a check run keeps its title, not its report's summary or text, which can quote code", async () => {
  withPermissions({ api: "allow" })
  const run = sampleOf({ type: "ref", ref: "CheckRun" }, definitions) as Record<string, unknown>
  const service = fakeApi({
    operations: API.manifest.operations,
    definitions,
    baseUrl: manifestBaseUrl(API.manifest),
    ...(security ? { security } : {}),
    ...(securitySchemes ? { securitySchemes } : {}),
    token: FAKE_TOKEN,
    answers: {
      "checks/get": () => ({
        body: {
          ...run,
          output: {
            ...(run.output as Record<string, unknown>),
            title: "2 lint errors",
            summary: "eslint failed at src/auth.ts:3 `const key = readSummaryKey()`",
            text: "src/auth.ts:3 const key = readKey()",
          },
        },
      }),
    },
  })
  const argv = ["api", ...pathOf("checks/get"), "--owner", "octo-org", "--repo", "app", "--check-run-id", "7"]
  const json = await runCli(["personal", ...argv, "--json"], { service })
  expect(json.code, json.err).toBe(0)
  expect(json.out).not.toContain("readKey")
  expect(json.out).not.toContain("readSummaryKey")
  expect(json.out).toContain("2 lint errors")
})

it("api list names the offered operations, without calling the service", async () => {
  const service = fake()
  const listed = await runCli(["personal", "api", "list", "--json"], { service })
  expect(listed.code, listed.err).toBe(0)
  expect(JSON.stringify(listed.json())).toContain(pathOf("issues/list-for-repo").join(" "))
  expect(service.calls).toEqual([])
})

it("api show describes an operation from the generated files, without calling the service", async () => {
  const [operation] = offered
  const service = fake()
  const name = apiCommandPath(operation ?? { command: "" }).join(" ")
  const shown = await runCli(["personal", "api", "show", name, "--json"], { service })
  expect(shown.code, shown.err).toBe(0)
  expect(shown.json().item).toMatchObject({ operation: { id: operation?.id } })
  expect(service.calls).toEqual([])
})

// One test each, so a large API stays inside the per-test timeout and a failure names its operation.
it.each(offered.map((operation) => [operation.command, operation] as const))(
  "sends %s as the spec describes it",
  async (_, operation) => {
    writeFileSync(upload, new Uint8Array([0x89, 0x50, 0x4e, 0x47]))
    withPermissions({ api: "allow", ...Object.fromEntries(deleteKeys.map((key) => [key, "allow"])) })
    const service = fake()
    const argv = ["personal", "api", ...apiCommandPath(operation), ...argsOf(operation), "--json"]
    const ran = await runCli(argv, { service })
    expect(ran.code, ran.err).toBe(0)
    expect(service.refusals).toEqual([])
    expect(service.calls).toHaveLength(1)
  },
)
