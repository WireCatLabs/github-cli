import { CliError, isCliError } from "@wirecat/cli-base"
import type {
  AccountKey,
  MessageStore,
  RunBudget,
  ServiceApiCallWithHeaders,
  TrackerField,
  TrackerFieldType,
  TrackerProject,
  TrackerProjectItem,
} from "@wirecat/cli-core"
import type { ChosenRepo } from "./chosen.js"
import { issueId } from "./wire.js"

type Row = Record<string, unknown>

/** The fields a person sets on an item; GitHub fills the others (title, assignees, labels, linked pull requests). */
const SET_BY_HAND: readonly TrackerFieldType[] = ["text", "number", "date", "single_select", "iteration"]
/** GitHub's limit on `fields` in one items read. */
const FIELDS_PER_READ = 50
const PER_PAGE = 100

/** An organization project's id in the copy: what GitHub's REST paths name it by, `octo-org/5`. */
export const projectIdOf = (org: string, number: number | string) => `${org}/${number}`

export const projectAddress = (id: string): { org: string; project_number: string } => {
  const at = id.lastIndexOf("/")
  const org = id.slice(0, at)
  const number = id.slice(at + 1)
  if (at <= 0 || !/^\d+$/.test(number))
    throw new CliError("validation_error", `${id} is not a project; name one as <organization>/<number>`, {
      reason: "github.project",
      sent: false,
    })
  return { org, project_number: number }
}

const text = (value: unknown): string | null => (typeof value === "string" ? value : null)
const time = (value: unknown): number | null => {
  const at = typeof value === "string" ? Date.parse(value) : Number.NaN
  return Number.isNaN(at) ? null : at
}
/** GitHub wraps a name it renders as `{ raw, html }`; the copy keeps the raw text. */
const raw = (value: unknown): string => (typeof value === "string" ? value : (text((value as Row)?.raw) ?? ""))

export const projectOf = (org: string, row: Row): TrackerProject => ({
  externalId: projectIdOf(org, Number(row.number)),
  name: text(row.title) ?? "",
  description: text(row.short_description) ?? text(row.description),
  status: row.closed_at ? "closed" : "open",
  slug: String(row.number),
  url: `https://github.com/orgs/${org}/projects/${row.number}`,
  createdAt: time(row.created_at),
  updatedAt: time(row.updated_at),
  deleted: row.deleted_at ? true : null,
})

const typeOf = (dataType: string): TrackerFieldType =>
  (SET_BY_HAND as readonly string[]).includes(dataType) ? (dataType as TrackerFieldType) : "other"

export const fieldOf = (project: string, row: Row): TrackerField => {
  const type = typeOf(String(row.data_type))
  const iterations = ((row.configuration as Row | undefined)?.iterations ?? []) as Row[]
  return {
    externalId: String(row.id),
    project,
    name: text(row.name) ?? "",
    type,
    trackerType: String(row.data_type),
    options:
      type === "single_select"
        ? ((row.options ?? []) as Row[]).map((one) => ({ id: String(one.id), name: raw(one.name) }))
        : type === "iteration"
          ? iterations.map((one) => ({
              id: String(one.id),
              name: raw(one.title),
              startsOn: text(one.start_date),
              days: typeof one.duration === "number" ? one.duration : null,
            }))
          : [],
    createdAt: time(row.created_at),
    updatedAt: time(row.updated_at),
  }
}

const CONTENT_TYPES: Record<string, string> = { Issue: "issue", PullRequest: "pull_request", DraftIssue: "draft" }

/** `https://api.github.com/repos/octo-org/app` → `octo-org/app`. */
const repoNameOf = (content: Row): string | null => {
  const url = text(content.repository_url) ?? text(content.url)
  const found = url?.match(/\/repos\/([^/]+\/[^/]+)/)
  return found?.[1] ?? null
}

