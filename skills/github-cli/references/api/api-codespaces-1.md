<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: codespaces, part 1

## Contents

- `orgs-codespaces-list`
- `orgs-codespaces-secrets-get`
- `orgs-codespaces-secrets-list`
- `orgs-codespaces-secrets-public-key-list`
- `orgs-codespaces-secrets-repositories-list`
- `orgs-members-codespaces-list`
- `repos-codespaces-devcontainers-list`
- `repos-codespaces-list`
- `repos-codespaces-machines-list`
- `repos-codespaces-new-list`
- `repos-codespaces-permissions-check-list`
- `repos-codespaces-secrets-get`
- `repos-codespaces-secrets-list`
- `repos-codespaces-secrets-public-key-list`

## `gthb api codespaces orgs-codespaces-list [options]`

- What: List codespaces for the organization
- Call: `GET /orgs/{org}/codespaces`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `codespaces`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--all` | no | read every page, as the API pages it |

## `gthb api codespaces orgs-codespaces-secrets-get [options]`

- What: Get an organization secret
- Call: `GET /orgs/{org}/codespaces/secrets/{secret_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--secret-name <value>` | yes | The name of the secret. |

## `gthb api codespaces orgs-codespaces-secrets-list [options]`

- What: List organization secrets
- Call: `GET /orgs/{org}/codespaces/secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api codespaces orgs-codespaces-secrets-public-key-list [options]`

- What: Get an organization public key
- Call: `GET /orgs/{org}/codespaces/secrets/public-key`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api codespaces orgs-codespaces-secrets-repositories-list [options]`

- What: List selected repositories for an organization secret
- Call: `GET /orgs/{org}/codespaces/secrets/{secret_name}/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--secret-name <value>` | yes | The name of the secret. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api codespaces orgs-members-codespaces-list [options]`

- What: List codespaces for a user in organization
- Call: `GET /orgs/{org}/members/{username}/codespaces`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `codespaces`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--all` | no | read every page, as the API pages it |

## `gthb api codespaces repos-codespaces-devcontainers-list [options]`

- What: List devcontainer configurations in a repository for the authenticated user
- Call: `GET /repos/{owner}/{repo}/codespaces/devcontainers`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `devcontainers`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--all` | no | read every page, as the API pages it |

## `gthb api codespaces repos-codespaces-list [options]`

- What: List codespaces in a repository for the authenticated user
- Call: `GET /repos/{owner}/{repo}/codespaces`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `codespaces`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--all` | no | read every page, as the API pages it |

## `gthb api codespaces repos-codespaces-machines-list [options]`

- What: List available machine types for a repository
- Call: `GET /repos/{owner}/{repo}/codespaces/machines`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--location <value>` | no | The location to check for available machines. Assigned by IP if not provided. |
| `--client-ip <value>` | no | IP for location auto-detection when proxying a request |
| `--ref <value>` | no | The branch or commit to check for prebuild availability and devcontainer restrictions. |

## `gthb api codespaces repos-codespaces-new-list [options]`

- What: Get default attributes for a codespace
- Call: `GET /repos/{owner}/{repo}/codespaces/new`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ref <value>` | no | The branch or commit to check for a default devcontainer path. If not specified, the default branch will be checked. |
| `--client-ip <value>` | no | An alternative IP for default location auto-detection, such as when proxying a request. |

## `gthb api codespaces repos-codespaces-permissions-check-list [options]`

- What: Check if permissions defined by a devcontainer have been accepted by the authenticated user
- Call: `GET /repos/{owner}/{repo}/codespaces/permissions_check`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ref <value>` | yes | The git reference that points to the location of the devcontainer configuration to use for the permission check. The value of \`ref\` will typically be a branch name (\`heads/BRANCH\_NAME\`). For more information, see "\[Git References\](https://git-scm.com/book/en/v2/Git-Internals-Git-References)" in the Git documentation. |
| `--devcontainer-path <value>` | yes | Path to the devcontainer.json configuration to use for the permission check. |

## `gthb api codespaces repos-codespaces-secrets-get [options]`

- What: Get a repository secret
- Call: `GET /repos/{owner}/{repo}/codespaces/secrets/{secret_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--secret-name <value>` | yes | The name of the secret. |

## `gthb api codespaces repos-codespaces-secrets-list [options]`

- What: List repository secrets
- Call: `GET /repos/{owner}/{repo}/codespaces/secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api codespaces repos-codespaces-secrets-public-key-list [options]`

- What: Get a repository public key
- Call: `GET /repos/{owner}/{repo}/codespaces/secrets/public-key`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
