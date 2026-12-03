<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: users, part 2

## `gthb api users user-keys-get [options]`

- What: Get a public SSH key for the authenticated user
- Call: `GET /user/keys/{key_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--key-id <value>` | yes | The unique identifier of the key. |

## `gthb api users user-keys-list [options]`

- What: List public SSH keys for the authenticated user
- Call: `GET /user/keys`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users user-list`

- What: Get the authenticated user
- Call: `GET /user`, effect: read

## `gthb api users user-public-emails-list [options]`

- What: List public email addresses for the authenticated user
- Call: `GET /user/public_emails`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users user-social-accounts-list [options]`

- What: List social accounts for the authenticated user
- Call: `GET /user/social_accounts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users user-ssh-signing-keys-get [options]`

- What: Get an SSH signing key for the authenticated user
- Call: `GET /user/ssh_signing_keys/{ssh_signing_key_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--ssh-signing-key-id <value>` | yes | The unique identifier of the SSH signing key. |

## `gthb api users user-ssh-signing-keys-list [options]`

- What: List SSH signing keys for the authenticated user
- Call: `GET /user/ssh_signing_keys`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
