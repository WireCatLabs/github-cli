<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: codespaces, part 2

## `gthb api codespaces user-codespaces-exports-get [options]`

- What: Get details about a codespace export
- Call: `GET /user/codespaces/{codespace_name}/exports/{export_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--codespace-name <value>` | yes | The name of the codespace. |
| `--export-id <value>` | yes | The ID of the export operation, or \`latest\`. Currently only \`latest\` is currently supported. |

## `gthb api codespaces user-codespaces-get [options]`

- What: Get a codespace for the authenticated user
- Call: `GET /user/codespaces/{codespace_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--codespace-name <value>` | yes | The name of the codespace. |

## `gthb api codespaces user-codespaces-list [options]`

- What: List codespaces for the authenticated user
- Call: `GET /user/codespaces`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `codespaces`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--repository-id <value>` | no | ID of the Repository to filter on |
| `--all` | no | read every page, as the API pages it |

## `gthb api codespaces user-codespaces-machines-list [options]`

- What: List machine types for a codespace
- Call: `GET /user/codespaces/{codespace_name}/machines`, effect: read

| Flag | Required | What |
|---|---|---|
| `--codespace-name <value>` | yes | The name of the codespace. |

## `gthb api codespaces user-codespaces-secrets-get [options]`

- What: Get a secret for the authenticated user
- Call: `GET /user/codespaces/secrets/{secret_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--secret-name <value>` | yes | The name of the secret. |

## `gthb api codespaces user-codespaces-secrets-list [options]`

- What: List secrets for the authenticated user
- Call: `GET /user/codespaces/secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api codespaces user-codespaces-secrets-public-key-list`

- What: Get public key for the authenticated user
- Call: `GET /user/codespaces/secrets/public-key`, effect: read

## `gthb api codespaces user-codespaces-secrets-repositories-list [options]`

- What: List selected repositories for a user secret
- Call: `GET /user/codespaces/secrets/{secret_name}/repositories`, effect: read

| Flag | Required | What |
|---|---|---|
| `--secret-name <value>` | yes | The name of the secret. |
