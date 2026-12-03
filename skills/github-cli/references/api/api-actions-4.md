<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: actions, part 4

## Contents

- `repos-actions-permissions-fork-pr-contributor-approval-list`
- `repos-actions-permissions-fork-pr-workflows-private-repos-list`
- `repos-actions-permissions-list`
- `repos-actions-permissions-selected-actions-list`
- `repos-actions-permissions-workflow-list`
- `repos-actions-policies-get`
- `repos-actions-policies-list`
- `repos-actions-runners-deprecations-get`
- `repos-actions-runners-downloads-list`
- `repos-actions-runners-get`
- `repos-actions-runners-labels-list`
- `repos-actions-runners-list`
- `repos-actions-runs-approvals-list`
- `repos-actions-runs-artifacts-list`
- `repos-actions-runs-attempts-get`
- `repos-actions-runs-attempts-jobs-list`

## `gthb api actions repos-actions-permissions-fork-pr-contributor-approval-list [options]`

- What: Get fork PR contributor approval permissions for a repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions/fork-pr-contributor-approval`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api actions repos-actions-permissions-fork-pr-workflows-private-repos-list [options]`

- What: Get private repo fork PR workflow settings for a repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions/fork-pr-workflows-private-repos`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api actions repos-actions-permissions-list [options]`

- What: Get GitHub Actions permissions for a repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api actions repos-actions-permissions-selected-actions-list [options]`

- What: Get allowed actions and reusable workflows for a repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions/selected-actions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api actions repos-actions-permissions-workflow-list [options]`

- What: Get default workflow permissions for a repository
- Call: `GET /repos/{owner}/{repo}/actions/permissions/workflow`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api actions repos-actions-policies-get [options]`

- What: Get a repository Actions policy
- Call: `GET /repos/{owner}/{repo}/actions/policies/{policy_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--policy-id <value>` | yes | The ID of the policy. |

## `gthb api actions repos-actions-policies-list [options]`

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

## `gthb api actions repos-actions-runners-deprecations-get [options]`

- What: Get runner version end-of-life schedule for a repository
- Call: `GET /repos/{owner}/{repo}/actions/runners/deprecations/{version}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--version-name <value>` | yes | The runner version to look up. |

## `gthb api actions repos-actions-runners-downloads-list [options]`

- What: List runner applications for a repository
- Call: `GET /repos/{owner}/{repo}/actions/runners/downloads`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api actions repos-actions-runners-get [options]`

- What: Get a self-hosted runner for a repository
- Call: `GET /repos/{owner}/{repo}/actions/runners/{runner_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--runner-id <value>` | yes | Unique identifier of the self-hosted runner. |

## `gthb api actions repos-actions-runners-labels-list [options]`

- What: List labels for a self-hosted runner for a repository
- Call: `GET /repos/{owner}/{repo}/actions/runners/{runner_id}/labels`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--runner-id <value>` | yes | Unique identifier of the self-hosted runner. |

## `gthb api actions repos-actions-runners-list [options]`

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

## `gthb api actions repos-actions-runs-approvals-list [options]`

- What: Get the review history for a workflow run
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/approvals`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |

## `gthb api actions repos-actions-runs-artifacts-list [options]`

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

## `gthb api actions repos-actions-runs-attempts-get [options]`

- What: Get a workflow run attempt
- Call: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/attempts/{attempt_number}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--run-id <value>` | yes | The unique identifier of the workflow run. |
| `--attempt-number <value>` | yes | The attempt number of the workflow run. |
| `--exclude-pull-requests <value>` | no | If \`true\` pull requests are omitted from the response (empty array). |

## `gthb api actions repos-actions-runs-attempts-jobs-list [options]`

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
