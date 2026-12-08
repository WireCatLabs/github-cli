import { CliError, isCliError } from "@wirecat/cli-base"
import type { ManifestOperation } from "@wirecat/cli-base/codegen/runtime"
import type {
  AccountKey,
  MessageStore,
  ServiceApiCall,
  TrackerField,
  TrackerProjectItem,
  TrackerWriteOptions,
} from "@wirecat/cli-core"
import type { ChosenRepo } from "./chosen.js"
import { projectsWriteRefused, repoPath } from "./http.js"
import { itemOf, projectAddress } from "./projects.js"
import type { GitHubSend } from "./writer.js"

/** A project item as the copy holds it. */
export interface StoredItem {
  record: TrackerProjectItem
  deletedAt: number | null
}

/** The Projects writes gthb sends, each its own permission key. */
export const PROJECT_WRITES = ["add", "update", "archive", "remove"] as const
export type ProjectWrite = (typeof PROJECT_WRITES)[number]

export const PROJECT_WRITE_KEYS: Record<ProjectWrite, string> = {
  add: "projects.rows.add",
  update: "projects.rows.update",
  archive: "projects.rows.archive",
  remove: "projects.rows.remove",
}

/**
 * Adding, setting a field and archiving can be undone on GitHub, so they work on a new profile, as the issue writes
 * do (NEED-3027). Removing an item drops its field values for good, so it asks first.
 */
export const PROJECT_WRITE_DEFAULTS: Record<string, "allow" | "ask"> = {
  [PROJECT_WRITE_KEYS.add]: "allow",
  [PROJECT_WRITE_KEYS.update]: "allow",
  [PROJECT_WRITE_KEYS.archive]: "allow",
  [PROJECT_WRITE_KEYS.remove]: "ask",
}

type Row = Record<string, unknown>
/** One field set to a value, or cleared with `null`. */
export interface FieldChange {
  field: TrackerField
  value: string | number | null
}
type Confirmed = TrackerWriteOptions["confirmed"]

/**
 * GraphQL's `archiveProjectV2Item` (https://docs.github.com/en/graphql/reference/mutations#archiveprojectv2item), the
 * one write GitHub's REST API lacks. Its own id keeps it apart from `api graphql`'s read-only key.
 */
export const PROJECT_ARCHIVE: ManifestOperation = {
  id: "projects-graphql/archive-item",
  command: "projects-graphql-archive-item",
  binding: {
    kind: "graphql",
    operation: "mutation",
    field: "archiveProjectV2Item",
    variables: { input: "ArchiveProjectV2ItemInput!" },
    selection: "item { id }",
  },
  effect: "write",
  summary: "Archive an item of an organization's project",
  tags: ["graphql"],
  parameters: [],
}

/** A GraphQL write of the allowlisted Projects mutations, through cli-core's guarded `serviceApiWriter`. */
export type GitHubGraphqlSend = (
  operation: string,
  variables: Record<string, unknown>,
  options: { confirmed?: Confirmed; keys: readonly string[] },
) => Promise<unknown>

const refuse = (message: string, param?: string, extra: Record<string, unknown> = {}) =>
  new CliError("validation_error", message, {
    reason: "github.project-write",
    sent: false,
    ...(param ? { param } : {}),
    ...extra,
  })

const fold = (value: string) => value.trim().toLowerCase()

const DAY = /^\d{4}-\d{2}-\d{2}$/

/** The field by its id or its name in any letter case, among the project's fields in the copy. */
export const fieldNamed = (fields: readonly TrackerField[], given: string): TrackerField => {
  const found = fields.filter((one) => one.externalId === given || fold(one.name) === fold(given))
  if (found.length === 1 && found[0]) return found[0]
  throw refuse(
    found.length
      ? `${found.length} fields of this project are named ${given}; name one by its id`
      : `this project has no field ${given} in the copy; run sync if it is new`,
    "--field",
    { candidates: fields.map((one) => ({ id: one.externalId, name: one.name, type: one.type })) },
  )
}

