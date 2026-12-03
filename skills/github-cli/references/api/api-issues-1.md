<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: issues, part 1

## Contents

- `list`
- `orgs-issues-list`
- `repos-assignees-get`
- `repos-assignees-list`
- `repos-issues-artifacts-get`
- `repos-issues-artifacts-list`
- `repos-issues-assignees-get`
- `repos-issues-comments-get`
- `repos-issues-comments-list`
- `repos-issues-comments-list-all`
- `repos-issues-dependencies-blocked-by-list`

## `gthb api issues list [options]`

- What: List issues assigned to the authenticated user
- Call: `GET /issues`, effect: read

| Flag | Required | What |
|---|---|---|
| `--filter <value>` | no | Indicates which sorts of issues to return. \`assigned\` means issues assigned to you. \`created\` means issues created by you. \`mentioned\` means issues mentioning you. \`subscribed\` means issues you're subscribed to updates for. \`all\` or \`repos\` means all issues you can see, regardless of participation or creation. |
| `--state <value>` | no | Indicates the state of the issues to return. |
| `--labels <value>` | no | A list of comma separated label names. Example: \`bug,ui,@high\` |
| `--sort <value>` | no | What to sort results by. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--since <value>` | no | Only show results that were last updated after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--collab <value>` | no | collab |
| `--orgs <value>` | no | orgs |
| `--owned <value>` | no | owned |
| `--pulls <value>` | no | pulls |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api issues orgs-issues-list [options]`

- What: List organization issues assigned to the authenticated user
- Call: `GET /orgs/{org}/issues`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--filter <value>` | no | Indicates which sorts of issues to return. \`assigned\` means issues assigned to you. \`created\` means issues created by you. \`mentioned\` means issues mentioning you. \`subscribed\` means issues you're subscribed to updates for. \`all\` or \`repos\` means all issues you can see, regardless of participation or creation. |
| `--state <value>` | no | Indicates the state of the issues to return. |
| `--labels <value>` | no | A list of comma separated label names. Example: \`bug,ui,@high\` |
| `--type <value>` | no | Can be the name of an issue type. |
| `--sort <value>` | no | What to sort results by. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--since <value>` | no | Only show results that were last updated after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api issues repos-assignees-get [options]`

- What: Check if a user can be assigned
- Call: `GET /repos/{owner}/{repo}/assignees/{assignee}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--assignee <value>` | yes | assignee |

## `gthb api issues repos-assignees-list [options]`

- What: List assignees
- Call: `GET /repos/{owner}/{repo}/assignees`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api issues repos-issues-artifacts-get [options]`

- What: Get an issue artifact
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/artifacts/{artifact_number}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--artifact-number <value>` | yes | The artifact number within the issue. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api issues repos-issues-artifacts-list [options]`

- What: List issue artifacts
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/artifacts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--type <value>` | no | The artifact type to return. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api issues repos-issues-assignees-get [options]`

- What: Check if a user can be assigned to a issue
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/assignees/{assignee}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--assignee <value>` | yes | assignee |

## `gthb api issues repos-issues-comments-get [options]`

- What: Get an issue comment
- Call: `GET /repos/{owner}/{repo}/issues/comments/{comment_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--comment-id <value>` | yes | The unique identifier of the comment. |

## `gthb api issues repos-issues-comments-list [options]`

- What: List issue comments
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/comments`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--since <value>` | no | Only show results that were last updated after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api issues repos-issues-comments-list-all [options]`

- What: List issue comments for a repository
- Call: `GET /repos/{owner}/{repo}/issues/comments`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--sort <value>` | no | The property to sort the results by. |
| `--direction <value>` | no | Either \`asc\` or \`desc\`. Ignored without the \`sort\` parameter. |
| `--since <value>` | no | Only show results that were last updated after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api issues repos-issues-dependencies-blocked-by-list [options]`

- What: List dependencies an issue is blocked by
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/dependencies/blocked_by`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
