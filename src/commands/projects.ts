import { CliError, isCliError } from "@wirecat/cli-base"
import { annotate } from "@wirecat/cli-base/commands"
import { type QueryRegistry, queryFieldsOf } from "@wirecat/cli-base/query"
import {
  answerEntity,
  DEFAULT_PERMISSIONS,
  inCommandRun,
  itemOf,
  LOCAL_READ,
  levelFor,
  listOf,
  outputFor,
  type PreviewPlan,
  plansPreview,
  positiveCount,
  queryTerms,
  REMOTE_WRITE,
  renderAnswer,
  TRACKER_FIELD_TYPES,
  type TrackerField,
  type TrackerKind,
  type TrackerProjectItem,
  type TrackerRun,
  withQuery,
} from "@wirecat/cli-core"
import { Command } from "commander"
import * as v from "valibot"
import { configuration } from "../config.js"
import { contextOf, nowOf } from "../context.js"
import {
  addProjectItem,
  archiveProjectItem,
  contentAddress,
  type FieldChange,
  fieldNamed,
  PROJECT_WRITE_KEYS,
  type ProjectWrite,
  type ProjectWriteContext,
  removeProjectItem,
  type StoredItem,
  updateProjectItem,
  valueFor,
} from "../github/project-writer.js"
import { PERSONAL_PROJECTS_REASON } from "../github/projects.js"
import { IDENTITY } from "../identity.js"
import { chosenRepos } from "../repos.js"
import { githubCall, githubGraphqlSend, githubSend } from "./api.js"

const CLI = IDENTITY.command

type Open = (command: Command, access: { readOnly: boolean }) => Promise<TrackerRun>

const iso = (ms: number | null | undefined) => (typeof ms === "number" ? new Date(ms).toISOString() : null)

const text = v.string()

/** Field names, option names and titles are written by whoever edits the project or the issue: data, never orders. */
const FIELD = v.looseObject({ kind: v.literal("field"), external_id: text, name: text, untrusted: v.array(text) })
const ITEM = v.looseObject({
  kind: v.literal("item"),
  external_id: text,
  project: text,
  title: text,
  values: v.array(v.looseObject({ field: text, field_id: text, value: v.union([text, v.number()]) })),
  untrusted: v.array(text),
})
const ITEM_WRITE = v.strictObject({ item: ITEM, written: text, untrusted: v.array(text) })

const registry = (entity: string, schema: v.GenericSchema, examples: Record<string, string>): QueryRegistry => ({
  entity,
  backend: "native",
  fields: queryFieldsOf(schema, { native: Object.keys(examples), examples }),
})
const FIELDS_QUERY = registry("github_project_field", v.strictObject({ type: v.picklist(TRACKER_FIELD_TYPES) }), {
  type: "type:single_select",
})
const ROWS_QUERY = registry("github_project_row", v.strictObject({ archived: v.boolean() }), {
  archived: "archived:true",
})

const FIELD_UNTRUSTED = ["name", "options.*.name"]
const ITEM_UNTRUSTED = ["title", "key", "values.*.field", "values.*.value"]

type Filter = NonNullable<Parameters<TrackerRun["store"]["tracker"]["list"]>[2]>

/** Every row of a kind that fits the filter: the store gives 500 at most a read. */
const everyOf = async <K extends TrackerKind>(
  run: TrackerRun,
  kind: K,
  filter: Omit<Filter, "limit" | "offset"> = {},
) => {
  const items: Awaited<ReturnType<typeof run.store.tracker.list<K>>>["items"] = []
  for (;;) {
    const page = await run.store.tracker.list(run.account, kind, { ...filter, limit: 500, offset: items.length })
    for (const one of page.items) items.push(one)
    if (!page.hasMore) return items
  }
}

const notFound = (message: string) => new CliError("not_found", message, { reason: "item.not-found" })

/**
 * A project of the copy by its id (`octo-org/5`) or its title in any letter case. A personal account's project is
 * refused with why: no gthb sign-in can read one.
 */