/**
 * What GitHub's update takes for the value as typed: the text, a number, a day, or the id of the option or iteration
 * named; an empty value clears the field (`null`). A field GitHub fills itself (title, assignees, labels) is refused.
 */
export const valueFor = (field: TrackerField, given: string): string | number | null => {
  const settable = field.type !== "other"
  if (given === "" && settable) return null
  switch (field.type) {
    case "text":
      return given
    case "number":
      // Number() also reads `0x10` and ` 1e3 `; a field value is written as a person writes a decimal.
      if (!/^-?\d+(\.\d+)?$/.test(given)) throw refuse(`${field.name} takes a number`, "--field")
      return Number(given)
    case "date":
      // Date.parse rolls 2026-02-31 over into March; the day must come back as written.
      if (!DAY.test(given) || Number.isNaN(Date.parse(given)) || new Date(given).toISOString().slice(0, 10) !== given)
        throw refuse(`${field.name} takes a day as YYYY-MM-DD`, "--field")
      return given
    case "single_select":
    case "iteration": {
      const options = field.options ?? []
      const found = options.filter((one) => one.id === given || fold(one.name) === fold(given))
      if (found.length === 1 && found[0]) return found[0].id
      throw refuse(
        found.length
          ? `${found.length} choices of ${field.name} are named ${given}; name one by its id`
          : `${field.name} has no choice ${given} in the copy; run sync if it is new`,
        "--field",
        { candidates: options.map((one) => ({ id: one.id, name: one.name })) },
      )
    }
    default:
      throw refuse(
        `GitHub fills ${field.name} (${field.trackerType ?? field.type}) itself; change it on the issue instead`,
        "--field",
      )
  }
}

export interface ProjectWriteContext {
  store: MessageStore
  account: AccountKey
  repos: readonly ChosenRepo[]
  send: GitHubSend
  graphql: GitHubGraphqlSend
  read: ServiceApiCall
  now: () => number
}

const answerRow = (answer: unknown): Row => {
  if (!answer || typeof answer !== "object" || typeof (answer as Row).id !== "number")
    throw new CliError("invalid_response", "GitHub's answer holds no project item", { sent: true })
  return answer as Row
}

/** The write is made; a copy that cannot keep it says so with `sent: true`, so the owner syncs, never writes again. */
const kept = async (context: ProjectWriteContext, item: TrackerProjectItem) => {
  try {
    await context.store.tracker.save(context.account, "item", [item], context.now())
  } catch (error) {
    throw new CliError("invalid_response", "GitHub made the change, but the copy could not keep it; run sync", {
      sent: true,
      cause: error instanceof Error ? error.message : String(error),
    })
  }
  return item
}

