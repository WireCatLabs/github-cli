<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: actions, part 1

## Contents

- `enterprises-actions-cache-retention-limit-list`
- `enterprises-actions-cache-storage-limit-list`
- `organizations-actions-cache-retention-limit-list`
- `organizations-actions-cache-storage-limit-list`
- `orgs-actions-cache-usage-by-repository-list`
- `orgs-actions-cache-usage-list`
- `orgs-actions-hosted-runners-get`
- `orgs-actions-hosted-runners-images-custom-get`
- `orgs-actions-hosted-runners-images-custom-list`
- `orgs-actions-hosted-runners-images-custom-versions-get`
- `orgs-actions-hosted-runners-images-custom-versions-list`
- `orgs-actions-hosted-runners-images-github-owned-list`
- `orgs-actions-hosted-runners-images-partner-list`
- `orgs-actions-hosted-runners-limits-list`
- `orgs-actions-hosted-runners-list`
- `orgs-actions-hosted-runners-machine-sizes-list`
- `orgs-actions-hosted-runners-platforms-list`
- `orgs-actions-permissions-artifact-and-log-retention-list`
- `orgs-actions-permissions-fork-pr-contributor-approval-list`
- `orgs-actions-permissions-fork-pr-workflows-private-repos-list`
- `orgs-actions-permissions-list`
- `orgs-actions-permissions-repositories-list`
- `orgs-actions-permissions-selected-actions-list`
- `orgs-actions-permissions-self-hosted-runners-list`

## `gthb api actions enterprises-actions-cache-retention-limit-list [options]`

- What: Get GitHub Actions cache retention limit for an enterprise
- Call: `GET /enterprises/{enterprise}/actions/cache/retention-limit`, effect: read

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |

## `gthb api actions enterprises-actions-cache-storage-limit-list [options]`

- What: Get GitHub Actions cache storage limit for an enterprise
- Call: `GET /enterprises/{enterprise}/actions/cache/storage-limit`, effect: read

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |

## `gthb api actions organizations-actions-cache-retention-limit-list [options]`

- What: Get GitHub Actions cache retention limit for an organization
- Call: `GET /organizations/{org}/actions/cache/retention-limit`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions organizations-actions-cache-storage-limit-list [options]`

- What: Get GitHub Actions cache storage limit for an organization
- Call: `GET /organizations/{org}/actions/cache/storage-limit`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-cache-usage-by-repository-list [options]`

- What: List repositories with GitHub Actions cache usage for an organization
- Call: `GET /orgs/{org}/actions/cache/usage-by-repository`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repository_cache_usages`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions orgs-actions-cache-usage-list [options]`

- What: Get GitHub Actions cache usage for an organization
- Call: `GET /orgs/{org}/actions/cache/usage`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-hosted-runners-get [options]`

- What: Get a GitHub-hosted runner for an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/{hosted_runner_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--hosted-runner-id <value>` | yes | Unique identifier of the GitHub-hosted runner. |

## `gthb api actions orgs-actions-hosted-runners-images-custom-get [options]`

- What: Get a custom image definition for GitHub Actions Hosted Runners
- Call: `GET /orgs/{org}/actions/hosted-runners/images/custom/{image_definition_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--image-definition-id <value>` | yes | Image definition ID of custom image |

## `gthb api actions orgs-actions-hosted-runners-images-custom-list [options]`

- What: List custom images for an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/images/custom`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-hosted-runners-images-custom-versions-get [options]`

- What: Get an image version of a custom image for GitHub Actions Hosted Runners
- Call: `GET /orgs/{org}/actions/hosted-runners/images/custom/{image_definition_id}/versions/{version}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--image-definition-id <value>` | yes | Image definition ID of custom image |
| `--version-name <value>` | yes | Version of a custom image |

## `gthb api actions orgs-actions-hosted-runners-images-custom-versions-list [options]`

- What: List image versions of a custom image for an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/images/custom/{image_definition_id}/versions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--image-definition-id <value>` | yes | Image definition ID of custom image |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-hosted-runners-images-github-owned-list [options]`

- What: Get GitHub-owned images for GitHub-hosted runners in an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/images/github-owned`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-hosted-runners-images-partner-list [options]`

- What: Get partner images for GitHub-hosted runners in an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/images/partner`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-hosted-runners-limits-list [options]`

- What: Get limits on GitHub-hosted runners for an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/limits`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-hosted-runners-list [options]`

- What: List GitHub-hosted runners for an organization
- Call: `GET /orgs/{org}/actions/hosted-runners`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `runners`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions orgs-actions-hosted-runners-machine-sizes-list [options]`

- What: Get GitHub-hosted runners machine specs for an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/machine-sizes`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-hosted-runners-platforms-list [options]`

- What: Get platforms for GitHub-hosted runners in an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/platforms`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-permissions-artifact-and-log-retention-list [options]`

- What: Get artifact and log retention settings for an organization
- Call: `GET /orgs/{org}/actions/permissions/artifact-and-log-retention`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-permissions-fork-pr-contributor-approval-list [options]`

- What: Get fork PR contributor approval permissions for an organization
- Call: `GET /orgs/{org}/actions/permissions/fork-pr-contributor-approval`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-permissions-fork-pr-workflows-private-repos-list [options]`

- What: Get private repo fork PR workflow settings for an organization
- Call: `GET /orgs/{org}/actions/permissions/fork-pr-workflows-private-repos`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-permissions-list [options]`

- What: Get GitHub Actions permissions for an organization
- Call: `GET /orgs/{org}/actions/permissions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-permissions-repositories-list [options]`

- What: List selected repositories enabled for GitHub Actions in an organization
- Call: `GET /orgs/{org}/actions/permissions/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api actions orgs-actions-permissions-selected-actions-list [options]`

- What: Get allowed actions and reusable workflows for an organization
- Call: `GET /orgs/{org}/actions/permissions/selected-actions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api actions orgs-actions-permissions-self-hosted-runners-list [options]`

- What: Get self-hosted runners settings for an organization
- Call: `GET /orgs/{org}/actions/permissions/self-hosted-runners`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
