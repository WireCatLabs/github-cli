<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: copilot

## Contents

- `enterprises-copilot-metrics-reports-enterprise-1-day-list`
- `enterprises-copilot-metrics-reports-enterprise-28-day-latest-list`
- `enterprises-copilot-metrics-reports-repos-1-day-list`
- `enterprises-copilot-metrics-reports-user-teams-1-day-list`
- `enterprises-copilot-metrics-reports-users-1-day-list`
- `enterprises-copilot-metrics-reports-users-28-day-latest-list`
- `enterprises-copilot-policies-code-review-list`
- `orgs-copilot-billing-list`
- `orgs-copilot-billing-seats-list`
- `orgs-copilot-code-review-runner-list`
- `orgs-copilot-code-review-settings-list`
- `orgs-copilot-coding-agent-permissions-list`
- `orgs-copilot-coding-agent-permissions-repositories-list`
- `orgs-copilot-content-exclusion-list`
- `orgs-copilot-metrics-reports-organization-1-day-list`
- `orgs-copilot-metrics-reports-organization-28-day-latest-list`
- `orgs-copilot-metrics-reports-repos-1-day-list`
- `orgs-copilot-metrics-reports-user-teams-1-day-list`
- `orgs-copilot-metrics-reports-users-1-day-list`
- `orgs-copilot-metrics-reports-users-28-day-latest-list`
- `orgs-copilot-policies-code-review-list`
- `orgs-members-copilot-list`
- `orgs-teams-copilot-customizations-list`
- `repos-copilot-cloud-agent-configuration-list`
- `repos-copilot-code-review-settings-list`

## `gthb api enterprises-copilot-metrics-reports-enterprise-1-day-list [options]`

- What: Get Copilot enterprise usage metrics for a specific day
- Call: `GET /enterprises/{enterprise}/copilot/metrics/reports/enterprise-1-day`, effect: read

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |
| `--day <value>` | yes | The day to request data for, in \`YYYY-MM-DD\` format. |

## `gthb api enterprises-copilot-metrics-reports-enterprise-28-day-latest-list [options]`

- What: Get Copilot enterprise usage metrics
- Call: `GET /enterprises/{enterprise}/copilot/metrics/reports/enterprise-28-day/latest`, effect: read

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |

## `gthb api enterprises-copilot-metrics-reports-repos-1-day-list [options]`

- What: Get Copilot enterprise repository report for a specific day
- Call: `GET /enterprises/{enterprise}/copilot/metrics/reports/repos-1-day`, effect: read

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |
| `--day <value>` | yes | The day to request data for, in \`YYYY-MM-DD\` format. |

## `gthb api enterprises-copilot-metrics-reports-user-teams-1-day-list [options]`

- What: Get Copilot enterprise user-teams report for a specific day
- Call: `GET /enterprises/{enterprise}/copilot/metrics/reports/user-teams-1-day`, effect: read

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |
| `--day <value>` | yes | The day to request data for, in \`YYYY-MM-DD\` format. |

## `gthb api enterprises-copilot-metrics-reports-users-1-day-list [options]`

- What: Get Copilot users usage metrics for a specific day
- Call: `GET /enterprises/{enterprise}/copilot/metrics/reports/users-1-day`, effect: read

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |
| `--day <value>` | yes | The day to request data for, in \`YYYY-MM-DD\` format. |

## `gthb api enterprises-copilot-metrics-reports-users-28-day-latest-list [options]`

- What: Get Copilot users usage metrics
- Call: `GET /enterprises/{enterprise}/copilot/metrics/reports/users-28-day/latest`, effect: read

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |

## `gthb api enterprises-copilot-policies-code-review-list [options]`

- What: Get the Copilot code review policy for an enterprise
- Call: `GET /enterprises/{enterprise}/copilot/policies/code-review`, effect: read

| Flag | Required | What |
|---|---|---|
| `--enterprise <value>` | yes | The slug version of the enterprise name. |

## `gthb api orgs-copilot-billing-list [options]`

- What: Get Copilot seat information and settings for an organization
- Call: `GET /orgs/{org}/copilot/billing`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-copilot-billing-seats-list [options]`

