<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: repos, part 1

## Contents

- `orgs-repos-list`
- `orgs-rulesets-get`
- `orgs-rulesets-list`
- `orgs-rulesets-rule-suites-get`
- `orgs-rulesets-rule-suites-list`
- `repos-activity-list`
- `repos-attestations-get`
- `repos-autolinks-get`
- `repos-autolinks-list`
- `repos-automated-security-fixes-list`
- `repos-branches-get`
- `repos-branches-list`
- `repos-branches-protection-enforce-admins-list`

## `gthb api orgs-repos-list [options]`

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

## `gthb api orgs-rulesets-get [options]`

- What: Get an organization repository ruleset
- Call: `GET /orgs/{org}/rulesets/{ruleset_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--ruleset-id <value>` | yes | The ID of the ruleset. |

## `gthb api orgs-rulesets-list [options]`

- What: Get all organization repository rulesets
- Call: `GET /orgs/{org}/rulesets`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--targets <value>` | no | A comma-separated list of rule targets to filter by. |

## `gthb api orgs-rulesets-rule-suites-get [options]`

- What: Get an organization rule suite
- Call: `GET /orgs/{org}/rulesets/rule-suites/{rule_suite_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--rule-suite-id <value>` | yes | The unique identifier of the rule suite result. |
| `--include-metadata <value>` | no | When set to \`true\`, the response will include additional metadata for pull request and required status check rule evaluation. |

## `gthb api orgs-rulesets-rule-suites-list [options]`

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

## `gthb api repos-activity-list [options]`

- What: List repository activities
- Call: `GET /repos/{owner}/{repo}/activity`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--ref <value>` | no | The Git reference for the activities you want to list. |
| `--actor <value>` | no | The GitHub username to use to filter by the actor who performed the activity. |
| `--time-period <value>` | no | The time period to filter by. |
| `--activity-type <value>` | no | The activity type to filter by. |

## `gthb api repos-attestations-get [options]`

- What: List attestations
- Call: `GET /repos/{owner}/{repo}/attestations/{subject_digest}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--subject-digest <value>` | yes | The parameter should be set to the attestation's subject's SHA256 digest, in the form \`sha256:HEX\_DIGEST\`. |
| `--predicate-type <value>` | no | Optional filter for fetching attestations with a given predicate type. |

## `gthb api repos-autolinks-get [options]`

- What: Get an autolink reference of a repository
- Call: `GET /repos/{owner}/{repo}/autolinks/{autolink_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--autolink-id <value>` | yes | The unique identifier of the autolink. |

## `gthb api repos-autolinks-list [options]`

- What: Get all autolinks of a repository
- Call: `GET /repos/{owner}/{repo}/autolinks`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-automated-security-fixes-list [options]`

- What: Check if Dependabot security updates are enabled for a repository
- Call: `GET /repos/{owner}/{repo}/automated-security-fixes`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-branches-get [options]`

- What: Get a branch
- Call: `GET /repos/{owner}/{repo}/branches/{branch}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |

## `gthb api repos-branches-list [options]`

- What: List branches
- Call: `GET /repos/{owner}/{repo}/branches`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--protected <value>` | no | Setting to \`true\` returns only branches protected by branch protections or rulesets. When set to \`false\`, only unprotected branches are returned. Omitting this parameter returns all branches. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-branches-protection-enforce-admins-list [options]`

- What: Get admin branch protection
- Call: `GET /repos/{owner}/{repo}/branches/{branch}/protection/enforce_admins`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |
