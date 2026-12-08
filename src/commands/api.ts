import { DEFAULT_RETRY } from "@wirecat/cli-base"
import { retrying } from "@wirecat/cli-base/http"
import { hostsFetch, Pacer, pacePathFor, serviceApiCall, serviceApiCommand, serviceApiWriter } from "@wirecat/cli-core"
import type { Command } from "commander"
import { API, configuration } from "../config.js"
import { contextOf, PACE, perMinuteOf, type ServiceEnvironment, tokenOf } from "../context.js"
import type { ChosenRepo } from "../github/chosen.js"
import { GRAPHQL_REPOSITORY, GRAPHQL_URL, graphqlFailure } from "../github/code-graphql.js"
import { etagCache, etagFetch, syncKept } from "../github/etag.js"
import { GITHUB_HEADERS, githubFailure, repoPath, secondaryLimitWaits } from "../github/http.js"
import { type GitHubGraphqlSend, PROJECT_ARCHIVE } from "../github/project-writer.js"
import type { GitHubSend } from "../github/writer.js"
import { DESKTOP, IDENTITY } from "../identity.js"

/** The service's hosts and nothing else (WC-CMD-32), over the test's fake when it gives one. */
export const serviceFetch = (environment: ServiceEnvironment) => hostsFetch(DESKTOP.hosts, environment.fetch)

/**
 * Reads across repositories. gthb signs in only with a fine-grained token or WireCat App (src/context.ts), and both see
 * public repositories and the ones they were granted: GitHub leaves the rest out and still answers in full.
 */
const ACROSS_REPOSITORIES = new Set([
  "search/issues-and-pull-requests",
  "search/commits",
  "search/repos",
  "activity/list-events-for-authenticated-user",
  "activity/list-org-events-for-authenticated-user",
  "activity/list-received-events-for-user",
])

const GRANTED_ONLY = {
  field: "items",
  why:
    "this sign-in sees public repositories and the ones it was granted; GitHub leaves out what other private " +
    "repositories hold",
}

/**
 * GitHub's REST API from its description, read operations only and none that serves code (`limits` in src/config.ts):
 * `api list`, `api show` and one command per operation, through cli-core's shared group. The requests keep the
 * profile's pace, carry the profile's token and the REST version, and a spent rate limit reads as one.
 */
export const API_OPTIONS = {
  ...API,
  app: IDENTITY,
  gaps: (_command: Command, operation: { id: string }) => (ACROSS_REPOSITORIES.has(operation.id) ? [GRANTED_ONLY] : []),
  configuration,
  fetch: (command: Command) => {
    const { environment, env, profile, settings } = contextOf(command)
    const perMinute = perMinuteOf(settings)
    return retrying(secondaryLimitWaits(serviceFetch(environment)), {
      // GitHub's secondary limit asks for a minute; cli-base waits 30 s at most and returns a longer one unwaited.
      retry: { ...DEFAULT_RETRY, maxRetryAfterMs: 120_000 },
      ...(perMinute > 0 ? { pacer: new Pacer(pacePathFor(IDENTITY, profile, env), { ...PACE, perMinute }) } : {}),
      ...(environment.sleep ? { sleep: environment.sleep } : {}),
    })
  },
  token: tokenOf,
  headers: () => GITHUB_HEADERS,
  failure: githubFailure,
  schemas: () => import("../generated/schemas.js").then((module) => module.schemas),
  definitions: () => import("../generated/definitions.js").then((module) => module.definitions),
}

export const apiCommand = (): Command => serviceApiCommand(API_OPTIONS)

/**
 * The issue and pull request writes of src/github/writer.ts and code-writer.ts through cli-core's `serviceApiWriter`:
 * the guard, journal line, token, pace and refusals of the `api` group, over the allowlisted write operations only.
 * The `api` group itself stays read-only, so these are no raw command. cli-core never follows a redirect for a write
 * (cli-core#3798): an issue transferred since the sync answers 301, which is refused, never sent again elsewhere.
 */
const WRITE_OPTIONS = {
  ...API_OPTIONS,
  // A project item's DELETE is the one `destructive` operation the allowlist holds (scripts/spec-model.ts WRITES).
  manifest: { ...API.manifest, operations: API.manifest.operations.filter((one) => one.effect !== "read") },
  limits: { removedFields: API.limits.removedFields },
}

