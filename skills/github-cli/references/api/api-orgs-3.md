<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: orgs, part 3

## Contents

- `organization-roles-users-list`
- `organizations-list`
- `outside-collaborators-list`
- `personal-access-token-requests-list`
- `personal-access-token-requests-repositories-list`
- `personal-access-tokens-list`
- `personal-access-tokens-repositories-list`
- `properties-installations-list`
- `properties-installations-schema-list`
- `properties-schema-get`
- `properties-schema-list`
- `properties-values-list`
- `public-members-get`
- `public-members-list`

## `gthb api orgs organization-roles-users-list [options]`

- What: List users that are assigned to an organization role
- Call: `GET /orgs/{org}/organization-roles/{role_id}/users`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--role-id <value>` | yes | The unique identifier of the role. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs organizations-list [options]`

- What: List organizations
- Call: `GET /organizations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--since <value>` | no | An organization ID. Only return organizations with an ID greater than this ID. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs outside-collaborators-list [options]`

- What: List outside collaborators for an organization
- Call: `GET /orgs/{org}/outside_collaborators`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--filter <value>` | no | Filter the list of outside collaborators. \`2fa\_disabled\` means that only outside collaborators without \[two-factor authentication\](https://github.com/blog/1614-two-factor-authentication) enabled will be returned. \`2fa\_insecure\` means that only outside collaborators with \[insecure 2FA methods\](https://docs.github.com/organizations/keeping-your-organization-secure/managing-two-factor-authentication-for-your-organization/requiring-two-factor-authentication-in-your-organization#requiring-secure-methods-of-two-factor-authentication-in-your-organization) will be returned. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs personal-access-token-requests-list [options]`

- What: List requests to access organization resources with fine-grained personal access tokens
- Call: `GET /orgs/{org}/personal-access-token-requests`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--sort <value>` | no | The property by which to sort the results. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--owner <value>` | no | A list of owner usernames to use to filter the results. |
| `--repository <value>` | no | The name of the repository to use to filter the results. |
| `--permission <value>` | no | The permission to use to filter the results. |
| `--last-used-before <value>` | no | Only show fine-grained personal access tokens used before the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--last-used-after <value>` | no | Only show fine-grained personal access tokens used after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--token-id <value>` | no | The ID of the token |

## `gthb api orgs personal-access-token-requests-repositories-list [options]`

- What: List repositories requested to be accessed by a fine-grained personal access token
- Call: `GET /orgs/{org}/personal-access-token-requests/{pat_request_id}/repositories`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--pat-request-id <value>` | yes | Unique identifier of the request for access via fine-grained personal access token. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs personal-access-tokens-list [options]`

- What: List fine-grained personal access tokens with access to organization resources
- Call: `GET /orgs/{org}/personal-access-tokens`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--sort <value>` | no | The property by which to sort the results. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--owner <value>` | no | A list of owner usernames to use to filter the results. |
| `--repository <value>` | no | The name of the repository to use to filter the results. |
| `--permission <value>` | no | The permission to use to filter the results. |
| `--last-used-before <value>` | no | Only show fine-grained personal access tokens used before the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--last-used-after <value>` | no | Only show fine-grained personal access tokens used after the given time. This is a timestamp in \[ISO 8601\](https://en.wikipedia.org/wiki/ISO\_8601) format: \`YYYY-MM-DDTHH:MM:SSZ\`. |
| `--token-id <value>` | no | The ID of the token |

## `gthb api orgs personal-access-tokens-repositories-list [options]`

- What: List repositories a fine-grained personal access token has access to
- Call: `GET /orgs/{org}/personal-access-tokens/{pat_id}/repositories`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--pat-id <value>` | yes | Unique identifier of the fine-grained personal access token. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api orgs properties-installations-list [options]`

- What: Get registered app installations for external custom properties
- Call: `GET /orgs/{org}/properties/installations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs properties-installations-schema-list [options]`

- What: Get all external custom properties for a GitHub App installation in an organization
- Call: `GET /orgs/{org}/properties/installations/schema`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs properties-schema-get [options]`

- What: Get a custom property for an organization
- Call: `GET /orgs/{org}/properties/schema/{custom_property_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--custom-property-name <value>` | yes | The custom property name |

## `gthb api orgs properties-schema-list [options]`

- What: Get all custom properties for an organization
- Call: `GET /orgs/{org}/properties/schema`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs properties-values-list [options]`

- What: List custom property values for organization repositories
- Call: `GET /orgs/{org}/properties/values`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--repository-query <value>` | no | Finds repositories in the organization with a query containing one or more search keywords and qualifiers. Qualifiers allow you to limit your search to specific areas of GitHub. The REST API supports the same qualifiers as the web interface for GitHub. To learn more about the format of the query, see \[Constructing a search query\](https://docs.github.com/rest/search/search#constructing-a-search-query). See "\[Searching for repositories\](https://docs.github.com/articles/searching-for-repositories/)" for a detailed list of qualifiers. |

## `gthb api orgs public-members-get [options]`

- What: Check public organization membership for a user
- Call: `GET /orgs/{org}/public_members/{username}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api orgs public-members-list [options]`

- What: List public organization members
- Call: `GET /orgs/{org}/public_members`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
