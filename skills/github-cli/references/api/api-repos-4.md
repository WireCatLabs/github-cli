<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: repos, part 4

## Contents

- `environments-deployment-protection-rules-get`
- `environments-deployment-protection-rules-list`
- `environments-get`
- `environments-list`
- `forks-list`
- `get`
- `hash-algorithm-list`
- `immutable-releases-list`
- `invitations-list`
- `issue-types-list`
- `keys-get`
- `keys-list`
- `languages-list`
- `orgs-repos-list`
- `orgs-rulesets-get`
- `orgs-rulesets-list`
- `orgs-rulesets-rule-suites-get`

## `gthb api repos environments-deployment-protection-rules-get [options]`

- What: Get a custom deployment protection rule
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment_protection_rules/{protection_rule_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--protection-rule-id <value>` | yes | The unique identifier of the protection rule. |

## `gthb api repos environments-deployment-protection-rules-list [options]`

- What: Get all deployment protection rules for an environment
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment_protection_rules`, effect: read

| Flag | Required | What |
|---|---|---|
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |

## `gthb api repos environments-get [options]`

- What: Get an environment
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |

## `gthb api repos environments-list [options]`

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

## `gthb api repos forks-list [options]`

- What: List forks
- Call: `GET /repos/{owner}/{repo}/forks`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--sort <value>` | no | The sort order. \`stargazers\` will sort by star count. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos get [options]`

- What: Get a repository
- Call: `GET /repos/{owner}/{repo}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos hash-algorithm-list [options]`

- What: Get the hash algorithm for a repository
- Call: `GET /repos/{owner}/{repo}/hash-algorithm`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos immutable-releases-list [options]`

- What: Check if immutable releases are enabled for a repository
- Call: `GET /repos/{owner}/{repo}/immutable-releases`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos invitations-list [options]`

- What: List repository invitations
- Call: `GET /repos/{owner}/{repo}/invitations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos issue-types-list [options]`

- What: List issue types for a repository
- Call: `GET /repos/{owner}/{repo}/issue-types`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos keys-get [options]`

- What: Get a deploy key
- Call: `GET /repos/{owner}/{repo}/keys/{key_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--key-id <value>` | yes | The unique identifier of the key. |

## `gthb api repos keys-list [options]`

- What: List deploy keys
- Call: `GET /repos/{owner}/{repo}/keys`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos languages-list [options]`

- What: List repository languages
- Call: `GET /repos/{owner}/{repo}/languages`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos orgs-repos-list [options]`

- What: List organization repositories
- Call: `GET /orgs/{org}/repos`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--type <value>` | no | Specifies the types of repositories you want returned. |
| `--sort <value>` | no | The property to sort the results by. |
| `--direction <value>` | no | The order to sort by. Default: \`asc\` when using \`full\_name\`, otherwise \`desc\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos orgs-rulesets-get [options]`

- What: Get an organization repository ruleset
- Call: `GET /orgs/{org}/rulesets/{ruleset_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--ruleset-id <value>` | yes | The ID of the ruleset. |

## `gthb api repos orgs-rulesets-list [options]`

- What: Get all organization repository rulesets
- Call: `GET /orgs/{org}/rulesets`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--targets <value>` | no | A comma-separated list of rule targets to filter by. |

## `gthb api repos orgs-rulesets-rule-suites-get [options]`

- What: Get an organization rule suite
- Call: `GET /orgs/{org}/rulesets/rule-suites/{rule_suite_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--rule-suite-id <value>` | yes | The unique identifier of the rule suite result. |
| `--include-metadata <value>` | no | When set to \`true\`, the response will include additional metadata for pull request and required status check rule evaluation. |
