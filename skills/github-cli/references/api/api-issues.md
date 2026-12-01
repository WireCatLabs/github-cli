<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: issues

## `gthb api issues-list [options]`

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

## `gthb api orgs-issues-list [options]`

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

## `gthb api repos-assignees-get [options]`

- What: Check if a user can be assigned
- Call: `GET /repos/{owner}/{repo}/assignees/{assignee}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--assignee <value>` | yes | assignee |

## `gthb api repos-assignees-list [options]`

- What: List assignees
- Call: `GET /repos/{owner}/{repo}/assignees`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-issues-artifacts-get [options]`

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

## `gthb api repos-issues-artifacts-list [options]`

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

## `gthb api repos-issues-assignees-get [options]`

- What: Check if a user can be assigned to a issue
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/assignees/{assignee}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--assignee <value>` | yes | assignee |

## `gthb api repos-issues-comments-get [options]`

- What: Get an issue comment
- Call: `GET /repos/{owner}/{repo}/issues/comments/{comment_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--comment-id <value>` | yes | The unique identifier of the comment. |

## `gthb api repos-issues-comments-list [options]`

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

## `gthb api repos-issues-comments-list-all [options]`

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

## `gthb api repos-issues-dependencies-blocked-by-list [options]`

- What: List dependencies an issue is blocked by
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/dependencies/blocked_by`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-issues-dependencies-blocking-list [options]`

- What: List dependencies an issue is blocking
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/dependencies/blocking`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-issues-events-get [options]`

- What: Get an issue event
- Call: `GET /repos/{owner}/{repo}/issues/events/{event_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--event-id <value>` | yes | event\_id |

## `gthb api repos-issues-events-list [options]`

- What: List issue events
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/events`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-issues-events-list-all [options]`

- What: List issue events for a repository
- Call: `GET /repos/{owner}/{repo}/issues/events`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-issues-get [options]`

- What: Get an issue
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |

## `gthb api repos-issues-issue-field-values-list [options]`

- What: List issue field values for an issue
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/issue-field-values`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-issues-labels-list [options]`

- What: List labels for an issue
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/labels`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-issues-list [options]`

- What: List repository issues
- Call: `GET /repos/{owner}/{repo}/issues`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--milestone <value>` | no | If an \`integer\` is passed, it should refer to a milestone by its \`number\` field. If the string \`\*\` is passed, issues with any milestone are accepted. If the string \`none\` is passed, issues without milestones are returned. |
| `--state <value>` | no | Indicates the state of the issues to return. |
| `--assignee <value>` | no | Can be the name of a user. Pass in \`none\` for issues with no assigned user, and \`\*\` for issues assigned to any user. |
| `--type <value>` | no | Can be the name of an issue type. If the string \`\*\` is passed, issues with any type are accepted. If the string \`none\` is passed, issues without type are returned. |
| `--creator <value>` | no | The user that created the issue. |
| `--mentioned <value>` | no | A user that's mentioned in the issue. |
| `--issue-field-values <value>` | no | A comma-separated list of issue field filters in \`field\_slug:value\` format. |
| `--labels <value>` | no | A list of comma separated label names. Example: \`bug,ui,@high\` |
| `--sort <value>` | no | What to sort results by. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--since <value>` | no | Only show results that were last updated after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-issues-parent-list [options]`

- What: Get parent issue
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/parent`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |

## `gthb api repos-issues-relates-to-list [options]`

- What: List issues related to an issue
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/relates_to`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-issues-sub-issues-list [options]`

- What: List sub-issues
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/sub_issues`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-issues-suggestions-list [options]`

- What: List issue suggestions
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/suggestions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--state <value>` | no | Filter suggestions by their state. |
| `--action <value>` | no | Filter suggestions by the change they propose. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-issues-timeline-list [options]`

- What: List timeline events for an issue
- Call: `GET /repos/{owner}/{repo}/issues/{issue_number}/timeline`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--issue-number <value>` | yes | The number that identifies the issue. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--exclude <value>` | no | A comma-separated list of timeline event names to exclude from the response. |

## `gthb api repos-labels-get [options]`

- What: Get a label
- Call: `GET /repos/{owner}/{repo}/labels/{name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--name <value>` | yes | name |

## `gthb api repos-labels-list [options]`

- What: List labels for a repository
- Call: `GET /repos/{owner}/{repo}/labels`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-milestones-get [options]`

- What: Get a milestone
- Call: `GET /repos/{owner}/{repo}/milestones/{milestone_number}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--milestone-number <value>` | yes | The number that identifies the milestone. |

## `gthb api repos-milestones-labels-list [options]`

- What: List labels for issues in a milestone
- Call: `GET /repos/{owner}/{repo}/milestones/{milestone_number}/labels`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--milestone-number <value>` | yes | The number that identifies the milestone. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-milestones-list [options]`

- What: List milestones
- Call: `GET /repos/{owner}/{repo}/milestones`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--state <value>` | no | The state of the milestone. Either \`open\`, \`closed\`, or \`all\`. |
| `--sort <value>` | no | What to sort results by. Either \`due\_on\` or \`completeness\`. |
| `--direction <value>` | no | The direction of the sort. Either \`asc\` or \`desc\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api user-issues-list [options]`

- What: List user account issues assigned to the authenticated user
- Call: `GET /user/issues`, effect: read

| Flag | Required | What |
|---|---|---|
| `--filter <value>` | no | Indicates which sorts of issues to return. \`assigned\` means issues assigned to you. \`created\` means issues created by you. \`mentioned\` means issues mentioning you. \`subscribed\` means issues you're subscribed to updates for. \`all\` or \`repos\` means all issues you can see, regardless of participation or creation. |
| `--state <value>` | no | Indicates the state of the issues to return. |
| `--labels <value>` | no | A list of comma separated label names. Example: \`bug,ui,@high\` |
| `--sort <value>` | no | What to sort results by. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--since <value>` | no | Only show results that were last updated after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
