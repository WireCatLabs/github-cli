<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: users, part 2

## `gthb api users-hovercard-list [options]`

- What: Get contextual information for a user
- Call: `GET /users/{username}/hovercard`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--subject-type <value>` | no | Identifies which additional information you'd like to receive about the person's hovercard. Can be \`organization\`, \`repository\`, \`issue\`, \`pull\_request\`. \*\*Required\*\* when using \`subject\_id\`. |
| `--subject-id <value>` | no | Uses the ID for the \`subject\_type\` you specified. \*\*Required\*\* when using \`subject\_type\`. |

## `gthb api users-keys-list [options]`

- What: List public keys for a user
- Call: `GET /users/{username}/keys`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users-list [options]`

- What: List users
- Call: `GET /users`, effect: read

| Flag | Required | What |
|---|---|---|
| `--since <value>` | no | A user ID. Only return users with an ID greater than this ID. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users-social-accounts-list [options]`

- What: List social accounts for a user
- Call: `GET /users/{username}/social_accounts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users-ssh-signing-keys-list [options]`

- What: List SSH signing keys for a user
- Call: `GET /users/{username}/ssh_signing_keys`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
