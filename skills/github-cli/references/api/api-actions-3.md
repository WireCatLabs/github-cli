<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: actions, part 3

## Contents

- `orgs-actions-secrets-public-key-list`
- `orgs-actions-secrets-repositories-list`
- `repos-actions-artifacts-list`
- `repos-actions-artifacts-list-artifact-id`
- `repos-actions-cache-retention-limit-list`
- `repos-actions-cache-storage-limit-list`
- `repos-actions-cache-usage-list`
- `repos-actions-caches-list`
- `repos-actions-concurrency-groups-get`
- `repos-actions-concurrency-groups-list`
- `repos-actions-jobs-get`
- `repos-actions-oidc-customization-sub-list`
- `repos-actions-organization-secrets-list`
- `repos-actions-permissions-access-list`
- `repos-actions-permissions-artifact-and-log-retention-list`

## `gthb api actions orgs-actions-secrets-public-key-list [options]`

- What: Get an organization public key
- Call: `GET /orgs/{org}/actions/secrets/public-key`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-secrets-repositories-list [options]`

- What: List selected repositories for an organization secret
- Call: `GET /orgs/{org}/actions/secrets/{secret_name}/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--secret-name <value>` | yes | The name of the secret. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions repos-actions-artifacts-list [options]`

- What: List artifacts for a repository
- Call: `GET /repos/{owner}/{repo}/actions/artifacts`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `artifacts`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--name <value>` | no | The name field of an artifact. When specified, only artifacts with this name will be returned. |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions repos-actions-artifacts-list-artifact-id [options]`

- What: Get an artifact
- Call: `GET /repos/{owner}/{repo}/actions/artifacts/{artifact_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--artifact-id <value>` | yes | The unique identifier of the artifact. |

## `gthb api actions repos-actions-cache-retention-limit-list [options]`

- What: Get GitHub Actions cache retention limit for a repository
- Call: `GET /repos/{owner}/{repo}/actions/cache/retention-limit`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api actions repos-actions-cache-storage-limit-list [options]`

- What: Get GitHub Actions cache storage limit for a repository
- Call: `GET /repos/{owner}/{repo}/actions/cache/storage-limit`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api actions repos-actions-cache-usage-list [options]`

- What: Get GitHub Actions cache usage for a repository
- Call: `GET /repos/{owner}/{repo}/actions/cache/usage`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api actions repos-actions-caches-list [options]`

- What: List GitHub Actions caches for a repository
- Call: `GET /repos/{owner}/{repo}/actions/caches`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `actions_caches`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--ref <value>` | no | The full Git reference for narrowing down the cache. The \`ref\` for a branch should be formatted as \`refs/heads/&lt;branch name&gt;\`. To reference a pull request use \`refs/pull/&lt;number&gt;/merge\`. |
| `--key <value>` | no | An explicit key or prefix for identifying the cache |
| `--sort <value>` | no | The property to sort the results by. \`created\_at\` means when the cache was created. \`last\_accessed\_at\` means when the cache was last accessed. \`size\_in\_bytes\` is the size of the cache in bytes. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions repos-actions-concurrency-groups-get [options]`

- What: Get a concurrency group for a repository
- Call: `GET /repos/{owner}/{repo}/actions/concurrency_groups/{concurrency_group_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--concurrency-group-name <value>` | yes | The name of the concurrency group. |
| `--ahead-of-run <value>` | no | Filter to items ahead of this workflow run ID in the queue, plus the run itself. |
| `--ahead-of-job <value>` | no | Filter to items ahead of this job ID in the queue, plus the job itself. |

## `gthb api actions repos-actions-concurrency-groups-list [options]`

- What: List concurrency groups for a repository
- Call: `GET /repos/{owner}/{repo}/actions/concurrency_groups`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api actions repos-actions-jobs-get [options]`

- What: Get a job for a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/jobs/{job_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--job-id <value>` | yes | The unique identifier of the job. |

## `gthb api actions repos-actions-oidc-customization-sub-list [options]`

- What: Get the customization template for an OIDC subject claim for a repository
- Call: `GET /repos/{owner}/{repo}/actions/oidc/customization/sub`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api actions repos-actions-organization-secrets-list [options]`

- What: List repository organization secrets
- Call: `GET /repos/{owner}/{repo}/actions/organization-secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions repos-actions-permissions-access-list [options]`

- What: Get the level of access for workflows outside of the repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions/access`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api actions repos-actions-permissions-artifact-and-log-retention-list [options]`

- What: Get artifact and log retention settings for a repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions/artifact-and-log-retention`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
