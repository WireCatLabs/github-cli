<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: orgs, part 2

## Contents

- `orgs-insights-api-summary-stats-users-get`
- `orgs-insights-api-time-stats-get`
- `orgs-insights-api-time-stats-list`
- `orgs-insights-api-time-stats-users-get`
- `orgs-insights-api-user-stats-get`
- `orgs-installations-list`
- `orgs-invitations-list`
- `orgs-invitations-teams-list`
- `orgs-issue-fields-list`
- `orgs-issue-types-list`
- `orgs-members-get`
- `orgs-members-list`
- `orgs-memberships-get`
- `orgs-organization-roles-get`
- `orgs-organization-roles-list`

## `gthb api orgs-insights-api-summary-stats-users-get [options]`

- What: Get summary stats by user
- Call: `GET /orgs/{org}/insights/api/summary-stats/users/{user_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--user-id <value>` | yes | The ID of the user to query for stats |
| `--min-timestamp <value>` | yes | The minimum timestamp to query for stats. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--max-timestamp <value>` | no | The maximum timestamp to query for stats. Defaults to the time 30 days ago. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |

## `gthb api orgs-insights-api-time-stats-get [options]`

- What: Get time stats by actor
- Call: `GET /orgs/{org}/insights/api/time-stats/{actor_type}/{actor_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--actor-type <value>` | yes | The type of the actor |
| `--actor-id <value>` | yes | The ID of the actor |
| `--min-timestamp <value>` | yes | The minimum timestamp to query for stats. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--max-timestamp <value>` | no | The maximum timestamp to query for stats. Defaults to the time 30 days ago. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--timestamp-increment <value>` | yes | The increment of time used to breakdown the query results (5m, 10m, 1h, etc.) |

## `gthb api orgs-insights-api-time-stats-list [options]`

- What: Get time stats
- Call: `GET /orgs/{org}/insights/api/time-stats`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--min-timestamp <value>` | yes | The minimum timestamp to query for stats. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--max-timestamp <value>` | no | The maximum timestamp to query for stats. Defaults to the time 30 days ago. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--timestamp-increment <value>` | yes | The increment of time used to breakdown the query results (5m, 10m, 1h, etc.) |

## `gthb api orgs-insights-api-time-stats-users-get [options]`

- What: Get time stats by user
- Call: `GET /orgs/{org}/insights/api/time-stats/users/{user_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--user-id <value>` | yes | The ID of the user to query for stats |
| `--min-timestamp <value>` | yes | The minimum timestamp to query for stats. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--max-timestamp <value>` | no | The maximum timestamp to query for stats. Defaults to the time 30 days ago. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--timestamp-increment <value>` | yes | The increment of time used to breakdown the query results (5m, 10m, 1h, etc.) |

## `gthb api orgs-insights-api-user-stats-get [options]`

- What: Get user stats
- Call: `GET /orgs/{org}/insights/api/user-stats/{user_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--user-id <value>` | yes | The ID of the user to query for stats |
| `--min-timestamp <value>` | yes | The minimum timestamp to query for stats. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--max-timestamp <value>` | no | The maximum timestamp to query for stats. Defaults to the time 30 days ago. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--direction <value>` | no | The direction to sort the results by. |
| `--sort <value>` | no | The property to sort the results by. |
| `--actor-name-substring <value>` | no | Providing a substring will filter results where the actor name contains the substring. This is a case-insensitive search. |

## `gthb api orgs-installations-list [options]`

- What: List app installations for an organization
- Call: `GET /orgs/{org}/installations`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `installations`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-invitations-list [options]`

- What: List pending organization invitations
- Call: `GET /orgs/{org}/invitations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--role <value>` | no | Filter invitations by their member role. |
| `--invitation-source <value>` | no | Filter invitations by their invitation source. |

## `gthb api orgs-invitations-teams-list [options]`

- What: List organization invitation teams
- Call: `GET /orgs/{org}/invitations/{invitation_id}/teams`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--invitation-id <value>` | yes | The unique identifier of the invitation. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-issue-fields-list [options]`

- What: List issue fields for an organization
- Call: `GET /orgs/{org}/issue-fields`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-issue-types-list [options]`

- What: List issue types for an organization
- Call: `GET /orgs/{org}/issue-types`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-members-get [options]`

- What: Check organization membership for a user
- Call: `GET /orgs/{org}/members/{username}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api orgs-members-list [options]`

- What: List organization members
- Call: `GET /orgs/{org}/members`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--filter <value>` | no | Filter members returned in the list. \`2fa\_disabled\` means that only members without \[two-factor authentication\](https://github.com/blog/1614-two-factor-authentication) enabled will be returned. \`2fa\_insecure\` means that only members with \[insecure 2FA methods\](https://docs.github.com/organizations/keeping-your-organization-secure/managing-two-factor-authentication-for-your-organization/requiring-two-factor-authentication-in-your-organization#requiring-secure-methods-of-two-factor-authentication-in-your-organization) will be returned. These options are only available for organization owners. |
| `--role <value>` | no | Filter members returned by their role. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-memberships-get [options]`

- What: Get organization membership for a user
- Call: `GET /orgs/{org}/memberships/{username}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api orgs-organization-roles-get [options]`

- What: Get an organization role
- Call: `GET /orgs/{org}/organization-roles/{role_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--role-id <value>` | yes | The unique identifier of the role. |

## `gthb api orgs-organization-roles-list [options]`

- What: Get all organization roles for an organization
- Call: `GET /orgs/{org}/organization-roles`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
