import type { FakeAnswer, FakeCall } from "@wirecat/cli-base/codegen"
import type { FakeRepo } from "./fake-github.js"

type Row = Record<string, unknown>

interface Kit {
  now: () => number
  iso: (ms: number) => string
  sample: (schema: string, values: Row) => Row
  answer: (call: FakeCall, body: unknown, extra?: Record<string, string>) => FakeAnswer
  repoNamed: (name: string) => FakeRepo
  token: string
  record: (call: FakeCall, refusal?: string) => void
}

interface FakeField {
  id: number
  name: string
  data_type: string
  options?: { id: string; name: string }[]
  iterations?: { id: string; title: string; start_date: string; duration: number }[]
}

interface FakeItem {
  id: number
  content: Row
  content_type: "Issue" | "PullRequest"
  values: Map<number, unknown>
  archived_at: string | null
  updated_at: string
}

interface FakeProject {
  org: string
  number: number
  id: number
  title: string
  fields: FakeField[]
  items: FakeItem[]
}

/** GitHub's own fields, which it fills and an update refuses. */
const OWN_FIELDS: FakeField[] = [
  { id: 1, name: "Title", data_type: "title" },
  { id: 2, name: "Assignees", data_type: "assignees" },
]

const SETTABLE = new Set(["text", "number", "date", "single_select", "iteration"])

const invalid = (message: string): FakeAnswer => ({
  status: 422,
  body: { message: "Validation Failed", errors: [{ message }], documentation_url: "https://docs.github.com/rest" },
})
const notFound = (): FakeAnswer => ({
  status: 404,
  body: { message: "Not Found", documentation_url: "https://docs.github.com/rest" },
})
// A GitHub App whose installation lacks a permission, or a token without it: GitHub names the permission it wanted
// (https://docs.github.com/en/rest/using-the-rest-api/troubleshooting-the-rest-api#resource-not-accessible).
const noPermission = (level: "read" | "write"): FakeAnswer => ({
  status: 403,
  body: { message: "Resource not accessible by integration", documentation_url: "https://docs.github.com/rest" },
  headers: { "x-accepted-github-permissions": `organization_projects=${level}` },
})

/**
 * GitHub Projects v2 of organizations, as the REST reference describes them
 * (https://docs.github.com/en/rest/projects/projects, …/fields, …/items): `Link` paging by an `after` cursor, items
 * that answer the values of the fields named in `fields` only (50 at most), an update that takes a single-select's
 * option id and refuses a field GitHub fills, an add of an item already there that answers that item, archived items
 * listed only for `q=is:archived`, and GraphQL's `archiveProjectV2Item` by node ids. An organization the sign-in lacks Projects in
 * answers 403 with the permission GitHub wanted.
 */
