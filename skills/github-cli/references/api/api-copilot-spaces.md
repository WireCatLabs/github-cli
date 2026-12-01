<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub v3 REST API: copilot-spaces

## `gthb api orgs-copilot-spaces-collaborators-list [options]`

- What: List collaborators for an organization Copilot Space
- Call: `GET /orgs/{org}/copilot-spaces/{space_number}/collaborators`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--space-number <value>` | yes | The unique identifier of the Copilot Space. |

## `gthb api orgs-copilot-spaces-get [options]`

- What: Get an organization Copilot Space
- Call: `GET /orgs/{org}/copilot-spaces/{space_number}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--space-number <value>` | yes | The unique identifier of the Copilot Space. |

## `gthb api orgs-copilot-spaces-list [options]`

- What: List organization Copilot Spaces
- Call: `GET /orgs/{org}/copilot-spaces`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. |

## `gthb api orgs-copilot-spaces-resources-get [options]`

- What: Get a resource for an organization Copilot Space
- Call: `GET /orgs/{org}/copilot-spaces/{space_number}/resources/{space_resource_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--space-number <value>` | yes | The unique identifier of the Copilot Space. |
| `--space-resource-id <value>` | yes | The unique identifier of the resource. |

## `gthb api orgs-copilot-spaces-resources-list [options]`

- What: List resources for an organization Copilot Space
- Call: `GET /orgs/{org}/copilot-spaces/{space_number}/resources`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--space-number <value>` | yes | The unique identifier of the Copilot Space. |

## `gthb api users-copilot-spaces-collaborators-list [options]`

- What: List collaborators for a Copilot Space for a user
- Call: `GET /users/{username}/copilot-spaces/{space_number}/collaborators`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--space-number <value>` | yes | The unique identifier of the Copilot Space. |

## `gthb api users-copilot-spaces-get [options]`

- What: Get a Copilot Space for a user
- Call: `GET /users/{username}/copilot-spaces/{space_number}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--space-number <value>` | yes | The unique identifier of the Copilot Space. |

## `gthb api users-copilot-spaces-list [options]`

- What: List Copilot Spaces for a user
- Call: `GET /users/{username}/copilot-spaces`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--per-page <value>` | no | The number of results per page (max 100). |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. |

## `gthb api users-copilot-spaces-resources-get [options]`

- What: Get a resource for a Copilot Space for a user
- Call: `GET /users/{username}/copilot-spaces/{space_number}/resources/{space_resource_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--space-number <value>` | yes | The unique identifier of the Copilot Space. |
| `--space-resource-id <value>` | yes | The unique identifier of the resource. |

## `gthb api users-copilot-spaces-resources-list [options]`

- What: List resources for a Copilot Space for a user
- Call: `GET /users/{username}/copilot-spaces/{space_number}/resources`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--space-number <value>` | yes | The unique identifier of the Copilot Space. |
