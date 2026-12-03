<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: actions, part 6

## `gthb api actions repos-actions-workflows-runs-list [options]`

- What: List workflow runs for a workflow
- Call: `GET /repos/{owner}/{repo}/actions/workflows/{workflow_id}/runs`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `workflow_runs`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--workflow-id <value>` | yes | The ID of the workflow. You can also pass the workflow file name as a string. |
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

## `gthb api actions repos-actions-workflows-timing-list [options]`

- What: Get workflow usage
- Call: `GET /repos/{owner}/{repo}/actions/workflows/{workflow_id}/timing`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--workflow-id <value>` | yes | The ID of the workflow. You can also pass the workflow file name as a string. |

## `gthb api actions repos-environments-secrets-get [options]`

- What: Get an environment secret
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/secrets/{secret_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--secret-name <value>` | yes | The name of the secret. |

## `gthb api actions repos-environments-secrets-list [options]`

- What: List environment secrets
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions repos-environments-secrets-public-key-list [options]`

- What: Get an environment public key
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/secrets/public-key`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