export const projectsFake = (kit: Kit) => {
  const projects: FakeProject[] = []
  const refusedOrgs = new Set<string>()
  let readOnly = false
  let nextId = 5000

  const projectOf = (call: FakeCall) =>
    projects.find(
      (one) =>
        one.org.toLowerCase() === String(call.path.org).toLowerCase() &&
        String(one.number) === String(call.path.project_number),
    )

  const refused = (call: FakeCall, level: "read" | "write"): FakeAnswer | undefined => {
    if (refusedOrgs.has(String(call.path.org).toLowerCase())) return noPermission("read")
    if (level === "write" && readOnly) return noPermission("write")
    return undefined
  }

  const projectRow = (project: FakeProject) =>
    kit.sample("ProjectsV2", {
      id: project.id,
      node_id: `PVT_${project.id}`,
      number: project.number,
      title: project.title,
      short_description: null,
      description: null,
      closed_at: null,
      deleted_at: null,
      created_at: "2026-11-01T09:00:00Z",
      updated_at: "2026-11-01T09:00:00Z",
    })

  const fieldRow = (project: FakeProject, field: FakeField) =>
    kit.sample("ProjectsV2Field", {
      id: field.id,
      node_id: `PVTF_${field.id}`,
      project_url: `https://api.github.com/orgs/${project.org}/projectsV2/${project.number}`,
      name: field.name,
      data_type: field.data_type,
      options: (field.options ?? []).map((one) => ({
        id: one.id,
        name: { raw: one.name, html: one.name },
        description: { raw: "", html: "" },
        color: "GRAY",
      })),
      configuration: {
        iterations: (field.iterations ?? []).map((one) => ({
          ...one,
          title: { raw: one.title, html: one.title },
          completed: false,
        })),
      },
      created_at: "2026-11-01T09:00:00Z",
      updated_at: "2026-11-01T09:00:00Z",
    })

  const valueRow = (field: FakeField, value: unknown) => {
    if (field.data_type === "single_select") {
      const option = field.options?.find((one) => one.id === value)
      return option ? { id: option.id, name: { raw: option.name, html: option.name }, color: "GRAY" } : null
    }
    if (field.data_type === "iteration") return field.iterations?.find((one) => one.id === value) ?? null
    return value
  }

  const itemRow = (project: FakeProject, item: FakeItem, named?: Set<number>) => ({
    id: item.id,
    node_id: `PVTI_${item.id}`,
    project_url: `https://api.github.com/orgs/${project.org}/projectsV2/${project.number}`,
    content_type: item.content_type,
    content: item.content,
    created_at: "2026-11-01T09:00:00Z",
    updated_at: item.updated_at,
    archived_at: item.archived_at,
    item_url: `https://api.github.com/orgs/${project.org}/projectsV2/${project.number}/items/${item.id}`,
    ...(named
      ? {
          fields: [...OWN_FIELDS, ...project.fields]
            .filter((field) => named.has(field.id) || field.data_type === "title")
            .map((field) => ({
              id: field.id,
              name: field.name,
              data_type: field.data_type,
              value:
                field.data_type === "title"
                  ? { raw: item.content.title, html: item.content.title, number: item.content.number }
                  : valueRow(field, item.values.get(field.id) ?? null),
            })),
        }
      : {}),
  })

  /** One page by GitHub's cursor: `after` is the index of the next row, `per_page` 30 by default, 100 at most. */
  const page = (call: FakeCall, rows: unknown[]) => {
    const perPage = Math.min(Number(call.query.per_page ?? 30), 100)
    const start = call.query.after ? Number(Buffer.from(String(call.query.after), "base64url").toString()) : 0
    const more = start + perPage < rows.length
    const link = new URL(call.url)
    link.searchParams.set("after", Buffer.from(String(start + perPage)).toString("base64url"))
    return kit.answer(call, rows.slice(start, start + perPage), more ? { link: `<${link}>; rel="next"` } : {})
  }

  const fieldIds = (call: FakeCall): Set<number> | undefined | FakeAnswer => {
    const raw = call.query.fields
    if (raw === undefined) return undefined
    const ids = String(raw)
      .split(",")
      .map((one) => one.trim())
    if (ids.length > 50) return invalid("fields takes 50 ids at most")
    if (ids.some((one) => !/^\d+$/.test(one))) return invalid("fields takes field ids")
    return new Set(ids.map(Number))
  }

  const itemNamed = (project: FakeProject, call: FakeCall) =>
    project.items.find((one) => String(one.id) === String(call.path.item_id))

  const answers: Record<string, (call: FakeCall) => FakeAnswer> = {
    "projects/list-for-org": (call) => {
      const own = projects.filter((one) => one.org.toLowerCase() === String(call.path.org).toLowerCase())
      return refused(call, "read") ?? page(call, own.map(projectRow))
    },
    "projects/get-for-org": (call) => {
      const project = projectOf(call)
      return refused(call, "read") ?? (project ? kit.answer(call, projectRow(project)) : notFound())
    },
    "projects/list-fields-for-org": (call) => {
      const project = projectOf(call)
      if (!project) return refused(call, "read") ?? notFound()
      return (
        refused(call, "read") ??
        page(
          call,
          [...OWN_FIELDS, ...project.fields].map((field) => fieldRow(project, field)),
        )
      )
    },
    "projects/list-items-for-org": (call) => {
      const project = projectOf(call)
      if (!project) return refused(call, "read") ?? notFound()
      const named = fieldIds(call)
      if (named && !(named instanceof Set)) return named
      // Of GitHub's filter language the fake models the one term gthb sends; the board's default view hides archived.
      if (call.query.q !== undefined && call.query.q !== "is:archived")
        throw new Error(`the projects fake models only q=is:archived, not ${call.query.q}`)
      const archived = call.query.q === "is:archived"
      const shown = project.items.filter((one) => (one.archived_at !== null) === archived)
      return (
        refused(call, "read") ??
        page(
          call,
          shown.map((item) => itemRow(project, item, named ?? new Set([1]))),
        )
      )
    },
    "projects/get-org-item": (call) => {
      const project = projectOf(call)
      const item = project && itemNamed(project, call)
      return refused(call, "read") ?? (project && item ? kit.answer(call, itemRow(project, item)) : notFound())
    },
    "projects/add-item-for-org": (call) => {
      const project = projectOf(call)
      if (!project) return refused(call, "write") ?? notFound()
      const refusal = refused(call, "write")
      if (refusal) return refusal
      const body = call.body as { type: string; owner?: string; repo?: string; number?: number; id?: number }
      if (body.id !== undefined) throw new Error("the projects fake models an add by owner, repo and number only")
      const repo = kit.repoNamed(`${body.owner}/${body.repo}`)
      const issue = repo.issues.find((one) => one.number === body.number)
      if (!issue) return invalid(`Could not resolve to an issue or pull request with the number of ${body.number}`)
      const pull = issue.pull_request !== undefined && issue.pull_request !== null
      if ((body.type === "PullRequest") !== pull)
        return invalid(`${body.owner}/${body.repo}#${body.number} is not a ${body.type}`)
      const known = project.items.find((one) => one.content.id === issue.id)
      const item = known ?? {
        id: nextId++,
        content: issue,
        content_type: body.type as FakeItem["content_type"],
        values: new Map(),
        archived_at: null,
        updated_at: kit.iso(kit.now()),
      }
      if (!known) project.items.push(item)
      return { ...kit.answer(call, itemRow(project, item)), status: 201 }
    },
    "projects/update-item-for-org": (call) => {
      const project = projectOf(call)
      const item = project && itemNamed(project, call)
      if (!project || !item) return refused(call, "write") ?? notFound()
      const refusal = refused(call, "write")
      if (refusal) return refusal
      const updates = (call.body as { fields: { id: number; value: unknown }[] }).fields
      for (const { id, value } of updates) {
        const field = [...OWN_FIELDS, ...project.fields].find((one) => one.id === id)
        if (!field) return invalid(`Could not resolve to a field with the id of ${id}`)
        if (!SETTABLE.has(field.data_type)) return invalid(`${field.name} cannot be updated`)
        if (value === null) continue
        const fits =
          field.data_type === "number"
            ? typeof value === "number"
            : field.data_type === "date"
              ? typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
              : field.data_type === "single_select"
                ? field.options?.some((one) => one.id === value)
                : field.data_type === "iteration"
                  ? field.iterations?.some((one) => one.id === value)
                  : typeof value === "string"
        if (!fits) return invalid(`${JSON.stringify(value)} is not a value of ${field.name}`)
      }
      for (const { id, value } of updates)
        if (value === null) item.values.delete(id)
        else item.values.set(id, value)
      item.updated_at = kit.iso(kit.now())
      // The answer carries the title alone, as a list without `fields` does: the client must not read it as all values.
      return kit.answer(call, itemRow(project, item, new Set([1])))
    },
    "projects/delete-item-for-org": (call) => {
      const project = projectOf(call)
      const item = project && itemNamed(project, call)
      if (!project || !item) return refused(call, "write") ?? notFound()
      const refusal = refused(call, "write")
      if (refusal) return refusal
      project.items = project.items.filter((one) => one !== item)
      return { status: 204 }
    },
  }

  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })

  /** GraphQL's `archiveProjectV2Item`, the one mutation gthb sends; any other document is not this fake's. */
  const graphql = async (request: Request): Promise<Response | undefined> => {
    const url = new URL(request.url)
    if (url.origin !== "https://api.github.com" || url.pathname !== "/graphql" || request.method !== "POST")
      return undefined
    let body: { query?: unknown; variables?: Row }
    try {
      body = JSON.parse(await request.clone().text())
    } catch {
      return undefined
    }
    if (typeof body.query !== "string" || !/\bmutation\b/.test(body.query)) return undefined
    const call: FakeCall = {
      method: "POST",
      url,
      operation: "graphql:archiveProjectV2Item",
      path: {},
      query: {},
      headers: request.headers,
    }
    if (request.headers.get("authorization") !== `Bearer ${kit.token}`) {
      kit.record(call, "graphql: no sign-in")
      return reply({ message: "This endpoint requires you to be authenticated." }, 401)
    }
    const mutation = body.query.match(/mutation\b[^{]*\{\s*(\w+)/)?.[1]
    if (mutation !== "archiveProjectV2Item") {
      kit.record(call, `graphql: mutation ${mutation} is not modelled`)
      return reply({ errors: [{ type: "UNDEFINED", message: `the fake does not model ${mutation}` }] })
    }
    const input = (body.variables?.input ?? {}) as Row
    const keys = Object.keys(input).sort()
    if (
      keys.join(",") !== "itemId,projectId" ||
      typeof input.projectId !== "string" ||
      typeof input.itemId !== "string"
    ) {
      kit.record(call, "graphql: archiveProjectV2Item takes projectId and itemId")
      return reply({
        errors: [{ message: "Variable $input of type ArchiveProjectV2ItemInput! was provided invalid value" }],
      })
    }
    const project = projects.find((one) => `PVT_${one.id}` === input.projectId)
    const item = project?.items.find((one) => `PVTI_${one.id}` === input.itemId)
    if (!project || !item) {
      kit.record(call)
      return reply({
        data: { archiveProjectV2Item: null },
        errors: [{ type: "NOT_FOUND", path: ["archiveProjectV2Item"], message: "Could not resolve to a node" }],
      })
    }
    if (refusedOrgs.has(project.org.toLowerCase()) || readOnly) {
      kit.record(call)
      return reply({
        data: { archiveProjectV2Item: null },
        errors: [
          { type: "FORBIDDEN", path: ["archiveProjectV2Item"], message: "Resource not accessible by integration" },
        ],
      })
    }
    item.archived_at = kit.iso(kit.now())
    kit.record(call)
    return reply({ data: { archiveProjectV2Item: { item: { id: input.itemId } } } })
  }

  return {
    answers,
    graphql,
    builders: {
      /** An organization's project with a Status, an Estimate, a Due day, a Notes text and a Sprint iteration. */
      addProject: (org: string, number: number, title: string): FakeProject => {
        const id = 7000 + projects.length
        const project: FakeProject = {
          org,
          number,
          id,
          title,
          fields: [
            {
              id: id * 10 + 1,
              name: "Status",
              data_type: "single_select",
              options: [
                { id: "opt-todo", name: "Todo" },
                { id: "opt-progress", name: "In Progress" },
                { id: "opt-done", name: "Done" },
              ],
            },
            { id: id * 10 + 2, name: "Estimate", data_type: "number" },
            { id: id * 10 + 3, name: "Due", data_type: "date" },
            { id: id * 10 + 4, name: "Notes", data_type: "text" },
            {
              id: id * 10 + 5,
              name: "Sprint",
              data_type: "iteration",
              iterations: [{ id: "it-1", title: "Sprint 1", start_date: "2026-12-01", duration: 14 }],
            },
          ],
          items: [],
        }
        projects.push(project)
        return project
      },
      /** An issue of a repository already placed in the project, with values by field name. */
      addProjectItem: (project: FakeProject, repo: string, number: number, values: Record<string, unknown> = {}) => {
        const issue = kit.repoNamed(repo).issues.find((one) => one.number === number)
        if (!issue) throw new Error(`the fake has no issue ${repo}#${number}`)
        const item: FakeItem = {
          id: nextId++,
          content: issue,
          content_type: issue.pull_request ? "PullRequest" : "Issue",
          values: new Map(),
          archived_at: null,
          updated_at: kit.iso(kit.now()),
        }
        for (const [name, value] of Object.entries(values)) {
          const field = project.fields.find((one) => one.name === name)
          if (!field) throw new Error(`the project has no field ${name}`)
          item.values.set(field.id, value)
        }
        project.items.push(item)
        return item
      },
      /** The sign-in lacks the organization permission Projects from now on: every call on its projects is a 403. */
      refuseProjects: (org: string) => {
        refusedOrgs.add(org.toLowerCase())
      },
      /** The sign-in may read projects but not write them. */
      projectsReadOnly: () => {
        readOnly = true
      },
      projects: () => projects,
    },
  }
}
