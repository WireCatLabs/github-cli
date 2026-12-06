import { CliError } from "@wirecat/cli-base"
import { annotate } from "@wirecat/cli-base/commands"
import {
  answerEntity,
  inCommandRun,
  itemOf,
  LOCAL_READ,
  outputFor,
  renderAnswer,
  type TrackerRun,
  trackerCursorName,
  trackerIssueNamed,
} from "@wirecat/cli-core"
import { Command } from "commander"
import * as v from "valibot"
import { nowOf } from "../context.js"
import { cutAt } from "../github/values.js"
import { IDENTITY } from "../identity.js"

// As cli-core's tracker reads: a copy older than this says so.
export const STALE_MS = 15 * 60_000

const CLI = IDENTITY.command

/** The pack stays small enough for an agent's context: the newest comments, each and the description cut. */
export const BOUNDS = { comments: 20, read: 1_000, commentChars: 4_000, descriptionChars: 20_000 }

// What the copy does not link to the issue, so an agent asks GitHub or the user instead of reading silence as "none".
const MISSING = [
  {
    what: "pull_requests",
    why: "sync copies pull requests, but not which ones close or mention this issue",
  },
  { what: "timeline", why: "cross-references, renames, reopenings and who closed the issue are not synced yet" },
  { what: "commits", why: "sync copies commits, but not which ones name this issue" },
  { what: "reactions", why: "reactions are not synced" },
]

const iso = (ms: number | null | undefined) => (typeof ms === "number" ? new Date(ms).toISOString() : null)

const cut = (text: string | null | undefined, most: number) =>
  text == null ? { text: null, cut: false } : { text: cutAt(text, most), cut: text.length > most }

const nameOf = async (run: TrackerRun, kind: "user" | "label" | "sprint" | "team" | "state", id?: string | null) =>
  id
    ? ((await run.store.tracker.get(run.account, kind, id))?.record as { name?: string; type?: string } | undefined)
    : undefined

const text = v.string()
const nullableText = v.nullable(text)
const untrusted = v.array(text)

const CONTEXT = v.strictObject({
  card: v.strictObject({
    kind: v.literal("issue"),
    external_id: text,
    key: nullableText,
    title: text,
    url: nullableText,
    state: nullableText,
    state_name: nullableText,
    state_type: nullableText,
    team: nullableText,
    repo: nullableText,
    creator: nullableText,
    author_name: nullableText,
    assignee: nullableText,
    assignee_name: nullableText,
    created_at: nullableText,
    updated_at: nullableText,
    completed_at: nullableText,
    canceled_at: nullableText,
    deleted: v.boolean(),
    description: nullableText,
    untrusted,
  }),
  comments: v.array(
    v.strictObject({
      external_id: text,
      author: nullableText,
      author_name: nullableText,
      created_at: nullableText,
      url: nullableText,
      body: nullableText,
      cut: v.optional(v.literal(true)),
      untrusted,
    }),
  ),
  relations: v.strictObject({ milestone: nullableText, labels: v.array(text), untrusted }),
  missing: v.array(v.strictObject({ what: text, why: text })),
  truncated: v.array(v.strictObject({ what: text, kept: v.number(), which: v.optional(text) })),
})

/**
 * `issues context`: one issue as a bounded pack from the copy, with no request and no model call (plan 6.3): the card,
 * its newest comments, what it relates to, what is `missing` because this slice does not sync it, and what was cut.
 * Every text in it is someone else's and is listed in each object's `untrusted`.
 */
export const contextCommand = (open: (command: Command, access: { readOnly: boolean }) => Promise<TrackerRun>) =>
  answerEntity(
    annotate(new Command("context"), {
      effects: LOCAL_READ,
      examples: [`${CLI} work issues context octo-org/app#12`, `${CLI} work issues context octo-org/app#12 --json`],
    }),
    "github_issue_context",
    CONTEXT,
  )
    .description("one issue with its newest comments, relations and what the copy lacks")
    .argument("<issue>", "the issue's key (octo-org/app#12), number, app#12, web address, id or tracker: ref")
    .action(async function (this: Command, reference: string) {
      await inCommandRun(this, () => packOf(this, open, reference))
    })