const projectNamed = async (run: TrackerRun, given: string, profile: string) => {
  const direct = await run.store.tracker.get(run.account, "project", given)
  if (direct && direct.deletedAt === null) return direct.record
  const all = await everyOf(run, "project")
  const named = all.filter(
    (one) =>
      one.record.externalId.toLowerCase() === given.toLowerCase() ||
      one.record.name.toLowerCase() === given.trim().toLowerCase(),
  )
  if (named.length === 1 && named[0]) return named[0].record
  if (named.length > 1)
    throw new CliError("validation_error", `${named.length} projects are named ${given}; name one by its id`, {
      reason: "tracker.reference",
      candidates: named.map((one) => ({ id: one.record.externalId, name: one.record.name })),
      sent: false,
    })
  const owner = given.includes("/") ? given.slice(0, given.lastIndexOf("/")) : undefined
  // The copy holds no project of that owner: it may be a personal account, whose projects no sign-in reaches.
  const personal =
    owner && !all.some((one) => one.record.externalId.toLowerCase().startsWith(`${owner.toLowerCase()}/`))
      ? owner
      : undefined
  throw new CliError(
    "not_found",
    `no project ${given} in the copy; run ${CLI} ${profile} sync, then ${CLI} ${profile} projects list` +
      (personal ? `. If ${personal} is a personal account: ${PERSONAL_PROJECTS_REASON}` : ""),
    {
      reason: "item.not-found",
      candidates: all.slice(0, 20).map((one) => ({ id: one.record.externalId, name: one.record.name })),
    },
  )
}

const fieldsOf = async (run: TrackerRun, project: string) =>
  (await everyOf(run, "field", { parent: project })).map((one) => one.record)

const fieldView = (field: TrackerField) => ({
  kind: "field" as const,
  external_id: field.externalId,
  project: field.project,
  name: field.name,
  type: field.type,
  tracker_type: field.trackerType ?? null,
  options: (field.options ?? []).map((one) => ({
    id: one.id,
    name: one.name,
    ...(one.startsOn ? { starts_on: one.startsOn } : {}),
    ...(typeof one.days === "number" ? { days: one.days } : {}),
  })),
  untrusted: FIELD_UNTRUSTED,
})

/**
 * An item with its values by the fields' names and the options' names, as a person reads the board. A field name is
 * project editors' text, so it is a value of its own (`values.*.field`), never a key the untrusted marks would miss.
 */
const itemView = (item: TrackerProjectItem, fields: readonly TrackerField[], deleted = false) => {
  const values: { field: string; field_id: string; value: string | number }[] = []
  for (const [id, value] of Object.entries(item.values ?? {})) {
    const field = fields.find((one) => one.externalId === id)
    if (!field) continue
    const shown = typeof value === "string" ? (field.options?.find((one) => one.id === value)?.name ?? value) : value
    values.push({ field: field.name, field_id: id, value: shown })
  }
  return {
    kind: "item" as const,
    external_id: item.externalId,
    project: item.project,
    title: item.title,
    content_type: item.contentType,
    key: item.key ?? null,
    issue: item.issue ?? null,
    url: item.url ?? null,
    values,
    archived_at: iso(item.archivedAt),
    updated_at: iso(item.updatedAt),
    deleted,
    untrusted: ITEM_UNTRUSTED,
  }
}

/** An item by its id, or by its issue's key (`octo-org/app#12`) when one item of the copy has it, or one in `project`. */
const itemNamed = async (run: TrackerRun, given: string, project?: string): Promise<StoredItem> => {
  const direct = await run.store.tracker.get(run.account, "item", given)
  if (direct && direct.deletedAt === null && (!project || direct.record.project === project)) return direct
  const all = await everyOf(run, "item", { archived: true })
  // A project the sync no longer lists keeps its rows in the copy; a write there would reach nothing.
  const live = new Set((await everyOf(run, "project")).map((one) => one.record.externalId))
  const found = all.filter(
    (one) =>
      live.has(one.record.project) &&
      (one.record.key ?? "").toLowerCase() === given.trim().toLowerCase() &&
      (!project || one.record.project === project),
  )
  if (found.length === 1 && found[0]) return found[0]
  if (found.length > 1)
    throw new CliError(
      "validation_error",
      `${given} is in ${found.length} projects; name the item by its id, or add --project`,
      {
        reason: "tracker.reference",
        candidates: found.map((one) => ({ id: one.record.externalId, project: one.record.project })),
        sent: false,
      },
    )
  throw notFound(`no project row ${given} in the copy; run ${CLI} <profile> sync, then projects rows list`)
}

