import { CliError } from "@wirecat/cli-base"
import { annotate } from "@wirecat/cli-base/commands"
import { itemOf, LOCAL_READ, outputFor, renderAnswer, type TrackerRun } from "@wirecat/cli-core"
import { Command } from "commander"
import { IDENTITY } from "../identity.js"

const CLI = IDENTITY.command

/** The pack stays small enough for an agent's context: the newest comments, each and the description cut. */
export const BOUNDS = { comments: 20, read: 1_000, commentChars: 4_000, descriptionChars: 20_000 }

// What slice 1 does not copy, so an agent asks GitHub or the user instead of reading silence as "none".
const MISSING = [
  { what: "pull_requests", why: "pull requests are not synced yet: closing and linked pull requests are unknown" },
  { what: "timeline", why: "cross-references, renames, reopenings and who closed the issue are not synced yet" },
  { what: "commits", why: "commits that name the issue are not synced yet" },
  { what: "reactions", why: "reactions are not synced" },
]

const iso = (ms: number | null | undefined) => (typeof ms === "number" ? new Date(ms).toISOString() : null)

const cut = (text: string | null | undefined, most: number) =>
  text == null ? { text: null, cut: false } : { text: text.slice(0, most), cut: text.length > most }

const nameOf = async (run: TrackerRun, kind: "user" | "label" | "sprint" | "team" | "state", id?: string | null) =>
  id ? ((await run.store.tracker.get(run.account, kind, id))?.record as { name?: string } | undefined) : undefined

const issueNamed = async (run: TrackerRun, reference: string) =>
  (await run.store.tracker.issueByKey(run.account, reference)) ??
  (await run.store.tracker.get(run.account, "issue", reference))

/**
 * `issues context`: one issue as a bounded pack from the copy, with no request and no model call (plan 6.3): the card,
 * its newest comments, what it relates to, what is `missing` because this slice does not sync it, and what was cut.
 * Every text in it is someone else's and is listed in each object's `untrusted`.
 */
export const contextCommand = (open: (command: Command, access: { readOnly: boolean }) => Promise<TrackerRun>) =>
  annotate(new Command("context"), {
    effects: LOCAL_READ,
    examples: [`${CLI} work issues context octo-org/app#12`, `${CLI} work issues context octo-org/app#12 --json`],
  })
    .description("one issue with its newest comments, relations and what the copy lacks")
    .argument("<issue>", "the issue's key (octo-org/app#12) or id")
    .action(async function (this: Command, reference: string) {
      const run = await open(this, { readOnly: true })
      try {
        const found = await issueNamed(run, reference)
        if (!found)
          throw new CliError(
            "not_found",
            `no issue ${reference} in the copy; run ${CLI} <profile> sync, then try again`,
            {
              reason: "tracker.no-issue",
            },
          )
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
              id: one.record.externalId,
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
          ...threads.filter((one) => one.cut).map((one) => ({ what: `comment ${one.id}`, kept: BOUNDS.commentChars })),
        ]
        renderAnswer(
          this,
          outputFor(this),
          itemOf({
            card: {
              id: issue.externalId,
              key: issue.key ?? null,
              title: issue.title,
              url: issue.url ?? null,
              state_name: state?.name ?? null,
              repo: repo?.name ?? null,
              author_name: author?.name ?? null,
              created_at: iso(issue.createdAt),
              updated_at: iso(issue.updatedAt),
              closed_at: iso(issue.completedAt ?? issue.canceledAt),
              deleted: found.deletedAt !== null,
              description: description.text,
              untrusted: ["title", "state_name", "repo", "author_name", "description"],
            },
            comments: threads,
            relations: {
              milestone: milestone?.name ?? null,
              labels: labels.flatMap((one) => (one?.name ? [one.name] : [])),
              assignee_name: assignee?.name ?? null,
              untrusted: ["milestone", "labels", "assignee_name"],
            },
            missing: MISSING,
            truncated,
          }),
        )
      } finally {
        await run.close?.()
      }
    })
