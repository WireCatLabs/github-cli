<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: repos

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

## `gthb api repos-branches-protection-list [options]`

- What: Get branch protection
- Call: `GET /repos/{owner}/{repo}/branches/{branch}/protection`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |

## `gthb api repos-branches-protection-required-pull-request-reviews-list [options]`

- What: Get pull request review protection
- Call: `GET /repos/{owner}/{repo}/branches/{branch}/protection/required_pull_request_reviews`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |

## `gthb api repos-branches-protection-required-signatures-list [options]`

- What: Get commit signature protection
- Call: `GET /repos/{owner}/{repo}/branches/{branch}/protection/required_signatures`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |

## `gthb api repos-branches-protection-required-status-checks-contexts-list [options]`

- What: Get all status check contexts
- Call: `GET /repos/{owner}/{repo}/branches/{branch}/protection/required_status_checks/contexts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |

## `gthb api repos-branches-protection-required-status-checks-list [options]`

- What: Get status checks protection
- Call: `GET /repos/{owner}/{repo}/branches/{branch}/protection/required_status_checks`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |

## `gthb api repos-branches-protection-restrictions-apps-list [options]`

- What: Get apps with access to the protected branch
- Call: `GET /repos/{owner}/{repo}/branches/{branch}/protection/restrictions/apps`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |

## `gthb api repos-branches-protection-restrictions-list [options]`

- What: Get access restrictions
- Call: `GET /repos/{owner}/{repo}/branches/{branch}/protection/restrictions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |

## `gthb api repos-branches-protection-restrictions-teams-list [options]`

- What: Get teams with access to the protected branch
- Call: `GET /repos/{owner}/{repo}/branches/{branch}/protection/restrictions/teams`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |

## `gthb api repos-branches-protection-restrictions-users-list [options]`

- What: Get users with access to the protected branch
- Call: `GET /repos/{owner}/{repo}/branches/{branch}/protection/restrictions/users`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |

## `gthb api repos-codeowners-errors-list [options]`

- What: List CODEOWNERS errors
- Call: `GET /repos/{owner}/{repo}/codeowners/errors`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ref <value>` | no | A branch, tag or commit name used to determine which version of the CODEOWNERS file to use. Default: the repository's default branch (e.g. \`main\`) |

## `gthb api repos-collaborators-get [options]`

- What: Check if a user is a repository collaborator
- Call: `GET /repos/{owner}/{repo}/collaborators/{username}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api repos-collaborators-list [options]`

- What: List repository collaborators
- Call: `GET /repos/{owner}/{repo}/collaborators`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--affiliation <value>` | no | Filter collaborators returned by their affiliation. \`outside\` means all outside collaborators of an organization-owned repository. \`direct\` means all collaborators with permissions to an organization-owned repository, regardless of organization membership status. \`all\` means all collaborators the authenticated user can see. |
| `--permission <value>` | no | Filter collaborators by the permissions they have on the repository. If not specified, all collaborators will be returned. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-collaborators-permission-list [options]`