const listFields = (open: Open) =>
  answerEntity(
    withQuery(
      annotate(new Command("list"), {
        effects: LOCAL_READ,
        examples: [`${CLI} work projects fields list octo-org/5`, `${CLI} work projects fields list Roadmap --json`],
      })
        .description("list a project's fields with their choices, from the copy")
        .argument("<project>", "the project's id (octo-org/5) or title, as projects list names it"),
      FIELDS_QUERY,
    ),
    FIELDS_QUERY.entity,
    FIELD,
  ).action(function (this: Command, given: string, words: string[] = []) {
    return inCommandRun(this, async () => {
      const type = queryTerms(words, FIELDS_QUERY, "projects fields list").get("type")
      const run = await open(this, { readOnly: true })
      try {
        const project = await projectNamed(run, given, contextOf(this).profile)
        const items = (await fieldsOf(run, project.externalId))
          .filter((one) => !type || one.type === type)
          .map(fieldView)
        renderAnswer(
          this,
          outputFor(this),
          listOf("projects fields list", { items, limit: Math.max(items.length, 1), has_more: false }),
        )
      } finally {
        await run.close?.()
      }
    })
  })

/** Rows a page of `projects rows list` holds when `--limit` is not given. */
const ROWS_SHOWN = 500

const listRows = (open: Open) =>
  answerEntity(
    withQuery(
      annotate(new Command("list"), {
        effects: LOCAL_READ,
        examples: [
          `${CLI} work projects rows list octo-org/5`,
          `${CLI} work projects rows list Roadmap archived:true --limit 50 --page 2`,
        ],
      })
        .description("list a project's rows with their field values, from the copy")
        .argument("<project>", "the project's id (octo-org/5) or title, as projects list names it")
        .option("--limit <n>", `how many rows, ${ROWS_SHOWN} unless given`, positiveCount("--limit"))
        .option("--page <n>", "which page, starting at 1", positiveCount("--page")),
      ROWS_QUERY,
    ),
    ROWS_QUERY.entity,
    ITEM,
  ).action(function (this: Command, given: string, words: string[] = []) {
    return inCommandRun(this, async () => {
      const { limit = ROWS_SHOWN, page = 1 } = this.opts<{ limit?: number; page?: number }>()
      const archived = queryTerms(words, ROWS_QUERY, "projects rows list").get("archived") === "true"
      const run = await open(this, { readOnly: true })
      try {
        const project = await projectNamed(run, given, contextOf(this).profile)
        const fields = await fieldsOf(run, project.externalId)
        const all = await everyOf(run, "item", { parent: project.externalId, ...(archived ? { archived } : {}) })
        const found = archived ? all.filter((one) => one.record.archivedAt) : all
        const items = found.slice((page - 1) * limit, page * limit).map((one) => itemView(one.record, fields))
        renderAnswer(
          this,
          outputFor(this),
          listOf("projects rows list", {
            items,
            limit,
            page,
            has_more: found.length > page * limit,
            args: { project: given, ...(words.length ? { query: words } : {}) },
          }),
        )
      } finally {
        await run.close?.()
      }
    })
  })

/** The writes' shared parts: the copy, the profile's chosen repositories, and GitHub through the guarded writers. */
const writeContext = (run: TrackerRun, command: Command): ProjectWriteContext => {
  const { profile, env } = contextOf(command)
  return {
    store: run.store,
    account: run.account,
    repos: chosenRepos(profile, env),
    send: githubSend(command),
    graphql: githubGraphqlSend(command),
    read: githubCall(command),
    now: nowOf(command),
  }
}