/** One value as the copy keeps it: the text, the number, the day, or the chosen option's or iteration's id. */
const fieldValue = (field: Row): string | number | undefined => {
  const value = field.value
  if (value === null || value === undefined) return undefined
  switch (field.data_type) {
    case "text":
      return typeof value === "string" ? value : raw(value)
    case "number":
      return typeof value === "number" ? value : undefined
    case "date":
      return typeof value === "string" ? value.slice(0, 10) : undefined
    case "single_select":
    case "iteration":
      return text((value as Row).id) ?? undefined
    default:
      return undefined
  }
}

export const itemOf = (project: string, row: Row, repos: readonly ChosenRepo[]): TrackerProjectItem => {
  const content = (row.content ?? {}) as Row
  const contentType = CONTENT_TYPES[String(row.content_type)] ?? String(row.content_type).toLowerCase()
  const fields = (row.fields ?? []) as Row[]
  const title = text(content.title) ?? raw(fields.find((one) => one.data_type === "title")?.value)
  const repoName = contentType === "draft" ? null : repoNameOf(content)
  const number = typeof content.number === "number" ? content.number : null
  // A chosen repository's `name` is its full name, `octo-org/app`.
  const chosen = repoName && repos.find((repo) => repo.name.toLowerCase() === repoName.toLowerCase())
  const values: Record<string, string | number> = {}
  for (const field of fields) {
    const value = fieldValue(field)
    if (value !== undefined) values[String(field.id)] = value
  }
  return {
    externalId: String(row.id),
    project,
    title,
    contentType,
    issue: chosen && number !== null && contentType === "issue" ? issueId(chosen.id, number) : null,
    key: repoName && number !== null ? `${repoName}#${number}` : null,
    url: text(content.html_url),
    values,
    createdAt: time(row.created_at),
    updatedAt: time(row.updated_at),
    archivedAt: time(row.archived_at),
  }
}

/** The `after` cursor of the `Link` header's next page, if one follows. */
const nextAfter = (headers: Headers): string | undefined => {
  const next = headers
    .get("link")
    ?.split(",")
    .find((one) => /rel="next"/.test(one))
  const url = next?.match(/<([^>]+)>/)?.[1]
  return url ? (new URL(url).searchParams.get("after") ?? undefined) : undefined
}

/** What one organization's projects read gave. */
export interface ProjectsRead {
  owner: string
  projects: number
  items: number
  /** GitHub refused the read; the copy keeps what it held. */
  refused?: { message: string; fix: string }
}

export interface ProjectsSyncReport {
  organizations: ProjectsRead[]
  /** Owners of chosen repositories that are personal accounts, whose projects no gthb sign-in reaches. */
  personal: { owner: string; why: string }[]
  /** Owners whose type GitHub's repository record did not say: left as the copy holds them, read next sync. */
  unknown: string[]
  saved: number
  /** The run's request budget ran out before every project was read. */
  stopped?: string
}

/** Why GitHub refused an organization's projects, and what the owner does about it (WC-PERM-25). */
export const projectsRefusal = (org: string): { message: string; fix: string } => ({
  message: `GitHub refused ${org}'s projects to this sign-in: it lacks the organization permission Projects`,
  fix:
    `for the WireCat GitHub App, an owner of ${org} accepts the App's request for "Projects" at ` +
    `https://github.com/organizations/${org}/settings/installations; for a fine-grained token, make one whose ` +
    `resource owner is ${org} with Projects read (and write, for changes)`,
})

// GitHub's page on fine-grained token permissions lists project paths under the organization permission Projects only:
// https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens
export const PERSONAL_PROJECTS_REASON =
  "GitHub lets neither a GitHub App nor a fine-grained token read a personal account's projects, so gthb reads " +
  "organization projects only; move the project to an organization to copy it"

export const personalProjectsWhy = (owner: string) => `${owner} is a personal account: ${PERSONAL_PROJECTS_REASON}`

class Spent extends Error {}

/** Sync state that holds a pass over the projects its request budget stopped, for the next sync to go on with. */
const PASS = "github:projects-pass"

