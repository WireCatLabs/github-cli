<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: orgs, part 1

## Contents

- `artifacts-metadata-deployment-record-cluster-jobs-get`
- `artifacts-metadata-deployment-records-list`
- `artifacts-metadata-storage-records-list`
- `attestations-get`
- `attestations-repositories-list`
- `blocks-get`
- `blocks-list`
- `failed-invitations-list`
- `get`
- `insights-api-route-stats-get`
- `insights-api-subject-stats-list`
- `insights-api-summary-stats-get`
- `insights-api-summary-stats-list`
- `insights-api-summary-stats-users-get`

## `gthb api orgs artifacts-metadata-deployment-record-cluster-jobs-get [options]`

- What: Get cluster deployment records job status
- Call: `GET /orgs/{org}/artifacts/metadata/deployment-record/cluster/{cluster}/jobs/{job_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--cluster <value>` | yes | The cluster name. |
| `--job-id <value>` | yes | The ID of the job. |

## `gthb api orgs artifacts-metadata-deployment-records-list [options]`

- What: List artifact deployment records
- Call: `GET /orgs/{org}/artifacts/{subject_digest}/metadata/deployment-records`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--subject-digest <value>` | yes | The SHA256 digest of the artifact, in the form \`sha256:HEX\_DIGEST\`. |

## `gthb api orgs artifacts-metadata-storage-records-list [options]`

- What: List artifact storage records
- Call: `GET /orgs/{org}/artifacts/{subject_digest}/metadata/storage-records`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--subject-digest <value>` | yes | The parameter should be set to the attestation's subject's SHA256 digest, in the form \`sha256:HEX\_DIGEST\`. |

## `gthb api orgs attestations-get [options]`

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

## `gthb api orgs attestations-repositories-list [options]`

- What: List attestation repositories
- Call: `GET /orgs/{org}/attestations/repositories`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--predicate-type <value>` | no | Optional filter for fetching attestations with a given predicate type. |

## `gthb api orgs blocks-get [options]`

- What: Check if a user is blocked by an organization
- Call: `GET /orgs/{org}/blocks/{username}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api orgs blocks-list [options]`

- What: List users blocked by an organization
- Call: `GET /orgs/{org}/blocks`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs failed-invitations-list [options]`

- What: List failed organization invitations
- Call: `GET /orgs/{org}/failed_invitations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs get [options]`

- What: Get an organization
- Call: `GET /orgs/{org}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs insights-api-route-stats-get [options]`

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

## `gthb api orgs insights-api-subject-stats-list [options]`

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

## `gthb api orgs insights-api-summary-stats-get [options]`

- What: Get summary stats by actor
- Call: `GET /orgs/{org}/insights/api/summary-stats/{actor_type}/{actor_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--min-timestamp <value>` | yes | The minimum timestamp to query for stats. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--max-timestamp <value>` | no | The maximum timestamp to query for stats. Defaults to the time 30 days ago. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--actor-type <value>` | yes | The type of the actor |
| `--actor-id <value>` | yes | The ID of the actor |

## `gthb api orgs insights-api-summary-stats-list [options]`

- What: Get summary stats
- Call: `GET /orgs/{org}/insights/api/summary-stats`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--min-timestamp <value>` | yes | The minimum timestamp to query for stats. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--max-timestamp <value>` | no | The maximum timestamp to query for stats. Defaults to the time 30 days ago. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |

## `gthb api orgs insights-api-summary-stats-users-get [options]`

- What: Get summary stats by user
- Call: `GET /orgs/{org}/insights/api/summary-stats/users/{user_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--user-id <value>` | yes | The ID of the user to query for stats |
| `--min-timestamp <value>` | yes | The minimum timestamp to query for stats. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--max-timestamp <value>` | no | The maximum timestamp to query for stats. Defaults to the time 30 days ago. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
