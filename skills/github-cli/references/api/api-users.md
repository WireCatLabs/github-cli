<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub v3 REST API: users

## `gthb api user-blocks-get [options]`

- What: Check if a user is blocked by the authenticated user
- Call: `GET /user/blocks/{username}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api user-blocks-list [options]`

- What: List users blocked by the authenticated user
- Call: `GET /user/blocks`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api user-emails-list [options]`

- What: List email addresses for the authenticated user
- Call: `GET /user/emails`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api user-followers-list [options]`

- What: List followers of the authenticated user
- Call: `GET /user/followers`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api user-following-get [options]`

- What: Check if a person is followed by the authenticated user
- Call: `GET /user/following/{username}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api user-following-list [options]`

- What: List the people the authenticated user follows
- Call: `GET /user/following`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api user-get [options]`

- What: Get a user using their ID
- Call: `GET /user/{account_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--account-id <value>` | yes | account\_id parameter |

## `gthb api user-gpg-keys-get [options]`

- What: Get a GPG key for the authenticated user
- Call: `GET /user/gpg_keys/{gpg_key_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--gpg-key-id <value>` | yes | The unique identifier of the GPG key. |

## `gthb api user-gpg-keys-list [options]`

- What: List GPG keys for the authenticated user
- Call: `GET /user/gpg_keys`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api user-issue-fields-list`

- What: List issue fields
- Call: `GET /user/issue-fields`, effect: read

## `gthb api user-issue-types-list`

- What: List issue types
- Call: `GET /user/issue-types`, effect: read

## `gthb api user-keys-get [options]`

- What: Get a public SSH key for the authenticated user
- Call: `GET /user/keys/{key_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--key-id <value>` | yes | The unique identifier of the key. |

## `gthb api user-keys-list [options]`

- What: List public SSH keys for the authenticated user
- Call: `GET /user/keys`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api user-list`

- What: Get the authenticated user
- Call: `GET /user`, effect: read

## `gthb api user-public-emails-list [options]`

- What: List public email addresses for the authenticated user
- Call: `GET /user/public_emails`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api user-social-accounts-list [options]`

- What: List social accounts for the authenticated user
- Call: `GET /user/social_accounts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api user-ssh-signing-keys-get [options]`

- What: Get an SSH signing key for the authenticated user
- Call: `GET /user/ssh_signing_keys/{ssh_signing_key_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--ssh-signing-key-id <value>` | yes | The unique identifier of the SSH signing key. |

## `gthb api user-ssh-signing-keys-list [options]`

- What: List SSH signing keys for the authenticated user
- Call: `GET /user/ssh_signing_keys`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users-attestations-get [options]`

- What: List attestations
- Call: `GET /users/{username}/attestations/{subject_digest}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--subject-digest <value>` | yes | Subject Digest |
| `--predicate-type <value>` | no | Optional filter for fetching attestations with a given predicate type. |

## `gthb api users-followers-list [options]`

- What: List followers of a user
- Call: `GET /users/{username}/followers`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users-following-get [options]`

- What: Check if a user follows another user
- Call: `GET /users/{username}/following/{target_user}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--target-user <value>` | yes | target\_user |

## `gthb api users-following-list [options]`

- What: List the people a user follows
- Call: `GET /users/{username}/following`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users-get [options]`

- What: Get a user
- Call: `GET /users/{username}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api users-gpg-keys-list [options]`

- What: List GPG keys for a user
- Call: `GET /users/{username}/gpg_keys`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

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
