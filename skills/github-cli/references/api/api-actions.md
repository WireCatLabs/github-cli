<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub v3 REST API: actions

## `gthb api enterprises-actions-cache-retention-limit-list [options]`

- What: Get GitHub Actions cache retention limit for an enterprise
- Call: `GET /enterprises/{enterprise}/actions/cache/retention-limit`, effect: read

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |

## `gthb api enterprises-actions-cache-storage-limit-list [options]`

- What: Get GitHub Actions cache storage limit for an enterprise
- Call: `GET /enterprises/{enterprise}/actions/cache/storage-limit`, effect: read

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |

## `gthb api organizations-actions-cache-retention-limit-list [options]`

- What: Get GitHub Actions cache retention limit for an organization
- Call: `GET /organizations/{org}/actions/cache/retention-limit`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api organizations-actions-cache-storage-limit-list [options]`

- What: Get GitHub Actions cache storage limit for an organization
- Call: `GET /organizations/{org}/actions/cache/storage-limit`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-cache-usage-by-repository-list [options]`

- What: List repositories with GitHub Actions cache usage for an organization
- Call: `GET /orgs/{org}/actions/cache/usage-by-repository`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repository_cache_usages`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-cache-usage-list [options]`

- What: Get GitHub Actions cache usage for an organization
- Call: `GET /orgs/{org}/actions/cache/usage`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-hosted-runners-get [options]`

- What: Get a GitHub-hosted runner for an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/{hosted_runner_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--hosted-runner-id <value>` | yes | Unique identifier of the GitHub-hosted runner. |

## `gthb api orgs-actions-hosted-runners-images-custom-get [options]`

- What: Get a custom image definition for GitHub Actions Hosted Runners
- Call: `GET /orgs/{org}/actions/hosted-runners/images/custom/{image_definition_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--image-definition-id <value>` | yes | Image definition ID of custom image |

## `gthb api orgs-actions-hosted-runners-images-custom-list [options]`

- What: List custom images for an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/images/custom`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-hosted-runners-images-custom-versions-get [options]`

- What: Get an image version of a custom image for GitHub Actions Hosted Runners
- Call: `GET /orgs/{org}/actions/hosted-runners/images/custom/{image_definition_id}/versions/{version}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--image-definition-id <value>` | yes | Image definition ID of custom image |
| `--version <value>` | yes | Version of a custom image |

## `gthb api orgs-actions-hosted-runners-images-custom-versions-list [options]`

- What: List image versions of a custom image for an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/images/custom/{image_definition_id}/versions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--image-definition-id <value>` | yes | Image definition ID of custom image |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-hosted-runners-images-github-owned-list [options]`

- What: Get GitHub-owned images for GitHub-hosted runners in an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/images/github-owned`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-hosted-runners-images-partner-list [options]`

- What: Get partner images for GitHub-hosted runners in an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/images/partner`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-hosted-runners-limits-list [options]`

- What: Get limits on GitHub-hosted runners for an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/limits`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-hosted-runners-list [options]`

- What: List GitHub-hosted runners for an organization
- Call: `GET /orgs/{org}/actions/hosted-runners`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `runners`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-hosted-runners-machine-sizes-list [options]`

- What: Get GitHub-hosted runners machine specs for an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/machine-sizes`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-hosted-runners-platforms-list [options]`

- What: Get platforms for GitHub-hosted runners in an organization
- Call: `GET /orgs/{org}/actions/hosted-runners/platforms`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-permissions-artifact-and-log-retention-list [options]`

- What: Get artifact and log retention settings for an organization
- Call: `GET /orgs/{org}/actions/permissions/artifact-and-log-retention`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-permissions-fork-pr-contributor-approval-list [options]`

- What: Get fork PR contributor approval permissions for an organization
- Call: `GET /orgs/{org}/actions/permissions/fork-pr-contributor-approval`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-permissions-fork-pr-workflows-private-repos-list [options]`