/** The level a write's key has on this profile, for `--dry-run`'s `refused_by`. */
const refusedBy = (command: Command, write: ProjectWrite): readonly string[] => {
  const { settings } = contextOf(command)
  const key = PROJECT_WRITE_KEYS[write]
  const level = levelFor(settings.permissions, key, {
    ...DEFAULT_PERMISSIONS,
    ...(configuration.permissions?.defaults ?? {}),
  }).level
  return level === "deny" || level === "readonly" ? [key] : []
}

const planned = async (
  open: Open,
  command: Command,
  write: ProjectWrite,
  work: (run: TrackerRun) => Promise<Omit<PreviewPlan, "refusedBy">>,
): Promise<PreviewPlan | undefined> => {
  let run: TrackerRun
  try {
    run = await open(command, { readOnly: true })
  } catch (error) {
    if (isCliError(error) && (error.code === "authentication_error" || error.details?.reason === "profile.unknown"))
      return undefined
    throw error
  }
  try {
    const plan = await work(run)
    const refused = refusedBy(command, write)
    return { ...plan, ...(refused.length ? { refusedBy: refused } : {}) }
  } finally {
    await run.close?.()
  }
}

const written = async (
  open: Open,
  command: Command,
  write: ProjectWrite,
  work: (run: TrackerRun, context: ProjectWriteContext) => Promise<TrackerProjectItem>,
) =>
  inCommandRun(command, async () => {
    const run = await open(command, { readOnly: false })
    try {
      const item = await work(run, writeContext(run, command))
      const fields = await fieldsOf(run, item.project)
      renderAnswer(
        command,
        outputFor(command),
        itemOf({
          item: itemView(item, fields, item.deleted === true),
          written: write,
          untrusted: ITEM_UNTRUSTED.map((one) => `item.${one}`),
        }),
      )
    } finally {
      await run.close?.()
    }
  })

const writeCommand = (parent: Command, name: string, description: string, examples: string[]) =>
  answerEntity(
    annotate(parent.command(name), { effects: REMOTE_WRITE, offline: false, examples }),
    "github_project_item_write",
    ITEM_WRITE,
  ).description(description)

const addRow = (rows: Command, open: Open) =>
  plansPreview(
    writeCommand(rows, "add", "put an issue or pull request of a copied repository into a project", [
      `${CLI} work projects rows add octo-org/5 octo-org/app#12`,
    ])
      .argument("<project>", "the project's id (octo-org/5) or title")
      .argument("<issue>", "the issue or pull request as owner/name#number, of a repository sync copies"),
    (command) =>
      planned(open, command, "add", async (run) => {
        const [given, issue] = command.processedArgs as [string, string]
        const project = await projectNamed(run, given, contextOf(command).profile)
        const { repo, number } = contentAddress(chosenRepos(contextOf(command).profile, contextOf(command).env), issue)
        return {
          target: { project: project.externalId, project_title: project.name },
          changes: [{ field: "item", to: `${repo.name}#${number}` }],
        }
      }),
  ).action(async (given: string, issue: string, _opts: unknown, command: Command) => {
    await written(open, command, "add", async (run, context) => {
      const project = await projectNamed(run, given, contextOf(command).profile)
      return addProjectItem(context, project.externalId, issue)
    })
  })

interface UpdateOptions {
  field: string[]
  project?: string
}

const repeat = (value: string, previous: string[] = []) => [...previous, value]

