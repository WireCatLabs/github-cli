<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: repos, part 7

## `gthb api repos user-repos-list [options]`

- What: List repositories for the authenticated user
- Call: `GET /user/repos`, effect: read

| Flag | Required | What |
|---|---|---|
| `--visibility <value>` | no | Limit results to repositories with the specified visibility. |
| `--affiliation <value>` | no | Comma-separated list of values. Can include: |
| `--type <value>` | no | Limit results to repositories of the specified type. Will cause a \`422\` error if used in the same request as \*\*visibility\*\* or \*\*affiliation\*\*. |
| `--sort <value>` | no | The property to sort the results by. |
| `--direction <value>` | no | The order to sort by. Default: \`asc\` when using \`full\_name\`, otherwise \`desc\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--since <value>` | no | Only show repositories updated after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--before <value>` | no | Only show repositories updated before the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |

## `gthb api repos user-repository-invitations-list [options]`

- What: List repository invitations for the authenticated user
- Call: `GET /user/repository_invitations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos users-repos-list [options]`

- What: List repositories for a user
- Call: `GET /users/{username}/repos`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--type <value>` | no | Limit results to repositories of the specified type. |
| `--sort <value>` | no | The property to sort the results by. |
| `--direction <value>` | no | The order to sort by. Default: \`asc\` when using \`full\_name\`, otherwise \`desc\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos vulnerability-alerts-list [options]`

- What: Check if vulnerability alerts are enabled for a repository
- Call: `GET /repos/{owner}/{repo}/vulnerability-alerts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
