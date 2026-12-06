import { DEFAULT_RETRY } from "@wirecat/cli-base"
import { retrying } from "@wirecat/cli-base/http"
import { hostsFetch, Pacer, pacePathFor, serviceApiCall, serviceApiCommand } from "@wirecat/cli-core"
import type { Command } from "commander"
import { API, configuration } from "../config.js"
import { contextOf, PACE, type ServiceEnvironment, tokenOf } from "../context.js"
import type { ChosenRepo } from "../github/chosen.js"
import { GRAPHQL_REPOSITORY, GRAPHQL_URL, graphqlFailure } from "../github/code-graphql.js"
import { etagCache, etagFetch, syncKept } from "../github/etag.js"
import { GITHUB_HEADERS, githubFailure, repoPath, secondaryLimitWaits } from "../github/http.js"
import { DESKTOP, IDENTITY } from "../identity.js"

/** The service's hosts and nothing else (WC-CMD-32), over the test's fake when it gives one. */
export const serviceFetch = (environment: ServiceEnvironment) => hostsFetch(DESKTOP.hosts, environment.fetch)

/**
 * GitHub's REST API from its description, read operations only and none that serves code (`limits` in src/config.ts):
 * `api list`, `api show` and one command per operation, through cli-core's shared group. The requests keep the
 * profile's pace, carry the profile's token and the REST version, and a spent rate limit reads as one.
 */
export const API_OPTIONS = {
  ...API,
  app: IDENTITY,
  configuration,
  fetch: (command: Command) => {
    const { environment, env, profile, settings } = contextOf(command)
    // The profile's requests_per_minute (GTHB_REQUESTS_PER_MINUTE) moves the pace; 0 sends unpaced.
    const perMinute = settings.requestsPerMinute ?? PACE.perMinute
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
