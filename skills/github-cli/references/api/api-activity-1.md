<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: activity, part 1

## Contents

- `events-list`
- `feeds-list`
- `networks-events-list`
- `notifications-list`
- `notifications-threads-get`
- `notifications-threads-subscription-list`
- `orgs-events-list`
- `repos-events-list`
- `repos-notifications-list`
- `repos-stargazers-count-list`
- `repos-stargazers-history-list`
- `repos-stargazers-list`
- `repos-subscribers-list`
- `repos-subscription-list`
- `user-starred-get`

## `gthb api activity events-list [options]`

- What: List public events
- Call: `GET /events`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api activity feeds-list`

- What: Get feeds
- Call: `GET /feeds`, effect: read

## `gthb api activity networks-events-list [options]`

- What: List public events for a network of repositories
- Call: `GET /networks/{owner}/{repo}/events`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api activity notifications-list [options]`

- What: List notifications for the authenticated user
- Call: `GET /notifications`, effect: read

| Flag | Required | What |
|---|---|---|
| `--all <value>` | no | If \`true\`, show notifications marked as read. |
| `--is-done <value>` | no | Whether to return only done notifications (\`true\`) or exclude them (\`false\`). When omitted, notifications are not filtered by done status. Use \`all=true&amp;is\_done=true\` for done notifications or \`all=true&amp;is\_done=false\` for both read and unread inbox notifications. If \`all\` is omitted or \`false\`, \`is\_done=true\` returns no notifications. |
| `--participating <value>` | no | If \`true\`, only shows notifications in which the user is directly participating or mentioned. |
| `--since <value>` | no | Only show results that were last updated after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--before <value>` | no | Only show notifications updated before the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 50). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api activity notifications-threads-get [options]`

- What: Get a thread
- Call: `GET /notifications/threads/{thread_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--thread-id <value>` | yes | The unique identifier of the notification thread. This corresponds to the value returned in the \`id\` field when you retrieve notifications (for example with the \[\`GET /notifications\` operation\](https://docs.github.com/rest/activity/notifications#list-notifications-for-the-authenticated-user)). |

## `gthb api activity notifications-threads-subscription-list [options]`

- What: Get a thread subscription for the authenticated user
- Call: `GET /notifications/threads/{thread_id}/subscription`, effect: read

| Flag | Required | What |
|---|---|---|
| `--thread-id <value>` | yes | The unique identifier of the notification thread. This corresponds to the value returned in the \`id\` field when you retrieve notifications (for example with the \[\`GET /notifications\` operation\](https://docs.github.com/rest/activity/notifications#list-notifications-for-the-authenticated-user)). |

## `gthb api activity orgs-events-list [options]`

- What: List public organization events
- Call: `GET /orgs/{org}/events`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api activity repos-events-list [options]`

- What: List repository events
- Call: `GET /repos/{owner}/{repo}/events`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api activity repos-notifications-list [options]`

- What: List repository notifications for the authenticated user
- Call: `GET /repos/{owner}/{repo}/notifications`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--all <value>` | no | If \`true\`, show notifications marked as read. |
| `--is-done <value>` | no | Whether to return only done notifications (\`true\`) or exclude them (\`false\`). When omitted, notifications are not filtered by done status. Use \`all=true&amp;is\_done=true\` for done notifications or \`all=true&amp;is\_done=false\` for both read and unread inbox notifications. If \`all\` is omitted or \`false\`, \`is\_done=true\` returns no notifications. |
| `--participating <value>` | no | If \`true\`, only shows notifications in which the user is directly participating or mentioned. |
| `--since <value>` | no | Only show results that were last updated after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--before <value>` | no | Only show notifications updated before the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api activity repos-stargazers-count-list [options]`

- What: Get stargazer count
- Call: `GET /repos/{owner}/{repo}/stargazers/count`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api activity repos-stargazers-history-list [options]`

- What: Get repository star history
- Call: `GET /repos/{owner}/{repo}/stargazers/history`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 30). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api activity repos-stargazers-list [options]`

- What: List stargazers
- Call: `GET /repos/{owner}/{repo}/stargazers`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api activity repos-subscribers-list [options]`

- What: List watchers
- Call: `GET /repos/{owner}/{repo}/subscribers`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api activity repos-subscription-list [options]`

- What: Get a repository subscription
- Call: `GET /repos/{owner}/{repo}/subscription`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api activity user-starred-get [options]`

- What: Check if a repository is starred by the authenticated user
- Call: `GET /user/starred/{owner}/{repo}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