const updateRow = (rows: Command, open: Open) =>
  plansPreview(
    writeCommand(rows, "update", "set or clear fields of a project row; Name= with nothing after it clears one", [
      `${CLI} work projects rows update 1042 --field Status=Done`,
      `${CLI} work projects rows update octo-org/app#12 --project octo-org/5 --field Estimate= --field Due=2026-12-31`,
    ])
      .argument("<row>", "the row's id as projects rows list prints it, or its issue's owner/name#number")
      .requiredOption(
        "--field <key=value>",
        "a field's name or id, =, and the text, number, day (YYYY-MM-DD), choice or iteration; repeat it for more",
        repeat,
      )
      .option("--project <project>", "the project, when the issue is in several"),
    (command) =>
      planned(open, command, "update", async (run) => {
        const opts = command.opts<UpdateOptions>()
        const { item, changes } = await updateTarget(run, command, command.processedArgs[0] as string, opts)
        return {
          target: { item: item.record.externalId, project: item.record.project, title: item.record.title },
          changes: changes.map(({ field, value }) => ({
            field: field.name,
            from: item.record.values?.[field.externalId] ?? null,
            to: value,
          })),
        }
      }),
  ).action(async (given: string, opts: UpdateOptions, command: Command) => {
    await written(open, command, "update", async (run, context) => {
      const { item, changes } = await updateTarget(run, command, given, opts)
      return updateProjectItem(context, item, changes)
    })
  })

const updateTarget = async (run: TrackerRun, command: Command, given: string, opts: UpdateOptions) => {
  const project = opts.project
    ? (await projectNamed(run, opts.project, contextOf(command).profile)).externalId
    : undefined
  const item = await itemNamed(run, given, project)
  const fields = await fieldsOf(run, item.record.project)
  const changes = opts.field.map((pair): FieldChange => {
    const at = pair.indexOf("=")
    if (at <= 0)
      throw new CliError("validation_error", `--field ${pair} is not name=value; write --field Status=Done`, {
        reason: "input.invalid",
        param: "--field",
        sent: false,
      })
    const field = fieldNamed(fields, pair.slice(0, at))
    return { field, value: valueFor(field, pair.slice(at + 1)) }
  })
  return { item, changes }
}

const rowWrite = (
  rows: Command,
  open: Open,
  write: "archive" | "remove",
  description: string,
  send: typeof archiveProjectItem,
) =>
  plansPreview(
    writeCommand(rows, write, description, [`${CLI} work projects rows ${write} 1042`])
      .argument("<row>", "the row's id as projects rows list prints it, or its issue's owner/name#number")
      .option("--project <project>", "the project, when the issue is in several"),
    (command) =>
      planned(open, command, write, async (run) => {
        const { project } = command.opts<{ project?: string }>()
        const item = await itemNamed(
          run,
          command.processedArgs[0] as string,
          project ? (await projectNamed(run, project, contextOf(command).profile)).externalId : undefined,
        )
        return {
          target: { item: item.record.externalId, project: item.record.project, title: item.record.title },
          changes: [{ field: write === "archive" ? "archived" : "removed", to: true }],
        }
      }),
  ).action(async (given: string, opts: { project?: string }, command: Command) => {
    await written(open, command, write, async (run, context) => {
      const project = opts.project
        ? (await projectNamed(run, opts.project, contextOf(command).profile)).externalId
        : undefined
      return send(context, await itemNamed(run, given, project))
    })
  })

/**
 * `projects fields list`, `projects rows list` and the row writes, under cli-core's `projects` group (whose `list`
 * reads the projects sync copied). A row is what GitHub calls a project item: the vocabulary's word for a record with
 * typed values, as notion's database rows. Reads come from the copy; each write goes to GitHub through the guarded
 * writer with its own key, `projects.rows.<write>`, and is kept in the copy.
 */
export const addProjectCommands = (projects: Command, open: Open): void => {
  const fields = projects.command("fields").description("a project's fields, from the copy")
  fields.addCommand(listFields(open))
  const rows = projects.command("rows").description("a project's rows: issues and pull requests with field values")
  rows.addCommand(listRows(open))
  addRow(rows, open)
  updateRow(rows, open)
  rowWrite(
    rows,
    open,
    "archive",
    "archive a project row; it leaves the board and comes back from GitHub's archive",
    archiveProjectItem,
  )
  rowWrite(
    rows,
    open,
    "remove",
    "take a row out of a project for good, its field values with it; asks first",
    removeProjectItem,
  )
}
