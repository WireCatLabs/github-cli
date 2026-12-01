import { retrying } from "@wirecat/cli-base/http"
import { hostsFetch, Pacer, pacePathFor, serviceApiCommand } from "@wirecat/cli-core"
import type { Command } from "commander"
import { API, configuration } from "../config.js"
import { contextOf, PACE, type ServiceEnvironment, tokenOf } from "../context.js"
import { GITHUB_HEADERS, githubFailure } from "../github/http.js"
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
    const { environment, env, profile } = contextOf(command)
    return retrying(serviceFetch(environment), { pacer: new Pacer(pacePathFor(IDENTITY, profile, env), PACE) })
  },
  token: tokenOf,
  headers: () => GITHUB_HEADERS,
  failure: githubFailure,
  schemas: () => import("../generated/schemas.js").then((module) => module.schemas),
  definitions: () => import("../generated/definitions.js").then((module) => module.definitions),
}

export const apiCommand = (): Command => serviceApiCommand(API_OPTIONS)
