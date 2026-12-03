<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: dependabot, part 2

## `gthb api dependabot repos-dependabot-alerts-list [options]`

- What: List Dependabot alerts for a repository
- Call: `GET /repos/{owner}/{repo}/dependabot/alerts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--classification <value>` | no | A comma-separated list of vulnerability classifications. If specified, only alerts for vulnerabilities with these classifications will be returned. |
| `--state <value>` | no | A comma-separated list of states. If specified, only alerts with these states will be returned. |
| `--severity <value>` | no | A comma-separated list of severities. If specified, only alerts with these severities will be returned. |
| `--ecosystem <value>` | no | A comma-separated list of ecosystems. If specified, only alerts for these ecosystems will be returned. |
| `--package <value>` | no | A comma-separated list of package names. If specified, only alerts for these packages will be returned. |
| `--manifest <value>` | no | A comma-separated list of full manifest paths. If specified, only alerts for these manifests will be returned. |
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

## `gthb api dependabot repos-dependabot-runner-settings-list [options]`

- What: Get repository Dependabot runner settings
- Call: `GET /repos/{owner}/{repo}/dependabot/runner-settings`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api dependabot repos-dependabot-secrets-get [options]`

- What: Get a repository secret
- Call: `GET /repos/{owner}/{repo}/dependabot/secrets/{secret_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--secret-name <value>` | yes | The name of the secret. |

## `gthb api dependabot repos-dependabot-secrets-list [options]`

- What: List repository secrets
- Call: `GET /repos/{owner}/{repo}/dependabot/secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api dependabot repos-dependabot-secrets-public-key-list [options]`

- What: Get a repository public key
- Call: `GET /repos/{owner}/{repo}/dependabot/secrets/public-key`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
