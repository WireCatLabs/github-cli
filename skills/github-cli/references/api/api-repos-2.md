<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: repos, part 2

## Contents

- `repos-branches-protection-list`
- `repos-branches-protection-required-pull-request-reviews-list`
- `repos-branches-protection-required-signatures-list`
- `repos-branches-protection-required-status-checks-contexts-list`
- `repos-branches-protection-required-status-checks-list`
- `repos-branches-protection-restrictions-apps-list`
- `repos-branches-protection-restrictions-list`
- `repos-branches-protection-restrictions-teams-list`
- `repos-branches-protection-restrictions-users-list`
- `repos-collaborators-get`
- `repos-collaborators-list`
- `repos-collaborators-permission-list`
- `repos-comments-get`
- `repos-comments-list`
- `repos-commits-branches-where-head-list`
- `repos-commits-comments-list`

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