/** When the issues were last synced, as `issues show` says it: the oldest of the repositories' issue rounds. */
const freshness = async (run: TrackerRun, now: number) => {
  const scopes = JSON.parse((await run.store.sync.syncState(run.account, "tracker:scopes"))?.value ?? "null") as {
    read?: string[]
  } | null
  const names = [trackerCursorName("issue"), ...(scopes?.read ?? []).map((one) => trackerCursorName("issue", one))]
  const saved = await Promise.all(names.map((name) => run.store.sync.syncState(run.account, name)))
  const [oldest] = saved.flatMap((one) => (one?.at ? [Date.parse(one.at)] : [])).sort((a, b) => a - b)
  return oldest === undefined ? {} : { as_of: new Date(oldest).toISOString(), stale: now - oldest > STALE_MS }
}

const packOf = async (
  command: Command,
  open: (command: Command, access: { readOnly: boolean }) => Promise<TrackerRun>,
  reference: string,
) => {
  const run = await open(command, { readOnly: true })
  try {
    const found = await trackerIssueNamed(run.store, run.account, reference, { loose: true })
    if (!found)
      throw new CliError("not_found", `no issue ${reference} in the copy; run ${CLI} <profile> sync, then try again`, {
        reason: "item.not-found",
      })
    const issue = found.record
    // The store lists by the last change, so an old comment edited today would push out a newer one: the pack keeps
    // the newest by creation among all the issue's comments.
    const comments = await run.store.tracker.list(run.account, "comment", {
      parent: issue.externalId,
      limit: BOUNDS.read,
    })
    const newest = [...comments.items]
      .sort((a, b) => (a.record.createdAt ?? 0) - (b.record.createdAt ?? 0))
      .slice(-BOUNDS.comments)
    const cutComments = comments.items.length > newest.length || comments.hasMore
    const description = cut(issue.description, BOUNDS.descriptionChars)
    const [state, repo, milestone, author, assignee] = await Promise.all([
      nameOf(run, "state", issue.state),
      nameOf(run, "team", issue.team),
      nameOf(run, "sprint", issue.sprint),
      nameOf(run, "user", issue.creator),
      nameOf(run, "user", issue.assignee),
    ])
    const labels = await Promise.all((issue.labels ?? []).map((id) => nameOf(run, "label", id)))
    const threads = await Promise.all(
      newest.map(async (one) => {
        const body = cut(one.record.body, BOUNDS.commentChars)
        return {
          external_id: one.record.externalId,
          author: one.record.author ?? null,
          author_name: (await nameOf(run, "user", one.record.author))?.name ?? null,
          created_at: iso(one.record.createdAt),
          url: one.record.url ?? null,
          body: body.text,
          ...(body.cut ? { cut: true } : {}),
          untrusted: ["body", "author_name"],
        }
      }),
    )
    const truncated = [
      ...(cutComments
        ? [
            {
              what: "comments",
              kept: BOUNDS.comments,
              which: comments.hasMore
                ? `the newest by creation among the ${BOUNDS.read} changed last`
                : "the newest by creation",
            },
          ]
        : []),
      ...(description.cut ? [{ what: "description", kept: BOUNDS.descriptionChars, which: "characters" }] : []),
      ...threads
        .filter((one) => one.cut)
        .map((one) => ({ what: `comment ${one.external_id}`, kept: BOUNDS.commentChars })),
    ]
    renderAnswer(
      command,
      outputFor(command),
      itemOf(
        {
          card: {
            kind: "issue",
            external_id: issue.externalId,
            key: issue.key ?? null,
            title: issue.title,
            url: issue.url ?? null,
            state: issue.state ?? null,
            state_name: state?.name ?? null,
            state_type: state?.type ?? null,
            team: issue.team ?? null,
            repo: repo?.name ?? null,
            creator: issue.creator ?? null,
            author_name: author?.name ?? null,
            assignee: issue.assignee ?? null,
            assignee_name: assignee?.name ?? null,
            created_at: iso(issue.createdAt),
            updated_at: iso(issue.updatedAt),
            completed_at: iso(issue.completedAt),
            canceled_at: iso(issue.canceledAt),
            deleted: found.deletedAt !== null,
            description: description.text,
            untrusted: ["key", "title", "repo", "author_name", "assignee_name", "description"],
          },
          comments: threads,
          relations: {
            milestone: milestone?.name ?? null,
            labels: labels.flatMap((one) => (one?.name ? [one.name] : [])),
            untrusted: ["milestone", "labels"],
          },
          missing: MISSING,
          truncated,
        },
        { meta: await freshness(run, nowOf(command)()) },
      ),
    )
  } finally {
    await run.close?.()
  }
}
