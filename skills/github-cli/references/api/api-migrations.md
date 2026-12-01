<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub v3 REST API: migrations

## `gthb api orgs-migrations-archive-list [options]`

- What: Download an organization migration archive
- Call: `GET /orgs/{org}/migrations/{migration_id}/archive`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--migration-id <value>` | yes | The unique identifier of the migration. |

## `gthb api orgs-migrations-get [options]`

- What: Get an organization migration status
- Call: `GET /orgs/{org}/migrations/{migration_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--migration-id <value>` | yes | The unique identifier of the migration. |
| `--exclude <value>` | no | Exclude attributes from the API response to improve performance |

## `gthb api orgs-migrations-list [options]`

- What: List organization migrations
- Call: `GET /orgs/{org}/migrations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--exclude <value>` | no | Exclude attributes from the API response to improve performance |

## `gthb api orgs-migrations-repositories-list [options]`

- What: List repositories in an organization migration
- Call: `GET /orgs/{org}/migrations/{migration_id}/repositories`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--migration-id <value>` | yes | The unique identifier of the migration. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-import-authors-list [options]`

- What: Get commit authors
- Call: `GET /repos/{owner}/{repo}/import/authors`, effect: read, deprecated

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--since <value>` | no | A user ID. Only return users with an ID greater than this ID. |

## `gthb api repos-import-large-files-list [options]`

- What: Get large files
- Call: `GET /repos/{owner}/{repo}/import/large_files`, effect: read, deprecated

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-import-list [options]`

- What: Get an import status
- Call: `GET /repos/{owner}/{repo}/import`, effect: read, deprecated

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api user-migrations-archive-list [options]`

- What: Download a user migration archive
- Call: `GET /user/migrations/{migration_id}/archive`, effect: read

| Flag | Required | What |
|---|---|---|
| `--migration-id <value>` | yes | The unique identifier of the migration. |

## `gthb api user-migrations-get [options]`

- What: Get a user migration status
- Call: `GET /user/migrations/{migration_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--migration-id <value>` | yes | The unique identifier of the migration. |
| `--exclude <value>` | no | exclude |

## `gthb api user-migrations-list [options]`

- What: List user migrations
- Call: `GET /user/migrations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api user-migrations-repositories-list [options]`

- What: List repositories for a user migration
- Call: `GET /user/migrations/{migration_id}/repositories`, effect: read

| Flag | Required | What |
|---|---|---|
| `--migration-id <value>` | yes | The unique identifier of the migration. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