- What: Get repository permissions for a user
- Call: `GET /repos/{owner}/{repo}/collaborators/{username}/permission`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api repos-comments-get [options]`

- What: Get a commit comment
- Call: `GET /repos/{owner}/{repo}/comments/{comment_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--comment-id <value>` | yes | The unique identifier of the comment. |

## `gthb api repos-comments-list [options]`

- What: List commit comments for a repository
- Call: `GET /repos/{owner}/{repo}/comments`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-commits-branches-where-head-list [options]`

- What: List branches for HEAD commit
- Call: `GET /repos/{owner}/{repo}/commits/{commit_sha}/branches-where-head`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--commit-sha <value>` | yes | The SHA of the commit. |

## `gthb api repos-commits-comments-list [options]`

- What: List commit comments
- Call: `GET /repos/{owner}/{repo}/commits/{commit_sha}/comments`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--commit-sha <value>` | yes | The SHA of the commit. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-commits-get [options]`

- What: Get a commit
- Call: `GET /repos/{owner}/{repo}/commits/{ref}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--ref <value>` | yes | The commit reference. Can be a commit SHA, branch name (\`heads/BRANCH\_NAME\`), or tag name (\`tags/TAG\_NAME\`). For more information, see "\[Git References\](https://git-scm.com/book/en/v2/Git-Internals-Git-References)" in the Git documentation. |

## `gthb api repos-commits-list [options]`

- What: List commits
- Call: `GET /repos/{owner}/{repo}/commits`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--sha <value>` | no | SHA or branch to start listing commits from. Default: the repository’s default branch (usually \`main\`). |
| `--path <value>` | no | Only commits containing this file path will be returned. |
| `--author <value>` | no | GitHub username or email address to use to filter by commit author. |
| `--committer <value>` | no | GitHub username or email address to use to filter by commit committer. |
| `--since <value>` | no | Only show results that were last updated after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. Due to limitations of Git, timestamps must be between 1970-01-01 and 2099-12-31 (inclusive) or unexpected results may be returned. |
| `--until <value>` | no | Only commits before this date will be returned. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. Due to limitations of Git, timestamps must be between 1970-01-01 and 2099-12-31 (inclusive) or unexpected results may be returned. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-commits-pulls-list [options]`

- What: List pull requests associated with a commit
- Call: `GET /repos/{owner}/{repo}/commits/{commit_sha}/pulls`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--commit-sha <value>` | yes | The SHA of the commit. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-commits-status-list [options]`

- What: Get the combined status for a specific reference
- Call: `GET /repos/{owner}/{repo}/commits/{ref}/status`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ref <value>` | yes | The commit reference. Can be a commit SHA, branch name (\`heads/BRANCH\_NAME\`), or tag name (\`tags/TAG\_NAME\`). For more information, see "\[Git References\](https://git-scm.com/book/en/v2/Git-Internals-Git-References)" in the Git documentation. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-commits-statuses-list [options]`

- What: List commit statuses for a reference
- Call: `GET /repos/{owner}/{repo}/commits/{ref}/statuses`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ref <value>` | yes | The commit reference. Can be a commit SHA, branch name (\`heads/BRANCH\_NAME\`), or tag name (\`tags/TAG\_NAME\`). For more information, see "\[Git References\](https://git-scm.com/book/en/v2/Git-Internals-Git-References)" in the Git documentation. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-community-profile-list [options]`

- What: Get community profile metrics
- Call: `GET /repos/{owner}/{repo}/community/profile`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-compare-get [options]`

- What: Compare two commits
- Call: `GET /repos/{owner}/{repo}/compare/{basehead}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--basehead <value>` | yes | The base branch and head branch to compare. This parameter expects the format \`BASE...HEAD\`. Both must be branch names in \`repo\`. To compare with a branch that exists in a different repository in the same network as \`repo\`, the \`basehead\` parameter expects the format \`USERNAME:BASE...USERNAME:HEAD\`. |

## `gthb api repos-contributors-list [options]`

- What: List repository contributors
- Call: `GET /repos/{owner}/{repo}/contributors`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--anon <value>` | no | Set to \`1\` or \`true\` to include anonymous contributors in results. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-deployments-get [options]`

- What: Get a deployment
- Call: `GET /repos/{owner}/{repo}/deployments/{deployment_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--deployment-id <value>` | yes | deployment\_id parameter |

## `gthb api repos-deployments-list [options]`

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

## `gthb api repos-deployments-statuses-get [options]`

- What: Get a deployment status
- Call: `GET /repos/{owner}/{repo}/deployments/{deployment_id}/statuses/{status_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--deployment-id <value>` | yes | deployment\_id parameter |
| `--status-id <value>` | yes | status\_id |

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

## `gthb api repos-hooks-config-list [options]`

- What: Get a webhook configuration for a repository
- Call: `GET /repos/{owner}/{repo}/hooks/{hook_id}/config`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--hook-id <value>` | yes | The unique identifier of the hook. You can find this value in the \`X-GitHub-Hook-ID\` header of a webhook delivery. |

## `gthb api repos-hooks-deliveries-get [options]`

- What: Get a delivery for a repository webhook
- Call: `GET /repos/{owner}/{repo}/hooks/{hook_id}/deliveries/{delivery_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--hook-id <value>` | yes | The unique identifier of the hook. You can find this value in the \`X-GitHub-Hook-ID\` header of a webhook delivery. |
| `--delivery-id <value>` | yes | delivery\_id |

## `gthb api repos-hooks-deliveries-list [options]`

- What: List deliveries for a repository webhook
- Call: `GET /repos/{owner}/{repo}/hooks/{hook_id}/deliveries`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--hook-id <value>` | yes | The unique identifier of the hook. You can find this value in the \`X-GitHub-Hook-ID\` header of a webhook delivery. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--cursor <value>` | no | Used for pagination: the starting delivery from which the page of deliveries is fetched. Refer to the \`link\` header for the next and previous page cursors. |
| `--status <value>` | no | Returns webhook deliveries filtered by delivery outcome classification based on \`status\_code\` range. A \`status\` of \`success\` returns deliveries with a \`status\_code\` in the 200-399 range (inclusive). A \`status\` of \`failure\` returns deliveries with a \`status\_code\` in the 400-599 range (inclusive). |

## `gthb api repos-hooks-get [options]`

- What: Get a repository webhook
- Call: `GET /repos/{owner}/{repo}/hooks/{hook_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--hook-id <value>` | yes | The unique identifier of the hook. You can find this value in the \`X-GitHub-Hook-ID\` header of a webhook delivery. |

## `gthb api repos-hooks-list [options]`

- What: List repository webhooks
- Call: `GET /repos/{owner}/{repo}/hooks`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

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

## `gthb api repos-keys-list [options]`

- What: List deploy keys
- Call: `GET /repos/{owner}/{repo}/keys`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-languages-list [options]`

- What: List repository languages
- Call: `GET /repos/{owner}/{repo}/languages`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-pages-builds-get [options]`

- What: Get GitHub Pages build
- Call: `GET /repos/{owner}/{repo}/pages/builds/{build_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--build-id <value>` | yes | build\_id |

## `gthb api repos-pages-builds-latest-list [options]`

- What: Get latest Pages build
- Call: `GET /repos/{owner}/{repo}/pages/builds/latest`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-pages-builds-list [options]`

- What: List GitHub Pages builds
- Call: `GET /repos/{owner}/{repo}/pages/builds`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-pages-deployments-get [options]`

- What: Get the status of a GitHub Pages deployment
- Call: `GET /repos/{owner}/{repo}/pages/deployments/{pages_deployment_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--pages-deployment-id <value>` | yes | The ID of the Pages deployment. You can also give the commit SHA of the deployment. |

## `gthb api repos-pages-health-list [options]`

- What: Get a DNS health check for GitHub Pages
- Call: `GET /repos/{owner}/{repo}/pages/health`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-pages-list [options]`

- What: Get a GitHub Pages site
- Call: `GET /repos/{owner}/{repo}/pages`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-planning-statuses-list [options]`

- What: List planning statuses for a repository
- Call: `GET /repos/{owner}/{repo}/planning-statuses`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-private-vulnerability-reporting-list [options]`

- What: Check if private vulnerability reporting is enabled for a repository
- Call: `GET /repos/{owner}/{repo}/private-vulnerability-reporting`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-properties-values-list [options]`

- What: Get all custom property values for a repository
- Call: `GET /repos/{owner}/{repo}/properties/values`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-readme-get [options]`

- What: Get a repository README for a directory
- Call: `GET /repos/{owner}/{repo}/readme/{dir}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--dir <value>` | yes | The alternate path to look for a README file |
| `--ref <value>` | no | The name of the commit/branch/tag. Default: the repository’s default branch. |

## `gthb api repos-readme-list [options]`

- What: Get a repository README
- Call: `GET /repos/{owner}/{repo}/readme`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ref <value>` | no | The name of the commit/branch/tag. Default: the repository’s default branch. |

## `gthb api repos-releases-assets-get [options]`

- What: Get a release asset
- Call: `GET /repos/{owner}/{repo}/releases/assets/{asset_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--asset-id <value>` | yes | The unique identifier of the asset. |

## `gthb api repos-releases-assets-list [options]`

- What: List release assets
- Call: `GET /repos/{owner}/{repo}/releases/{release_id}/assets`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--release-id <value>` | yes | The unique identifier of the release. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-releases-get [options]`

- What: Get a release
- Call: `GET /repos/{owner}/{repo}/releases/{release_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--release-id <value>` | yes | The unique identifier of the release. |

## `gthb api repos-releases-latest-list [options]`

- What: Get the latest release
- Call: `GET /repos/{owner}/{repo}/releases/latest`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-releases-list [options]`

- What: List releases
- Call: `GET /repos/{owner}/{repo}/releases`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-releases-tags-get [options]`

- What: Get a release by tag name
- Call: `GET /repos/{owner}/{repo}/releases/tags/{tag}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--tag <value>` | yes | tag parameter |

## `gthb api repos-rules-branches-get [options]`

- What: Get rules for a branch
- Call: `GET /repos/{owner}/{repo}/rules/branches/{branch}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-rulesets-get [options]`

- What: Get a repository ruleset
- Call: `GET /repos/{owner}/{repo}/rulesets/{ruleset_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ruleset-id <value>` | yes | The ID of the ruleset. |
| `--includes-parents <value>` | no | Include rulesets configured at higher levels that apply to this repository |

## `gthb api repos-rulesets-history-get [options]`

- What: Get repository ruleset version
- Call: `GET /repos/{owner}/{repo}/rulesets/{ruleset_id}/history/{version_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ruleset-id <value>` | yes | The ID of the ruleset. |
| `--version-id <value>` | yes | The ID of the version |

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

## `gthb api repositories-list [options]`

- What: List public repositories
- Call: `GET /repositories`, effect: read

| Flag | Required | What |
|---|---|---|
| `--since <value>` | no | A repository ID. Only return repositories with an ID greater than this ID. |

## `gthb api user-repos-list [options]`

- What: List repositories for the authenticated user
- Call: `GET /user/repos`, effect: read

| Flag | Required | What |
|---|---|---|
| `--visibility <value>` | no | Limit results to repositories with the specified visibility. |
| `--affiliation <value>` | no | Comma-separated list of values. Can include: |
| `--type <value>` | no | Limit results to repositories of the specified type. Will cause a \`422\` error if used in the same request as \*\*visibility\*\* or \*\*affiliation\*\*. |
| `--sort <value>` | no | The property to sort the results by. |
| `--direction <value>` | no | The order to sort by. Default: \`asc\` when using \`full\_name\`, otherwise \`desc\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--since <value>` | no | Only show repositories updated after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--before <value>` | no | Only show repositories updated before the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |

## `gthb api user-repository-invitations-list [options]`

- What: List repository invitations for the authenticated user
- Call: `GET /user/repository_invitations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users-repos-list [options]`

- What: List repositories for a user
- Call: `GET /users/{username}/repos`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--type <value>` | no | Limit results to repositories of the specified type. |
| `--sort <value>` | no | The property to sort the results by. |
| `--direction <value>` | no | The order to sort by. Default: \`asc\` when using \`full\_name\`, otherwise \`desc\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