- What: Get private repo fork PR workflow settings for an organization
- Call: `GET /orgs/{org}/actions/permissions/fork-pr-workflows-private-repos`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-permissions-list [options]`

- What: Get GitHub Actions permissions for an organization
- Call: `GET /orgs/{org}/actions/permissions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-permissions-repositories-list [options]`

- What: List selected repositories enabled for GitHub Actions in an organization
- Call: `GET /orgs/{org}/actions/permissions/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-permissions-selected-actions-list [options]`

- What: Get allowed actions and reusable workflows for an organization
- Call: `GET /orgs/{org}/actions/permissions/selected-actions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-permissions-self-hosted-runners-list [options]`

- What: Get self-hosted runners settings for an organization
- Call: `GET /orgs/{org}/actions/permissions/self-hosted-runners`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-permissions-self-hosted-runners-repositories-list [options]`

- What: List repositories allowed to use self-hosted runners in an organization
- Call: `GET /orgs/{org}/actions/permissions/self-hosted-runners/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-permissions-workflow-list [options]`

- What: Get default workflow permissions for an organization
- Call: `GET /orgs/{org}/actions/permissions/workflow`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-policies-get [options]`

- What: Get an organization Actions policy
- Call: `GET /orgs/{org}/actions/policies/{policy_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--policy-id <value>` | yes | The ID of the policy. |

## `gthb api orgs-actions-policies-list [options]`

- What: List organization Actions policies
- Call: `GET /orgs/{org}/actions/policies`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `policies`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--has-parents <value>` | no | Include policies configured at higher levels that apply to this organization |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-runner-groups-get [options]`

- What: Get a self-hosted runner group for an organization
- Call: `GET /orgs/{org}/actions/runner-groups/{runner_group_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--runner-group-id <value>` | yes | Unique identifier of the self-hosted runner group. |

## `gthb api orgs-actions-runner-groups-hosted-runners-list [options]`

- What: List GitHub-hosted runners in a group for an organization
- Call: `GET /orgs/{org}/actions/runner-groups/{runner_group_id}/hosted-runners`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `runners`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--runner-group-id <value>` | yes | Unique identifier of the self-hosted runner group. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-runner-groups-list [options]`

- What: List self-hosted runner groups for an organization
- Call: `GET /orgs/{org}/actions/runner-groups`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `runner_groups`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--visible-to-repository <value>` | no | Only return runner groups that are allowed to be used by this repository. |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-runner-groups-repositories-list [options]`

- What: List repository access to a self-hosted runner group in an organization
- Call: `GET /orgs/{org}/actions/runner-groups/{runner_group_id}/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--runner-group-id <value>` | yes | Unique identifier of the self-hosted runner group. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-runner-groups-runners-list [options]`

- What: List self-hosted runners in a group for an organization
- Call: `GET /orgs/{org}/actions/runner-groups/{runner_group_id}/runners`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `runners`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--runner-group-id <value>` | yes | Unique identifier of the self-hosted runner group. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-runners-deprecations-get [options]`

- What: Get runner version end-of-life schedule for an organization
- Call: `GET /orgs/{org}/actions/runners/deprecations/{version}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--version <value>` | yes | The runner version to look up. |

## `gthb api orgs-actions-runners-downloads-list [options]`

- What: List runner applications for an organization
- Call: `GET /orgs/{org}/actions/runners/downloads`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-runners-get [options]`

- What: Get a self-hosted runner for an organization
- Call: `GET /orgs/{org}/actions/runners/{runner_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--runner-id <value>` | yes | Unique identifier of the self-hosted runner. |

## `gthb api orgs-actions-runners-labels-list [options]`

- What: List labels for a self-hosted runner for an organization
- Call: `GET /orgs/{org}/actions/runners/{runner_id}/labels`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--runner-id <value>` | yes | Unique identifier of the self-hosted runner. |

## `gthb api orgs-actions-runners-list [options]`

- What: List self-hosted runners for an organization
- Call: `GET /orgs/{org}/actions/runners`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `runners`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--name <value>` | no | The name of a self-hosted runner. |
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-secrets-get [options]`

- What: Get an organization secret
- Call: `GET /orgs/{org}/actions/secrets/{secret_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--secret-name <value>` | yes | The name of the secret. |

## `gthb api orgs-actions-secrets-list [options]`

- What: List organization secrets
- Call: `GET /orgs/{org}/actions/secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-secrets-public-key-list [options]`

- What: Get an organization public key
- Call: `GET /orgs/{org}/actions/secrets/public-key`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-actions-secrets-repositories-list [options]`

- What: List selected repositories for an organization secret
- Call: `GET /orgs/{org}/actions/secrets/{secret_name}/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--secret-name <value>` | yes | The name of the secret. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-variables-get [options]`

- What: Get an organization variable
- Call: `GET /orgs/{org}/actions/variables/{name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--name <value>` | yes | The name of the variable. |

## `gthb api orgs-actions-variables-list [options]`

- What: List organization variables
- Call: `GET /orgs/{org}/actions/variables`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `variables`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 30). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-actions-variables-repositories-list [options]`

- What: List selected repositories for an organization variable
- Call: `GET /orgs/{org}/actions/variables/{name}/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--name <value>` | yes | The name of the variable. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-artifacts-get [options]`

- What: Download an artifact
- Call: `GET /repos/{owner}/{repo}/actions/artifacts/{artifact_id}/{archive_format}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--artifact-id <value>` | yes | The unique identifier of the artifact. |
| `--archive-format <value>` | yes | archive\_format |

## `gthb api repos-actions-artifacts-list [options]`

- What: List artifacts for a repository
- Call: `GET /repos/{owner}/{repo}/actions/artifacts`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `artifacts`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--name <value>` | no | The name field of an artifact. When specified, only artifacts with this name will be returned. |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-artifacts-list-artifact-id [options]`

- What: Get an artifact
- Call: `GET /repos/{owner}/{repo}/actions/artifacts/{artifact_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--artifact-id <value>` | yes | The unique identifier of the artifact. |

## `gthb api repos-actions-cache-retention-limit-list [options]`

- What: Get GitHub Actions cache retention limit for a repository
- Call: `GET /repos/{owner}/{repo}/actions/cache/retention-limit`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-cache-storage-limit-list [options]`

- What: Get GitHub Actions cache storage limit for a repository
- Call: `GET /repos/{owner}/{repo}/actions/cache/storage-limit`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-cache-usage-list [options]`

- What: Get GitHub Actions cache usage for a repository
- Call: `GET /repos/{owner}/{repo}/actions/cache/usage`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-caches-list [options]`

- What: List GitHub Actions caches for a repository
- Call: `GET /repos/{owner}/{repo}/actions/caches`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `actions_caches`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--ref <value>` | no | The full Git reference for narrowing down the cache. The \`ref\` for a branch should be formatted as \`refs/heads/&lt;branch name&gt;\`. To reference a pull request use \`refs/pull/&lt;number&gt;/merge\`. |
| `--key <value>` | no | An explicit key or prefix for identifying the cache |
| `--sort <value>` | no | The property to sort the results by. \`created\_at\` means when the cache was created. \`last\_accessed\_at\` means when the cache was last accessed. \`size\_in\_bytes\` is the size of the cache in bytes. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-concurrency-groups-get [options]`

- What: Get a concurrency group for a repository
- Call: `GET /repos/{owner}/{repo}/actions/concurrency_groups/{concurrency_group_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--concurrency-group-name <value>` | yes | The name of the concurrency group. |
| `--ahead-of-run <value>` | no | Filter to items ahead of this workflow run ID in the queue, plus the run itself. |
| `--ahead-of-job <value>` | no | Filter to items ahead of this job ID in the queue, plus the job itself. |

## `gthb api repos-actions-concurrency-groups-list [options]`

- What: List concurrency groups for a repository
- Call: `GET /repos/{owner}/{repo}/actions/concurrency_groups`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-actions-jobs-get [options]`

- What: Get a job for a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/jobs/{job_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--job-id <value>` | yes | The unique identifier of the job. |

## `gthb api repos-actions-jobs-logs-list [options]`

- What: Download job logs for a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/jobs/{job_id}/logs`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--job-id <value>` | yes | The unique identifier of the job. |

## `gthb api repos-actions-jobs-steps-logs-list [options]`

- What: Download step logs for a workflow run job
- Call: `GET /repos/{owner}/{repo}/actions/jobs/{job_id}/steps/{step_number}/logs`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--job-id <value>` | yes | The unique identifier of the job. |
| `--step-number <value>` | yes | The number assigned to the step, as shown in the \`number\` field of the workflow job's \`steps\` array. |

## `gthb api repos-actions-oidc-customization-sub-list [options]`

- What: Get the customization template for an OIDC subject claim for a repository
- Call: `GET /repos/{owner}/{repo}/actions/oidc/customization/sub`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-organization-secrets-list [options]`

- What: List repository organization secrets
- Call: `GET /repos/{owner}/{repo}/actions/organization-secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-organization-variables-list [options]`

- What: List repository organization variables
- Call: `GET /repos/{owner}/{repo}/actions/organization-variables`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `variables`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 30). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-permissions-access-list [options]`

- What: Get the level of access for workflows outside of the repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions/access`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-permissions-artifact-and-log-retention-list [options]`

- What: Get artifact and log retention settings for a repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions/artifact-and-log-retention`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-permissions-fork-pr-contributor-approval-list [options]`

- What: Get fork PR contributor approval permissions for a repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions/fork-pr-contributor-approval`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-permissions-fork-pr-workflows-private-repos-list [options]`

- What: Get private repo fork PR workflow settings for a repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions/fork-pr-workflows-private-repos`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-permissions-list [options]`

- What: Get GitHub Actions permissions for a repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-permissions-selected-actions-list [options]`

- What: Get allowed actions and reusable workflows for a repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions/selected-actions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-permissions-workflow-list [options]`

- What: Get default workflow permissions for a repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions/workflow`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-policies-get [options]`

- What: Get a repository Actions policy
- Call: `GET /repos/{owner}/{repo}/actions/policies/{policy_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--policy-id <value>` | yes | The ID of the policy. |

## `gthb api repos-actions-policies-list [options]`

- What: List repository Actions policies
- Call: `GET /repos/{owner}/{repo}/actions/policies`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `policies`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--has-parents <value>` | no | Include policies configured at higher levels that apply to this repository |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-runners-deprecations-get [options]`

- What: Get runner version end-of-life schedule for a repository
- Call: `GET /repos/{owner}/{repo}/actions/runners/deprecations/{version}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--version <value>` | yes | The runner version to look up. |

## `gthb api repos-actions-runners-downloads-list [options]`

- What: List runner applications for a repository
- Call: `GET /repos/{owner}/{repo}/actions/runners/downloads`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-runners-get [options]`

- What: Get a self-hosted runner for a repository
- Call: `GET /repos/{owner}/{repo}/actions/runners/{runner_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--runner-id <value>` | yes | Unique identifier of the self-hosted runner. |

## `gthb api repos-actions-runners-labels-list [options]`

- What: List labels for a self-hosted runner for a repository
- Call: `GET /repos/{owner}/{repo}/actions/runners/{runner_id}/labels`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--runner-id <value>` | yes | Unique identifier of the self-hosted runner. |

## `gthb api repos-actions-runners-list [options]`

- What: List self-hosted runners for a repository
- Call: `GET /repos/{owner}/{repo}/actions/runners`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `runners`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--name <value>` | no | The name of a self-hosted runner. |
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-runs-approvals-list [options]`

- What: Get the review history for a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/approvals`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |

## `gthb api repos-actions-runs-artifacts-list [options]`

- What: List workflow run artifacts
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/artifacts`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `artifacts`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--name <value>` | no | The name field of an artifact. When specified, only artifacts with this name will be returned. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-runs-attempts-get [options]`

- What: Get a workflow run attempt
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/attempts/{attempt_number}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |
| `--attempt-number <value>` | yes | The attempt number of the workflow run. |
| `--exclude-pull-requests <value>` | no | If \`true\` pull requests are omitted from the response (empty array). |

## `gthb api repos-actions-runs-attempts-jobs-list [options]`

- What: List jobs for a workflow run attempt
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/attempts/{attempt_number}/jobs`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `jobs`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |
| `--attempt-number <value>` | yes | The attempt number of the workflow run. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-runs-attempts-logs-list [options]`

- What: Download workflow run attempt logs
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/attempts/{attempt_number}/logs`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |
| `--attempt-number <value>` | yes | The attempt number of the workflow run. |

## `gthb api repos-actions-runs-concurrency-groups-list [options]`

- What: List concurrency groups for a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/concurrency_groups`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-actions-runs-get [options]`

- What: Get a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |
| `--exclude-pull-requests <value>` | no | If \`true\` pull requests are omitted from the response (empty array). |

## `gthb api repos-actions-runs-jobs-list [options]`

- What: List jobs for a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/jobs`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `jobs`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |
| `--filter <value>` | no | Filters jobs by their \`completed\_at\` timestamp. \`latest\` returns jobs from the most recent execution of the workflow run. \`all\` returns all jobs for a workflow run, including from old executions of the workflow run. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-runs-list [options]`

- What: List workflow runs for a repository
- Call: `GET /repos/{owner}/{repo}/actions/runs`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `workflow_runs`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--actor <value>` | no | Returns someone's workflow runs. Use the login for the user who created the \`push\` associated with the check suite or workflow run. |
| `--branch <value>` | no | Returns workflow runs associated with a branch. Use the name of the branch of the \`push\`. |
| `--event <value>` | no | Returns workflow run triggered by the event you specify. For example, \`push\`, \`pull\_request\` or \`issue\`. For more information, see "\[Events that trigger workflows\](https://docs.github.com/actions/automating-your-workflow-with-github-actions/events-that-trigger-workflows)." |
| `--status <value>` | no | Returns workflow runs with the check run \`status\` or \`conclusion\` that you specify. For example, a conclusion can be \`success\` or a status can be \`in\_progress\`. Only GitHub Actions can set a status of \`waiting\`, \`pending\`, or \`requested\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--created <value>` | no | Returns workflow runs created within the given date-time range. For more information on the syntax, see "\[Understanding the search syntax\](https://docs.github.com/search-github/getting-started-with-searching-on-github/understanding-the-search-syntax#query-for-dates)." |
| `--exclude-pull-requests <value>` | no | If \`true\` pull requests are omitted from the response (empty array). |
| `--check-suite-id <value>` | no | Returns workflow runs with the \`check\_suite\_id\` that you specify. |
| `--head-sha <value>` | no | Only returns workflow runs that are associated with the specified \`head\_sha\`. |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-runs-logs-list [options]`

- What: Download workflow run logs
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/logs`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |

## `gthb api repos-actions-runs-pending-deployments-list [options]`

- What: Get pending deployments for a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/pending_deployments`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |

## `gthb api repos-actions-runs-timing-list [options]`

- What: Get workflow run usage
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/timing`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |

## `gthb api repos-actions-secrets-get [options]`

- What: Get a repository secret
- Call: `GET /repos/{owner}/{repo}/actions/secrets/{secret_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--secret-name <value>` | yes | The name of the secret. |

## `gthb api repos-actions-secrets-list [options]`

- What: List repository secrets
- Call: `GET /repos/{owner}/{repo}/actions/secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-secrets-public-key-list [options]`

- What: Get a repository public key
- Call: `GET /repos/{owner}/{repo}/actions/secrets/public-key`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-actions-variables-get [options]`

- What: Get a repository variable
- Call: `GET /repos/{owner}/{repo}/actions/variables/{name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--name <value>` | yes | The name of the variable. |

## `gthb api repos-actions-variables-list [options]`

- What: List repository variables
- Call: `GET /repos/{owner}/{repo}/actions/variables`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `variables`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 30). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-workflows-get [options]`

- What: Get a workflow
- Call: `GET /repos/{owner}/{repo}/actions/workflows/{workflow_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--workflow-id <value>` | yes | The ID of the workflow. You can also pass the workflow file name as a string. |

## `gthb api repos-actions-workflows-list [options]`

- What: List repository workflows
- Call: `GET /repos/{owner}/{repo}/actions/workflows`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `workflows`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-workflows-runs-list [options]`

- What: List workflow runs for a workflow
- Call: `GET /repos/{owner}/{repo}/actions/workflows/{workflow_id}/runs`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `workflow_runs`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--workflow-id <value>` | yes | The ID of the workflow. You can also pass the workflow file name as a string. |
| `--actor <value>` | no | Returns someone's workflow runs. Use the login for the user who created the \`push\` associated with the check suite or workflow run. |
| `--branch <value>` | no | Returns workflow runs associated with a branch. Use the name of the branch of the \`push\`. |
| `--event <value>` | no | Returns workflow run triggered by the event you specify. For example, \`push\`, \`pull\_request\` or \`issue\`. For more information, see "\[Events that trigger workflows\](https://docs.github.com/actions/automating-your-workflow-with-github-actions/events-that-trigger-workflows)." |
| `--status <value>` | no | Returns workflow runs with the check run \`status\` or \`conclusion\` that you specify. For example, a conclusion can be \`success\` or a status can be \`in\_progress\`. Only GitHub Actions can set a status of \`waiting\`, \`pending\`, or \`requested\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--created <value>` | no | Returns workflow runs created within the given date-time range. For more information on the syntax, see "\[Understanding the search syntax\](https://docs.github.com/search-github/getting-started-with-searching-on-github/understanding-the-search-syntax#query-for-dates)." |
| `--exclude-pull-requests <value>` | no | If \`true\` pull requests are omitted from the response (empty array). |
| `--check-suite-id <value>` | no | Returns workflow runs with the \`check\_suite\_id\` that you specify. |
| `--head-sha <value>` | no | Only returns workflow runs that are associated with the specified \`head\_sha\`. |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-actions-workflows-timing-list [options]`

- What: Get workflow usage
- Call: `GET /repos/{owner}/{repo}/actions/workflows/{workflow_id}/timing`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--workflow-id <value>` | yes | The ID of the workflow. You can also pass the workflow file name as a string. |

## `gthb api repos-environments-secrets-get [options]`

- What: Get an environment secret
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/secrets/{secret_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--secret-name <value>` | yes | The name of the secret. |

## `gthb api repos-environments-secrets-list [options]`

- What: List environment secrets
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/secrets`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `secrets`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-environments-secrets-public-key-list [options]`

- What: Get an environment public key
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/secrets/public-key`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |

## `gthb api repos-environments-variables-get [options]`

- What: Get an environment variable
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/variables/{name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--name <value>` | yes | The name of the variable. |

## `gthb api repos-environments-variables-list [options]`

- What: List environment variables
- Call: `GET /repos/{owner}/{repo}/environments/{environment_name}/variables`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `variables`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--environment-name <value>` | yes | The name of the environment. The name must be URL encoded. For example, any slashes in the name must be replaced with \`%2F\`. |
| `--per-page <value>` | no | The number of results per page (max 30). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |
