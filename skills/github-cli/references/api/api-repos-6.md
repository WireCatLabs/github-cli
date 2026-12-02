<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: repos, part 6

## Contents

- `repos-rulesets-history-list`
- `repos-rulesets-list`
- `repos-rulesets-rule-suites-get`
- `repos-rulesets-rule-suites-list`
- `repos-stats-code-frequency-list`
- `repos-stats-commit-activity-list`
- `repos-stats-contributors-list`
- `repos-stats-participation-list`
- `repos-stats-punch-card-list`
- `repos-tags-list`
- `repos-teams-list`
- `repos-topics-list`
- `repos-traffic-clones-list`
- `repos-traffic-popular-paths-list`
- `repos-traffic-popular-referrers-list`
- `repos-traffic-views-list`
- `repos-vulnerability-alerts-list`

## `gthb api repos-rulesets-history-list [options]`

- What: Get repository ruleset history
- Call: `GET /repos/{owner}/{repo}/rulesets/{ruleset_id}/history`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--ruleset-id <value>` | yes | The ID of the ruleset. |

## `gthb api repos-rulesets-list [options]`

- What: Get all repository rulesets
- Call: `GET /repos/{owner}/{repo}/rulesets`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--includes-parents <value>` | no | Include rulesets configured at higher levels that apply to this repository |
| `--targets <value>` | no | A comma-separated list of rule targets to filter by. |

## `gthb api repos-rulesets-rule-suites-get [options]`

- What: Get a repository rule suite
- Call: `GET /repos/{owner}/{repo}/rulesets/rule-suites/{rule_suite_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--rule-suite-id <value>` | yes | The unique identifier of the rule suite result. |
| `--include-metadata <value>` | no | When set to \`true\`, the response will include additional metadata for pull request and required status check rule evaluation. |

## `gthb api repos-rulesets-rule-suites-list [options]`

- What: List repository rule suites
- Call: `GET /repos/{owner}/{repo}/rulesets/rule-suites`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ref <value>` | no | The name of the ref. Cannot contain wildcard characters. Optionally prefix with \`refs/heads/\` to limit to branches or \`refs/tags/\` to limit to tags. Omit the prefix to search across all refs. When specified, only rule evaluations triggered for this ref will be returned. |
| `--time-period <value>` | no | The time period to filter by. |
| `--actor-name <value>` | no | The handle for the GitHub user account to filter on. When specified, only rule evaluations triggered by this actor will be returned. |
| `--rule-suite-result <value>` | no | The rule suite results to filter on. When specified, only suites with this result will be returned. |
| `--evaluate-status <value>` | no | The evaluate status to filter on. When specified, only rule suites resulting from rulesets with the specified evaluate status will be returned. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-stats-code-frequency-list [options]`

- What: Get the weekly commit activity
- Call: `GET /repos/{owner}/{repo}/stats/code_frequency`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-stats-commit-activity-list [options]`

- What: Get the last year of commit activity
- Call: `GET /repos/{owner}/{repo}/stats/commit_activity`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-stats-contributors-list [options]`

- What: Get all contributor commit activity
- Call: `GET /repos/{owner}/{repo}/stats/contributors`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-stats-participation-list [options]`

- What: Get the weekly commit count
- Call: `GET /repos/{owner}/{repo}/stats/participation`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-stats-punch-card-list [options]`

- What: Get the hourly commit count for each day
- Call: `GET /repos/{owner}/{repo}/stats/punch_card`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-tags-list [options]`

- What: List repository tags
- Call: `GET /repos/{owner}/{repo}/tags`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-teams-list [options]`

- What: List repository teams
- Call: `GET /repos/{owner}/{repo}/teams`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-topics-list [options]`

- What: Get all repository topics
- Call: `GET /repos/{owner}/{repo}/topics`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `names`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-traffic-clones-list [options]`

- What: Get repository clones
- Call: `GET /repos/{owner}/{repo}/traffic/clones`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per <value>` | no | The time frame to display results for. |

## `gthb api repos-traffic-popular-paths-list [options]`

- What: Get top referral paths
- Call: `GET /repos/{owner}/{repo}/traffic/popular/paths`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-traffic-popular-referrers-list [options]`

- What: Get top referral sources
- Call: `GET /repos/{owner}/{repo}/traffic/popular/referrers`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-traffic-views-list [options]`

- What: Get page views
- Call: `GET /repos/{owner}/{repo}/traffic/views`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per <value>` | no | The time frame to display results for. |

## `gthb api repos-vulnerability-alerts-list [options]`

- What: Check if vulnerability alerts are enabled for a repository
- Call: `GET /repos/{owner}/{repo}/vulnerability-alerts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
