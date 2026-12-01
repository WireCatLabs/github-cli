import { readFileSync } from "node:fs"
import { join } from "node:path"
import { resolvePaths, writeSecurely } from "@wirecat/cli-base"
import type { FetchLike } from "@wirecat/cli-base/http"
import { IDENTITY } from "../identity.js"

interface Held {
  etag: string
  answer: Record<string, unknown>
}

/** The answers the ETag cache keeps, by URL, each cut to the fields `keep` names. */
export interface EtagCache {
  get(url: string): Held | undefined
  set(url: string, held: Held): void
  forget(url: string): void
}

/**
 * The profile's cache in a private file under the state folder. It keeps what the sync needs to tell a README changed
 * (sha, path, ref) and never its text or a download link, which for a private repository carries a token.
 */
export const etagCache = (profile: string, env: NodeJS.ProcessEnv): EtagCache => {
  const path = join(
    resolvePaths({ appName: IDENTITY.appName, prefix: IDENTITY.envPrefix, env }).state,
    "etags",
    `${profile}.json`,
  )
  let held: Record<string, Held> = {}
  try {
    held = JSON.parse(readFileSync(path, "utf8")) as Record<string, Held>
  } catch {
    // A missing or broken cache costs one full answer per URL, never a wrong one.
  }
  const save = () => writeSecurely(path, `${JSON.stringify(held)}\n`, 0o600)
  return {
    get: (url) => held[url],
    set: (url, one) => {
      held[url] = one
      save()
    },
    forget: (url) => {
      if (!(url in held)) return
      delete held[url]
      save()
    },
  }
}

const urlOf = (input: string | URL | Request) => (input instanceof Request ? input.url : String(input))

/**
 * A fetch that asks GitHub with the last answer's ETag: a 304 costs no rate limit
 * (https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api#use-conditional-requests-if-appropriate)
 * and reads as the kept answer, so cli-core's request path, which takes only a 2xx, sees an answer.
 */
export const etagFetch =
  (fetch: FetchLike, cache: EtagCache, keep: readonly string[]): FetchLike =>
  async (input, init) => {
    if ((init?.method ?? "GET").toUpperCase() !== "GET") return fetch(input, init)
    const url = urlOf(input)
    const held = cache.get(url)
    const headers = new Headers(init?.headers)
    if (held) headers.set("if-none-match", held.etag)
    const response = await fetch(input, { ...init, headers })
    if (response.status === 304 && held)
      return new Response(JSON.stringify(held.answer), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    const etag = response.headers.get("etag")
    if (!response.ok || !etag) {
      cache.forget(url)
      return response
    }
    const answer = (await response.clone().json()) as Record<string, unknown>
    cache.set(url, {
      etag,
      answer: Object.fromEntries(keep.filter((key) => key in answer).map((key) => [key, answer[key]])),
    })
    return response
  }
