import { CliError } from "@wirecat/cli-base"
import { annotate } from "@wirecat/cli-base/commands"
import { itemOf, outputFor, REMOTE_READ, renderAnswer } from "@wirecat/cli-core"
import { Command } from "commander"
import { contextOf } from "../context.js"
import { readDocument } from "../github/graphql-document.js"
import { IDENTITY } from "../identity.js"
import { graphqlRead } from "./live.js"

const CLI = IDENTITY.command

const variablesOf = (raw: string | undefined): Record<string, unknown> => {
  if (raw === undefined) return {}
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new CliError("validation_error", '--variables takes a JSON object, such as \'{"owner":"octo-org"}\'', {
      sent: false,
    })
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    throw new CliError("validation_error", '--variables takes a JSON object, such as \'{"owner":"octo-org"}\'', {
      sent: false,
    })
  return parsed as Record<string, unknown>
}

const pathOf = (error: unknown) => {
  const path = (error as { path?: unknown } | null)?.path
  return Array.isArray(path) && path.length > 0 ? path.map(String).join(".") : "data"
}

const typeOf = (error: unknown) => {
  const type = (error as { type?: unknown } | null)?.type
  return typeof type === "string" && /^[A-Z][A-Z0-9_]{0,40}$/.test(type) ? type : "an error"
}

/**
 * `api graphql <query>`: one read-only GraphQL query, for a question REST answers only in many calls (a repository's
 * branches with their last commit, its pull requests with their reviews). The document is read before anything is
 * sent: a mutation or a subscription, a field that serves code or a credential, or more nodes than `MAX_NODES` is
 * refused. It goes through the api group's fetch, pace and sign-in, and its permission key is `api.graphql`.
 */
export const graphqlCommand = (): Command =>
  annotate(new Command("graphql"), {
    effects: REMOTE_READ,
    offline: false,
    examples: [
      `${CLI} work api graphql 'query { viewer { login } }' --json`,
      `${CLI} work api graphql 'query($o: String!, $r: String!) { repository(owner: $o, name: $r) { ` +
        `refs(refPrefix: "refs/heads/", first: 50) { nodes { name target { ... on Commit { committedDate } } } } } }' ` +
        `--variables '{"o":"octo-org","r":"app"}' --json`,
    ],
  })
    .description("one read-only GraphQL query to GitHub; mutations and code are refused")
    .argument("<query>", "the GraphQL query document; a mutation or subscription is refused before sending")
    .option("--variables <json>", "the query's variables as a JSON object")
    .action(async function (this: Command, query: string, opts: { variables?: string }) {
      const variables = variablesOf(opts.variables)
      readDocument(query, variables)
      const read = graphqlRead(this)
      const { data, errors } = await contextOf(this).run(() => read("query", query, variables))
      const missing = errors.slice(0, 20).map((error) => ({
        field: pathOf(error),
        why: `GitHub answered ${typeOf(error)} for this field and gave null`,
      }))
      renderAnswer(
        this,
        outputFor(this),
        itemOf(data, {
          ...(missing.length ? { missing } : {}),
          ...(errors.length
            ? {
                meta: {
                  complete: false,
                  issues: [{ code: "provider_error", reason: "graphql.refused", source: "github" }],
                },
              }
            : {}),
        }),
      )
    })