export const githubSend = (command: Command): GitHubSend => {
  const write = serviceApiWriter(WRITE_OPTIONS)
  return async (operation, { path, body }, { confirmed, keys }) => {
    // The tracker command asked about its own key; the operation's `api.*` key is the same write, not asked again.
    const asked = confirmed?.some((key) => keys.includes(key))
      ? [...confirmed, `api.${operation.replace("/", ".")}`]
      : confirmed
    const written = await write(
      command,
      operation,
      { path, query: {}, headers: {}, fields: {}, ...(body === undefined ? {} : { body: JSON.stringify(body) }) },
      { ...(asked ? { confirmed: asked } : {}), keys },
    )
    return written.result
  }
}

const GRAPHQL_WRITE_MANIFEST = {
  operations: [PROJECT_ARCHIVE],
  servers: [{ url: GRAPHQL_URL }],
  securitySchemes: API.manifest.securitySchemes,
  security: API.manifest.security,
}

/**
 * The one GraphQL write gthb sends, a project item's archive, which GitHub's REST API lacks: the same guard, journal
 * line, token and pace as the REST writes. No other mutation is in its manifest.
 */
export const githubGraphqlSend = (command: Command): GitHubGraphqlSend => {
  const write = serviceApiWriter({
    ...API_OPTIONS,
    manifest: GRAPHQL_WRITE_MANIFEST,
    limits: {},
    failure: graphqlFailure,
  })
  return async (operation, variables, { confirmed, keys }) => {
    const asked = confirmed?.some((key) => keys.includes(key))
      ? [...confirmed, `api.${operation.replace("/", ".")}`]
      : confirmed
    const written = await write(
      command,
      operation,
      { path: {}, query: {}, headers: {}, fields: {}, body: JSON.stringify(variables) },
      { ...(asked ? { confirmed: asked } : {}), keys },
    )
    return written.result
  }
}

export const GRAPHQL_MANIFEST = {
  operations: [GRAPHQL_REPOSITORY],
  servers: [{ url: GRAPHQL_URL }],
  securitySchemes: API.manifest.securitySchemes,
  security: API.manifest.security,
}

/**
 * GitHub's REST API with the profile's token, for the sync and `repos add`: the same requests, pace and refusals as
 * the api group, without its `limits`, so the README's text reaches the store. `.withHeaders` gives the answers whole.
 */
export const githubCall = (
  command: Command,
  fetch = API_OPTIONS.fetch(command),
  token: () => string | Promise<string> = () => tokenOf(command),
) =>
  serviceApiCall({
    manifest: API.manifest,
    service: API.service,
    fetch,
    token,
    headers: API_OPTIONS.headers,
    failure: API_OPTIONS.failure,
  })

export interface SyncReads {
  /** GitHub's REST API asked with the last answer's ETag where `syncKept` keeps one: a 304 costs no rate limit. */
  call: ReturnType<typeof githubCall>
  /** The repository's record, read once in a run and shared by the tracker, the READMEs and the code sync. */
  repository: (repo: ChosenRepo) => Promise<Record<string, unknown>>
}

// cli-core's run() builds a new program for every command, an MCP server's included, so a command is one run.
const runs = new WeakMap<Command, SyncReads>()

/** The reads a `sync` shares between its parts (gthb#33). */
export const syncReads = (command: Command): SyncReads => {
  const known = runs.get(command)
  if (known) return known
  const { env, profile } = contextOf(command)
  const call = githubCall(command, etagFetch(API_OPTIONS.fetch(command), etagCache(profile, env), syncKept))
  const records = new Map<number, Promise<Record<string, unknown>>>()
  const reads: SyncReads = {
    call,
    repository: (repo) => {
      let record = records.get(repo.id)
      if (!record) {
        record = call("repos/get", { path: repoPath(repo), query: {}, headers: {}, fields: {} }) as Promise<
          Record<string, unknown>
        >
        records.set(repo.id, record)
      }
      return record
    },
  }
  runs.set(command, reads)
  return reads
}

/**
 * GitHub's GraphQL API with the same token, pace, host check and run record, for the code sync's pull requests: one
 * request a page of 25 with their parts. Its answers keep the code domain's rule: the query asks for no diff.
 */
export const githubGraphql = (
  command: Command,
  fetch = API_OPTIONS.fetch(command),
  token: () => string | Promise<string> = () => tokenOf(command),
) => serviceApiCall({ manifest: GRAPHQL_MANIFEST, service: API.service, fetch, token, failure: graphqlFailure })
