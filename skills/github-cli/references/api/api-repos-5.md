<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: repos, part 5

## Contents

- `orgs-rulesets-rule-suites-list`
- `pages-builds-get`
- `pages-builds-latest-list`
- `pages-builds-list`
- `pages-deployments-get`
- `pages-health-list`
- `pages-list`
- `planning-statuses-list`
- `private-vulnerability-reporting-list`
- `properties-values-list`
- `releases-assets-get`
- `releases-assets-list`
- `releases-get`
- `releases-latest-list`
- `releases-list`
- `releases-tags-get`
- `repositories-list`
- `rules-branches-get`
- `rulesets-get`

## `gthb api repos orgs-rulesets-rule-suites-list [options]`

- What: List organization rule suites
- Call: `GET /orgs/{org}/rulesets/rule-suites`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--ref <value>` | no | The name of the ref. Cannot contain wildcard characters. Optionally prefix with \`refs/heads/\` to limit to branches or \`refs/tags/\` to limit to tags. Omit the prefix to search across all refs. When specified, only rule evaluations triggered for this ref will be returned. |
| `--repository-name <value>` | no | The name of the repository to filter on. |
| `--time-period <value>` | no | The time period to filter by. |
| `--actor-name <value>` | no | The handle for the GitHub user account to filter on. When specified, only rule evaluations triggered by this actor will be returned. |
| `--rule-suite-result <value>` | no | The rule suite results to filter on. When specified, only suites with this result will be returned. |
| `--evaluate-status <value>` | no | The evaluate status to filter on. When specified, only rule suites resulting from rulesets with the specified evaluate status will be returned. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos pages-builds-get [options]`

- What: Get GitHub Pages build
- Call: `GET /repos/{owner}/{repo}/pages/builds/{build_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--build-id <value>` | yes | build\_id |

## `gthb api repos pages-builds-latest-list [options]`

- What: Get latest Pages build
- Call: `GET /repos/{owner}/{repo}/pages/builds/latest`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos pages-builds-list [options]`

- What: List GitHub Pages builds
- Call: `GET /repos/{owner}/{repo}/pages/builds`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos pages-deployments-get [options]`

- What: Get the status of a GitHub Pages deployment
- Call: `GET /repos/{owner}/{repo}/pages/deployments/{pages_deployment_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--pages-deployment-id <value>` | yes | The ID of the Pages deployment. You can also give the commit SHA of the deployment. |

## `gthb api repos pages-health-list [options]`

- What: Get a DNS health check for GitHub Pages
- Call: `GET /repos/{owner}/{repo}/pages/health`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos pages-list [options]`

- What: Get a GitHub Pages site
- Call: `GET /repos/{owner}/{repo}/pages`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos planning-statuses-list [options]`

- What: List planning statuses for a repository
- Call: `GET /repos/{owner}/{repo}/planning-statuses`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos private-vulnerability-reporting-list [options]`

- What: Check if private vulnerability reporting is enabled for a repository
- Call: `GET /repos/{owner}/{repo}/private-vulnerability-reporting`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos properties-values-list [options]`

- What: Get all custom property values for a repository
- Call: `GET /repos/{owner}/{repo}/properties/values`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos releases-assets-get [options]`

- What: Get a release asset
- Call: `GET /repos/{owner}/{repo}/releases/assets/{asset_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--asset-id <value>` | yes | The unique identifier of the asset. |

## `gthb api repos releases-assets-list [options]`

- What: List release assets
- Call: `GET /repos/{owner}/{repo}/releases/{release_id}/assets`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--release-id <value>` | yes | The unique identifier of the release. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos releases-get [options]`

- What: Get a release
- Call: `GET /repos/{owner}/{repo}/releases/{release_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--release-id <value>` | yes | The unique identifier of the release. |

## `gthb api repos releases-latest-list [options]`

- What: Get the latest release
- Call: `GET /repos/{owner}/{repo}/releases/latest`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos releases-list [options]`

- What: List releases
- Call: `GET /repos/{owner}/{repo}/releases`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos releases-tags-get [options]`

- What: Get a release by tag name
- Call: `GET /repos/{owner}/{repo}/releases/tags/{tag}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--tag <value>` | yes | tag parameter |

## `gthb api repos repositories-list [options]`

- What: List public repositories
- Call: `GET /repositories`, effect: read

| Flag | Required | What |
|---|---|---|
| `--since <value>` | no | A repository ID. Only return repositories with an ID greater than this ID. |

## `gthb api repos rules-branches-get [options]`

- What: Get rules for a branch
- Call: `GET /repos/{owner}/{repo}/rules/branches/{branch}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos rulesets-get [options]`

- What: Get a repository ruleset
- Call: `GET /repos/{owner}/{repo}/rulesets/{ruleset_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ruleset-id <value>` | yes | The ID of the ruleset. |
| `--includes-parents <value>` | no | Include rulesets configured at higher levels that apply to this repository |
