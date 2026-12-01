<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: apps

## `gthb api app-hook-config-list`

- What: Get a webhook configuration for an app
- Call: `GET /app/hook/config`, effect: read

## `gthb api app-hook-deliveries-get [options]`

- What: Get a delivery for an app webhook
- Call: `GET /app/hook/deliveries/{delivery_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--delivery-id <value>` | yes | delivery\_id |

## `gthb api app-hook-deliveries-list [options]`

- What: List deliveries for an app webhook
- Call: `GET /app/hook/deliveries`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--cursor <value>` | no | Used for pagination: the starting delivery from which the page of deliveries is fetched. Refer to the \`link\` header for the next and previous page cursors. |
| `--status <value>` | no | Returns webhook deliveries filtered by delivery outcome classification based on \`status\_code\` range. A \`status\` of \`success\` returns deliveries with a \`status\_code\` in the 200-399 range (inclusive). A \`status\` of \`failure\` returns deliveries with a \`status\_code\` in the 400-599 range (inclusive). |

## `gthb api app-installation-requests-list [options]`

- What: List installation requests for the authenticated app
- Call: `GET /app/installation-requests`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api app-installations-get [options]`

- What: Get an installation for the authenticated app
- Call: `GET /app/installations/{installation_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--installation-id <value>` | yes | The unique identifier of the installation. |

## `gthb api app-installations-list [options]`

- What: List installations for the authenticated app
- Call: `GET /app/installations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--since <value>` | no | Only show results that were last updated after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--outdated <value>` | no | outdated |

## `gthb api app-list`

- What: Get the authenticated app
- Call: `GET /app`, effect: read

## `gthb api apps-get [options]`

- What: Get an app
- Call: `GET /apps/{app_slug}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--app-slug <value>` | yes | app\_slug |

## `gthb api installation-repositories-list [options]`

- What: List repositories accessible to the app installation
- Call: `GET /installation/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api marketplace-listing-accounts-get [options]`

- What: Get a subscription plan for an account
- Call: `GET /marketplace_listing/accounts/{account_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--account-id <value>` | yes | account\_id parameter |

## `gthb api marketplace-listing-plans-accounts-list [options]`

- What: List accounts for a plan
- Call: `GET /marketplace_listing/plans/{plan_id}/accounts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--plan-id <value>` | yes | The unique identifier of the plan. |
| `--sort <value>` | no | The property to sort the results by. |
| `--direction <value>` | no | To return the oldest accounts first, set to \`asc\`. Ignored without the \`sort\` parameter. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api marketplace-listing-plans-list [options]`

- What: List plans
- Call: `GET /marketplace_listing/plans`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api marketplace-listing-stubbed-accounts-get [options]`

- What: Get a subscription plan for an account (stubbed)
- Call: `GET /marketplace_listing/stubbed/accounts/{account_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--account-id <value>` | yes | account\_id parameter |

## `gthb api marketplace-listing-stubbed-plans-accounts-list [options]`

- What: List accounts for a plan (stubbed)
- Call: `GET /marketplace_listing/stubbed/plans/{plan_id}/accounts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--plan-id <value>` | yes | The unique identifier of the plan. |
| `--sort <value>` | no | The property to sort the results by. |
| `--direction <value>` | no | To return the oldest accounts first, set to \`asc\`. Ignored without the \`sort\` parameter. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api marketplace-listing-stubbed-plans-list [options]`

- What: List plans (stubbed)
- Call: `GET /marketplace_listing/stubbed/plans`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs-installation-list [options]`

- What: Get an organization installation for the authenticated app
- Call: `GET /orgs/{org}/installation`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api repos-installation-list [options]`

- What: Get a repository installation for the authenticated app
- Call: `GET /repos/{owner}/{repo}/installation`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api user-installations-list [options]`

- What: List app installations accessible to the user access token
- Call: `GET /user/installations`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `installations`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api user-installations-repositories-list [options]`

- What: List repositories accessible to the user access token
- Call: `GET /user/installations/{installation_id}/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--installation-id <value>` | yes | The unique identifier of the installation. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api user-marketplace-purchases-list [options]`

- What: List subscriptions for the authenticated user
- Call: `GET /user/marketplace_purchases`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api user-marketplace-purchases-stubbed-list [options]`

- What: List subscriptions for the authenticated user (stubbed)
- Call: `GET /user/marketplace_purchases/stubbed`, effect: read

| Flag | Required | What |
|---|---|---|
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api users-installation-list [options]`

- What: Get a user installation for the authenticated app
- Call: `GET /users/{username}/installation`, effect: read

| Flag | Required | What |
|---|---|---|
| `--username <value>` | yes | The handle for the GitHub user account. |
