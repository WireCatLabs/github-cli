<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: repos, part 3

## Contents

- `commits-status-list`
- `commits-statuses-list`
- `community-profile-list`
- `compare-get`
- `contributors-list`
- `deployments-get`
- `deployments-list`
- `deployments-statuses-get`
- `deployments-statuses-list`
- `environments-deployment-branch-policies-get`
- `environments-deployment-branch-policies-list`
- `environments-deployment-protection-rules-apps-list`

## `gthb api repos commits-status-list [options]`

- What: Get the combined status for a specific reference
- Call: `GET /repos/{owner}/{repo}/commits/{ref}/status`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ref <value>` | yes | The commit reference. Can be a commit SHA, branch name (\`heads/BRANCH\_NAME\`), or tag name (\`tags/TAG\_NAME\`). For more information, see "\[Git References\](https://git-scm.com/book/en/v2/Git-Internals-Git-References)" in the Git documentation. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos commits-statuses-list [options]`

- What: List commit statuses for a reference
- Call: `GET /repos/{owner}/{repo}/commits/{ref}/statuses`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ref <value>` | yes | The commit reference. Can be a commit SHA, branch name (\`heads/BRANCH\_NAME\`), or tag name (\`tags/TAG\_NAME\`). For more information, see "\[Git References\](https://git-scm.com/book/en/v2/Git-Internals-Git-References)" in the Git documentation. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos community-profile-list [options]`

- What: Get community profile metrics
- Call: `GET /repos/{owner}/{repo}/community/profile`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos compare-get [options]`

- What: Compare two commits
- Call: `GET /repos/{owner}/{repo}/compare/{basehead}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--basehead <value>` | yes | The base branch and head branch to compare. This parameter expects the format \`BASE...HEAD\`. Both must be branch names in \`repo\`. To compare with a branch that exists in a different repository in the same network as \`repo\`, the \`basehead\` parameter expects the format \`USERNAME:BASE...USERNAME:HEAD\`. |

## `gthb api repos contributors-list [options]`

- What: List repository contributors
- Call: `GET /repos/{owner}/{repo}/contributors`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--anon <value>` | no | Set to \`1\` or \`true\` to include anonymous contributors in results. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos deployments-get [options]`

- What: Get a deployment
- Call: `GET /repos/{owner}/{repo}/deployments/{deployment_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--deployment-id <value>` | yes | deployment\_id parameter |

## `gthb api repos deployments-list [options]`

- What: List deployments
- Call: `GET /repos/{owner}/{repo}/deployments`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--sha <value>` | no | The SHA recorded at creation time. |
| `--ref <value>` | no | The name of the ref. This can be a branch, tag, or SHA. |
| `--task <value>` | no | The name of the task for the deployment (e.g., \`deploy\` or \`deploy:migrations\`). |
| `--environment <value>` | no | The name of the environment that was deployed to (e.g., \`staging\` or \`production\`). |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos deployments-statuses-get [options]`

- What: Get a deployment status
- Call: `GET /repos/{owner}/{repo}/deployments/{deployment_id}/statuses/{status_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--deployment-id <value>` | yes | deployment\_id parameter |
| `--status-id <value>` | yes | status\_id |

## `gthb api repos deployments-statuses-list [options]`

- What: List deployment statuses
- Call: `GET /repos/{owner}/{repo}/deployments/{deployment_id}/statuses`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--deployment-id <value>` | yes | deployment\_id parameter |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos environments-deployment-branch-policies-get [options]`

- What: Get a deployment branch policy
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment-branch-policies/{branch_policy_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--branch-policy-id <value>` | yes | The unique identifier of the branch policy. |

## `gthb api repos environments-deployment-branch-policies-list [options]`

- What: List deployment branch policies
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment-branch-policies`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `branch_policies`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos environments-deployment-protection-rules-apps-list [options]`

- What: List custom deployment rule integrations available for an environment
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment_protection_rules/apps`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `available_custom_deployment_protection_rule_integrations`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |
