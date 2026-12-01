<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub v3 REST API: projects

## `gthb api orgs-projects-v2-fields-get [options]`

- What: Get project field for organization
- Call: `GET /orgs/{org}/projectsV2/{project_number}/fields/{field_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--project-number <value>` | yes | The project's number. |
| `--field-id <value>` | yes | The unique identifier of the field. |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-projects-v2-fields-list [options]`

- What: List project fields for organization
- Call: `GET /orgs/{org}/projectsV2/{project_number}/fields`, effect: read

| Flag | Required | What |
|---|---|---|
| `--project-number <value>` | yes | The project's number. |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-projects-v2-get [options]`

- What: Get project for organization
- Call: `GET /orgs/{org}/projectsV2/{project_number}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--project-number <value>` | yes | The project's number. |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-projects-v2-items-get [options]`

- What: Get an item for an organization owned project
- Call: `GET /orgs/{org}/projectsV2/{project_number}/items/{item_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--project-number <value>` | yes | The project's number. |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--item-id <value>` | yes | The unique identifier of the project item. |
| `--fields <value>` | no | Limit results to specific fields, by their IDs. If not specified, the title field will be returned. |

## `gthb api orgs-projects-v2-items-list [options]`

- What: List items for an organization owned project
- Call: `GET /orgs/{org}/projectsV2/{project_number}/items`, effect: read

| Flag | Required | What |
|---|---|---|
| `--project-number <value>` | yes | The project's number. |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--q <value>` | no | Search query to filter items, see \[Filtering projects\](https://docs.github.com/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/filtering-projects) for more information. |
| `--fields <value>` | no | Limit results to specific fields, by their IDs. If not specified, the title field will be returned. |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-projects-v2-list [options]`

- What: List projects for organization
- Call: `GET /orgs/{org}/projectsV2`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--q <value>` | no | Limit results to projects of the specified type. |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-projects-v2-views-items-list [options]`

- What: List items for an organization project view
- Call: `GET /orgs/{org}/projectsV2/{project_number}/views/{view_number}/items`, effect: read

| Flag | Required | What |
|---|---|---|
| `--project-number <value>` | yes | The project's number. |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--view-number <value>` | yes | The number that identifies the project view. |
| `--fields <value>` | no | Limit results to specific fields, by their IDs. If not specified, the |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users-projects-v2-fields-get [options]`

- What: Get project field for user
- Call: `GET /users/{username}/projectsV2/{project_number}/fields/{field_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--project-number <value>` | yes | The project's number. |
| `--field-id <value>` | yes | The unique identifier of the field. |
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api users-projects-v2-fields-list [options]`

- What: List project fields for user
- Call: `GET /users/{username}/projectsV2/{project_number}/fields`, effect: read

| Flag | Required | What |
|---|---|---|
| `--project-number <value>` | yes | The project's number. |
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users-projects-v2-get [options]`

- What: Get project for user
- Call: `GET /users/{username}/projectsV2/{project_number}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--project-number <value>` | yes | The project's number. |
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api users-projects-v2-items-get [options]`

- What: Get an item for a user owned project
- Call: `GET /users/{username}/projectsV2/{project_number}/items/{item_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--project-number <value>` | yes | The project's number. |
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--item-id <value>` | yes | The unique identifier of the project item. |
| `--fields <value>` | no | Limit results to specific fields, by their IDs. If not specified, the title field will be returned. |

## `gthb api users-projects-v2-items-list [options]`

- What: List items for a user owned project
- Call: `GET /users/{username}/projectsV2/{project_number}/items`, effect: read

| Flag | Required | What |
|---|---|---|
| `--project-number <value>` | yes | The project's number. |
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--q <value>` | no | Search query to filter items, see \[Filtering projects\](https://docs.github.com/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/filtering-projects) for more information. |
| `--fields <value>` | no | Limit results to specific fields, by their IDs. If not specified, the title field will be returned. |

## `gthb api users-projects-v2-list [options]`

- What: List projects for user
- Call: `GET /users/{username}/projectsV2`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--q <value>` | no | Limit results to projects of the specified type. |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users-projects-v2-views-items-list [options]`

- What: List items for a user project view
- Call: `GET /users/{username}/projectsV2/{project_number}/views/{view_number}/items`, effect: read

| Flag | Required | What |
|---|---|---|
| `--project-number <value>` | yes | The project's number. |
| `--username <value>` | yes | The handle for the GitHub user account. |
| `--view-number <value>` | yes | The number that identifies the project view. |
| `--fields <value>` | no | Limit results to specific fields, by their IDs. If not specified, the |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