- What: List all Copilot seat assignments for an organization
- Call: `GET /orgs/{org}/copilot/billing/seats`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `seats`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-copilot-code-review-runner-list [options]`

- What: Get the Copilot code review runner configuration for an organization
- Call: `GET /orgs/{org}/copilot/code-review/runner`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-copilot-code-review-settings-list [options]`

- What: Get Copilot code review settings for an organization
- Call: `GET /orgs/{org}/copilot/code-review/settings`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-copilot-coding-agent-permissions-list [options]`

- What: Get Copilot cloud agent permissions for an organization
- Call: `GET /orgs/{org}/copilot/coding-agent/permissions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-copilot-coding-agent-permissions-repositories-list [options]`

- What: List repositories enabled for Copilot cloud agent in an organization
- Call: `GET /orgs/{org}/copilot/coding-agent/permissions/repositories`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `repositories`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api orgs-copilot-content-exclusion-list [options]`

- What: Get Copilot content exclusion rules for an organization
- Call: `GET /orgs/{org}/copilot/content_exclusion`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-copilot-metrics-reports-organization-1-day-list [options]`

- What: Get Copilot organization usage metrics for a specific day
- Call: `GET /orgs/{org}/copilot/metrics/reports/organization-1-day`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--day <value>` | yes | The day to request data for, in \`YYYY-MM-DD\` format. |

## `gthb api orgs-copilot-metrics-reports-organization-28-day-latest-list [options]`

- What: Get Copilot organization usage metrics
- Call: `GET /orgs/{org}/copilot/metrics/reports/organization-28-day/latest`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-copilot-metrics-reports-repos-1-day-list [options]`

- What: Get Copilot organization repository report for a specific day
- Call: `GET /orgs/{org}/copilot/metrics/reports/repos-1-day`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--day <value>` | yes | The day to request data for, in \`YYYY-MM-DD\` format. |

## `gthb api orgs-copilot-metrics-reports-user-teams-1-day-list [options]`

- What: Get Copilot organization user-teams report for a specific day
- Call: `GET /orgs/{org}/copilot/metrics/reports/user-teams-1-day`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--day <value>` | yes | The day to request data for, in \`YYYY-MM-DD\` format. |

## `gthb api orgs-copilot-metrics-reports-users-1-day-list [options]`

- What: Get Copilot organization users usage metrics for a specific day
- Call: `GET /orgs/{org}/copilot/metrics/reports/users-1-day`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--day <value>` | yes | The day to request data for, in \`YYYY-MM-DD\` format. |

## `gthb api orgs-copilot-metrics-reports-users-28-day-latest-list [options]`

- What: Get Copilot organization users usage metrics
- Call: `GET /orgs/{org}/copilot/metrics/reports/users-28-day/latest`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-copilot-policies-code-review-list [options]`

- What: Get the Copilot code review policy for an organization
- Call: `GET /orgs/{org}/copilot/policies/code-review`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-members-copilot-list [options]`

- What: Get Copilot seat assignment details for a user
- Call: `GET /orgs/{org}/members/{username}/copilot`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api orgs-teams-copilot-customizations-list [options]`

- What: Get Copilot customizations for a team
- Call: `GET /orgs/{org}/teams/{team_slug}/copilot/customizations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--team-slug <value>` | yes | The slug of the team name. |

## `gthb api repos-copilot-cloud-agent-configuration-list [options]`

- What: Get Copilot cloud agent configuration for a repository
- Call: `GET /repos/{owner}/{repo}/copilot/cloud-agent/configuration`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-copilot-code-review-settings-list [options]`

- What: Get Copilot code review settings for a repository
- Call: `GET /repos/{owner}/{repo}/copilot/code-review/settings`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
