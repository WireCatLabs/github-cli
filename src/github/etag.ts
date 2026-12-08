import { createHash } from "node:crypto"
import { readFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { resolvePaths, writeSecurely } from "@wirecat/cli-base"
import type { FetchLike } from "@wirecat/cli-base/http"
import { IDENTITY } from "../identity.js"

interface Held {
  etag: string
  answer: unknown
  /** GitHub's `Link` header of the answer: without it a list kept whole would end after its first page. */
  link?: string
}

/** The answers the ETag cache keeps, by URL. */
export interface EtagCache {
  get(url: string): Held | undefined
  set(url: string, held: Held): void
  forget(url: string): void
}

/**
 * The profile's cache, one private file per URL under the state folder: a sync keeps a few dozen answers, and one
 * file for all of them would be written whole after each. What it keeps is `syncKept`'s choice, never a README's text
 * or a download link, which for a private repository carries a token.
 */
export const etagCache = (profile: string, env: NodeJS.ProcessEnv): EtagCache => {
  const folder = join(
    resolvePaths({ appName: IDENTITY.appName, prefix: IDENTITY.envPrefix, env }).state,
    "etags",
    profile,
  )
  // A feed's URL moves with its cursor: named without `since`, its next answer takes the old one's place.
  const fileOf = (url: string) => {
    const named = new URL(url)
    named.searchParams.delete("since")
    return join(folder, `${createHash("sha256").update(named.toString()).digest("hex").slice(0, 32)}.json`)
  }
  return {
    get: (url) => {
      try {
        const held = JSON.parse(readFileSync(fileOf(url), "utf8")) as Held & { url?: string }
        return held.url === url ? held : undefined
      } catch {
        // A missing or broken entry costs one full answer, never a wrong one.
        return undefined
      }
    },
    set: (url, held) => writeSecurely(fileOf(url), `${JSON.stringify({ url, ...held })}\n`, 0o600),
    forget: (url) => rmSync(fileOf(url), { force: true }),
  }
}

type Row = Record<string, unknown>

const pick = (answer: unknown, keys: readonly string[]) => {
  const row = (answer ?? {}) as Row
  return Object.fromEntries(keys.filter((key) => key in row).map((key) => [key, row[key]]))
}

/**
 * The repository's fields the tracker, the README folder, the code sync and the projects sync read: `repoOf`,
 * `detailsOf`, `repositoryOf`, the owner's type.
 */
const REPOSITORY = [
  "id",
  "node_id",
  "name",
  "full_name",
  "description",
  "topics",
  "default_branch",
  "homepage",
  "language",
  "visibility",
  "archived",
  "html_url",
  "created_at",
  "updated_at",
  "pushed_at",
] as const

/** The README answer's fields: never `content` or `download_url`. */
const README = ["name", "path", "sha", "size", "url", "html_url"] as const

const repository = (answer: unknown) => {
  const row = (answer ?? {}) as Row
  const parent = row.parent as Row | undefined
  const license = row.license as Row | null | undefined
  const owner = row.owner as Row | undefined
  return {
    ...pick(row, REPOSITORY),
    ...(parent ? { parent: { id: parent.id } } : {}),
    // The projects sync reads organizations' projects only, and tells one by its owner's type.
    ...(owner ? { owner: { login: owner.login, type: owner.type } } : {}),
    ...(license ? { license: { spdx_id: license.spdx_id } } : license === null ? { license: null } : {}),
  }
}

// Lists a sync reads whole every round, the same URL each time.
const WHOLE = new Set(["labels", "milestones", "assignees", "branches", "tags", "releases"])
// Feeds read from a cursor: their URL repeats only while nothing changed, so only an empty page is worth keeping.
const FEEDS = new Set(["issues", "issues/comments"])

/**
 * What the cache keeps of one answer, or `undefined` for an answer it does not keep. `holds` says whether an answer
 * kept earlier still has what is kept now: one kept by an older gthb is asked for again in full.
 */
export type Keeper = ((answer: unknown) => unknown) & { holds?: (kept: unknown) => boolean }

const whole: Keeper = (answer) => (Array.isArray(answer) ? answer : undefined)

// Kept since the projects sync: a record kept before then lacks the owner, and its 304 would hide the owner's type.
const keptRepository: Keeper = Object.assign(repository, {
  holds: (kept: unknown) => typeof kept === "object" && kept !== null && "owner" in kept,
})

/**
 * What the sync's ETag cache keeps of the answers from `url`, or `undefined` for a URL it never keeps. Only reads the
 * next sync sends again with the same URL are kept, so the cache stays the size of the chosen repositories.
 */
export const syncKept = (url: URL): Keeper | undefined => {
  // An organization's projects and their fields are small and rarely change. Items are left out: hundreds a project,
  // and they change with every move on the board, so a kept copy would rarely answer a 304.
  if (/^\/orgs\/[^/]+\/projectsV2(?:\/\d+\/fields)?$/.test(url.pathname)) return whole
  const match = /^\/repos\/[^/]+\/[^/]+(?:\/(.+))?$/.exec(url.pathname)
  if (!match) return undefined
  const rest = match[1]
  if (rest === undefined) return keptRepository
  if (rest === "readme") return (answer) => pick(answer, README)
  if (WHOLE.has(rest)) return whole
  // The probe of a repository's newest pull request change (`code-source.ts`).
  if (rest === "pulls" && url.searchParams.get("per_page") === "1") return whole
  if (FEEDS.has(rest)) return (answer) => (Array.isArray(answer) && answer.length === 0 ? answer : undefined)
  return undefined
}

const urlOf = (input: string | URL | Request) => (input instanceof Request ? input.url : String(input))

/**
 * A fetch that asks GitHub with the last answer's ETag: a 304 costs no rate limit
 * (https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api#use-conditional-requests-if-appropriate)
 * and reads as the kept answer, with its `Link` and the 304's `Date`, so cli-core's request path, which takes only a
 * 2xx, sees the same answer as before and a list reads on to its next page.
 */
export const etagFetch =
  (fetch: FetchLike, cache: EtagCache, keep: (url: URL) => Keeper | undefined): FetchLike =>
  async (input, init) => {
    if ((init?.method ?? "GET").toUpperCase() !== "GET") return fetch(input, init)
    const url = urlOf(input)
    const keeper = keep(new URL(url))
    if (!keeper) return fetch(input, init)
    const stored = cache.get(url)
    const held = stored && (keeper.holds?.(stored.answer) ?? true) ? stored : undefined
    const headers = new Headers(init?.headers)
    if (held) headers.set("if-none-match", held.etag)
    const response = await fetch(input, { ...init, headers })
    if (response.status === 304 && held) {
      const replayed = new Headers({ "content-type": "application/json", etag: held.etag })
      const date = response.headers.get("date")
      if (date) replayed.set("date", date)
      if (held.link) replayed.set("link", held.link)
      return new Response(JSON.stringify(held.answer), { status: 200, headers: replayed })
    }
    const etag = response.headers.get("etag")
    if (!response.ok || !etag) {
      if (held) cache.forget(url)
      return response
    }
    const kept = keeper(await response.clone().json())
    if (kept === undefined) {
      if (held) cache.forget(url)
      return response
    }
    const link = response.headers.get("link")
    cache.set(url, { etag, answer: kept, ...(link ? { link } : {}) })
    return response
  }
