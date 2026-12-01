import { providerNamed, serviceApiCall } from "@wirecat/cli-core"
import { type DocumentWords, documentIngestion, documentLibrary } from "@wirecat/cli-core/documents"
import type { Command } from "commander"
import { accountOf } from "../account.js"
import { API, configuration } from "../config.js"
import { contextOf, tokenOf } from "../context.js"
import { etagCache, etagFetch } from "../github/etag.js"
import { type GitHubFile, isFolder, KEPT, readmeSource } from "../github/readme.js"
import { IDENTITY, SERVICE } from "../identity.js"
import { chosenRepos, saveRepoDetails } from "../repos.js"
import { API_OPTIONS } from "./api.js"

// cli-core's registry holds github with both kinds, so search all lists one account for issues and READMEs.
const PROVIDER = (() => {
  const entry = providerNamed("github")
  if (!entry)
    throw new Error("cli-core's provider registry has no github entry; this CLI needs cli-core 3.8.1 or newer")
  return entry
})()

export const WORDS: DocumentWords = {
  app: IDENTITY.command,
  remote: "github",
  provider: SERVICE,
  source: PROVIDER.name,
  text: {
    documents: "read the READMEs synced to this computer",
    documentsList: "list the synced READMEs with their repositories",
    documentArgument: "a README's id (readme-<repository id>) or a search hit's document: ref",
    folders: "the repositories whose README sync copies; repos add and repos remove choose them",
    folderArgument: "a repository's folder id (repo-<repository id>)",
    folderToAdd: "octo-org/app",
    addFolder: "repos add octo-org/app",
    syncLimit: "how many READMEs to read from GitHub in this run",
  },
}

const external = (id: string) => `${id}.md`

/**
 * The README of each chosen repository through cli-core's documents commands. The tracker's `sync` runs this sync as
 * its second part, under the account the tracker read. The README is read through `serviceApiCall`, which keeps no
 * `limits`: the api group leaves `readme` out, so its text reaches only the store.
 */
export const githubDocuments = () =>
  documentLibrary<GitHubFile>({
    app: IDENTITY,
    resolveSettings: configuration.resolveSettings,
    provider: PROVIDER,
    words: WORDS,
    service: SERVICE,
    source: (command: Command, _events, { warn }) => {
      const { env, profile } = contextOf(command)
      const call = (fetch: ReturnType<typeof API_OPTIONS.fetch>) =>
        serviceApiCall({
          manifest: API.manifest,
          service: API.service,
          fetch,
          token: () => tokenOf(command),
          headers: API_OPTIONS.headers,
          failure: API_OPTIONS.failure,
        })
      const fetch = API_OPTIONS.fetch(command)
      return readmeSource({
        account: accountOf(command).account,
        repos: () => chosenRepos(profile, env),
        listing: call(etagFetch(fetch, etagCache(profile, env), KEPT)),
        read: call(fetch),
        saveDetails: (repo, details) => saveRepoDetails(profile, env, repo, details),
        warn,
      })
    },
    ingestion: (store) =>
      documentIngestion<GitHubFile>(store, {
        provider: PROVIDER.name,
        command: IDENTITY.command,
        externalId: external,
        catalogInput: (file) => ({
          externalId: external(file.id),
          kind: isFolder(file) ? "folder" : "file",
          name: file.name,
          parents: file.parents.map(external),
          url: file.url,
          mime: file.mime,
        }),
        frontMatter: ({ metadata }) => ({
          source: PROVIDER.name,
          sourceUrl: metadata.url,
          documentId: metadata.id,
          ...(metadata.providerMetadata.kind === "readme"
            ? {
                path: metadata.providerMetadata.path,
                ref: metadata.providerMetadata.ref,
                sha: metadata.providerMetadata.sha,
              }
            : {}),
        }),
      }),
    idOf: (input) => input.trim(),
    isFolder,
    row: (file, reference) => ({
      id: file.id,
      name: file.name,
      repo: file.parents[0] ?? null,
      path: file.providerMetadata.kind === "readme" ? file.providerMetadata.path : null,
      url: file.url,
      reference,
    }),
    folderPath: (folder) => folder.name,
    textLimit: 1_000_000,
    maxEntries: 10_000,
    coverage: "the README of each repository repos add chose",
    sourceFolders: true,
    tracker: true,
  })
