<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: repos, part 4

## Contents

- `repos-deployments-statuses-list`
- `repos-environments-deployment-branch-policies-get`
- `repos-environments-deployment-branch-policies-list`
- `repos-environments-deployment-protection-rules-apps-list`
- `repos-environments-deployment-protection-rules-get`
- `repos-environments-deployment-protection-rules-list`
- `repos-environments-get`
- `repos-environments-list`
- `repos-forks-list`
- `repos-get`
- `repos-hash-algorithm-list`
- `repos-immutable-releases-list`
- `repos-invitations-list`
- `repos-issue-types-list`
- `repos-keys-get`

## `gthb api repos-deployments-statuses-list [options]`

- What: List deployment statuses
- Call: `GET /repos/{owner}/{repo}/deployments/{deployment_id}/statuses`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--deployment-id <value>` | yes | deployment\_id parameter |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-environments-deployment-branch-policies-get [options]`

- What: Get a deployment branch policy
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment-branch-policies/{branch_policy_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--branch-policy-id <value>` | yes | The unique identifier of the branch policy. |

## `gthb api repos-environments-deployment-branch-policies-list [options]`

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

## `gthb api repos-environments-deployment-protection-rules-apps-list [options]`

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

## `gthb api repos-environments-deployment-protection-rules-get [options]`

- What: Get a custom deployment protection rule
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment_protection_rules/{protection_rule_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--protection-rule-id <value>` | yes | The unique identifier of the protection rule. |

## `gthb api repos-environments-deployment-protection-rules-list [options]`

- What: Get all deployment protection rules for an environment
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment_protection_rules`, effect: read

| Flag | Required | What |
|---|---|---|
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |

## `gthb api repos-environments-get [options]`

- What: Get an environment
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |

## `gthb api repos-environments-list [options]`

- What: List environments
- Call: `GET /repos/{owner}/{repo}/environments`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `environments`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-forks-list [options]`

- What: List forks
- Call: `GET /repos/{owner}/{repo}/forks`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--sort <value>` | no | The sort order. \`stargazers\` will sort by star count. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-get [options]`

- What: Get a repository
- Call: `GET /repos/{owner}/{repo}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-hash-algorithm-list [options]`

- What: Get the hash algorithm for a repository
- Call: `GET /repos/{owner}/{repo}/hash-algorithm`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-immutable-releases-list [options]`

- What: Check if immutable releases are enabled for a repository
- Call: `GET /repos/{owner}/{repo}/immutable-releases`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-invitations-list [options]`

- What: List repository invitations
- Call: `GET /repos/{owner}/{repo}/invitations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-issue-types-list [options]`

- What: List issue types for a repository
- Call: `GET /repos/{owner}/{repo}/issue-types`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-keys-get [options]`

- What: Get a deploy key
- Call: `GET /repos/{owner}/{repo}/keys/{key_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--key-id <value>` | yes | The unique identifier of the key. |
