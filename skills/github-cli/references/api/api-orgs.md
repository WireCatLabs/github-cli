<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: orgs

## `gthb api organizations-list [options]`

- What: List organizations
- Call: `GET /organizations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--since <value>` | no | An organization ID. Only return organizations with an ID greater than this ID. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-artifacts-metadata-deployment-record-cluster-jobs-get [options]`

- What: Get cluster deployment records job status
- Call: `GET /orgs/{org}/artifacts/metadata/deployment-record/cluster/{cluster}/jobs/{job_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--cluster <value>` | yes | The cluster name. |
| `--job-id <value>` | yes | The ID of the job. |

## `gthb api orgs-artifacts-metadata-deployment-records-list [options]`

- What: List artifact deployment records
- Call: `GET /orgs/{org}/artifacts/{subject_digest}/metadata/deployment-records`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--subject-digest <value>` | yes | The SHA256 digest of the artifact, in the form \`sha256:HEX\_DIGEST\`. |

## `gthb api orgs-artifacts-metadata-storage-records-list [options]`

- What: List artifact storage records
- Call: `GET /orgs/{org}/artifacts/{subject_digest}/metadata/storage-records`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--subject-digest <value>` | yes | The parameter should be set to the attestation's subject's SHA256 digest, in the form \`sha256:HEX\_DIGEST\`. |

## `gthb api orgs-attestations-get [options]`

- What: List attestations
- Call: `GET /orgs/{org}/attestations/{subject_digest}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--subject-digest <value>` | yes | The parameter should be set to the attestation's subject's SHA256 digest, in the form \`sha256:HEX\_DIGEST\`. |
| `--predicate-type <value>` | no | Optional filter for fetching attestations with a given predicate type. |

## `gthb api orgs-attestations-repositories-list [options]`

- What: List attestation repositories
- Call: `GET /orgs/{org}/attestations/repositories`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--predicate-type <value>` | no | Optional filter for fetching attestations with a given predicate type. |

## `gthb api orgs-blocks-get [options]`

- What: Check if a user is blocked by an organization
- Call: `GET /orgs/{org}/blocks/{username}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api orgs-blocks-list [options]`

- What: List users blocked by an organization
- Call: `GET /orgs/{org}/blocks`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-failed-invitations-list [options]`

- What: List failed organization invitations
- Call: `GET /orgs/{org}/failed_invitations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-get [options]`

- What: Get an organization
- Call: `GET /orgs/{org}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-hooks-config-list [options]`

- What: Get a webhook configuration for an organization
- Call: `GET /orgs/{org}/hooks/{hook_id}/config`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--hook-id <value>` | yes | The unique identifier of the hook. You can find this value in the \`X-GitHub-Hook-ID\` header of a webhook delivery. |

## `gthb api orgs-hooks-deliveries-get [options]`

- What: Get a webhook delivery for an organization webhook
- Call: `GET /orgs/{org}/hooks/{hook_id}/deliveries/{delivery_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--hook-id <value>` | yes | The unique identifier of the hook. You can find this value in the \`X-GitHub-Hook-ID\` header of a webhook delivery. |
| `--delivery-id <value>` | yes | delivery\_id |

## `gthb api orgs-hooks-deliveries-list [options]`

- What: List deliveries for an organization webhook
- Call: `GET /orgs/{org}/hooks/{hook_id}/deliveries`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--hook-id <value>` | yes | The unique identifier of the hook. You can find this value in the \`X-GitHub-Hook-ID\` header of a webhook delivery. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--cursor <value>` | no | Used for pagination: the starting delivery from which the page of deliveries is fetched. Refer to the \`link\` header for the next and previous page cursors. |
| `--status <value>` | no | Returns webhook deliveries filtered by delivery outcome classification based on \`status\_code\` range. A \`status\` of \`success\` returns deliveries with a \`status\_code\` in the 200-399 range (inclusive). A \`status\` of \`failure\` returns deliveries with a \`status\_code\` in the 400-599 range (inclusive). |

## `gthb api orgs-hooks-get [options]`

- What: Get an organization webhook
- Call: `GET /orgs/{org}/hooks/{hook_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--hook-id <value>` | yes | The unique identifier of the hook. You can find this value in the \`X-GitHub-Hook-ID\` header of a webhook delivery. |

## `gthb api orgs-hooks-list [options]`

- What: List organization webhooks
- Call: `GET /orgs/{org}/hooks`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-insights-api-route-stats-get [options]`

- What: Get route stats by actor
- Call: `GET /orgs/{org}/insights/api/route-stats/{actor_type}/{actor_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--actor-type <value>` | yes | The type of the actor |
| `--actor-id <value>` | yes | The ID of the actor |
| `--min-timestamp <value>` | yes | The minimum timestamp to query for stats. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--max-timestamp <value>` | no | The maximum timestamp to query for stats. Defaults to the time 30 days ago. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--direction <value>` | no | The direction to sort the results by. |
| `--sort <value>` | no | The property to sort the results by. |
| `--api-route-substring <value>` | no | Providing a substring will filter results where the API route contains the substring. This is a case-insensitive search. |

## `gthb api orgs-insights-api-subject-stats-list [options]`

- What: Get subject stats
- Call: `GET /orgs/{org}/insights/api/subject-stats`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--min-timestamp <value>` | yes | The minimum timestamp to query for stats. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--max-timestamp <value>` | no | The maximum timestamp to query for stats. Defaults to the time 30 days ago. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--direction <value>` | no | The direction to sort the results by. |
| `--sort <value>` | no | The property to sort the results by. |
| `--subject-name-substring <value>` | no | Providing a substring will filter results where the subject name contains the substring. This is a case-insensitive search. |

## `gthb api orgs-insights-api-summary-stats-get [options]`

- What: Get summary stats by actor
- Call: `GET /orgs/{org}/insights/api/summary-stats/{actor_type}/{actor_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--min-timestamp <value>` | yes | The minimum timestamp to query for stats. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--max-timestamp <value>` | no | The maximum timestamp to query for stats. Defaults to the time 30 days ago. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--actor-type <value>` | yes | The type of the actor |
| `--actor-id <value>` | yes | The ID of the actor |

## `gthb api orgs-insights-api-summary-stats-list [options]`

- What: Get summary stats
- Call: `GET /orgs/{org}/insights/api/summary-stats`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--min-timestamp <value>` | yes | The minimum timestamp to query for stats. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--max-timestamp <value>` | no | The maximum timestamp to query for stats. Defaults to the time 30 days ago. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |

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

## `gthb api orgs-organization-roles-teams-list [options]`

- What: List teams that are assigned to an organization role
- Call: `GET /orgs/{org}/organization-roles/{role_id}/teams`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--role-id <value>` | yes | The unique identifier of the role. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-organization-roles-users-list [options]`

- What: List users that are assigned to an organization role
- Call: `GET /orgs/{org}/organization-roles/{role_id}/users`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--role-id <value>` | yes | The unique identifier of the role. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-outside-collaborators-list [options]`

- What: List outside collaborators for an organization
- Call: `GET /orgs/{org}/outside_collaborators`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--filter <value>` | no | Filter the list of outside collaborators. \`2fa\_disabled\` means that only outside collaborators without \[two-factor authentication\](https://github.com/blog/1614-two-factor-authentication) enabled will be returned. \`2fa\_insecure\` means that only outside collaborators with \[insecure 2FA methods\](https://docs.github.com/organizations/keeping-your-organization-secure/managing-two-factor-authentication-for-your-organization/requiring-two-factor-authentication-in-your-organization#requiring-secure-methods-of-two-factor-authentication-in-your-organization) will be returned. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-personal-access-token-requests-list [options]`

- What: List requests to access organization resources with fine-grained personal access tokens
- Call: `GET /orgs/{org}/personal-access-token-requests`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--sort <value>` | no | The property by which to sort the results. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--owner <value>` | no | A list of owner usernames to use to filter the results. |
| `--repository <value>` | no | The name of the repository to use to filter the results. |
| `--permission <value>` | no | The permission to use to filter the results. |
| `--last-used-before <value>` | no | Only show fine-grained personal access tokens used before the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--last-used-after <value>` | no | Only show fine-grained personal access tokens used after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--token-id <value>` | no | The ID of the token |

## `gthb api orgs-personal-access-token-requests-repositories-list [options]`

- What: List repositories requested to be accessed by a fine-grained personal access token
- Call: `GET /orgs/{org}/personal-access-token-requests/{pat_request_id}/repositories`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--pat-request-id <value>` | yes | Unique identifier of the request for access via fine-grained personal access token. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-personal-access-tokens-list [options]`

- What: List fine-grained personal access tokens with access to organization resources
- Call: `GET /orgs/{org}/personal-access-tokens`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--sort <value>` | no | The property by which to sort the results. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--owner <value>` | no | A list of owner usernames to use to filter the results. |
| `--repository <value>` | no | The name of the repository to use to filter the results. |
| `--permission <value>` | no | The permission to use to filter the results. |
| `--last-used-before <value>` | no | Only show fine-grained personal access tokens used before the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--last-used-after <value>` | no | Only show fine-grained personal access tokens used after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--token-id <value>` | no | The ID of the token |

## `gthb api orgs-personal-access-tokens-repositories-list [options]`

- What: List repositories a fine-grained personal access token has access to
- Call: `GET /orgs/{org}/personal-access-tokens/{pat_id}/repositories`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--pat-id <value>` | yes | Unique identifier of the fine-grained personal access token. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-properties-installations-list [options]`

- What: Get registered app installations for external custom properties
- Call: `GET /orgs/{org}/properties/installations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-properties-installations-schema-list [options]`

- What: Get all external custom properties for a GitHub App installation in an organization
- Call: `GET /orgs/{org}/properties/installations/schema`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-properties-schema-get [options]`

- What: Get a custom property for an organization
- Call: `GET /orgs/{org}/properties/schema/{custom_property_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--custom-property-name <value>` | yes | The custom property name |

## `gthb api orgs-properties-schema-list [options]`

- What: Get all custom properties for an organization
- Call: `GET /orgs/{org}/properties/schema`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-properties-values-list [options]`

- What: List custom property values for organization repositories
- Call: `GET /orgs/{org}/properties/values`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--repository-query <value>` | no | Finds repositories in the organization with a query containing one or more search keywords and qualifiers. Qualifiers allow you to limit your search to specific areas of GitHub. The REST API supports the same qualifiers as the web interface for GitHub. To learn more about the format of the query, see \[Constructing a search query\](https://docs.github.com/rest/search/search#constructing-a-search-query). See "\[Searching for repositories\](https://docs.github.com/articles/searching-for-repositories/)" for a detailed list of qualifiers. |

## `gthb api orgs-public-members-get [options]`

- What: Check public organization membership for a user
- Call: `GET /orgs/{org}/public_members/{username}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api orgs-public-members-list [options]`

- What: List public organization members
- Call: `GET /orgs/{org}/public_members`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-rulesets-history-get [options]`

- What: Get organization ruleset version
- Call: `GET /orgs/{org}/rulesets/{ruleset_id}/history/{version_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--ruleset-id <value>` | yes | The ID of the ruleset. |
| `--version-id <value>` | yes | The ID of the version |

## `gthb api orgs-rulesets-history-list [options]`

- What: Get organization ruleset history
- Call: `GET /orgs/{org}/rulesets/{ruleset_id}/history`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--ruleset-id <value>` | yes | The ID of the ruleset. |

## `gthb api orgs-security-managers-list [options]`

- What: List security manager teams
- Call: `GET /orgs/{org}/security-managers`, effect: read, deprecated

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-settings-immutable-releases-list [options]`

- What: Get immutable releases settings for an organization
- Call: `GET /orgs/{org}/settings/immutable-releases`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-settings-immutable-releases-repositories-list [options]`

- What: List selected repositories for immutable releases enforcement
- Call: `GET /orgs/{org}/settings/immutable-releases/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api user-memberships-orgs-get [options]`

- What: Get an organization membership for the authenticated user
- Call: `GET /user/memberships/orgs/{org}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api user-memberships-orgs-list [options]`

- What: List organization memberships for the authenticated user
- Call: `GET /user/memberships/orgs`, effect: read

| Flag | Required | What |
|---|---|---|
| `--state <value>` | no | Indicates the state of the memberships to return. If not specified, the API returns both active and pending memberships. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api user-orgs-list [options]`

- What: List organizations for the authenticated user
- Call: `GET /user/orgs`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users-orgs-list [options]`

- What: List organizations for a user
- Call: `GET /users/{username}/orgs`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
