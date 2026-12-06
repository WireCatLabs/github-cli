import { momentOf } from "@wirecat/cli-core"
import type { Command } from "commander"
import { nowOf, tokenOf } from "../context.js"
import { graphqlSender } from "../github/graphql-read.js"
import { splitName } from "../repos.js"
import { API_OPTIONS } from "./api.js"

/** GitHub's GraphQL API for one command, over the api group's fetch, pace and sign-in. */
export const graphqlRead = (command: Command) => graphqlSender(API_OPTIONS.fetch(command), () => tokenOf(command))

/** A repository named on the command line: any `owner/name`, as the api group reads any. */
export const repoOf = (name: string) => {
  const { owner, repo } = splitName(name)
  return { owner, name: repo, full: `${owner}/${repo}` }
}

/** A time flag in the shared time grammar (`30d`, `2026-11-01`), as epoch ms. */
export const sinceOf = (command: Command, raw: string, flag = "--since") => momentOf(raw, flag, nowOf(command)())