/** `owner/name#number` of a chosen repository, as GitHub's add takes it. */
export const contentAddress = (repos: readonly ChosenRepo[], given: string) => {
  const found = given.trim().match(/^([^/\s]+)\/([^#\s]+)#(\d+)$/)
  if (!found) throw refuse(`${given} is not an issue or pull request; name it as owner/name#number`, "<issue>")
  const [, owner, name, number] = found as unknown as [string, string, string, string]
  // A chosen repository's `name` is its full name, `octo-org/app`.
  const repo = repos.find((one) => one.name.toLowerCase() === `${owner}/${name}`.toLowerCase())
  if (!repo)
    throw refuse(
      `this profile does not copy ${owner}/${name}; gthb adds only issues of the repositories it copies (repos list)`,
      "<issue>",
    )
  return { repo, number: Number(number) }
}

export const addProjectItem = async (
  context: ProjectWriteContext,
  project: string,
  given: string,
  confirmed?: Confirmed,
): Promise<TrackerProjectItem> => {
  const { repo, number } = contentAddress(context.repos, given)
  // GitHub's add names the type; its issues API answers a pull request too, marked by `pull_request`.
  const path = repoPath(repo)
  const issue = (await context.read("issues/get", {
    path: { ...path, issue_number: String(number) },
    query: {},
    headers: {},
    fields: {},
  })) as Row
  const body = { type: issue.pull_request ? "PullRequest" : "Issue", ...path, number }
  const answer = answerRow(
    await context.send(
      "projects/add-item-for-org",
      { path: projectAddress(project), body },
      { ...(confirmed ? { confirmed } : {}), keys: [PROJECT_WRITE_KEYS.add] },
    ),
  )
  // The add answers without the item's content on some items; the issue just read gives the title and the address.
  const { values, ...item } = itemOf(project, { ...answer, content: answer.content ?? issue }, context.repos)
  // An item already in the project comes back without its values; the copy keeps the ones it holds.
  return kept(context, Array.isArray(answer.fields) ? { ...item, values } : item)
}

export const updateProjectItem = async (
  context: ProjectWriteContext,
  item: StoredItem,
  changes: readonly FieldChange[],
  confirmed?: Confirmed,
): Promise<TrackerProjectItem> => {
  const record = item.record
  const answer = answerRow(
    await context.send(
      "projects/update-item-for-org",
      {
        path: { ...projectAddress(record.project), item_id: record.externalId },
        body: { fields: changes.map(({ field, value }) => ({ id: Number(field.externalId), value })) },
      },
      { ...(confirmed ? { confirmed } : {}), keys: [PROJECT_WRITE_KEYS.update] },
    ),
  )
  // The answer carries only some fields' values, so the copy changes these and keeps the others.
  const values = { ...(record.values ?? {}) }
  for (const { field, value } of changes)
    if (value === null) delete values[field.externalId]
    else values[field.externalId] = value
  const updatedAt = typeof answer.updated_at === "string" ? Date.parse(answer.updated_at) : context.now()
  return kept(context, { ...record, values, updatedAt })
}

/** GitHub's REST API has no archive; GraphQL's `archiveProjectV2Item` takes the project's and the item's node ids. */
export const archiveProjectItem = async (
  context: ProjectWriteContext,
  item: StoredItem,
  confirmed?: Confirmed,
): Promise<TrackerProjectItem> => {
  const record = item.record
  const address = projectAddress(record.project)
  const read = (operation: string, path: Record<string, string>) =>
    context.read(operation, { path, query: {}, headers: {}, fields: {} }) as Promise<Row>
  const [project, current] = await Promise.all([
    read("projects/get-for-org", address),
    read("projects/get-org-item", { ...address, item_id: record.externalId }),
  ])
  if (typeof project.node_id !== "string" || typeof current.node_id !== "string")
    throw new CliError("invalid_response", "GitHub's answer names no node id for the project or the item", {
      sent: false,
    })
  try {
    await context.graphql(
      "projects-graphql/archive-item",
      { input: { projectId: project.node_id, itemId: current.node_id } },
      { ...(confirmed ? { confirmed } : {}), keys: [PROJECT_WRITE_KEYS.archive] },
    )
  } catch (error) {
    // GraphQL refuses with 200 and FORBIDDEN, which never reaches the REST 403's Projects message.
    if (isCliError(error) && error.code === "permission_error" && error.details.reason !== "permission.ceiling")
      throw new CliError("permission_error", `GitHub refused the archive: ${projectsWriteRefused}`, {
        reason: "github.projects-refused",
        sent: false,
      })
    throw error
  }
  return kept(context, { ...record, archivedAt: context.now() })
}

export const removeProjectItem = async (
  context: ProjectWriteContext,
  item: StoredItem,
  confirmed?: Confirmed,
): Promise<TrackerProjectItem> => {
  const record = item.record
  await context.send(
    "projects/delete-item-for-org",
    { path: { ...projectAddress(record.project), item_id: record.externalId } },
    { ...(confirmed ? { confirmed } : {}), keys: [PROJECT_WRITE_KEYS.remove] },
  )
  return kept(context, { ...record, deleted: true })
}
