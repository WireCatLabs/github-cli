<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: dependabot, part 1

## Contents

- `enterprises-dependabot-alerts-list`
- `enterprises-dependabot-repository-access-list`
- `orgs-dependabot-alerts-list`
- `orgs-dependabot-repository-access-list`
- `orgs-dependabot-secrets-get`
- `orgs-dependabot-secrets-list`
- `orgs-dependabot-secrets-public-key-list`
- `orgs-dependabot-secrets-repositories-list`
- `repos-dependabot-alerts-get`

## `gthb api dependabot enterprises-dependabot-alerts-list [options]`

- What: List Dependabot alerts for an enterprise
- Call: `GET /enterprises/{enterprise}/dependabot/alerts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |
| `--classification <value>` | no | A comma-separated list of vulnerability classifications. If specified, only alerts for vulnerabilities with these classifications will be returned. |
| `--state <value>` | no | A comma-separated list of states. If specified, only alerts with these states will be returned. |
| `--severity <value>` | no | A comma-separated list of severities. If specified, only alerts with these severities will be returned. |
| `--ecosystem <value>` | no | A comma-separated list of ecosystems. If specified, only alerts for these ecosystems will be returned. |
| `--package <value>` | no | A comma-separated list of package names. If specified, only alerts for these packages will be returned. |
| `--epss-percentage <value>` | no | CVE Exploit Prediction Scoring System (EPSS) percentage. Can be specified as: |
| `--has <value>` | no | Filters the list of alerts based on whether the alert has the given value. If specified, only alerts meeting this criterion will be returned. |
| `--assignee <value>` | no | Filter alerts by assignees. |
| `--scope <value>` | no | The scope of the vulnerable dependency. If specified, only alerts with this scope will be returned. |
| `--relationship <value>` | no | A comma-separated list of relationships of the vulnerable dependency to your project. If specified, only alerts with these relationships will be returned. |
| `--sort <value>` | no | The property by which to sort the results. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api dependabot enterprises-dependabot-repository-access-list [options]`

- What: Lists the repositories Dependabot can access in an enterprise
- Call: `GET /enterprises/{enterprise}/dependabot/repository-access`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `accessible_repositories`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |
| `--page <value>` | no | The page number of results to fetch. |
| `--per-page <value>` | no | Number of results per page. |
| `--all` | no | read every page, as the API pages it |

## `gthb api dependabot orgs-dependabot-alerts-list [options]`

- What: List Dependabot alerts for an organization
- Call: `GET /orgs/{org}/dependabot/alerts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--classification <value>` | no | A comma-separated list of vulnerability classifications. If specified, only alerts for vulnerabilities with these classifications will be returned. |
| `--state <value>` | no | A comma-separated list of states. If specified, only alerts with these states will be returned. |
| `--severity <value>` | no | A comma-separated list of severities. If specified, only alerts with these severities will be returned. |
| `--ecosystem <value>` | no | A comma-separated list of ecosystems. If specified, only alerts for these ecosystems will be returned. |
| `--package <value>` | no | A comma-separated list of package names. If specified, only alerts for these packages will be returned. |
| `--epss-percentage <value>` | no | CVE Exploit Prediction Scoring System (EPSS) percentage. Can be specified as: |
| `--artifact-registry-url <value>` | no | A comma-separated list of artifact registry URLs. If specified, only alerts for repositories with storage records matching these URLs will be returned. |
| `--artifact-registry <value>` | no | A comma-separated list of Artifact Registry name strings. If specified, only alerts for repositories with storage records matching these registries will be returned. |
| `--has <value>` | no | Filters the list of alerts based on whether the alert has the given value. If specified, only alerts meeting this criterion will be returned. |
| `--assignee <value>` | no | Filter alerts by assignees. |
| `--runtime-risk <value>` | no | A comma-separated list of runtime risk strings. If specified, only alerts for repositories with deployment records matching these risks will be returned. |
| `--scope <value>` | no | The scope of the vulnerable dependency. If specified, only alerts with this scope will be returned. |
| `--relationship <value>` | no | A comma-separated list of relationships of the vulnerable dependency to your project. If specified, only alerts with these relationships will be returned. |
| `--sort <value>` | no | The property by which to sort the results. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api dependabot orgs-dependabot-repository-access-list [options]`

- What: Lists the repositories Dependabot can access in an organization
- Call: `GET /orgs/{org}/dependabot/repository-access`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `accessible_repositories`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--page <value>` | no | The page number of results to fetch. |
| `--per-page <value>` | no | Number of results per page. |
| `--all` | no | read every page, as the API pages it |

## `gthb api dependabot orgs-dependabot-secrets-get [options]`

- What: Get an organization secret
- Call: `GET /orgs/{org}/dependabot/secrets/{secret_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--secret-name <value>` | yes | The name of the secret. |

## `gthb api dependabot orgs-dependabot-secrets-list [options]`

- What: List organization secrets
- Call: `GET /orgs/{org}/dependabot/secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api dependabot orgs-dependabot-secrets-public-key-list [options]`

- What: Get an organization public key
- Call: `GET /orgs/{org}/dependabot/secrets/public-key`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api dependabot orgs-dependabot-secrets-repositories-list [options]`

- What: List selected repositories for an organization secret
- Call: `GET /orgs/{org}/dependabot/secrets/{secret_name}/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--secret-name <value>` | yes | The name of the secret. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api dependabot repos-dependabot-alerts-get [options]`

- What: Get a Dependabot alert
- Call: `GET /repos/{owner}/{repo}/dependabot/alerts/{alert_number}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--alert-number <value>` | yes | The number that identifies a Dependabot alert in its repository. |