/**
 * One pass over every project, across as many runs as its budget needs. A page's rows are saved as it is read, so
 * what is kept here is only the place, and the ids the sweep at the end of each list needs.
 */
interface Pass {
  started: number
  /** Each list by its key: the cursor of its next page, or `true` once read whole. */
  lists: Record<string, string | true>
  /** The ids each list gave; an organization's projects by its login. */
  ids: Record<string, string[]>
  /** The fields of each project whose values the copy keeps. */
  valued: Record<string, string[]>
  /** Items of each project read whole. */
  items: Record<string, number>
}

const savedPass = (raw: string | undefined): Pass | null => {
  try {
    const pass = JSON.parse(raw ?? "null") as Pass | null
    return typeof pass?.started === "number" && pass.lists && pass.ids && pass.valued && pass.items ? pass : null
  } catch {
    return null
  }
}

/**
 * Projects v2 of the organizations that own the chosen repositories, with their fields and items, read in full over
 * REST each sync (a project holds hundreds of items, not thousands) and saved to the tracker copy. What GitHub stops
 * listing is marked deleted per project, and projects per organization, only after a full read; a refused
 * organization keeps what the copy held. A run whose budget ends first keeps its place, and the next goes on.
 */
export const syncProjects = async (options: {
  call: ServiceApiCallWithHeaders
  store: MessageStore
  account: AccountKey
  repos: readonly ChosenRepo[]
  /** Whether a repository's owner is an organization, as GitHub's repository record says. */
  ownerType: (repo: ChosenRepo) => Promise<string | undefined>
  budget: RunBudget
  now: number
}): Promise<ProjectsSyncReport> => {
  const { call, store, account, now } = options
  const report: ProjectsSyncReport = { organizations: [], personal: [], unknown: [], saved: 0 }
  const owners = new Map<string, { login: string; type: string | undefined }>()
  for (const repo of options.repos) {
    const key = repo.owner.toLowerCase()
    if (!owners.has(key)) owners.set(key, { login: repo.owner, type: await options.ownerType(repo) })
  }

  const pass = savedPass((await store.sync.syncState(account, PASS))?.value) ?? {
    started: now,
    lists: {},
    ids: {},
    valued: {},
    items: {},
  }

  /** Reads what is left of one list, giving each page to `keep`, which answers the page's ids. */
  const read = async (
    key: string,
    operation: string,
    path: Record<string, string>,
    query: Record<string, string>,
    keep: (rows: Row[]) => Promise<string[]>,
  ): Promise<string[]> => {
    pass.ids[key] ??= []
    const ids = pass.ids[key]
    while (pass.lists[key] !== true) {
      const after = pass.lists[key]
      const stop = options.budget.take()
      if (stop) throw new Spent(stop)
      const answer = await call(operation, {
        path,
        query: { ...query, per_page: String(PER_PAGE), ...(after ? { after } : {}) },
        headers: {},
        fields: {},
      })
      // A list read whole decides what the copy sweeps, so an answer that is not a list must not read as empty.
      if (!Array.isArray(answer.body))
        throw new CliError("invalid_response", `GitHub answered ${operation} with something other than a list`, {
          reason: "provider.invalid-response",
        })
      for (const id of await keep(answer.body as Row[])) ids.push(id)
      pass.lists[key] = nextAfter(answer.headers) ?? true
    }
    return ids
  }

  const readProject = async (project: string) => {
    const path = projectAddress(project)
    const fields = `${project} fields`
    const listed = await read(fields, "projects/list-fields-for-org", path, {}, async (rows) => {
      const found = rows.map((row) => fieldOf(project, row))
      report.saved += await store.tracker.save(account, "field", found, now)
      pass.valued[project] = [
        ...(pass.valued[project] ?? []),
        ...found.filter((one) => one.type !== "other").map((one) => one.externalId),
      ]
      return found.map((one) => one.externalId)
    })
    await store.tracker.removeUnlisted(account, "field", listed, pass.started, now, { scope: project })
    const valued = pass.valued[project] ?? []
    const groups: string[][] = []
    for (let at = 0; at < valued.length; at += FIELDS_PER_READ) groups.push(valued.slice(at, at + FIELDS_PER_READ))
    const items = new Set<string>()
    // An item answers with the fields named in `fields`, 50 at most a read, so a wider project is read once a
    // group. Archived items are read apart (`is:archived`), so `archived:true` lists those archived on GitHub too.
    for (const archived of [false, true])
      for (const [at, group] of (groups.length ? groups : [[]]).entries()) {
        const query = {
          ...(group.length ? { fields: group.join(",") } : {}),
          ...(archived ? { q: "is:archived" } : {}),
        }
        const key = `${project} items ${archived ? "archived " : ""}${at}`
        const ids = await read(key, "projects/list-items-for-org", path, query, async (rows) => {
          const found = rows.map((row) => itemOf(project, row, options.repos))
          if (groups.length > 1)
            for (const item of found) {
              const held = (await store.tracker.get(account, "item", item.externalId))?.record.values ?? {}
              const others = Object.entries(held).filter(([id]) => valued.includes(id) && !group.includes(id))
              item.values = { ...Object.fromEntries(others), ...item.values }
            }
          report.saved += await store.tracker.save(account, "item", found, now)
          return found.map((one) => one.externalId)
        })
        for (const id of ids) items.add(id)
      }
    await store.tracker.removeUnlisted(account, "item", [...items], pass.started, now, { scope: project })
    pass.items[project] = items.size
    for (const key of Object.keys(pass.ids)) if (key.startsWith(`${project} `)) delete pass.ids[key]
  }

  const listed: string[] = []
  const readOrg = async (org: string): Promise<ProjectsRead> => {
    const projects = await read(org, "projects/list-for-org", { org }, {}, async (rows) => {
      const found = rows.map((row) => projectOf(org, row))
      report.saved += await store.tracker.save(account, "project", found, now)
      for (const one of found) if (one.deleted) pass.items[one.externalId] = 0
      return found.map((one) => one.externalId)
    })
    for (const project of projects) {
      listed.push(project)
      if (pass.items[project] !== undefined) continue
      try {
        await readProject(project)
      } catch (error) {
        // Deleted after the list was read: the next pass's list drops it.
        if (!isCliError(error) || error.code !== "not_found") throw error
        pass.items[project] = 0
      }
    }
    return {
      owner: org,
      projects: projects.length,
      items: projects.reduce((sum, project) => sum + (pass.items[project] ?? 0), 0),
    }
  }

  // Any failure keeps the place too, but one GitHub calls invalid: that may be the kept cursor itself.
  const keepPlace = (error: unknown) =>
    store.sync.setSyncState(
      account,
      PASS,
      isCliError(error) && error.code === "validation_error" ? "null" : JSON.stringify(pass),
    )

  let whole = true
  for (const { login, type } of owners.values()) {
    if (type === undefined) {
      // Without the owner's type an organization would read as a person and its projects would be swept.
      whole = false
      report.unknown.push(login)
      continue
    }
    if (type !== "Organization") {
      report.personal.push({ owner: login, why: personalProjectsWhy(login) })
      continue
    }
    try {
      report.organizations.push(await readOrg(login))
    } catch (error) {
      if (error instanceof Spent) {
        await keepPlace(error)
        report.stopped = error.message
        return report
      }
      if (!isCliError(error) || (error.code !== "permission_error" && error.code !== "not_found")) {
        await keepPlace(error)
        throw error
      }
      whole = false
      report.organizations.push({ owner: login, projects: 0, items: 0, refused: projectsRefusal(login) })
    }
  }
  // Projects of an organization no chosen repository belongs to any more leave the copy too.
  if (whole) await store.tracker.removeUnlisted(account, "project", listed, pass.started, now)
  await store.sync.setSyncState(account, PASS, "null")
  return report
}
