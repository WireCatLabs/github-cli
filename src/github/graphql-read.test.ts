import { isCliError } from "@wirecat/cli-base"
import { expect, it } from "vitest"
import { graphqlRefusal, graphqlSender } from "./graphql-read.js"

const TOKEN = "github_pat_synthetic"

const sender = (answer: () => Response | Promise<Response>) => {
  const sent: RequestInit[] = []
  const read = graphqlSender(
    async (_input, init) => {
      sent.push(init ?? {})
      return answer()
    },
    async () => TOKEN,
  )
  return { read, sent }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })

const failureOf = async (promise: Promise<unknown>) => {
  try {
    await promise
  } catch (error) {
    if (isCliError(error)) return { code: error.code, ...error.details }
    throw error
  }
  throw new Error("expected a refusal")
}

it("sends the token in the header only, refuses redirects and keeps data beside errors", async () => {
  const { read, sent } = sender(() =>
    json({ data: { viewer: { login: "octo" } }, errors: [{ type: "NOT_FOUND", path: ["repository"] }] }),
  )
  const answer = await read("GthbProbe", "query { viewer { login } }", { a: 1 })
  expect(answer.data).toEqual({ viewer: { login: "octo" } })
  expect(answer.errors).toHaveLength(1)
  expect(sent[0]).toMatchObject({ redirect: "error", headers: { authorization: `Bearer ${TOKEN}` } })
  expect(String(sent[0]?.body)).not.toContain(TOKEN)
})

it("turns GitHub's refusals into codes without repeating its messages", async () => {
  const typed = async (type: string | undefined) =>
    failureOf(
      sender(() =>
        json({ errors: [{ ...(type ? { type } : {}), message: "Could not resolve octo-org/secret" }] }),
      ).read("GthbProbe", "{ x }"),
    )
  expect(await typed("NOT_FOUND")).toMatchObject({ code: "not_found", reason: "graphql.not-found" })
  expect(await typed("FORBIDDEN")).toMatchObject({ code: "permission_error", reason: "graphql.forbidden" })
  expect(await typed("RATE_LIMITED")).toMatchObject({ code: "rate_limited", retryable: true })
  expect(await typed("MAX_NODE_LIMIT_EXCEEDED")).toMatchObject({ code: "validation_error", reason: "graphql.invalid" })
  expect(await typed("SOMETHING_NEW")).toMatchObject({ code: "provider_error", reason: "graphql.refused" })
  expect(await typed(undefined)).toMatchObject({ code: "validation_error", reason: "graphql.invalid" })
  expect(JSON.stringify(await typed("NOT_FOUND"))).not.toContain("octo-org/secret")
})

it("shows only the caller's own path, places and GitHub's constants", () => {
  const refusal = graphqlRefusal([
    {
      type: "NOT_FOUND",
      message: "Could not resolve to a Repository with the name 'octo-org/secret'.",
      path: ["repository", 0, "octo-org/secret"],
      locations: [{ line: 1, column: 3 }, { line: "x" }],
      extensions: { code: "undefinedField", typeName: "Query", fieldName: "nope", argumentName: "x y" },
    },
  ])
  expect(refusal.details.errors).toEqual([
    {
      type: "NOT_FOUND",
      path: ["repository", 0],
      locations: [{ line: 1, column: 3 }],
      code: "undefinedField",
      type_name: "Query",
      field_name: "nope",
    },
  ])
})

it("names a status, a body that is not JSON, a timeout and an unreachable host", async () => {
  expect(await failureOf(sender(() => json({ message: "Bad credentials" }, 401)).read("P", "{ x }"))).toMatchObject({
    code: "authentication_error",
  })
  expect(await failureOf(sender(() => json({}, 502)).read("P", "{ x }"))).toMatchObject({ retryable: true })
  expect(await failureOf(sender(() => new Response("<html>", { status: 200 })).read("P", "{ x }"))).toMatchObject({
    code: "invalid_response",
  })
  const timeout = Object.assign(new Error("slow"), { name: "TimeoutError" })
  expect(
    await failureOf(
      sender(() => {
        throw timeout
      }).read("P", "{ x }"),
    ),
  ).toMatchObject({ code: "timeout" })
  expect(
    await failureOf(
      sender(() => {
        throw new TypeError("fetch failed")
      }).read("P", "{ x }"),
    ),
  ).toMatchObject({ code: "network_error" })
})
