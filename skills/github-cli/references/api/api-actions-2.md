<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: actions, part 2

## Contents

- `orgs-actions-permissions-self-hosted-runners-repositories-list`
- `orgs-actions-permissions-workflow-list`
- `orgs-actions-policies-get`
- `orgs-actions-policies-list`
- `orgs-actions-runner-groups-get`
- `orgs-actions-runner-groups-hosted-runners-list`
- `orgs-actions-runner-groups-list`
- `orgs-actions-runner-groups-repositories-list`
- `orgs-actions-runner-groups-runners-list`
- `orgs-actions-runners-deprecations-get`
- `orgs-actions-runners-downloads-list`
- `orgs-actions-runners-get`
- `orgs-actions-runners-labels-list`
- `orgs-actions-runners-list`
- `orgs-actions-secrets-get`
- `orgs-actions-secrets-list`

## `gthb api actions orgs-actions-permissions-self-hosted-runners-repositories-list [options]`

- What: List repositories allowed to use self-hosted runners in an organization
- Call: `GET /orgs/{org}/actions/permissions/self-hosted-runners/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions orgs-actions-permissions-workflow-list [options]`

- What: Get default workflow permissions for an organization
- Call: `GET /orgs/{org}/actions/permissions/workflow`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-policies-get [options]`

- What: Get an organization Actions policy
- Call: `GET /orgs/{org}/actions/policies/{policy_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--policy-id <value>` | yes | The ID of the policy. |

## `gthb api actions orgs-actions-policies-list [options]`

- What: List organization Actions policies
- Call: `GET /orgs/{org}/actions/policies`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `policies`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--has-parents <value>` | no | Include policies configured at higher levels that apply to this organization |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions orgs-actions-runner-groups-get [options]`

- What: Get a self-hosted runner group for an organization
- Call: `GET /orgs/{org}/actions/runner-groups/{runner_group_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--runner-group-id <value>` | yes | Unique identifier of the self-hosted runner group. |

## `gthb api actions orgs-actions-runner-groups-hosted-runners-list [options]`

- What: List GitHub-hosted runners in a group for an organization
- Call: `GET /orgs/{org}/actions/runner-groups/{runner_group_id}/hosted-runners`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `runners`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--runner-group-id <value>` | yes | Unique identifier of the self-hosted runner group. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions orgs-actions-runner-groups-list [options]`

- What: List self-hosted runner groups for an organization
- Call: `GET /orgs/{org}/actions/runner-groups`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `runner_groups`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--visible-to-repository <value>` | no | Only return runner groups that are allowed to be used by this repository. |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions orgs-actions-runner-groups-repositories-list [options]`

- What: List repository access to a self-hosted runner group in an organization
- Call: `GET /orgs/{org}/actions/runner-groups/{runner_group_id}/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--runner-group-id <value>` | yes | Unique identifier of the self-hosted runner group. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions orgs-actions-runner-groups-runners-list [options]`

- What: List self-hosted runners in a group for an organization
- Call: `GET /orgs/{org}/actions/runner-groups/{runner_group_id}/runners`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `runners`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--runner-group-id <value>` | yes | Unique identifier of the self-hosted runner group. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions orgs-actions-runners-deprecations-get [options]`

- What: Get runner version end-of-life schedule for an organization
- Call: `GET /orgs/{org}/actions/runners/deprecations/{version}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--version-name <value>` | yes | The runner version to look up. |

## `gthb api actions orgs-actions-runners-downloads-list [options]`

- What: List runner applications for an organization
- Call: `GET /orgs/{org}/actions/runners/downloads`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-runners-get [options]`

- What: Get a self-hosted runner for an organization
- Call: `GET /orgs/{org}/actions/runners/{runner_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--runner-id <value>` | yes | Unique identifier of the self-hosted runner. |

## `gthb api actions orgs-actions-runners-labels-list [options]`

- What: List labels for a self-hosted runner for an organization
- Call: `GET /orgs/{org}/actions/runners/{runner_id}/labels`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--runner-id <value>` | yes | Unique identifier of the self-hosted runner. |

## `gthb api actions orgs-actions-runners-list [options]`

- What: List self-hosted runners for an organization
- Call: `GET /orgs/{org}/actions/runners`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `runners`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--name <value>` | no | The name of a self-hosted runner. |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions orgs-actions-secrets-get [options]`

- What: Get an organization secret
- Call: `GET /orgs/{org}/actions/secrets/{secret_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--secret-name <value>` | yes | The name of the secret. |

## `gthb api actions orgs-actions-secrets-list [options]`

- What: List organization secrets
- Call: `GET /orgs/{org}/actions/secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |
