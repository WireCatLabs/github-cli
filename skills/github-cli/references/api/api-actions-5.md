<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: actions, part 5

## Contents

- `repos-actions-runs-concurrency-groups-list`
- `repos-actions-runs-get`
- `repos-actions-runs-jobs-list`
- `repos-actions-runs-list`
- `repos-actions-runs-pending-deployments-list`
- `repos-actions-runs-timing-list`
- `repos-actions-secrets-get`
- `repos-actions-secrets-list`
- `repos-actions-secrets-public-key-list`
- `repos-actions-workflows-get`
- `repos-actions-workflows-list`

## `gthb api actions repos-actions-runs-concurrency-groups-list [options]`

- What: List concurrency groups for a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/concurrency_groups`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api actions repos-actions-runs-get [options]`

- What: Get a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |
| `--exclude-pull-requests <value>` | no | If \`true\` pull requests are omitted from the response (empty array). |

## `gthb api actions repos-actions-runs-jobs-list [options]`

- What: List jobs for a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/jobs`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `jobs`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |
| `--filter <value>` | no | Filters jobs by their \`completed\_at\` timestamp. \`latest\` returns jobs from the most recent execution of the workflow run. \`all\` returns all jobs for a workflow run, including from old executions of the workflow run. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions repos-actions-runs-list [options]`

- What: List workflow runs for a repository
- Call: `GET /repos/{owner}/{repo}/actions/runs`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `workflow_runs`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--actor <value>` | no | Returns someone's workflow runs. Use the login for the user who created the \`push\` associated with the check suite or workflow run. |
| `--branch <value>` | no | Returns workflow runs associated with a branch. Use the name of the branch of the \`push\`. |
| `--event <value>` | no | Returns workflow run triggered by the event you specify. For example, \`push\`, \`pull\_request\` or \`issue\`. For more information, see "\[Events that trigger workflows\](https://docs.github.com/actions/automating-your-workflow-with-github-actions/events-that-trigger-workflows)." |
| `--status <value>` | no | Returns workflow runs with the check run \`status\` or \`conclusion\` that you specify. For example, a conclusion can be \`success\` or a status can be \`in\_progress\`. Only GitHub Actions can set a status of \`waiting\`, \`pending\`, or \`requested\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--created <value>` | no | Returns workflow runs created within the given date-time range. For more information on the syntax, see "\[Understanding the search syntax\](https://docs.github.com/search-github/getting-started-with-searching-on-github/understanding-the-search-syntax#query-for-dates)." |
| `--exclude-pull-requests <value>` | no | If \`true\` pull requests are omitted from the response (empty array). |
| `--check-suite-id <value>` | no | Returns workflow runs with the \`check\_suite\_id\` that you specify. |
| `--head-sha <value>` | no | Only returns workflow runs that are associated with the specified \`head\_sha\`. |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions repos-actions-runs-pending-deployments-list [options]`

- What: Get pending deployments for a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/pending_deployments`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |

## `gthb api actions repos-actions-runs-timing-list [options]`

- What: Get workflow run usage
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/timing`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |

## `gthb api actions repos-actions-secrets-get [options]`

- What: Get a repository secret
- Call: `GET /repos/{owner}/{repo}/actions/secrets/{secret_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--secret-name <value>` | yes | The name of the secret. |

## `gthb api actions repos-actions-secrets-list [options]`

- What: List repository secrets
- Call: `GET /repos/{owner}/{repo}/actions/secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions repos-actions-secrets-public-key-list [options]`

- What: Get a repository public key
- Call: `GET /repos/{owner}/{repo}/actions/secrets/public-key`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api actions repos-actions-workflows-get [options]`

- What: Get a workflow
- Call: `GET /repos/{owner}/{repo}/actions/workflows/{workflow_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--workflow-id <value>` | yes | The ID of the workflow. You can also pass the workflow file name as a string. |

## `gthb api actions repos-actions-workflows-list [options]`

- What: List repository workflows
- Call: `GET /repos/{owner}/{repo}/actions/workflows`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `workflows`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |
