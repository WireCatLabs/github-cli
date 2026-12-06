import { isCliError } from "@wirecat/cli-base"
import { expect, it } from "vitest"
import { MAX_NODES, readDocument } from "./graphql-document.js"

const reasonOf = (document: string, variables: Record<string, unknown> = {}) => {
  try {
    readDocument(document, variables)
    return "read"
  } catch (error) {
    return isCliError(error) ? error.details.reason : String(error)
  }
}

it("takes queries and fragments, and counts nodes as GitHub does, variables included", () => {
  const document = `# a comment with mutation in it
    query Branches($first: Int!) {
      repository(owner: "o", name: "mutation { x }") {
        refs(refPrefix: "refs/heads/", first: $first) { nodes { ...Tip } }
      }
    }
    fragment Tip on Ref { name target { ... on Commit { history(first: 10) { nodes { oid } } } } }`
  expect(readDocument(document, { first: 50 })).toEqual({ operations: ["Branches"], nodes: 50 + 50 * 10 })
  expect(readDocument("{ viewer { login } }")).toEqual({ operations: [""], nodes: 0 })
  expect(reasonOf('query { search(query: """a "quoted" block""", type: ISSUE, first: 5) { issueCount } }')).toBe("read")
})

it("refuses writes, code fields under any alias or fragment, oversized reads and text that is not GraphQL", () => {
  expect(reasonOf("mutation { addStar(input: {}) { clientMutationId } }")).toBe("graphql.write")
  expect(reasonOf("query A { viewer { login } } subscription B { viewer { login } }")).toBe("graphql.write")
  expect(
    reasonOf('{ repository(owner: "o", name: "r") { readme: object(expression: "HEAD:README.md") { id } } }'),
  ).toBe("graphql.code-field")
  expect(reasonOf("{ viewer { ...F } } fragment F on User { gists(first: 1) { nodes { id } } }")).toBe(
    "graphql.code-field",
  )
  expect(reasonOf('{ node(id: "x") { ... on PullRequestReviewComment { diffHunk } } }')).toBe("graphql.code-field")
  expect(
    reasonOf('query($n: Int!) { search(query: "a", type: ISSUE, first: $n) { issueCount } }', { n: MAX_NODES + 1 }),
  ).toBe("graphql.too-large")
  expect(reasonOf("{ viewer { ...Loop } } fragment Loop on User { ...Loop }")).toBe("graphql.too-large")
  expect(reasonOf("")).toBe("graphql.syntax")
  expect(reasonOf("{ viewer { login }")).toBe("graphql.syntax")
  expect(reasonOf("type Query { x: Int }")).toBe("graphql.syntax")
  expect(reasonOf("{ viewer { login } } %")).toBe("graphql.syntax")
})

it("reads a block string as GitHub does, so a write cannot hide in one", () => {
  const hidden = `{ viewer { login(x: """\\\\""") } }
    # """) } } mutation { addStar(input: {}) { clientMutationId } }`
  expect(reasonOf(hidden)).toBe("graphql.write")
  const escaped = `{ viewer { login } } fragment F on User { bio(x: """a \\""" mutation { y } """) }`
  expect(reasonOf(escaped)).toBe("read")
  expect(reasonOf("query { ...W } fragment W on Mutation { addStar(input: {}) { clientMutationId } }")).toBe(
    "graphql.write",
  )
})

it("counts a variable left out as GitHub's largest page, and refuses file contents", () => {
  const nested = `query($n: Int = 100) { search(query: "a", type: ISSUE, first: $n) { nodes { ... on Issue {
    comments(first: $n) { nodes { reactions(first: $n) { totalCount } } } } } } }`
  expect(reasonOf(nested)).toBe("graphql.too-large")
  expect(reasonOf('{ repository(owner: "o", name: "r") { contributingGuidelines { body } } }')).toBe(
    "graphql.code-field",
  )
  expect(reasonOf('{ repository(owner: "o", name: "r") { pullRequestTemplates { body } } }')).toBe("graphql.code-field")
})
