import { CliError, isCliError } from "@wirecat/cli-base"
import { type FetchLike, readJsonResponse, statusToCode } from "@wirecat/cli-base/http"
import { providerRequest } from "@wirecat/cli-core"
import { GRAPHQL_URL } from "./code-graphql.js"
import { GITHUB_HEADERS, githubFailure } from "./http.js"

type Row = Record<string, unknown>

/** The largest answer read, as cli-core's api group reads one; `--max-output-bytes` still caps what is printed. */
const LARGEST_ANSWER = 16 * 1024 * 1024

const CONSTANT = /^[A-Za-z][A-Za-z0-9_]{0,60}$/

/** GitHub's `errors[].type`, which its GraphQL API sets where others set `extensions.code`. */
const TYPES: Record<string, ConstructorParameters<typeof CliError>[0]> = {
  NOT_FOUND: "not_found",
  FORBIDDEN: "permission_error",
  RATE_LIMITED: "rate_limited",
  MAX_NODE_LIMIT_EXCEEDED: "validation_error",
  EXCESSIVE_PAGINATION: "validation_error",
  MISSING_PAGINATION_BOUNDARIES: "validation_error",
}

const REASONS: Partial<Record<ConstructorParameters<typeof CliError>[0], string>> = {
  validation_error: "graphql.invalid",
  not_found: "graphql.not-found",
  permission_error: "graphql.forbidden",
  rate_limited: "provider.rate-limited",
}

/**
 * One error as it may be shown: only what the caller's own query put there (the path of field names and indexes, the
 * line and column) and GitHub's constants (`type`, `extensions.code`, the schema's type, field and argument names).
 * GitHub's `message` is never repeated (WC-SECR-6): a not-found one quotes the names it could not resolve.
 */
const shownError = (error: unknown): Row => {
  const one = (error ?? {}) as Row
  const shown: Row = {}
  if (typeof one.type === "string" && CONSTANT.test(one.type)) shown.type = one.type
  if (Array.isArray(one.path))
    shown.path = one.path.filter(
      (part) => typeof part === "number" || (typeof part === "string" && CONSTANT.test(part)),
    )
  if (Array.isArray(one.locations))
    shown.locations = one.locations.flatMap((place: unknown) => {
      const { line, column } = (place ?? {}) as Row
      return typeof line === "number" && typeof column === "number" ? [{ line, column }] : []
    })
  const extensions = (one.extensions ?? {}) as Row
  for (const [key, name] of [
    ["code", "code"],
    ["typeName", "type_name"],
    ["fieldName", "field_name"],
    ["argumentName", "argument_name"],
  ] as const) {
    const raw = extensions[key]
    if (typeof raw === "string" && CONSTANT.test(raw)) shown[name] = raw
  }
  return shown
}

/**
 * GitHub answers a refused query with HTTP 200 and `errors`
 * (https://docs.github.com/graphql/guides/forming-calls-with-graphql#communicating-with-graphql). A query GitHub could
 * not parse or check against its schema has no `type`; one it ran and refused has one.
 */
export const graphqlRefusal = (errors: unknown[]): CliError => {
  const shown = errors.slice(0, 10).map(shownError)
  const type = typeof shown[0]?.type === "string" ? (shown[0].type as string) : undefined
  const code = type ? (TYPES[type] ?? "provider_error") : "validation_error"
  return new CliError(
    code,
    `GitHub refused the GraphQL query${type ? ` (${type})` : "; check it against the schema"}`,
    {
      reason: REASONS[code] ?? "graphql.refused",
      errors: shown,
      ...(code === "rate_limited" ? { retryable: true } : {}),
    },
  )
}

export interface GraphqlAnswer {
  data: Row
  /** GitHub's `errors`, when it answered `data` beside them. */
  errors: unknown[]
}

/**
 * GitHub's GraphQL API for any read document over the fetch it is given (the api group's: its hosts, the profile's
 * pace, the retry on a secondary limit): the token in the header and nowhere else, no redirect, and one entry in the
 * run record named `graphql/<name>`, never with the query or its variables. The caller checks the document first
 * (`readDocument`). Not cli-core's `serviceApiCall`, which `githubGraphql` uses: its GraphQL binding sends one fixed
 * `repository { … }` operation, and its failure hook turns any `errors` into a refusal, where `api graphql` keeps the
 * data GitHub sent beside them.
 */
export const graphqlSender = (fetch: FetchLike, tokenOf: () => Promise<string>) => {
  return async (name: string, query: string, variables: Row = {}): Promise<GraphqlAnswer> => {
    const token = await tokenOf()
    const template = `graphql/${name}`
    const end = providerRequest(`POST ${template}`, undefined, {
      method: "POST",
      endpointTemplate: template,
      transport: "http",
    })
    let response: Response
    try {
      response = await fetch(GRAPHQL_URL, {
        method: "POST",
        headers: {
          ...GITHUB_HEADERS,
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ query, variables }),
        // A 307 or 308 would send the token and the query again, to wherever it points.
        redirect: "error",
      })
    } catch (error) {
      const failed = isCliError(error)
        ? error
        : (error as Error)?.name === "TimeoutError"
          ? new CliError("timeout", "GitHub did not answer in time", { retryable: true })
          : new CliError("network_error", "GitHub could not be reached", { retryable: true })
      end({ error: failed })
      throw failed
    }
    const { status } = response
    let answer: unknown
    try {
      answer = await readJsonResponse(response, { maxBytes: LARGEST_ANSWER })
    } catch {
      const failed = new CliError("invalid_response", `GitHub answered ${status} with no JSON GitHub's API sends`)
      end({ status, error: failed })
      throw failed
    }
    if (status !== 200) {
      const failed =
        githubFailure(status, answer) ??
        new CliError(statusToCode(status), `GitHub answered ${status} to the GraphQL query`, {
          status,
          ...(status === 429 || status >= 500 ? { retryable: true } : {}),
        })
      end({ status, error: failed })
      throw failed
    }
    const body = (answer ?? {}) as { data?: unknown; errors?: unknown }
    const errors = Array.isArray(body.errors) ? body.errors : []
    const data = body.data && typeof body.data === "object" ? (body.data as Row) : undefined
    if (!data) {
      const failed =
        errors.length > 0 ? graphqlRefusal(errors) : new CliError("invalid_response", "GitHub answered without data")
      end({ status, error: failed })
      throw failed
    }
    end({ status })
    return { data, errors }
  }
}
