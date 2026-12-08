<!--
GENERATED. DO NOT EDIT.
Source: spec/gthb/, checked against provenance.json
Run: pnpm generate
-->

# API coverage

674 operations from openapi 1.1.4.

| Operation | Call | Command | Effect | Request source | Status | Summary |
|---|---|---|---|---|---|---|
| `meta/root` | `GET /` | `gthb <profile> api meta root` | read | — | generated | GitHub API Root |
| `security-advisories/list-global-advisories` | `GET /advisories` | `gthb <profile> api security-advisories list-global-advisories` | read | — | generated | List global security advisories |
| `security-advisories/get-global-advisory` | `GET /advisories/{ghsa_id}` | `gthb <profile> api security-advisories get-global-advisory` | read | — | generated | Get a global security advisory |
| `agent-automations/list-automations` | `GET /agents/automations` | `gthb <profile> api agent-automations list-automations` | read | — | generated | List automations for user |
| `agent-automations/list-repo-automations` | `GET /agents/repos/{owner}/{repo}/automations` | `gthb <profile> api agent-automations list-repo-automations` | read | — | generated | List automations for a repository |
| `agent-automations/list-available-repo-automation-tools` | `GET /agents/repos/{owner}/{repo}/automations/available-tools` | `gthb <profile> api agent-automations list-available-repo-automation-tools` | read | — | generated | List available automation tools for a repository |
| `agent-automations/list-available-repo-automation-triggers` | `GET /agents/repos/{owner}/{repo}/automations/available-triggers` | `gthb <profile> api agent-automations list-available-repo-automation-triggers` | read | — | generated | List available automation triggers for a repository |
| `agent-automations/get-repo-automation` | `GET /agents/repos/{owner}/{repo}/automations/{automation_id}` | `gthb <profile> api agent-automations get-repo-automation` | read | — | generated | Get an automation |
| `agent-automations/list-automation-revisions` | `GET /agents/repos/{owner}/{repo}/automations/{automation_id}/revisions` | `gthb <profile> api agent-automations list-automation-revisions` | read | — | generated | List revisions for an automation |
| `agent-automations/get-automation-revision` | `GET /agents/repos/{owner}/{repo}/automations/{automation_id}/revisions/{revision_id}` | `gthb <profile> api agent-automations get-automation-revision` | read | — | generated | Get an automation revision |
| `agent-automations/list-repo-automation-tasks` | `GET /agents/repos/{owner}/{repo}/automations/{automation_id}/tasks` | `gthb <profile> api agent-automations list-repo-automation-tasks` | read | — | generated | List tasks for an automation in a repository |
| `agent-merge/get-agent-merge-enrollment` | `GET /agents/repos/{owner}/{repo}/pulls/{pull_number}/agent-merge` | `gthb <profile> api agent-merge-get-agent-merge-enrollment` | read | — | generated | Get Agent Merge configuration for a pull request |
| `agent-tasks/list-tasks-for-repo` | `GET /agents/repos/{owner}/{repo}/tasks` | `gthb <profile> api agent-tasks list-tasks-for-repo` | read | — | generated | List tasks for repository |
| `agent-tasks/get-task-by-repo-and-id` | `GET /agents/repos/{owner}/{repo}/tasks/{task_id}` | `gthb <profile> api agent-tasks get-task-by-repo-and-id` | read | — | generated | Get a task by repo |
| `agent-tasks/list-tasks` | `GET /agents/tasks` | `gthb <profile> api agent-tasks list-tasks` | read | — | generated | List tasks |
| `agent-tasks/get-task-by-id` | `GET /agents/tasks/{task_id}` | `gthb <profile> api agent-tasks get-task-by-id` | read | — | generated | Get a task by ID |
| `apps/get-authenticated` | `GET /app` | `gthb <profile> api apps get-authenticated` | read | — | generated | Get the authenticated app |
| `apps/get-webhook-config-for-app` | `GET /app/hook/config` | `gthb <profile> api apps get-webhook-config-for-app` | read | — | generated | Get a webhook configuration for an app |
| `apps/list-webhook-deliveries` | `GET /app/hook/deliveries` | `gthb <profile> api apps list-webhook-deliveries` | read | — | generated | List deliveries for an app webhook |
| `apps/get-webhook-delivery` | `GET /app/hook/deliveries/{delivery_id}` | `gthb <profile> api apps get-webhook-delivery` | read | — | generated | Get a delivery for an app webhook |
| `apps/list-installation-requests-for-authenticated-app` | `GET /app/installation-requests` | `gthb <profile> api apps list-installation-requests-for-authenticated-app` | read | — | generated | List installation requests for the authenticated app |
| `apps/list-installations` | `GET /app/installations` | `gthb <profile> api apps list-installations` | read | — | generated | List installations for the authenticated app |
| `apps/get-installation` | `GET /app/installations/{installation_id}` | `gthb <profile> api apps get-installation` | read | — | generated | Get an installation for the authenticated app |
| `apps/get-by-slug` | `GET /apps/{app_slug}` | `gthb <profile> api apps get-by-slug` | read | — | generated | Get an app |
| `classroom/get-an-assignment` | `GET /assignments/{assignment_id}` | `gthb <profile> api classroom get-an-assignment` | read | — | deprecated | Closed - Get an assignment |
| `classroom/list-accepted-assignments-for-an-assignment` | `GET /assignments/{assignment_id}/accepted_assignments` | `gthb <profile> api classroom list-accepted-assignments-for-an-assignment` | read | — | deprecated | Closed - List accepted assignments for an assignment |
| `classroom/get-assignment-grades` | `GET /assignments/{assignment_id}/grades` | `gthb <profile> api classroom get-assignment-grades` | read | — | deprecated | Closed - Get assignment grades |
| `classroom/list-classrooms` | `GET /classrooms` | `gthb <profile> api classroom list-classrooms` | read | — | deprecated | Closed - List classrooms |
| `classroom/get-a-classroom` | `GET /classrooms/{classroom_id}` | `gthb <profile> api classroom get-a-classroom` | read | — | deprecated | Closed - Get a classroom |
| `classroom/list-assignments-for-a-classroom` | `GET /classrooms/{classroom_id}/assignments` | `gthb <profile> api classroom list-assignments-for-a-classroom` | read | — | deprecated | Closed - List assignments for a classroom |
| `codes-of-conduct/get-all-codes-of-conduct` | `GET /codes_of_conduct` | `gthb <profile> api codes-of-conduct get-all-codes-of-conduct` | read | — | generated | Get all codes of conduct |
| `codes-of-conduct/get-conduct-code` | `GET /codes_of_conduct/{key}` | `gthb <profile> api codes-of-conduct get-conduct-code` | read | — | generated | Get a code of conduct |
| `emojis/get` | `GET /emojis` | `gthb <profile> api emojis-get` | read | — | generated | Get emojis |
| `actions/get-actions-cache-retention-limit-for-enterprise` | `GET /enterprises/{enterprise}/actions/cache/retention-limit` | `gthb <profile> api actions get-actions-cache-retention-limit-for-enterprise` | read | — | generated | Get GitHub Actions cache retention limit for an enterprise |
| `actions/get-actions-cache-storage-limit-for-enterprise` | `GET /enterprises/{enterprise}/actions/cache/storage-limit` | `gthb <profile> api actions get-actions-cache-storage-limit-for-enterprise` | read | — | generated | Get GitHub Actions cache storage limit for an enterprise |
| `oidc/list-oidc-custom-property-inclusions-for-enterprise` | `GET /enterprises/{enterprise}/actions/oidc/customization/properties/repo` | `gthb <profile> api oidc list-oidc-custom-property-inclusions-for-enterprise` | read | — | generated | List OIDC custom property inclusions for an enterprise |
| `code-security/get-configurations-for-enterprise` | `GET /enterprises/{enterprise}/code-security/configurations` | `gthb <profile> api code-security get-configurations-for-enterprise` | read | — | generated | Get code security configurations for an enterprise |
| `code-security/get-default-configurations-for-enterprise` | `GET /enterprises/{enterprise}/code-security/configurations/defaults` | `gthb <profile> api code-security get-default-configurations-for-enterprise` | read | — | generated | Get default code security configurations for an enterprise |
| `code-security/get-single-configuration-for-enterprise` | `GET /enterprises/{enterprise}/code-security/configurations/{configuration_id}` | `gthb <profile> api code-security get-single-configuration-for-enterprise` | read | — | generated | Retrieve a code security configuration of an enterprise |
| `code-security/get-repositories-for-enterprise-configuration` | `GET /enterprises/{enterprise}/code-security/configurations/{configuration_id}/repositories` | `gthb <profile> api code-security get-repositories-for-enterprise-configuration` | read | — | generated | Get repositories associated with an enterprise code security configuration |
| `copilot/copilot-enterprise-one-day-usage-metrics` | `GET /enterprises/{enterprise}/copilot/metrics/reports/enterprise-1-day` | `gthb <profile> api copilot enterprise-one-day-usage-metrics` | read | — | generated | Get Copilot enterprise usage metrics for a specific day |
| `copilot/copilot-enterprise-usage-metrics` | `GET /enterprises/{enterprise}/copilot/metrics/reports/enterprise-28-day/latest` | `gthb <profile> api copilot enterprise-usage-metrics` | read | — | generated | Get Copilot enterprise usage metrics |
| `copilot/copilot-enterprise-repos-one-day-report` | `GET /enterprises/{enterprise}/copilot/metrics/reports/repos-1-day` | `gthb <profile> api copilot enterprise-repos-one-day-report` | read | — | generated | Get Copilot enterprise repository report for a specific day |
| `copilot/copilot-enterprise-user-teams-one-day-report` | `GET /enterprises/{enterprise}/copilot/metrics/reports/user-teams-1-day` | `gthb <profile> api copilot enterprise-user-teams-one-day-report` | read | — | generated | Get Copilot enterprise user-teams report for a specific day |
| `copilot/copilot-users-one-day-usage-metrics` | `GET /enterprises/{enterprise}/copilot/metrics/reports/users-1-day` | `gthb <profile> api copilot users-one-day-usage-metrics` | read | — | generated | Get Copilot users usage metrics for a specific day |
| `copilot/copilot-users-usage-metrics` | `GET /enterprises/{enterprise}/copilot/metrics/reports/users-28-day/latest` | `gthb <profile> api copilot users-usage-metrics` | read | — | generated | Get Copilot users usage metrics |
| `copilot/get-enterprise-code-review-policy` | `GET /enterprises/{enterprise}/copilot/policies/code-review` | `gthb <profile> api copilot get-enterprise-code-review-policy` | read | — | generated | Get the Copilot code review policy for an enterprise |
| `dependabot/list-alerts-for-enterprise` | `GET /enterprises/{enterprise}/dependabot/alerts` | `gthb <profile> api dependabot list-alerts-for-enterprise` | read | — | generated | List Dependabot alerts for an enterprise |
| `dependabot/repository-access-for-enterprise` | `GET /enterprises/{enterprise}/dependabot/repository-access` | `gthb <profile> api dependabot repository-access-for-enterprise` | read | — | generated | Lists the repositories Dependabot can access in an enterprise |
| `activity/list-public-events` | `GET /events` | `gthb <profile> api activity list-public-events` | read | — | generated | List public events |
| `activity/get-feeds` | `GET /feeds` | `gthb <profile> api activity get-feeds` | read | — | generated | Get feeds |
| `gists/list` | `GET /gists` | `gthb <profile> api gists list` | read | — | generated | List gists for the authenticated user |
| `gists/list-public` | `GET /gists/public` | `gthb <profile> api gists list-public` | read | — | generated | List public gists |
| `gists/list-starred` | `GET /gists/starred` | `gthb <profile> api gists list-starred` | read | — | generated | List starred gists |
| `gists/get` | `GET /gists/{gist_id}` | `gthb <profile> api gists get` | read | — | generated | Get a gist |
| `gists/list-comments` | `GET /gists/{gist_id}/comments` | `gthb <profile> api gists list-comments` | read | — | generated | List gist comments |
| `gists/get-comment` | `GET /gists/{gist_id}/comments/{comment_id}` | `gthb <profile> api gists get-comment` | read | — | generated | Get a gist comment |
| `gists/list-commits` | `GET /gists/{gist_id}/commits` | `gthb <profile> api gists list-commits` | read | — | generated | List gist commits |
| `gists/list-forks` | `GET /gists/{gist_id}/forks` | `gthb <profile> api gists list-forks` | read | — | generated | List gist forks |
| `gists/check-is-starred` | `GET /gists/{gist_id}/star` | `gthb <profile> api gists check-is-starred` | read | — | generated | Check if a gist is starred |
| `gists/get-revision` | `GET /gists/{gist_id}/{sha}` | `gthb <profile> api gists get-revision` | read | — | generated | Get a gist revision |
| `gitignore/get-all-templates` | `GET /gitignore/templates` | `gthb <profile> api gitignore get-all-templates` | read | — | generated | Get all gitignore templates |
| `gitignore/get-template` | `GET /gitignore/templates/{name}` | `gthb <profile> api gitignore get-template` | read | — | generated | Get a gitignore template |
| `apps/list-repos-accessible-to-installation` | `GET /installation/repositories` | `gthb <profile> api apps list-repos-accessible-to-installation` | read | — | generated | List repositories accessible to the app installation |
| `issues/list` | `GET /issues` | `gthb <profile> api issues list` | read | — | generated | List issues assigned to the authenticated user |
| `licenses/get-all-commonly-used` | `GET /licenses` | `gthb <profile> api licenses get-all-commonly-used` | read | — | generated | Get all commonly used licenses |
| `licenses/get` | `GET /licenses/{license}` | `gthb <profile> api licenses get` | read | — | generated | Get a license |
| `apps/get-subscription-plan-for-account` | `GET /marketplace_listing/accounts/{account_id}` | `gthb <profile> api apps get-subscription-plan-for-account` | read | — | generated | Get a subscription plan for an account |
| `apps/list-plans` | `GET /marketplace_listing/plans` | `gthb <profile> api apps list-plans` | read | — | generated | List plans |
| `apps/list-accounts-for-plan` | `GET /marketplace_listing/plans/{plan_id}/accounts` | `gthb <profile> api apps list-accounts-for-plan` | read | — | generated | List accounts for a plan |
| `apps/get-subscription-plan-for-account-stubbed` | `GET /marketplace_listing/stubbed/accounts/{account_id}` | `gthb <profile> api apps get-subscription-plan-for-account-stubbed` | read | — | generated | Get a subscription plan for an account (stubbed) |
| `apps/list-plans-stubbed` | `GET /marketplace_listing/stubbed/plans` | `gthb <profile> api apps list-plans-stubbed` | read | — | generated | List plans (stubbed) |
| `apps/list-accounts-for-plan-stubbed` | `GET /marketplace_listing/stubbed/plans/{plan_id}/accounts` | `gthb <profile> api apps list-accounts-for-plan-stubbed` | read | — | generated | List accounts for a plan (stubbed) |
| `meta/get` | `GET /meta` | `gthb <profile> api meta get` | read | — | generated | Get GitHub meta information |
| `activity/list-public-events-for-repo-network` | `GET /networks/{owner}/{repo}/events` | `gthb <profile> api activity list-public-events-for-repo-network` | read | — | generated | List public events for a network of repositories |
| `activity/list-notifications-for-authenticated-user` | `GET /notifications` | `gthb <profile> api activity list-notifications-for-authenticated-user` | read | — | generated | List notifications for the authenticated user |
| `activity/get-thread` | `GET /notifications/threads/{thread_id}` | `gthb <profile> api activity get-thread` | read | — | generated | Get a thread |
| `activity/get-thread-subscription-for-authenticated-user` | `GET /notifications/threads/{thread_id}/subscription` | `gthb <profile> api activity get-thread-subscription-for-authenticated-user` | read | — | generated | Get a thread subscription for the authenticated user |
| `meta/get-octocat` | `GET /octocat` | `gthb <profile> api meta get-octocat` | read | — | generated | Get Octocat |
| `orgs/list` | `GET /organizations` | `gthb <profile> api orgs list` | read | — | generated | List organizations |
| `actions/get-actions-cache-retention-limit-for-organization` | `GET /organizations/{org}/actions/cache/retention-limit` | `gthb <profile> api actions get-actions-cache-retention-limit-for-organization` | read | — | generated | Get GitHub Actions cache retention limit for an organization |
| `actions/get-actions-cache-storage-limit-for-organization` | `GET /organizations/{org}/actions/cache/storage-limit` | `gthb <profile> api actions get-actions-cache-storage-limit-for-organization` | read | — | generated | Get GitHub Actions cache storage limit for an organization |
| `billing/get-github-billing-ai-credit-usage-report-org` | `GET /organizations/{org}/settings/billing/ai_credit/usage` | `gthb <profile> api billing get-github-billing-ai-credit-usage-report-org` | read | — | generated | Get billing AI credit usage report for an organization |
| `billing/get-all-budgets-org` | `GET /organizations/{org}/settings/billing/budgets` | `gthb <profile> api billing get-all-budgets-org` | read | — | generated | Get all budgets for an organization |
| `billing/get-budget-org` | `GET /organizations/{org}/settings/billing/budgets/{budget_id}` | `gthb <profile> api billing get-budget-org` | read | — | generated | Get a budget by ID for an organization |
| `billing/get-github-billing-premium-request-usage-report-org` | `GET /organizations/{org}/settings/billing/premium_request/usage` | `gthb <profile> api billing get-github-billing-premium-request-usage-report-org` | read | — | generated | Get billing premium request usage report for an organization |
| `billing/get-github-billing-usage-report-org` | `GET /organizations/{org}/settings/billing/usage` | `gthb <profile> api billing get-github-billing-usage-report-org` | read | — | generated | Get billing usage report for an organization |
| `billing/get-github-billing-usage-summary-report-org` | `GET /organizations/{org}/settings/billing/usage/summary` | `gthb <profile> api billing get-github-billing-usage-summary-report-org` | read | — | generated | Get billing usage summary for an organization |
| `orgs/get` | `GET /orgs/{org}` | `gthb <profile> api orgs get` | read | — | generated | Get an organization |
| `actions/get-actions-cache-usage-for-org` | `GET /orgs/{org}/actions/cache/usage` | `gthb <profile> api actions get-actions-cache-usage-for-org` | read | — | generated | Get GitHub Actions cache usage for an organization |
| `actions/get-actions-cache-usage-by-repo-for-org` | `GET /orgs/{org}/actions/cache/usage-by-repository` | `gthb <profile> api actions get-actions-cache-usage-by-repo-for-org` | read | — | generated | List repositories with GitHub Actions cache usage for an organization |
| `actions/list-hosted-runners-for-org` | `GET /orgs/{org}/actions/hosted-runners` | `gthb <profile> api actions list-hosted-runners-for-org` | read | — | generated | List GitHub-hosted runners for an organization |
| `actions/list-custom-images-for-org` | `GET /orgs/{org}/actions/hosted-runners/images/custom` | `gthb <profile> api actions list-custom-images-for-org` | read | — | generated | List custom images for an organization |
| `actions/get-custom-image-for-org` | `GET /orgs/{org}/actions/hosted-runners/images/custom/{image_definition_id}` | `gthb <profile> api actions get-custom-image-for-org` | read | — | generated | Get a custom image definition for GitHub Actions Hosted Runners |
| `actions/list-custom-image-versions-for-org` | `GET /orgs/{org}/actions/hosted-runners/images/custom/{image_definition_id}/versions` | `gthb <profile> api actions list-custom-image-versions-for-org` | read | — | generated | List image versions of a custom image for an organization |
| `actions/get-custom-image-version-for-org` | `GET /orgs/{org}/actions/hosted-runners/images/custom/{image_definition_id}/versions/{version}` | `gthb <profile> api actions get-custom-image-version-for-org` | read | — | generated | Get an image version of a custom image for GitHub Actions Hosted Runners |
| `actions/get-hosted-runners-github-owned-images-for-org` | `GET /orgs/{org}/actions/hosted-runners/images/github-owned` | `gthb <profile> api actions get-hosted-runners-github-owned-images-for-org` | read | — | generated | Get GitHub-owned images for GitHub-hosted runners in an organization |
| `actions/get-hosted-runners-partner-images-for-org` | `GET /orgs/{org}/actions/hosted-runners/images/partner` | `gthb <profile> api actions get-hosted-runners-partner-images-for-org` | read | — | generated | Get partner images for GitHub-hosted runners in an organization |
| `actions/get-hosted-runners-limits-for-org` | `GET /orgs/{org}/actions/hosted-runners/limits` | `gthb <profile> api actions get-hosted-runners-limits-for-org` | read | — | generated | Get limits on GitHub-hosted runners for an organization |
| `actions/get-hosted-runners-machine-specs-for-org` | `GET /orgs/{org}/actions/hosted-runners/machine-sizes` | `gthb <profile> api actions get-hosted-runners-machine-specs-for-org` | read | — | generated | Get GitHub-hosted runners machine specs for an organization |
| `actions/get-hosted-runners-platforms-for-org` | `GET /orgs/{org}/actions/hosted-runners/platforms` | `gthb <profile> api actions get-hosted-runners-platforms-for-org` | read | — | generated | Get platforms for GitHub-hosted runners in an organization |
| `actions/get-hosted-runner-for-org` | `GET /orgs/{org}/actions/hosted-runners/{hosted_runner_id}` | `gthb <profile> api actions get-hosted-runner-for-org` | read | — | generated | Get a GitHub-hosted runner for an organization |
| `oidc/list-oidc-custom-property-inclusions-for-org` | `GET /orgs/{org}/actions/oidc/customization/properties/repo` | `gthb <profile> api oidc list-oidc-custom-property-inclusions-for-org` | read | — | generated | List OIDC custom property inclusions for an organization |
| `oidc/get-oidc-custom-sub-template-for-org` | `GET /orgs/{org}/actions/oidc/customization/sub` | `gthb <profile> api oidc get-oidc-custom-sub-template-for-org` | read | — | generated | Get the customization template for an OIDC subject claim for an organization |
| `actions/get-github-actions-permissions-organization` | `GET /orgs/{org}/actions/permissions` | `gthb <profile> api actions get-github-actions-permissions-organization` | read | — | generated | Get GitHub Actions permissions for an organization |
| `actions/get-artifact-and-log-retention-settings-organization` | `GET /orgs/{org}/actions/permissions/artifact-and-log-retention` | `gthb <profile> api actions get-artifact-and-log-retention-settings-organization` | read | — | generated | Get artifact and log retention settings for an organization |
| `actions/get-fork-pr-contributor-approval-permissions-organization` | `GET /orgs/{org}/actions/permissions/fork-pr-contributor-approval` | `gthb <profile> api actions get-fork-pr-contributor-approval-permissions-organization` | read | — | generated | Get fork PR contributor approval permissions for an organization |
| `actions/get-private-repo-fork-pr-workflows-settings-organization` | `GET /orgs/{org}/actions/permissions/fork-pr-workflows-private-repos` | `gthb <profile> api actions get-private-repo-fork-pr-workflows-settings-organization` | read | — | generated | Get private repo fork PR workflow settings for an organization |
| `actions/list-selected-repositories-enabled-github-actions-organization` | `GET /orgs/{org}/actions/permissions/repositories` | `gthb <profile> api actions list-selected-repositories-enabled-github-actions-organization` | read | — | generated | List selected repositories enabled for GitHub Actions in an organization |
| `actions/get-allowed-actions-organization` | `GET /orgs/{org}/actions/permissions/selected-actions` | `gthb <profile> api actions get-allowed-actions-organization` | read | — | generated | Get allowed actions and reusable workflows for an organization |
| `actions/get-self-hosted-runners-permissions-organization` | `GET /orgs/{org}/actions/permissions/self-hosted-runners` | `gthb <profile> api actions get-self-hosted-runners-permissions-organization` | read | — | generated | Get self-hosted runners settings for an organization |
| `actions/list-selected-repositories-self-hosted-runners-organization` | `GET /orgs/{org}/actions/permissions/self-hosted-runners/repositories` | `gthb <profile> api actions list-selected-repositories-self-hosted-runners-organization` | read | — | generated | List repositories allowed to use self-hosted runners in an organization |
| `actions/get-github-actions-default-workflow-permissions-organization` | `GET /orgs/{org}/actions/permissions/workflow` | `gthb <profile> api actions get-github-actions-default-workflow-permissions-organization` | read | — | generated | Get default workflow permissions for an organization |
| `actions/get-org-actions-policies` | `GET /orgs/{org}/actions/policies` | `gthb <profile> api actions get-org-actions-policies` | read | — | generated | List organization Actions policies |
| `actions/get-org-actions-policy` | `GET /orgs/{org}/actions/policies/{policy_id}` | `gthb <profile> api actions get-org-actions-policy` | read | — | generated | Get an organization Actions policy |
| `actions/list-self-hosted-runner-groups-for-org` | `GET /orgs/{org}/actions/runner-groups` | `gthb <profile> api actions list-self-hosted-runner-groups-for-org` | read | — | generated | List self-hosted runner groups for an organization |
| `actions/get-self-hosted-runner-group-for-org` | `GET /orgs/{org}/actions/runner-groups/{runner_group_id}` | `gthb <profile> api actions get-self-hosted-runner-group-for-org` | read | — | generated | Get a self-hosted runner group for an organization |
| `actions/list-github-hosted-runners-in-group-for-org` | `GET /orgs/{org}/actions/runner-groups/{runner_group_id}/hosted-runners` | `gthb <profile> api actions list-github-hosted-runners-in-group-for-org` | read | — | generated | List GitHub-hosted runners in a group for an organization |
| `actions/list-repo-access-to-self-hosted-runner-group-in-org` | `GET /orgs/{org}/actions/runner-groups/{runner_group_id}/repositories` | `gthb <profile> api actions list-repo-access-to-self-hosted-runner-group-in-org` | read | — | generated | List repository access to a self-hosted runner group in an organization |
| `actions/list-self-hosted-runners-in-group-for-org` | `GET /orgs/{org}/actions/runner-groups/{runner_group_id}/runners` | `gthb <profile> api actions list-self-hosted-runners-in-group-for-org` | read | — | generated | List self-hosted runners in a group for an organization |
| `actions/list-self-hosted-runners-for-org` | `GET /orgs/{org}/actions/runners` | `gthb <profile> api actions list-self-hosted-runners-for-org` | read | — | generated | List self-hosted runners for an organization |
| `actions/get-runner-version-deprecation-for-org` | `GET /orgs/{org}/actions/runners/deprecations/{version}` | `gthb <profile> api actions get-runner-version-deprecation-for-org` | read | — | generated | Get runner version end-of-life schedule for an organization |
| `actions/list-runner-applications-for-org` | `GET /orgs/{org}/actions/runners/downloads` | `gthb <profile> api actions list-runner-applications-for-org` | read | — | generated | List runner applications for an organization |
| `actions/get-self-hosted-runner-for-org` | `GET /orgs/{org}/actions/runners/{runner_id}` | `gthb <profile> api actions get-self-hosted-runner-for-org` | read | — | generated | Get a self-hosted runner for an organization |
| `actions/list-labels-for-self-hosted-runner-for-org` | `GET /orgs/{org}/actions/runners/{runner_id}/labels` | `gthb <profile> api actions list-labels-for-self-hosted-runner-for-org` | read | — | generated | List labels for a self-hosted runner for an organization |
| `actions/list-org-secrets` | `GET /orgs/{org}/actions/secrets` | `gthb <profile> api actions list-org-secrets` | read | — | generated | List organization secrets |
| `actions/get-org-public-key` | `GET /orgs/{org}/actions/secrets/public-key` | `gthb <profile> api actions get-org-public-key` | read | — | generated | Get an organization public key |
| `actions/get-org-secret` | `GET /orgs/{org}/actions/secrets/{secret_name}` | `gthb <profile> api actions get-org-secret` | read | — | generated | Get an organization secret |
| `actions/list-selected-repos-for-org-secret` | `GET /orgs/{org}/actions/secrets/{secret_name}/repositories` | `gthb <profile> api actions list-selected-repos-for-org-secret` | read | — | generated | List selected repositories for an organization secret |
| `actions/list-org-variables` | `GET /orgs/{org}/actions/variables` | `gthb <profile> api actions list-org-variables` | read | — | generated | List organization variables |
| `actions/get-org-variable` | `GET /orgs/{org}/actions/variables/{name}` | `gthb <profile> api actions get-org-variable` | read | — | generated | Get an organization variable |
| `actions/list-selected-repos-for-org-variable` | `GET /orgs/{org}/actions/variables/{name}/repositories` | `gthb <profile> api actions list-selected-repos-for-org-variable` | read | — | generated | List selected repositories for an organization variable |
| `agents/list-org-secrets` | `GET /orgs/{org}/agents/secrets` | `gthb <profile> api agents list-org-secrets` | read | — | generated | List organization secrets |
| `agents/get-org-public-key` | `GET /orgs/{org}/agents/secrets/public-key` | `gthb <profile> api agents get-org-public-key` | read | — | generated | Get an organization public key |
| `agents/get-org-secret` | `GET /orgs/{org}/agents/secrets/{secret_name}` | `gthb <profile> api agents get-org-secret` | read | — | generated | Get an organization secret |
| `agents/list-selected-repos-for-org-secret` | `GET /orgs/{org}/agents/secrets/{secret_name}/repositories` | `gthb <profile> api agents list-selected-repos-for-org-secret` | read | — | generated | List selected repositories for an organization secret |
| `agents/list-org-variables` | `GET /orgs/{org}/agents/variables` | `gthb <profile> api agents list-org-variables` | read | — | generated | List organization variables |
| `agents/get-org-variable` | `GET /orgs/{org}/agents/variables/{name}` | `gthb <profile> api agents get-org-variable` | read | — | generated | Get an organization variable |
| `agents/list-selected-repos-for-org-variable` | `GET /orgs/{org}/agents/variables/{name}/repositories` | `gthb <profile> api agents list-selected-repos-for-org-variable` | read | — | generated | List selected repositories for an organization variable |
| `orgs/get-cluster-deployment-records-job` | `GET /orgs/{org}/artifacts/metadata/deployment-record/cluster/{cluster}/jobs/{job_id}` | `gthb <profile> api orgs get-cluster-deployment-records-job` | read | — | generated | Get cluster deployment records job status |
| `orgs/list-artifact-deployment-records` | `GET /orgs/{org}/artifacts/{subject_digest}/metadata/deployment-records` | `gthb <profile> api orgs list-artifact-deployment-records` | read | — | generated | List artifact deployment records |
| `orgs/list-artifact-storage-records` | `GET /orgs/{org}/artifacts/{subject_digest}/metadata/storage-records` | `gthb <profile> api orgs list-artifact-storage-records` | read | — | generated | List artifact storage records |
| `orgs/list-attestation-repositories` | `GET /orgs/{org}/attestations/repositories` | `gthb <profile> api orgs list-attestation-repositories` | read | — | generated | List attestation repositories |
| `orgs/list-attestations` | `GET /orgs/{org}/attestations/{subject_digest}` | `gthb <profile> api orgs list-attestations` | read | — | generated | List attestations |
| `orgs/list-blocked-users` | `GET /orgs/{org}/blocks` | `gthb <profile> api orgs list-blocked-users` | read | — | generated | List users blocked by an organization |
| `orgs/check-blocked-user` | `GET /orgs/{org}/blocks/{username}` | `gthb <profile> api orgs check-blocked-user` | read | — | generated | Check if a user is blocked by an organization |
| `campaigns/list-org-campaigns` | `GET /orgs/{org}/campaigns` | `gthb <profile> api campaigns list-org-campaigns` | read | — | generated | List campaigns for an organization |
| `campaigns/get-campaign-summary` | `GET /orgs/{org}/campaigns/{campaign_number}` | `gthb <profile> api campaigns get-campaign-summary` | read | — | generated | Get a campaign for an organization |
| `code-scanning/get-ai-scan-enablement-for-org` | `GET /orgs/{org}/code-scanning/ai-scan` | `gthb <profile> api code-scanning get-ai-scan-enablement-for-org` | read | — | generated | Get the AI Scan setting for an organization |
| `code-scanning/list-alerts-for-org` | `GET /orgs/{org}/code-scanning/alerts` | `gthb <profile> api code-scanning list-alerts-for-org` | read | — | generated | List code scanning alerts for an organization |
| `code-security/get-configurations-for-org` | `GET /orgs/{org}/code-security/configurations` | `gthb <profile> api code-security get-configurations-for-org` | read | — | generated | Get code security configurations for an organization |
| `code-security/get-default-configurations` | `GET /orgs/{org}/code-security/configurations/defaults` | `gthb <profile> api code-security get-default-configurations` | read | — | generated | Get default code security configurations |
| `code-security/get-configuration` | `GET /orgs/{org}/code-security/configurations/{configuration_id}` | `gthb <profile> api code-security get-configuration` | read | — | generated | Get a code security configuration |
| `code-security/get-repositories-for-configuration` | `GET /orgs/{org}/code-security/configurations/{configuration_id}/repositories` | `gthb <profile> api code-security get-repositories-for-configuration` | read | — | generated | Get repositories associated with a code security configuration |
| `codespaces/list-in-organization` | `GET /orgs/{org}/codespaces` | `gthb <profile> api codespaces list-in-organization` | read | — | generated | List codespaces for the organization |
| `codespaces/list-org-secrets` | `GET /orgs/{org}/codespaces/secrets` | `gthb <profile> api codespaces list-org-secrets` | read | — | generated | List organization secrets |
| `codespaces/get-org-public-key` | `GET /orgs/{org}/codespaces/secrets/public-key` | `gthb <profile> api codespaces get-org-public-key` | read | — | generated | Get an organization public key |
| `codespaces/get-org-secret` | `GET /orgs/{org}/codespaces/secrets/{secret_name}` | `gthb <profile> api codespaces get-org-secret` | read | — | generated | Get an organization secret |
| `codespaces/list-selected-repos-for-org-secret` | `GET /orgs/{org}/codespaces/secrets/{secret_name}/repositories` | `gthb <profile> api codespaces list-selected-repos-for-org-secret` | read | — | generated | List selected repositories for an organization secret |
| `copilot-spaces/list-for-org` | `GET /orgs/{org}/copilot-spaces` | `gthb <profile> api copilot-spaces list-for-org` | read | — | generated | List organization Copilot Spaces |
| `copilot-spaces/get-for-org` | `GET /orgs/{org}/copilot-spaces/{space_number}` | `gthb <profile> api copilot-spaces get-for-org` | read | — | generated | Get an organization Copilot Space |
| `copilot-spaces/list-collaborators-for-org` | `GET /orgs/{org}/copilot-spaces/{space_number}/collaborators` | `gthb <profile> api copilot-spaces list-collaborators-for-org` | read | — | generated | List collaborators for an organization Copilot Space |
| `copilot-spaces/list-resources-for-org` | `GET /orgs/{org}/copilot-spaces/{space_number}/resources` | `gthb <profile> api copilot-spaces list-resources-for-org` | read | — | generated | List resources for an organization Copilot Space |
| `copilot-spaces/get-resource-for-org` | `GET /orgs/{org}/copilot-spaces/{space_number}/resources/{space_resource_id}` | `gthb <profile> api copilot-spaces get-resource-for-org` | read | — | generated | Get a resource for an organization Copilot Space |
| `copilot/get-copilot-organization-details` | `GET /orgs/{org}/copilot/billing` | `gthb <profile> api copilot get-copilot-organization-details` | read | — | generated | Get Copilot seat information and settings for an organization |
| `copilot/list-copilot-seats` | `GET /orgs/{org}/copilot/billing/seats` | `gthb <profile> api copilot list-copilot-seats` | read | — | generated | List all Copilot seat assignments for an organization |
| `copilot/get-organization-code-review-runner` | `GET /orgs/{org}/copilot/code-review/runner` | `gthb <profile> api copilot get-organization-code-review-runner` | read | — | generated | Get the Copilot code review runner configuration for an organization |
| `copilot/get-organization-code-review-settings` | `GET /orgs/{org}/copilot/code-review/settings` | `gthb <profile> api copilot get-organization-code-review-settings` | read | — | generated | Get Copilot code review settings for an organization |
| `copilot/get-copilot-coding-agent-permissions-organization` | `GET /orgs/{org}/copilot/coding-agent/permissions` | `gthb <profile> api copilot get-copilot-coding-agent-permissions-organization` | read | — | generated | Get Copilot cloud agent permissions for an organization |
| `copilot/list-copilot-coding-agent-selected-repositories-for-organization` | `GET /orgs/{org}/copilot/coding-agent/permissions/repositories` | `gthb <profile> api copilot list-copilot-coding-agent-selected-repositories-for-organization` | read | — | generated | List repositories enabled for Copilot cloud agent in an organization |
| `copilot/copilot-content-exclusion-for-organization` | `GET /orgs/{org}/copilot/content_exclusion` | `gthb <profile> api copilot content-exclusion-for-organization` | read | — | generated | Get Copilot content exclusion rules for an organization |
| `copilot/copilot-organization-one-day-usage-metrics` | `GET /orgs/{org}/copilot/metrics/reports/organization-1-day` | `gthb <profile> api copilot organization-one-day-usage-metrics` | read | — | generated | Get Copilot organization usage metrics for a specific day |
| `copilot/copilot-organization-usage-metrics` | `GET /orgs/{org}/copilot/metrics/reports/organization-28-day/latest` | `gthb <profile> api copilot organization-usage-metrics` | read | — | generated | Get Copilot organization usage metrics |
| `copilot/copilot-organization-repos-one-day-report` | `GET /orgs/{org}/copilot/metrics/reports/repos-1-day` | `gthb <profile> api copilot organization-repos-one-day-report` | read | — | generated | Get Copilot organization repository report for a specific day |
| `copilot/copilot-organization-user-teams-one-day-report` | `GET /orgs/{org}/copilot/metrics/reports/user-teams-1-day` | `gthb <profile> api copilot organization-user-teams-one-day-report` | read | — | generated | Get Copilot organization user-teams report for a specific day |
| `copilot/copilot-organization-users-one-day-usage-metrics` | `GET /orgs/{org}/copilot/metrics/reports/users-1-day` | `gthb <profile> api copilot organization-users-one-day-usage-metrics` | read | — | generated | Get Copilot organization users usage metrics for a specific day |
| `copilot/copilot-organization-users-usage-metrics` | `GET /orgs/{org}/copilot/metrics/reports/users-28-day/latest` | `gthb <profile> api copilot organization-users-usage-metrics` | read | — | generated | Get Copilot organization users usage metrics |
| `copilot/get-organization-code-review-policy` | `GET /orgs/{org}/copilot/policies/code-review` | `gthb <profile> api copilot get-organization-code-review-policy` | read | — | generated | Get the Copilot code review policy for an organization |
| `dependabot/list-alerts-for-org` | `GET /orgs/{org}/dependabot/alerts` | `gthb <profile> api dependabot list-alerts-for-org` | read | — | generated | List Dependabot alerts for an organization |
| `dependabot/repository-access-for-org` | `GET /orgs/{org}/dependabot/repository-access` | `gthb <profile> api dependabot repository-access-for-org` | read | — | generated | Lists the repositories Dependabot can access in an organization |
| `dependabot/list-org-secrets` | `GET /orgs/{org}/dependabot/secrets` | `gthb <profile> api dependabot list-org-secrets` | read | — | generated | List organization secrets |
| `dependabot/get-org-public-key` | `GET /orgs/{org}/dependabot/secrets/public-key` | `gthb <profile> api dependabot get-org-public-key` | read | — | generated | Get an organization public key |
| `dependabot/get-org-secret` | `GET /orgs/{org}/dependabot/secrets/{secret_name}` | `gthb <profile> api dependabot get-org-secret` | read | — | generated | Get an organization secret |
| `dependabot/list-selected-repos-for-org-secret` | `GET /orgs/{org}/dependabot/secrets/{secret_name}/repositories` | `gthb <profile> api dependabot list-selected-repos-for-org-secret` | read | — | generated | List selected repositories for an organization secret |
| `packages/list-docker-migration-conflicting-packages-for-organization` | `GET /orgs/{org}/docker/conflicts` | `gthb <profile> api packages list-docker-migration-conflicting-packages-for-organization` | read | — | generated | Get list of conflicting packages during Docker migration for organization |
| `activity/list-public-org-events` | `GET /orgs/{org}/events` | `gthb <profile> api activity list-public-org-events` | read | — | generated | List public organization events |
| `orgs/list-failed-invitations` | `GET /orgs/{org}/failed_invitations` | `gthb <profile> api orgs list-failed-invitations` | read | — | generated | List failed organization invitations |
| `orgs/list-webhooks` | `GET /orgs/{org}/hooks` | `gthb <profile> api orgs list-webhooks` | read | — | generated | List organization webhooks |
| `orgs/get-webhook` | `GET /orgs/{org}/hooks/{hook_id}` | `gthb <profile> api orgs get-webhook` | read | — | generated | Get an organization webhook |
| `orgs/get-webhook-config-for-org` | `GET /orgs/{org}/hooks/{hook_id}/config` | `gthb <profile> api orgs get-webhook-config-for-org` | read | — | generated | Get a webhook configuration for an organization |
| `orgs/list-webhook-deliveries` | `GET /orgs/{org}/hooks/{hook_id}/deliveries` | `gthb <profile> api orgs list-webhook-deliveries` | read | — | generated | List deliveries for an organization webhook |
| `orgs/get-webhook-delivery` | `GET /orgs/{org}/hooks/{hook_id}/deliveries/{delivery_id}` | `gthb <profile> api orgs get-webhook-delivery` | read | — | generated | Get a webhook delivery for an organization webhook |
| `api-insights/get-route-stats-by-actor` | `GET /orgs/{org}/insights/api/route-stats/{actor_type}/{actor_id}` | `gthb <profile> api orgs api-insights-get-route-stats-by-actor` | read | — | generated | Get route stats by actor |
| `api-insights/get-subject-stats` | `GET /orgs/{org}/insights/api/subject-stats` | `gthb <profile> api orgs api-insights-get-subject-stats` | read | — | generated | Get subject stats |
| `api-insights/get-summary-stats` | `GET /orgs/{org}/insights/api/summary-stats` | `gthb <profile> api orgs api-insights-get-summary-stats` | read | — | generated | Get summary stats |
| `api-insights/get-summary-stats-by-user` | `GET /orgs/{org}/insights/api/summary-stats/users/{user_id}` | `gthb <profile> api orgs api-insights-get-summary-stats-by-user` | read | — | generated | Get summary stats by user |
| `api-insights/get-summary-stats-by-actor` | `GET /orgs/{org}/insights/api/summary-stats/{actor_type}/{actor_id}` | `gthb <profile> api orgs api-insights-get-summary-stats-by-actor` | read | — | generated | Get summary stats by actor |
| `api-insights/get-time-stats` | `GET /orgs/{org}/insights/api/time-stats` | `gthb <profile> api orgs api-insights-get-time-stats` | read | — | generated | Get time stats |
| `api-insights/get-time-stats-by-user` | `GET /orgs/{org}/insights/api/time-stats/users/{user_id}` | `gthb <profile> api orgs api-insights-get-time-stats-by-user` | read | — | generated | Get time stats by user |
| `api-insights/get-time-stats-by-actor` | `GET /orgs/{org}/insights/api/time-stats/{actor_type}/{actor_id}` | `gthb <profile> api orgs api-insights-get-time-stats-by-actor` | read | — | generated | Get time stats by actor |
| `api-insights/get-user-stats` | `GET /orgs/{org}/insights/api/user-stats/{user_id}` | `gthb <profile> api orgs api-insights-get-user-stats` | read | — | generated | Get user stats |
| `apps/get-org-installation` | `GET /orgs/{org}/installation` | `gthb <profile> api apps get-org-installation` | read | — | generated | Get an organization installation for the authenticated app |
| `orgs/list-app-installations` | `GET /orgs/{org}/installations` | `gthb <profile> api orgs list-app-installations` | read | — | generated | List app installations for an organization |
| `interactions/get-restrictions-for-org` | `GET /orgs/{org}/interaction-limits` | `gthb <profile> api interactions get-restrictions-for-org` | read | — | generated | Get interaction restrictions for an organization |
| `interactions/get-pull-request-creation-cap-for-org` | `GET /orgs/{org}/interaction-limits/pulls/creation-cap` | `gthb <profile> api interactions get-pull-request-creation-cap-for-org` | read | — | generated | Get pull request creation cap for an org |
| `orgs/list-pending-invitations` | `GET /orgs/{org}/invitations` | `gthb <profile> api orgs list-pending-invitations` | read | — | generated | List pending organization invitations |
| `orgs/list-invitation-teams` | `GET /orgs/{org}/invitations/{invitation_id}/teams` | `gthb <profile> api orgs list-invitation-teams` | read | — | generated | List organization invitation teams |
| `orgs/list-issue-fields` | `GET /orgs/{org}/issue-fields` | `gthb <profile> api orgs list-issue-fields` | read | — | generated | List issue fields for an organization |
| `orgs/list-issue-types` | `GET /orgs/{org}/issue-types` | `gthb <profile> api orgs list-issue-types` | read | — | generated | List issue types for an organization |
| `issues/list-for-org` | `GET /orgs/{org}/issues` | `gthb <profile> api issues list-for-org` | read | — | generated | List organization issues assigned to the authenticated user |
| `orgs/list-members` | `GET /orgs/{org}/members` | `gthb <profile> api orgs list-members` | read | — | generated | List organization members |
| `orgs/check-membership-for-user` | `GET /orgs/{org}/members/{username}` | `gthb <profile> api orgs check-membership-for-user` | read | — | generated | Check organization membership for a user |
| `codespaces/get-codespaces-for-user-in-org` | `GET /orgs/{org}/members/{username}/codespaces` | `gthb <profile> api codespaces get-codespaces-for-user-in-org` | read | — | generated | List codespaces for a user in organization |
| `copilot/get-copilot-seat-details-for-user` | `GET /orgs/{org}/members/{username}/copilot` | `gthb <profile> api copilot get-copilot-seat-details-for-user` | read | — | generated | Get Copilot seat assignment details for a user |
| `orgs/get-membership-for-user` | `GET /orgs/{org}/memberships/{username}` | `gthb <profile> api orgs get-membership-for-user` | read | — | generated | Get organization membership for a user |
| `migrations/list-for-org` | `GET /orgs/{org}/migrations` | `gthb <profile> api migrations list-for-org` | read | — | generated | List organization migrations |
| `migrations/get-status-for-org` | `GET /orgs/{org}/migrations/{migration_id}` | `gthb <profile> api migrations get-status-for-org` | read | — | generated | Get an organization migration status |
| `migrations/download-archive-for-org` | `GET /orgs/{org}/migrations/{migration_id}/archive` | `gthb <profile> api migrations download-archive-for-org` | read | — | generated | Download an organization migration archive |
| `migrations/list-repos-for-org` | `GET /orgs/{org}/migrations/{migration_id}/repositories` | `gthb <profile> api migrations list-repos-for-org` | read | — | generated | List repositories in an organization migration |
| `orgs/list-org-roles` | `GET /orgs/{org}/organization-roles` | `gthb <profile> api orgs list-org-roles` | read | — | generated | Get all organization roles for an organization |
| `orgs/get-org-role` | `GET /orgs/{org}/organization-roles/{role_id}` | `gthb <profile> api orgs get-org-role` | read | — | generated | Get an organization role |
| `orgs/list-org-role-teams` | `GET /orgs/{org}/organization-roles/{role_id}/teams` | `gthb <profile> api orgs list-org-role-teams` | read | — | generated | List teams that are assigned to an organization role |
| `orgs/list-org-role-users` | `GET /orgs/{org}/organization-roles/{role_id}/users` | `gthb <profile> api orgs list-org-role-users` | read | — | generated | List users that are assigned to an organization role |
| `orgs/list-outside-collaborators` | `GET /orgs/{org}/outside_collaborators` | `gthb <profile> api orgs list-outside-collaborators` | read | — | generated | List outside collaborators for an organization |
| `packages/list-packages-for-organization` | `GET /orgs/{org}/packages` | `gthb <profile> api packages list-packages-for-organization` | read | — | generated | List packages for an organization |
| `packages/get-package-for-organization` | `GET /orgs/{org}/packages/{package_type}/{package_name}` | `gthb <profile> api packages get-package-for-organization` | read | — | generated | Get a package for an organization |
| `packages/get-all-package-versions-for-package-owned-by-org` | `GET /orgs/{org}/packages/{package_type}/{package_name}/versions` | `gthb <profile> api packages get-all-package-versions-for-package-owned-by-org` | read | — | generated | List package versions for a package owned by an organization |
| `packages/get-package-version-for-organization` | `GET /orgs/{org}/packages/{package_type}/{package_name}/versions/{package_version_id}` | `gthb <profile> api packages get-package-version-for-organization` | read | — | generated | Get a package version for an organization |
| `orgs/list-pat-grant-requests` | `GET /orgs/{org}/personal-access-token-requests` | `gthb <profile> api orgs list-pat-grant-requests` | read | — | generated | List requests to access organization resources with fine-grained personal access tokens |
| `orgs/list-pat-grant-request-repositories` | `GET /orgs/{org}/personal-access-token-requests/{pat_request_id}/repositories` | `gthb <profile> api orgs list-pat-grant-request-repositories` | read | — | generated | List repositories requested to be accessed by a fine-grained personal access token |
| `orgs/list-pat-grants` | `GET /orgs/{org}/personal-access-tokens` | `gthb <profile> api orgs list-pat-grants` | read | — | generated | List fine-grained personal access tokens with access to organization resources |
| `orgs/list-pat-grant-repositories` | `GET /orgs/{org}/personal-access-tokens/{pat_id}/repositories` | `gthb <profile> api orgs list-pat-grant-repositories` | read | — | generated | List repositories a fine-grained personal access token has access to |
| `private-registries/list-org-private-registries` | `GET /orgs/{org}/private-registries` | `gthb <profile> api private-registries list-org-private-registries` | read | — | generated | List private registries for an organization |
| `private-registries/get-org-public-key` | `GET /orgs/{org}/private-registries/public-key` | `gthb <profile> api private-registries get-org-public-key` | read | — | generated | Get private registries public key for an organization |
| `private-registries/get-org-private-registry` | `GET /orgs/{org}/private-registries/{secret_name}` | `gthb <profile> api private-registries get-org-private-registry` | read | — | generated | Get a private registry for an organization |
| `projects/list-for-org` | `GET /orgs/{org}/projectsV2` | `gthb <profile> api projects list-for-org` | read | — | generated | List projects for organization |
| `projects/get-for-org` | `GET /orgs/{org}/projectsV2/{project_number}` | `gthb <profile> api projects get-for-org` | read | — | generated | Get project for organization |
| `projects/list-fields-for-org` | `GET /orgs/{org}/projectsV2/{project_number}/fields` | `gthb <profile> api projects list-fields-for-org` | read | — | generated | List project fields for organization |
| `projects/get-field-for-org` | `GET /orgs/{org}/projectsV2/{project_number}/fields/{field_id}` | `gthb <profile> api projects get-field-for-org` | read | — | generated | Get project field for organization |
| `projects/list-items-for-org` | `GET /orgs/{org}/projectsV2/{project_number}/items` | `gthb <profile> api projects list-items-for-org` | read | — | generated | List items for an organization owned project |
| `projects/add-item-for-org` | `POST /orgs/{org}/projectsV2/{project_number}/items` | `gthb <profile> api projects add-item-for-org` | write | contract | generated | Add item to organization owned project |
| `projects/get-org-item` | `GET /orgs/{org}/projectsV2/{project_number}/items/{item_id}` | `gthb <profile> api projects get-org-item` | read | — | generated | Get an item for an organization owned project |
| `projects/update-item-for-org` | `PATCH /orgs/{org}/projectsV2/{project_number}/items/{item_id}` | `gthb <profile> api projects update-item-for-org` | write | contract | generated | Update project item for organization |
| `projects/delete-item-for-org` | `DELETE /orgs/{org}/projectsV2/{project_number}/items/{item_id}` | `gthb <profile> api projects delete-item-for-org` | destructive | — | generated | Delete project item for organization |
| `projects/list-view-items-for-org` | `GET /orgs/{org}/projectsV2/{project_number}/views/{view_number}/items` | `gthb <profile> api projects list-view-items-for-org` | read | — | generated | List items for an organization project view |
| `orgs/external-properties-for-repos-get-organization-app-installations` | `GET /orgs/{org}/properties/installations` | `gthb <profile> api orgs external-properties-for-repos-get-organization-app-installations` | read | — | generated | Get registered app installations for external custom properties |
| `orgs/external-properties-for-repos-get-organization-definitions` | `GET /orgs/{org}/properties/installations/schema` | `gthb <profile> api orgs external-properties-for-repos-get-organization-definitions` | read | — | generated | Get all external custom properties for a GitHub App installation in an organization |
| `orgs/custom-properties-for-repos-get-organization-definitions` | `GET /orgs/{org}/properties/schema` | `gthb <profile> api orgs custom-properties-for-repos-get-organization-definitions` | read | — | generated | Get all custom properties for an organization |
| `orgs/custom-properties-for-repos-get-organization-definition` | `GET /orgs/{org}/properties/schema/{custom_property_name}` | `gthb <profile> api orgs custom-properties-for-repos-get-organization-definition` | read | — | generated | Get a custom property for an organization |
| `orgs/custom-properties-for-repos-get-organization-values` | `GET /orgs/{org}/properties/values` | `gthb <profile> api orgs custom-properties-for-repos-get-organization-values` | read | — | generated | List custom property values for organization repositories |
| `orgs/list-public-members` | `GET /orgs/{org}/public_members` | `gthb <profile> api orgs list-public-members` | read | — | generated | List public organization members |
| `orgs/check-public-membership-for-user` | `GET /orgs/{org}/public_members/{username}` | `gthb <profile> api orgs check-public-membership-for-user` | read | — | generated | Check public organization membership for a user |
| `repos/list-for-org` | `GET /orgs/{org}/repos` | `gthb <profile> api repos list-for-org` | read | — | generated | List organization repositories |
| `repos/get-org-rulesets` | `GET /orgs/{org}/rulesets` | `gthb <profile> api repos get-org-rulesets` | read | — | generated | Get all organization repository rulesets |
| `repos/get-org-rule-suites` | `GET /orgs/{org}/rulesets/rule-suites` | `gthb <profile> api repos get-org-rule-suites` | read | — | generated | List organization rule suites |
| `repos/get-org-rule-suite` | `GET /orgs/{org}/rulesets/rule-suites/{rule_suite_id}` | `gthb <profile> api repos get-org-rule-suite` | read | — | generated | Get an organization rule suite |
| `repos/get-org-ruleset` | `GET /orgs/{org}/rulesets/{ruleset_id}` | `gthb <profile> api repos get-org-ruleset` | read | — | generated | Get an organization repository ruleset |
| `orgs/get-org-ruleset-history` | `GET /orgs/{org}/rulesets/{ruleset_id}/history` | `gthb <profile> api orgs get-org-ruleset-history` | read | — | generated | Get organization ruleset history |
| `orgs/get-org-ruleset-version` | `GET /orgs/{org}/rulesets/{ruleset_id}/history/{version_id}` | `gthb <profile> api orgs get-org-ruleset-version` | read | — | generated | Get organization ruleset version |
| `secret-scanning/list-alerts-for-org` | `GET /orgs/{org}/secret-scanning/alerts` | `gthb <profile> api secret-scanning list-alerts-for-org` | read | — | generated | List secret scanning alerts for an organization |
| `secret-scanning/list-org-custom-patterns` | `GET /orgs/{org}/secret-scanning/custom-patterns` | `gthb <profile> api secret-scanning list-org-custom-patterns` | read | — | generated | List organization custom patterns |
| `secret-scanning/list-org-pattern-configs` | `GET /orgs/{org}/secret-scanning/pattern-configurations` | `gthb <profile> api secret-scanning list-org-pattern-configs` | read | — | generated | List organization pattern configurations |
| `security-advisories/list-org-repository-advisories` | `GET /orgs/{org}/security-advisories` | `gthb <profile> api security-advisories list-org-repository-advisories` | read | — | generated | List repository security advisories for an organization |
| `orgs/list-security-manager-teams` | `GET /orgs/{org}/security-managers` | `gthb <profile> api orgs list-security-manager-teams` | read | — | deprecated | List security manager teams |
| `orgs/get-immutable-releases-settings` | `GET /orgs/{org}/settings/immutable-releases` | `gthb <profile> api orgs get-immutable-releases-settings` | read | — | generated | Get immutable releases settings for an organization |
| `orgs/get-immutable-releases-settings-repositories` | `GET /orgs/{org}/settings/immutable-releases/repositories` | `gthb <profile> api orgs get-immutable-releases-settings-repositories` | read | — | generated | List selected repositories for immutable releases enforcement |
| `hosted-compute/list-network-configurations-for-org` | `GET /orgs/{org}/settings/network-configurations` | `gthb <profile> api hosted-compute list-network-configurations-for-org` | read | — | generated | List hosted compute network configurations for an organization |
| `hosted-compute/get-network-configuration-for-org` | `GET /orgs/{org}/settings/network-configurations/{network_configuration_id}` | `gthb <profile> api hosted-compute get-network-configuration-for-org` | read | — | generated | Get a hosted compute network configuration for an organization |
| `hosted-compute/get-network-settings-for-org` | `GET /orgs/{org}/settings/network-settings/{network_settings_id}` | `gthb <profile> api hosted-compute get-network-settings-for-org` | read | — | generated | Get a hosted compute network settings resource for an organization |
| `teams/list` | `GET /orgs/{org}/teams` | `gthb <profile> api teams list` | read | — | generated | List teams |
| `teams/get-by-name` | `GET /orgs/{org}/teams/{team_slug}` | `gthb <profile> api teams get-by-name` | read | — | generated | Get a team by name |
| `copilot/get-copilot-team-customizations` | `GET /orgs/{org}/teams/{team_slug}/copilot/customizations` | `gthb <profile> api copilot get-copilot-team-customizations` | read | — | generated | Get Copilot customizations for a team |
| `teams/list-pending-invitations-in-org` | `GET /orgs/{org}/teams/{team_slug}/invitations` | `gthb <profile> api teams list-pending-invitations-in-org` | read | — | generated | List pending team invitations |
| `teams/list-members-in-org` | `GET /orgs/{org}/teams/{team_slug}/members` | `gthb <profile> api teams list-members-in-org` | read | — | generated | List team members |
| `teams/get-membership-for-user-in-org` | `GET /orgs/{org}/teams/{team_slug}/memberships/{username}` | `gthb <profile> api teams get-membership-for-user-in-org` | read | — | generated | Get team membership for a user |
| `teams/list-repos-in-org` | `GET /orgs/{org}/teams/{team_slug}/repos` | `gthb <profile> api teams list-repos-in-org` | read | — | generated | List team repositories |
| `teams/check-permissions-for-repo-in-org` | `GET /orgs/{org}/teams/{team_slug}/repos/{owner}/{repo}` | `gthb <profile> api teams check-permissions-for-repo-in-org` | read | — | generated | Check team permissions for a repository |
| `teams/list-child-in-org` | `GET /orgs/{org}/teams/{team_slug}/teams` | `gthb <profile> api teams list-child-in-org` | read | — | generated | List child teams |
| `rate-limit/get` | `GET /rate_limit` | `gthb <profile> api rate-limit-get` | read | — | generated | Get rate limit status for the authenticated user |
| `repos/get` | `GET /repos/{owner}/{repo}` | `gthb <profile> api repos get` | read | — | generated | Get a repository |
| `actions/list-artifacts-for-repo` | `GET /repos/{owner}/{repo}/actions/artifacts` | `gthb <profile> api actions list-artifacts-for-repo` | read | — | generated | List artifacts for a repository |
| `actions/get-artifact` | `GET /repos/{owner}/{repo}/actions/artifacts/{artifact_id}` | `gthb <profile> api actions get-artifact` | read | — | generated | Get an artifact |
| `actions/download-artifact` | `GET /repos/{owner}/{repo}/actions/artifacts/{artifact_id}/{archive_format}` | `gthb <profile> api actions download-artifact` | read | — | generated | Download an artifact |
| `actions/get-actions-cache-retention-limit-for-repository` | `GET /repos/{owner}/{repo}/actions/cache/retention-limit` | `gthb <profile> api actions get-actions-cache-retention-limit-for-repository` | read | — | generated | Get GitHub Actions cache retention limit for a repository |
| `actions/get-actions-cache-storage-limit-for-repository` | `GET /repos/{owner}/{repo}/actions/cache/storage-limit` | `gthb <profile> api actions get-actions-cache-storage-limit-for-repository` | read | — | generated | Get GitHub Actions cache storage limit for a repository |
| `actions/get-actions-cache-usage` | `GET /repos/{owner}/{repo}/actions/cache/usage` | `gthb <profile> api actions get-actions-cache-usage` | read | — | generated | Get GitHub Actions cache usage for a repository |
| `actions/get-actions-cache-list` | `GET /repos/{owner}/{repo}/actions/caches` | `gthb <profile> api actions get-actions-cache-list` | read | — | generated | List GitHub Actions caches for a repository |
| `actions/list-concurrency-groups-for-repository` | `GET /repos/{owner}/{repo}/actions/concurrency_groups` | `gthb <profile> api actions list-concurrency-groups-for-repository` | read | — | generated | List concurrency groups for a repository |
| `actions/get-concurrency-group-for-repository` | `GET /repos/{owner}/{repo}/actions/concurrency_groups/{concurrency_group_name}` | `gthb <profile> api actions get-concurrency-group-for-repository` | read | — | generated | Get a concurrency group for a repository |
| `actions/get-job-for-workflow-run` | `GET /repos/{owner}/{repo}/actions/jobs/{job_id}` | `gthb <profile> api actions get-job-for-workflow-run` | read | — | generated | Get a job for a workflow run |
| `actions/download-job-logs-for-workflow-run` | `GET /repos/{owner}/{repo}/actions/jobs/{job_id}/logs` | `gthb <profile> api actions download-job-logs-for-workflow-run` | read | — | generated | Download job logs for a workflow run |
| `actions/download-step-logs-for-workflow-run-job` | `GET /repos/{owner}/{repo}/actions/jobs/{job_id}/steps/{step_number}/logs` | `gthb <profile> api actions download-step-logs-for-workflow-run-job` | read | — | generated | Download step logs for a workflow run job |
| `actions/get-custom-oidc-sub-claim-for-repo` | `GET /repos/{owner}/{repo}/actions/oidc/customization/sub` | `gthb <profile> api actions get-custom-oidc-sub-claim-for-repo` | read | — | generated | Get the customization template for an OIDC subject claim for a repository |
| `actions/list-repo-organization-secrets` | `GET /repos/{owner}/{repo}/actions/organization-secrets` | `gthb <profile> api actions list-repo-organization-secrets` | read | — | generated | List repository organization secrets |
| `actions/list-repo-organization-variables` | `GET /repos/{owner}/{repo}/actions/organization-variables` | `gthb <profile> api actions list-repo-organization-variables` | read | — | generated | List repository organization variables |
| `actions/get-github-actions-permissions-repository` | `GET /repos/{owner}/{repo}/actions/permissions` | `gthb <profile> api actions get-github-actions-permissions-repository` | read | — | generated | Get GitHub Actions permissions for a repository |
| `actions/get-workflow-access-to-repository` | `GET /repos/{owner}/{repo}/actions/permissions/access` | `gthb <profile> api actions get-workflow-access-to-repository` | read | — | generated | Get the level of access for workflows outside of the repository |
| `actions/get-artifact-and-log-retention-settings-repository` | `GET /repos/{owner}/{repo}/actions/permissions/artifact-and-log-retention` | `gthb <profile> api actions get-artifact-and-log-retention-settings-repository` | read | — | generated | Get artifact and log retention settings for a repository |
| `actions/get-fork-pr-contributor-approval-permissions-repository` | `GET /repos/{owner}/{repo}/actions/permissions/fork-pr-contributor-approval` | `gthb <profile> api actions get-fork-pr-contributor-approval-permissions-repository` | read | — | generated | Get fork PR contributor approval permissions for a repository |
| `actions/get-private-repo-fork-pr-workflows-settings-repository` | `GET /repos/{owner}/{repo}/actions/permissions/fork-pr-workflows-private-repos` | `gthb <profile> api actions get-private-repo-fork-pr-workflows-settings-repository` | read | — | generated | Get private repo fork PR workflow settings for a repository |
| `actions/get-allowed-actions-repository` | `GET /repos/{owner}/{repo}/actions/permissions/selected-actions` | `gthb <profile> api actions get-allowed-actions-repository` | read | — | generated | Get allowed actions and reusable workflows for a repository |
| `actions/get-github-actions-default-workflow-permissions-repository` | `GET /repos/{owner}/{repo}/actions/permissions/workflow` | `gthb <profile> api actions get-github-actions-default-workflow-permissions-repository` | read | — | generated | Get default workflow permissions for a repository |
| `actions/get-repo-actions-policies` | `GET /repos/{owner}/{repo}/actions/policies` | `gthb <profile> api actions get-repo-actions-policies` | read | — | generated | List repository Actions policies |
| `actions/get-repo-actions-policy` | `GET /repos/{owner}/{repo}/actions/policies/{policy_id}` | `gthb <profile> api actions get-repo-actions-policy` | read | — | generated | Get a repository Actions policy |
| `actions/list-self-hosted-runners-for-repo` | `GET /repos/{owner}/{repo}/actions/runners` | `gthb <profile> api actions list-self-hosted-runners-for-repo` | read | — | generated | List self-hosted runners for a repository |
| `actions/get-runner-version-deprecation-for-repo` | `GET /repos/{owner}/{repo}/actions/runners/deprecations/{version}` | `gthb <profile> api actions get-runner-version-deprecation-for-repo` | read | — | generated | Get runner version end-of-life schedule for a repository |
| `actions/list-runner-applications-for-repo` | `GET /repos/{owner}/{repo}/actions/runners/downloads` | `gthb <profile> api actions list-runner-applications-for-repo` | read | — | generated | List runner applications for a repository |
| `actions/get-self-hosted-runner-for-repo` | `GET /repos/{owner}/{repo}/actions/runners/{runner_id}` | `gthb <profile> api actions get-self-hosted-runner-for-repo` | read | — | generated | Get a self-hosted runner for a repository |
| `actions/list-labels-for-self-hosted-runner-for-repo` | `GET /repos/{owner}/{repo}/actions/runners/{runner_id}/labels` | `gthb <profile> api actions list-labels-for-self-hosted-runner-for-repo` | read | — | generated | List labels for a self-hosted runner for a repository |
| `actions/list-workflow-runs-for-repo` | `GET /repos/{owner}/{repo}/actions/runs` | `gthb <profile> api actions list-workflow-runs-for-repo` | read | — | generated | List workflow runs for a repository |
| `actions/get-workflow-run` | `GET /repos/{owner}/{repo}/actions/runs/{run_id}` | `gthb <profile> api actions get-workflow-run` | read | — | generated | Get a workflow run |
| `actions/get-reviews-for-run` | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/approvals` | `gthb <profile> api actions get-reviews-for-run` | read | — | generated | Get the review history for a workflow run |
| `actions/list-workflow-run-artifacts` | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/artifacts` | `gthb <profile> api actions list-workflow-run-artifacts` | read | — | generated | List workflow run artifacts |
| `actions/get-workflow-run-attempt` | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/attempts/{attempt_number}` | `gthb <profile> api actions get-workflow-run-attempt` | read | — | generated | Get a workflow run attempt |
| `actions/list-jobs-for-workflow-run-attempt` | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/attempts/{attempt_number}/jobs` | `gthb <profile> api actions list-jobs-for-workflow-run-attempt` | read | — | generated | List jobs for a workflow run attempt |
| `actions/download-workflow-run-attempt-logs` | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/attempts/{attempt_number}/logs` | `gthb <profile> api actions download-workflow-run-attempt-logs` | read | — | generated | Download workflow run attempt logs |
| `actions/list-concurrency-groups-for-workflow-run` | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/concurrency_groups` | `gthb <profile> api actions list-concurrency-groups-for-workflow-run` | read | — | generated | List concurrency groups for a workflow run |
| `actions/list-jobs-for-workflow-run` | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/jobs` | `gthb <profile> api actions list-jobs-for-workflow-run` | read | — | generated | List jobs for a workflow run |
| `actions/download-workflow-run-logs` | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/logs` | `gthb <profile> api actions download-workflow-run-logs` | read | — | generated | Download workflow run logs |
| `actions/get-pending-deployments-for-run` | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/pending_deployments` | `gthb <profile> api actions get-pending-deployments-for-run` | read | — | generated | Get pending deployments for a workflow run |
| `actions/get-workflow-run-usage` | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/timing` | `gthb <profile> api actions get-workflow-run-usage` | read | — | generated | Get workflow run usage |
| `actions/list-repo-secrets` | `GET /repos/{owner}/{repo}/actions/secrets` | `gthb <profile> api actions list-repo-secrets` | read | — | generated | List repository secrets |
| `actions/get-repo-public-key` | `GET /repos/{owner}/{repo}/actions/secrets/public-key` | `gthb <profile> api actions get-repo-public-key` | read | — | generated | Get a repository public key |
| `actions/get-repo-secret` | `GET /repos/{owner}/{repo}/actions/secrets/{secret_name}` | `gthb <profile> api actions get-repo-secret` | read | — | generated | Get a repository secret |
| `actions/list-repo-variables` | `GET /repos/{owner}/{repo}/actions/variables` | `gthb <profile> api actions list-repo-variables` | read | — | generated | List repository variables |
| `actions/get-repo-variable` | `GET /repos/{owner}/{repo}/actions/variables/{name}` | `gthb <profile> api actions get-repo-variable` | read | — | generated | Get a repository variable |
| `actions/list-repo-workflows` | `GET /repos/{owner}/{repo}/actions/workflows` | `gthb <profile> api actions list-repo-workflows` | read | — | generated | List repository workflows |
| `actions/get-workflow` | `GET /repos/{owner}/{repo}/actions/workflows/{workflow_id}` | `gthb <profile> api actions get-workflow` | read | — | generated | Get a workflow |
| `actions/list-workflow-runs` | `GET /repos/{owner}/{repo}/actions/workflows/{workflow_id}/runs` | `gthb <profile> api actions list-workflow-runs` | read | — | generated | List workflow runs for a workflow |
| `actions/get-workflow-usage` | `GET /repos/{owner}/{repo}/actions/workflows/{workflow_id}/timing` | `gthb <profile> api actions get-workflow-usage` | read | — | generated | Get workflow usage |
| `repos/list-activities` | `GET /repos/{owner}/{repo}/activity` | `gthb <profile> api repos list-activities` | read | — | generated | List repository activities |
| `agents/list-repo-organization-secrets` | `GET /repos/{owner}/{repo}/agents/organization-secrets` | `gthb <profile> api agents list-repo-organization-secrets` | read | — | generated | List repository organization secrets |
| `agents/list-repo-organization-variables` | `GET /repos/{owner}/{repo}/agents/organization-variables` | `gthb <profile> api agents list-repo-organization-variables` | read | — | generated | List repository organization variables |
| `agents/list-repo-secrets` | `GET /repos/{owner}/{repo}/agents/secrets` | `gthb <profile> api agents list-repo-secrets` | read | — | generated | List repository secrets |
| `agents/get-repo-public-key` | `GET /repos/{owner}/{repo}/agents/secrets/public-key` | `gthb <profile> api agents get-repo-public-key` | read | — | generated | Get a repository public key |
| `agents/get-repo-secret` | `GET /repos/{owner}/{repo}/agents/secrets/{secret_name}` | `gthb <profile> api agents get-repo-secret` | read | — | generated | Get a repository secret |
| `agents/list-repo-variables` | `GET /repos/{owner}/{repo}/agents/variables` | `gthb <profile> api agents list-repo-variables` | read | — | generated | List repository variables |
| `agents/get-repo-variable` | `GET /repos/{owner}/{repo}/agents/variables/{name}` | `gthb <profile> api agents get-repo-variable` | read | — | generated | Get a repository variable |
| `issues/list-assignees` | `GET /repos/{owner}/{repo}/assignees` | `gthb <profile> api issues list-assignees` | read | — | generated | List assignees |
| `issues/check-user-can-be-assigned` | `GET /repos/{owner}/{repo}/assignees/{assignee}` | `gthb <profile> api issues check-user-can-be-assigned` | read | — | generated | Check if a user can be assigned |
| `repos/list-attestations` | `GET /repos/{owner}/{repo}/attestations/{subject_digest}` | `gthb <profile> api repos list-attestations` | read | — | generated | List attestations |
| `repos/list-autolinks` | `GET /repos/{owner}/{repo}/autolinks` | `gthb <profile> api repos list-autolinks` | read | — | generated | Get all autolinks of a repository |
| `repos/get-autolink` | `GET /repos/{owner}/{repo}/autolinks/{autolink_id}` | `gthb <profile> api repos get-autolink` | read | — | generated | Get an autolink reference of a repository |
| `repos/check-automated-security-fixes` | `GET /repos/{owner}/{repo}/automated-security-fixes` | `gthb <profile> api repos check-automated-security-fixes` | read | — | generated | Check if Dependabot security updates are enabled for a repository |
| `repos/list-branches` | `GET /repos/{owner}/{repo}/branches` | `gthb <profile> api repos list-branches` | read | — | generated | List branches |
| `repos/get-branch` | `GET /repos/{owner}/{repo}/branches/{branch}` | `gthb <profile> api repos get-branch` | read | — | generated | Get a branch |
| `repos/get-branch-protection` | `GET /repos/{owner}/{repo}/branches/{branch}/protection` | `gthb <profile> api repos get-branch-protection` | read | — | generated | Get branch protection |
| `repos/get-admin-branch-protection` | `GET /repos/{owner}/{repo}/branches/{branch}/protection/enforce_admins` | `gthb <profile> api repos get-admin-branch-protection` | read | — | generated | Get admin branch protection |
| `repos/get-pull-request-review-protection` | `GET /repos/{owner}/{repo}/branches/{branch}/protection/required_pull_request_reviews` | `gthb <profile> api repos get-pull-request-review-protection` | read | — | generated | Get pull request review protection |
| `repos/get-commit-signature-protection` | `GET /repos/{owner}/{repo}/branches/{branch}/protection/required_signatures` | `gthb <profile> api repos get-commit-signature-protection` | read | — | generated | Get commit signature protection |
| `repos/get-status-checks-protection` | `GET /repos/{owner}/{repo}/branches/{branch}/protection/required_status_checks` | `gthb <profile> api repos get-status-checks-protection` | read | — | generated | Get status checks protection |
| `repos/get-all-status-check-contexts` | `GET /repos/{owner}/{repo}/branches/{branch}/protection/required_status_checks/contexts` | `gthb <profile> api repos get-all-status-check-contexts` | read | — | generated | Get all status check contexts |
| `repos/get-access-restrictions` | `GET /repos/{owner}/{repo}/branches/{branch}/protection/restrictions` | `gthb <profile> api repos get-access-restrictions` | read | — | generated | Get access restrictions |
| `repos/get-apps-with-access-to-protected-branch` | `GET /repos/{owner}/{repo}/branches/{branch}/protection/restrictions/apps` | `gthb <profile> api repos get-apps-with-access-to-protected-branch` | read | — | generated | Get apps with access to the protected branch |
| `repos/get-teams-with-access-to-protected-branch` | `GET /repos/{owner}/{repo}/branches/{branch}/protection/restrictions/teams` | `gthb <profile> api repos get-teams-with-access-to-protected-branch` | read | — | generated | Get teams with access to the protected branch |
| `repos/get-users-with-access-to-protected-branch` | `GET /repos/{owner}/{repo}/branches/{branch}/protection/restrictions/users` | `gthb <profile> api repos get-users-with-access-to-protected-branch` | read | — | generated | Get users with access to the protected branch |
| `checks/get` | `GET /repos/{owner}/{repo}/check-runs/{check_run_id}` | `gthb <profile> api checks get` | read | — | generated | Get a check run |
| `checks/list-annotations` | `GET /repos/{owner}/{repo}/check-runs/{check_run_id}/annotations` | `gthb <profile> api checks list-annotations` | read | — | generated | List check run annotations |
| `checks/get-suite` | `GET /repos/{owner}/{repo}/check-suites/{check_suite_id}` | `gthb <profile> api checks get-suite` | read | — | generated | Get a check suite |
| `checks/list-for-suite` | `GET /repos/{owner}/{repo}/check-suites/{check_suite_id}/check-runs` | `gthb <profile> api checks list-for-suite` | read | — | generated | List check runs in a check suite |
| `code-quality/list-findings-for-repo` | `GET /repos/{owner}/{repo}/code-quality/findings` | `gthb <profile> api code-quality list-findings-for-repo` | read | — | generated | List code quality findings for a repository |
| `code-quality/get-finding` | `GET /repos/{owner}/{repo}/code-quality/findings/{finding_number}` | `gthb <profile> api code-quality get-finding` | read | — | generated | Get a code quality finding |
| `code-quality/get-setup` | `GET /repos/{owner}/{repo}/code-quality/setup` | `gthb <profile> api code-quality get-setup` | read | — | generated | Get a code quality setup configuration |
| `code-scanning/get-ai-scan-enablement` | `GET /repos/{owner}/{repo}/code-scanning/ai-scan` | `gthb <profile> api code-scanning get-ai-scan-enablement` | read | — | generated | Get AI Scan enablement for a repository |
| `code-scanning/list-alerts-for-repo` | `GET /repos/{owner}/{repo}/code-scanning/alerts` | `gthb <profile> api code-scanning list-alerts-for-repo` | read | — | generated | List code scanning alerts for a repository |
| `code-scanning/get-alert` | `GET /repos/{owner}/{repo}/code-scanning/alerts/{alert_number}` | `gthb <profile> api code-scanning get-alert` | read | — | generated | Get a code scanning alert |
| `code-scanning/get-autofix` | `GET /repos/{owner}/{repo}/code-scanning/alerts/{alert_number}/autofix` | `gthb <profile> api code-scanning get-autofix` | read | — | generated | Get the status of an autofix for a code scanning alert |
| `code-scanning/list-alert-instances` | `GET /repos/{owner}/{repo}/code-scanning/alerts/{alert_number}/instances` | `gthb <profile> api code-scanning list-alert-instances` | read | — | generated | List instances of a code scanning alert |
| `code-scanning/list-recent-analyses` | `GET /repos/{owner}/{repo}/code-scanning/analyses` | `gthb <profile> api code-scanning list-recent-analyses` | read | — | generated | List code scanning analyses for a repository |
| `code-scanning/get-analysis` | `GET /repos/{owner}/{repo}/code-scanning/analyses/{analysis_id}` | `gthb <profile> api code-scanning get-analysis` | read | — | generated | Get a code scanning analysis for a repository |
| `code-scanning/list-codeql-databases` | `GET /repos/{owner}/{repo}/code-scanning/codeql/databases` | `gthb <profile> api code-scanning list-codeql-databases` | read | — | generated | List CodeQL databases for a repository |
| `code-scanning/get-codeql-database` | `GET /repos/{owner}/{repo}/code-scanning/codeql/databases/{language}` | `gthb <profile> api code-scanning get-codeql-database` | read | — | generated | Get a CodeQL database for a repository |
| `code-scanning/get-variant-analysis` | `GET /repos/{owner}/{repo}/code-scanning/codeql/variant-analyses/{codeql_variant_analysis_id}` | `gthb <profile> api code-scanning get-variant-analysis` | read | — | generated | Get the summary of a CodeQL variant analysis |
| `code-scanning/get-variant-analysis-repo-task` | `GET /repos/{owner}/{repo}/code-scanning/codeql/variant-analyses/{codeql_variant_analysis_id}/repos/{repo_owner}/{repo_name}` | `gthb <profile> api code-scanning get-variant-analysis-repo-task` | read | — | generated | Get the analysis status of a repository in a CodeQL variant analysis |
| `code-scanning/get-default-setup` | `GET /repos/{owner}/{repo}/code-scanning/default-setup` | `gthb <profile> api code-scanning get-default-setup` | read | — | generated | Get a code scanning default setup configuration |
| `code-scanning/get-sarif` | `GET /repos/{owner}/{repo}/code-scanning/sarifs/{sarif_id}` | `gthb <profile> api code-scanning get-sarif` | read | — | generated | Get information about a SARIF upload |
| `code-security/get-configuration-for-repository` | `GET /repos/{owner}/{repo}/code-security-configuration` | `gthb <profile> api code-security get-configuration-for-repository` | read | — | generated | Get the code security configuration associated with a repository |
| `repos/codeowners-errors` | `GET /repos/{owner}/{repo}/codeowners/errors` | `gthb <profile> api repos codeowners-errors` | read | — | generated | List CODEOWNERS errors |
| `codespaces/list-in-repository-for-authenticated-user` | `GET /repos/{owner}/{repo}/codespaces` | `gthb <profile> api codespaces list-in-repository-for-authenticated-user` | read | — | generated | List codespaces in a repository for the authenticated user |
| `codespaces/list-devcontainers-in-repository-for-authenticated-user` | `GET /repos/{owner}/{repo}/codespaces/devcontainers` | `gthb <profile> api codespaces list-devcontainers-in-repository-for-authenticated-user` | read | — | generated | List devcontainer configurations in a repository for the authenticated user |
| `codespaces/repo-machines-for-authenticated-user` | `GET /repos/{owner}/{repo}/codespaces/machines` | `gthb <profile> api codespaces repo-machines-for-authenticated-user` | read | — | generated | List available machine types for a repository |
| `codespaces/pre-flight-with-repo-for-authenticated-user` | `GET /repos/{owner}/{repo}/codespaces/new` | `gthb <profile> api codespaces pre-flight-with-repo-for-authenticated-user` | read | — | generated | Get default attributes for a codespace |
| `codespaces/check-permissions-for-devcontainer` | `GET /repos/{owner}/{repo}/codespaces/permissions_check` | `gthb <profile> api codespaces check-permissions-for-devcontainer` | read | — | generated | Check if permissions defined by a devcontainer have been accepted by the authenticated user |
| `codespaces/list-repo-secrets` | `GET /repos/{owner}/{repo}/codespaces/secrets` | `gthb <profile> api codespaces list-repo-secrets` | read | — | generated | List repository secrets |
| `codespaces/get-repo-public-key` | `GET /repos/{owner}/{repo}/codespaces/secrets/public-key` | `gthb <profile> api codespaces get-repo-public-key` | read | — | generated | Get a repository public key |
| `codespaces/get-repo-secret` | `GET /repos/{owner}/{repo}/codespaces/secrets/{secret_name}` | `gthb <profile> api codespaces get-repo-secret` | read | — | generated | Get a repository secret |
| `repos/list-collaborators` | `GET /repos/{owner}/{repo}/collaborators` | `gthb <profile> api repos list-collaborators` | read | — | generated | List repository collaborators |
| `repos/check-collaborator` | `GET /repos/{owner}/{repo}/collaborators/{username}` | `gthb <profile> api repos check-collaborator` | read | — | generated | Check if a user is a repository collaborator |
| `repos/get-collaborator-permission-level` | `GET /repos/{owner}/{repo}/collaborators/{username}/permission` | `gthb <profile> api repos get-collaborator-permission-level` | read | — | generated | Get repository permissions for a user |
| `repos/list-commit-comments-for-repo` | `GET /repos/{owner}/{repo}/comments` | `gthb <profile> api repos list-commit-comments-for-repo` | read | — | generated | List commit comments for a repository |
| `repos/get-commit-comment` | `GET /repos/{owner}/{repo}/comments/{comment_id}` | `gthb <profile> api repos get-commit-comment` | read | — | generated | Get a commit comment |
| `reactions/list-for-commit-comment` | `GET /repos/{owner}/{repo}/comments/{comment_id}/reactions` | `gthb <profile> api reactions list-for-commit-comment` | read | — | generated | List reactions for a commit comment |
| `repos/list-commits` | `GET /repos/{owner}/{repo}/commits` | `gthb <profile> api repos list-commits` | read | — | generated | List commits |
| `repos/list-branches-for-head-commit` | `GET /repos/{owner}/{repo}/commits/{commit_sha}/branches-where-head` | `gthb <profile> api repos list-branches-for-head-commit` | read | — | generated | List branches for HEAD commit |
| `repos/list-comments-for-commit` | `GET /repos/{owner}/{repo}/commits/{commit_sha}/comments` | `gthb <profile> api repos list-comments-for-commit` | read | — | generated | List commit comments |
| `repos/list-pull-requests-associated-with-commit` | `GET /repos/{owner}/{repo}/commits/{commit_sha}/pulls` | `gthb <profile> api repos list-pull-requests-associated-with-commit` | read | — | generated | List pull requests associated with a commit |
| `repos/get-commit` | `GET /repos/{owner}/{repo}/commits/{ref}` | `gthb <profile> api repos get-commit` | read | — | generated | Get a commit |
| `checks/list-for-ref` | `GET /repos/{owner}/{repo}/commits/{ref}/check-runs` | `gthb <profile> api checks list-for-ref` | read | — | generated | List check runs for a Git reference |
| `checks/list-suites-for-ref` | `GET /repos/{owner}/{repo}/commits/{ref}/check-suites` | `gthb <profile> api checks list-suites-for-ref` | read | — | generated | List check suites for a Git reference |
| `repos/get-combined-status-for-ref` | `GET /repos/{owner}/{repo}/commits/{ref}/status` | `gthb <profile> api repos get-combined-status-for-ref` | read | — | generated | Get the combined status for a specific reference |
| `repos/list-commit-statuses-for-ref` | `GET /repos/{owner}/{repo}/commits/{ref}/statuses` | `gthb <profile> api repos list-commit-statuses-for-ref` | read | — | generated | List commit statuses for a reference |
| `repos/get-community-profile-metrics` | `GET /repos/{owner}/{repo}/community/profile` | `gthb <profile> api repos get-community-profile-metrics` | read | — | generated | Get community profile metrics |
| `repos/compare-commits` | `GET /repos/{owner}/{repo}/compare/{basehead}` | `gthb <profile> api repos compare-commits` | read | — | generated | Compare two commits |
| `repos/get-content` | `GET /repos/{owner}/{repo}/contents/{path}` | `gthb <profile> api repos get-content` | read | contract | generated | Get repository content |
| `repos/list-contributors` | `GET /repos/{owner}/{repo}/contributors` | `gthb <profile> api repos list-contributors` | read | — | generated | List repository contributors |
| `copilot/get-copilot-cloud-agent-configuration` | `GET /repos/{owner}/{repo}/copilot/cloud-agent/configuration` | `gthb <profile> api copilot get-copilot-cloud-agent-configuration` | read | — | generated | Get Copilot cloud agent configuration for a repository |
| `copilot/get-repository-code-review-settings` | `GET /repos/{owner}/{repo}/copilot/code-review/settings` | `gthb <profile> api copilot get-repository-code-review-settings` | read | — | generated | Get Copilot code review settings for a repository |
| `dependabot/list-alerts-for-repo` | `GET /repos/{owner}/{repo}/dependabot/alerts` | `gthb <profile> api dependabot list-alerts-for-repo` | read | — | generated | List Dependabot alerts for a repository |
| `dependabot/get-alert` | `GET /repos/{owner}/{repo}/dependabot/alerts/{alert_number}` | `gthb <profile> api dependabot get-alert` | read | — | generated | Get a Dependabot alert |
| `dependabot/get-repository-runner-settings` | `GET /repos/{owner}/{repo}/dependabot/runner-settings` | `gthb <profile> api dependabot get-repository-runner-settings` | read | — | generated | Get repository Dependabot runner settings |
| `dependabot/list-repo-secrets` | `GET /repos/{owner}/{repo}/dependabot/secrets` | `gthb <profile> api dependabot list-repo-secrets` | read | — | generated | List repository secrets |
| `dependabot/get-repo-public-key` | `GET /repos/{owner}/{repo}/dependabot/secrets/public-key` | `gthb <profile> api dependabot get-repo-public-key` | read | — | generated | Get a repository public key |
| `dependabot/get-repo-secret` | `GET /repos/{owner}/{repo}/dependabot/secrets/{secret_name}` | `gthb <profile> api dependabot get-repo-secret` | read | — | generated | Get a repository secret |
| `dependency-graph/diff-range` | `GET /repos/{owner}/{repo}/dependency-graph/compare/{basehead}` | `gthb <profile> api dependency-graph diff-range` | read | — | generated | Get a diff of the dependencies between commits |
| `dependency-graph/export-sbom` | `GET /repos/{owner}/{repo}/dependency-graph/sbom` | `gthb <profile> api dependency-graph export-sbom` | read | — | deprecated | Export a software bill of materials (SBOM) for a repository. |
| `dependency-graph/fetch-sbom-report` | `GET /repos/{owner}/{repo}/dependency-graph/sbom/fetch-report/{sbom_uuid}` | `gthb <profile> api dependency-graph fetch-sbom-report` | read | — | generated | Fetch a software bill of materials (SBOM) for a repository. |
| `dependency-graph/generate-sbom-report` | `GET /repos/{owner}/{repo}/dependency-graph/sbom/generate-report` | `gthb <profile> api dependency-graph generate-sbom-report` | read | — | generated | Request generation of a software bill of materials (SBOM) for a repository. |
| `repos/list-deployments` | `GET /repos/{owner}/{repo}/deployments` | `gthb <profile> api repos list-deployments` | read | — | generated | List deployments |
| `repos/get-deployment` | `GET /repos/{owner}/{repo}/deployments/{deployment_id}` | `gthb <profile> api repos get-deployment` | read | — | generated | Get a deployment |
| `repos/list-deployment-statuses` | `GET /repos/{owner}/{repo}/deployments/{deployment_id}/statuses` | `gthb <profile> api repos list-deployment-statuses` | read | — | generated | List deployment statuses |
| `repos/get-deployment-status` | `GET /repos/{owner}/{repo}/deployments/{deployment_id}/statuses/{status_id}` | `gthb <profile> api repos get-deployment-status` | read | — | generated | Get a deployment status |
| `repos/get-all-environments` | `GET /repos/{owner}/{repo}/environments` | `gthb <profile> api repos get-all-environments` | read | — | generated | List environments |
| `repos/get-environment` | `GET /repos/{owner}/{repo}/environments/{environment_name}` | `gthb <profile> api repos get-environment` | read | — | generated | Get an environment |
| `repos/list-deployment-branch-policies` | `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment-branch-policies` | `gthb <profile> api repos list-deployment-branch-policies` | read | — | generated | List deployment branch policies |
| `repos/get-deployment-branch-policy` | `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment-branch-policies/{branch_policy_id}` | `gthb <profile> api repos get-deployment-branch-policy` | read | — | generated | Get a deployment branch policy |
| `repos/get-all-deployment-protection-rules` | `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment_protection_rules` | `gthb <profile> api repos get-all-deployment-protection-rules` | read | — | generated | Get all deployment protection rules for an environment |
| `repos/list-custom-deployment-rule-integrations` | `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment_protection_rules/apps` | `gthb <profile> api repos list-custom-deployment-rule-integrations` | read | — | generated | List custom deployment rule integrations available for an environment |
| `repos/get-custom-deployment-protection-rule` | `GET /repos/{owner}/{repo}/environments/{environment_name}/deployment_protection_rules/{protection_rule_id}` | `gthb <profile> api repos get-custom-deployment-protection-rule` | read | — | generated | Get a custom deployment protection rule |
| `actions/list-environment-secrets` | `GET /repos/{owner}/{repo}/environments/{environment_name}/secrets` | `gthb <profile> api actions list-environment-secrets` | read | — | generated | List environment secrets |
| `actions/get-environment-public-key` | `GET /repos/{owner}/{repo}/environments/{environment_name}/secrets/public-key` | `gthb <profile> api actions get-environment-public-key` | read | — | generated | Get an environment public key |
| `actions/get-environment-secret` | `GET /repos/{owner}/{repo}/environments/{environment_name}/secrets/{secret_name}` | `gthb <profile> api actions get-environment-secret` | read | — | generated | Get an environment secret |
| `actions/list-environment-variables` | `GET /repos/{owner}/{repo}/environments/{environment_name}/variables` | `gthb <profile> api actions list-environment-variables` | read | — | generated | List environment variables |
| `actions/get-environment-variable` | `GET /repos/{owner}/{repo}/environments/{environment_name}/variables/{name}` | `gthb <profile> api actions get-environment-variable` | read | — | generated | Get an environment variable |
| `activity/list-repo-events` | `GET /repos/{owner}/{repo}/events` | `gthb <profile> api activity list-repo-events` | read | — | generated | List repository events |
| `repos/list-forks` | `GET /repos/{owner}/{repo}/forks` | `gthb <profile> api repos list-forks` | read | — | generated | List forks |
| `git/get-blob` | `GET /repos/{owner}/{repo}/git/blobs/{file_sha}` | `gthb <profile> api git get-blob` | read | — | generated | Get a blob |
| `git/get-commit` | `GET /repos/{owner}/{repo}/git/commits/{commit_sha}` | `gthb <profile> api git get-commit` | read | — | generated | Get a commit object |
| `git/list-matching-refs` | `GET /repos/{owner}/{repo}/git/matching-refs/{ref}` | `gthb <profile> api git list-matching-refs` | read | — | generated | List matching references |
| `git/get-ref` | `GET /repos/{owner}/{repo}/git/ref/{ref}` | `gthb <profile> api git get-ref` | read | — | generated | Get a reference |
| `git/get-tag` | `GET /repos/{owner}/{repo}/git/tags/{tag_sha}` | `gthb <profile> api git get-tag` | read | — | generated | Get a tag |
| `git/get-tree` | `GET /repos/{owner}/{repo}/git/trees/{tree_sha}` | `gthb <profile> api git get-tree` | read | — | generated | Get a tree |
| `repos/get-hash-algorithm` | `GET /repos/{owner}/{repo}/hash-algorithm` | `gthb <profile> api repos get-hash-algorithm` | read | — | generated | Get the hash algorithm for a repository |
| `repos/list-webhooks` | `GET /repos/{owner}/{repo}/hooks` | `gthb <profile> api repos list-webhooks` | read | — | generated | List repository webhooks |
| `repos/get-webhook` | `GET /repos/{owner}/{repo}/hooks/{hook_id}` | `gthb <profile> api repos get-webhook` | read | — | generated | Get a repository webhook |
| `repos/get-webhook-config-for-repo` | `GET /repos/{owner}/{repo}/hooks/{hook_id}/config` | `gthb <profile> api repos get-webhook-config-for-repo` | read | — | generated | Get a webhook configuration for a repository |
| `repos/list-webhook-deliveries` | `GET /repos/{owner}/{repo}/hooks/{hook_id}/deliveries` | `gthb <profile> api repos list-webhook-deliveries` | read | — | generated | List deliveries for a repository webhook |
| `repos/get-webhook-delivery` | `GET /repos/{owner}/{repo}/hooks/{hook_id}/deliveries/{delivery_id}` | `gthb <profile> api repos get-webhook-delivery` | read | — | generated | Get a delivery for a repository webhook |
| `repos/check-immutable-releases` | `GET /repos/{owner}/{repo}/immutable-releases` | `gthb <profile> api repos check-immutable-releases` | read | — | generated | Check if immutable releases are enabled for a repository |
| `migrations/get-import-status` | `GET /repos/{owner}/{repo}/import` | `gthb <profile> api migrations get-import-status` | read | — | deprecated | Get an import status |
| `migrations/get-commit-authors` | `GET /repos/{owner}/{repo}/import/authors` | `gthb <profile> api migrations get-commit-authors` | read | — | deprecated | Get commit authors |
| `migrations/get-large-files` | `GET /repos/{owner}/{repo}/import/large_files` | `gthb <profile> api migrations get-large-files` | read | — | deprecated | Get large files |
| `apps/get-repo-installation` | `GET /repos/{owner}/{repo}/installation` | `gthb <profile> api apps get-repo-installation` | read | — | generated | Get a repository installation for the authenticated app |
| `interactions/get-restrictions-for-repo` | `GET /repos/{owner}/{repo}/interaction-limits` | `gthb <profile> api interactions get-restrictions-for-repo` | read | — | generated | Get interaction restrictions for a repository |
| `interactions/get-pull-request-bypass-list-for-repo` | `GET /repos/{owner}/{repo}/interaction-limits/pulls/bypass-list` | `gthb <profile> api interactions get-pull-request-bypass-list-for-repo` | read | — | generated | Get pull request creation cap bypass list for a repository |
| `interactions/get-pull-request-creation-cap-for-repo` | `GET /repos/{owner}/{repo}/interaction-limits/pulls/creation-cap` | `gthb <profile> api interactions get-pull-request-creation-cap-for-repo` | read | — | generated | Get pull request creation cap for a repository |
| `repos/list-invitations` | `GET /repos/{owner}/{repo}/invitations` | `gthb <profile> api repos list-invitations` | read | — | generated | List repository invitations |
| `repos/list-issue-types` | `GET /repos/{owner}/{repo}/issue-types` | `gthb <profile> api repos list-issue-types` | read | — | generated | List issue types for a repository |
| `issues/list-for-repo` | `GET /repos/{owner}/{repo}/issues` | `gthb <profile> api issues list-for-repo` | read | — | generated | List repository issues |
| `issues/create` | `POST /repos/{owner}/{repo}/issues` | `gthb <profile> api issues create` | write | contract | generated | Create an issue |
| `issues/list-comments-for-repo` | `GET /repos/{owner}/{repo}/issues/comments` | `gthb <profile> api issues list-comments-for-repo` | read | — | generated | List issue comments for a repository |
| `issues/get-comment` | `GET /repos/{owner}/{repo}/issues/comments/{comment_id}` | `gthb <profile> api issues get-comment` | read | — | generated | Get an issue comment |
| `reactions/list-for-issue-comment` | `GET /repos/{owner}/{repo}/issues/comments/{comment_id}/reactions` | `gthb <profile> api reactions list-for-issue-comment` | read | — | generated | List reactions for an issue comment |
| `issues/list-events-for-repo` | `GET /repos/{owner}/{repo}/issues/events` | `gthb <profile> api issues list-events-for-repo` | read | — | generated | List issue events for a repository |
| `issues/get-event` | `GET /repos/{owner}/{repo}/issues/events/{event_id}` | `gthb <profile> api issues get-event` | read | — | generated | Get an issue event |
| `issues/get` | `GET /repos/{owner}/{repo}/issues/{issue_number}` | `gthb <profile> api issues get` | read | — | generated | Get an issue |
| `issues/update` | `PATCH /repos/{owner}/{repo}/issues/{issue_number}` | `gthb <profile> api issues update` | write | contract | generated | Update an issue |
| `issues/list-issue-artifacts` | `GET /repos/{owner}/{repo}/issues/{issue_number}/artifacts` | `gthb <profile> api issues list-issue-artifacts` | read | — | generated | List issue artifacts |
| `issues/get-issue-artifact` | `GET /repos/{owner}/{repo}/issues/{issue_number}/artifacts/{artifact_number}` | `gthb <profile> api issues get-issue-artifact` | read | — | generated | Get an issue artifact |
| `issues/check-user-can-be-assigned-to-issue` | `GET /repos/{owner}/{repo}/issues/{issue_number}/assignees/{assignee}` | `gthb <profile> api issues check-user-can-be-assigned-to-issue` | read | — | generated | Check if a user can be assigned to a issue |
| `issues/list-comments` | `GET /repos/{owner}/{repo}/issues/{issue_number}/comments` | `gthb <profile> api issues list-comments` | read | — | generated | List issue comments |
| `issues/create-comment` | `POST /repos/{owner}/{repo}/issues/{issue_number}/comments` | `gthb <profile> api issues create-comment` | write | contract | generated | Create an issue comment |
| `issues/list-dependencies-blocked-by` | `GET /repos/{owner}/{repo}/issues/{issue_number}/dependencies/blocked_by` | `gthb <profile> api issues list-dependencies-blocked-by` | read | — | generated | List dependencies an issue is blocked by |
| `issues/list-dependencies-blocking` | `GET /repos/{owner}/{repo}/issues/{issue_number}/dependencies/blocking` | `gthb <profile> api issues list-dependencies-blocking` | read | — | generated | List dependencies an issue is blocking |
| `issues/list-events` | `GET /repos/{owner}/{repo}/issues/{issue_number}/events` | `gthb <profile> api issues list-events` | read | — | generated | List issue events |
| `issues/list-issue-field-values-for-issue` | `GET /repos/{owner}/{repo}/issues/{issue_number}/issue-field-values` | `gthb <profile> api issues list-issue-field-values-for-issue` | read | — | generated | List issue field values for an issue |
| `issues/list-labels-on-issue` | `GET /repos/{owner}/{repo}/issues/{issue_number}/labels` | `gthb <profile> api issues list-labels-on-issue` | read | — | generated | List labels for an issue |
| `issues/get-parent` | `GET /repos/{owner}/{repo}/issues/{issue_number}/parent` | `gthb <profile> api issues get-parent` | read | — | generated | Get parent issue |
| `reactions/list-for-issue` | `GET /repos/{owner}/{repo}/issues/{issue_number}/reactions` | `gthb <profile> api reactions list-for-issue` | read | — | generated | List reactions for an issue |
| `issues/list-relates-to` | `GET /repos/{owner}/{repo}/issues/{issue_number}/relates_to` | `gthb <profile> api issues list-relates-to` | read | — | generated | List issues related to an issue |
| `issues/list-sub-issues` | `GET /repos/{owner}/{repo}/issues/{issue_number}/sub_issues` | `gthb <profile> api issues list-sub-issues` | read | — | generated | List sub-issues |
| `issues/list-suggestions` | `GET /repos/{owner}/{repo}/issues/{issue_number}/suggestions` | `gthb <profile> api issues list-suggestions` | read | — | generated | List issue suggestions |
| `issues/list-events-for-timeline` | `GET /repos/{owner}/{repo}/issues/{issue_number}/timeline` | `gthb <profile> api issues list-events-for-timeline` | read | — | generated | List timeline events for an issue |
| `repos/list-deploy-keys` | `GET /repos/{owner}/{repo}/keys` | `gthb <profile> api repos list-deploy-keys` | read | — | generated | List deploy keys |
| `repos/get-deploy-key` | `GET /repos/{owner}/{repo}/keys/{key_id}` | `gthb <profile> api repos get-deploy-key` | read | — | generated | Get a deploy key |
| `issues/list-labels-for-repo` | `GET /repos/{owner}/{repo}/labels` | `gthb <profile> api issues list-labels-for-repo` | read | — | generated | List labels for a repository |
| `issues/get-label` | `GET /repos/{owner}/{repo}/labels/{name}` | `gthb <profile> api issues get-label` | read | — | generated | Get a label |
| `repos/list-languages` | `GET /repos/{owner}/{repo}/languages` | `gthb <profile> api repos list-languages` | read | — | generated | List repository languages |
| `licenses/get-for-repo` | `GET /repos/{owner}/{repo}/license` | `gthb <profile> api licenses get-for-repo` | read | — | generated | Get the license for a repository |
| `issues/list-milestones` | `GET /repos/{owner}/{repo}/milestones` | `gthb <profile> api issues list-milestones` | read | — | generated | List milestones |
| `issues/get-milestone` | `GET /repos/{owner}/{repo}/milestones/{milestone_number}` | `gthb <profile> api issues get-milestone` | read | — | generated | Get a milestone |
| `issues/list-labels-for-milestone` | `GET /repos/{owner}/{repo}/milestones/{milestone_number}/labels` | `gthb <profile> api issues list-labels-for-milestone` | read | — | generated | List labels for issues in a milestone |
| `activity/list-repo-notifications-for-authenticated-user` | `GET /repos/{owner}/{repo}/notifications` | `gthb <profile> api activity list-repo-notifications-for-authenticated-user` | read | — | generated | List repository notifications for the authenticated user |
| `repos/get-pages` | `GET /repos/{owner}/{repo}/pages` | `gthb <profile> api repos get-pages` | read | — | generated | Get a GitHub Pages site |
| `repos/list-pages-builds` | `GET /repos/{owner}/{repo}/pages/builds` | `gthb <profile> api repos list-pages-builds` | read | — | generated | List GitHub Pages builds |
| `repos/get-latest-pages-build` | `GET /repos/{owner}/{repo}/pages/builds/latest` | `gthb <profile> api repos get-latest-pages-build` | read | — | generated | Get latest Pages build |
| `repos/get-pages-build` | `GET /repos/{owner}/{repo}/pages/builds/{build_id}` | `gthb <profile> api repos get-pages-build` | read | — | generated | Get GitHub Pages build |
| `repos/get-pages-deployment` | `GET /repos/{owner}/{repo}/pages/deployments/{pages_deployment_id}` | `gthb <profile> api repos get-pages-deployment` | read | — | generated | Get the status of a GitHub Pages deployment |
| `repos/get-pages-health-check` | `GET /repos/{owner}/{repo}/pages/health` | `gthb <profile> api repos get-pages-health-check` | read | — | generated | Get a DNS health check for GitHub Pages |
| `repos/list-planning-statuses` | `GET /repos/{owner}/{repo}/planning-statuses` | `gthb <profile> api repos list-planning-statuses` | read | — | generated | List planning statuses for a repository |
| `repos/check-private-vulnerability-reporting` | `GET /repos/{owner}/{repo}/private-vulnerability-reporting` | `gthb <profile> api repos check-private-vulnerability-reporting` | read | — | generated | Check if private vulnerability reporting is enabled for a repository |
| `repos/custom-properties-for-repos-get-repository-values` | `GET /repos/{owner}/{repo}/properties/values` | `gthb <profile> api repos custom-properties-for-repos-get-repository-values` | read | — | generated | Get all custom property values for a repository |
| `pulls/list` | `GET /repos/{owner}/{repo}/pulls` | `gthb <profile> api pulls list` | read | — | generated | List pull requests |
| `pulls/list-review-comments-for-repo` | `GET /repos/{owner}/{repo}/pulls/comments` | `gthb <profile> api pulls list-review-comments-for-repo` | read | — | generated | List review comments in a repository |
| `pulls/get-review-comment` | `GET /repos/{owner}/{repo}/pulls/comments/{comment_id}` | `gthb <profile> api pulls get-review-comment` | read | — | generated | Get a review comment for a pull request |
| `reactions/list-for-pull-request-review-comment` | `GET /repos/{owner}/{repo}/pulls/comments/{comment_id}/reactions` | `gthb <profile> api reactions list-for-pull-request-review-comment` | read | — | generated | List reactions for a pull request review comment |
| `pulls/get` | `GET /repos/{owner}/{repo}/pulls/{pull_number}` | `gthb <profile> api pulls get` | read | — | generated | Get a pull request |
| `pulls/list-review-comments` | `GET /repos/{owner}/{repo}/pulls/{pull_number}/comments` | `gthb <profile> api pulls list-review-comments` | read | — | generated | List review comments on a pull request |
| `pulls/create-reply-for-review-comment` | `POST /repos/{owner}/{repo}/pulls/{pull_number}/comments/{comment_id}/replies` | `gthb <profile> api pulls create-reply-for-review-comment` | write | contract | generated | Create a reply for a review comment |
| `pulls/list-commits` | `GET /repos/{owner}/{repo}/pulls/{pull_number}/commits` | `gthb <profile> api pulls list-commits` | read | — | generated | List commits on a pull request |
| `pulls/list-files` | `GET /repos/{owner}/{repo}/pulls/{pull_number}/files` | `gthb <profile> api pulls list-files` | read | — | generated | List pull requests files |
| `pulls/check-if-merged` | `GET /repos/{owner}/{repo}/pulls/{pull_number}/merge` | `gthb <profile> api pulls check-if-merged` | read | — | generated | Check if a pull request has been merged |
| `pulls/get-merge-async-result` | `GET /repos/{owner}/{repo}/pulls/{pull_number}/merge-async/{uuid}` | `gthb <profile> api pulls get-merge-async-result` | read | — | generated | Get the result of an asynchronous merge |
| `pulls/list-requested-reviewers` | `GET /repos/{owner}/{repo}/pulls/{pull_number}/requested_reviewers` | `gthb <profile> api pulls list-requested-reviewers` | read | — | generated | Get all requested reviewers for a pull request |
| `pulls/list-reviews` | `GET /repos/{owner}/{repo}/pulls/{pull_number}/reviews` | `gthb <profile> api pulls list-reviews` | read | — | generated | List reviews for a pull request |
| `pulls/get-review` | `GET /repos/{owner}/{repo}/pulls/{pull_number}/reviews/{review_id}` | `gthb <profile> api pulls get-review` | read | — | generated | Get a review for a pull request |
| `pulls/list-comments-for-review` | `GET /repos/{owner}/{repo}/pulls/{pull_number}/reviews/{review_id}/comments` | `gthb <profile> api pulls list-comments-for-review` | read | — | generated | List comments for a pull request review |
| `repos/get-readme` | `GET /repos/{owner}/{repo}/readme` | `gthb <profile> api repos get-readme` | read | — | generated | Get a repository README |
| `repos/get-readme-in-directory` | `GET /repos/{owner}/{repo}/readme/{dir}` | `gthb <profile> api repos get-readme-in-directory` | read | — | generated | Get a repository README for a directory |
| `repos/list-releases` | `GET /repos/{owner}/{repo}/releases` | `gthb <profile> api repos list-releases` | read | — | generated | List releases |
| `repos/get-release-asset` | `GET /repos/{owner}/{repo}/releases/assets/{asset_id}` | `gthb <profile> api repos get-release-asset` | read | — | generated | Get a release asset |
| `repos/get-latest-release` | `GET /repos/{owner}/{repo}/releases/latest` | `gthb <profile> api repos get-latest-release` | read | — | generated | Get the latest release |
| `repos/get-release-by-tag` | `GET /repos/{owner}/{repo}/releases/tags/{tag}` | `gthb <profile> api repos get-release-by-tag` | read | — | generated | Get a release by tag name |
| `repos/get-release` | `GET /repos/{owner}/{repo}/releases/{release_id}` | `gthb <profile> api repos get-release` | read | — | generated | Get a release |
| `repos/list-release-assets` | `GET /repos/{owner}/{repo}/releases/{release_id}/assets` | `gthb <profile> api repos list-release-assets` | read | — | generated | List release assets |
| `reactions/list-for-release` | `GET /repos/{owner}/{repo}/releases/{release_id}/reactions` | `gthb <profile> api reactions list-for-release` | read | — | generated | List reactions for a release |
| `repos/get-branch-rules` | `GET /repos/{owner}/{repo}/rules/branches/{branch}` | `gthb <profile> api repos get-branch-rules` | read | — | generated | Get rules for a branch |
| `repos/get-repo-rulesets` | `GET /repos/{owner}/{repo}/rulesets` | `gthb <profile> api repos get-repo-rulesets` | read | — | generated | Get all repository rulesets |
| `repos/get-repo-rule-suites` | `GET /repos/{owner}/{repo}/rulesets/rule-suites` | `gthb <profile> api repos get-repo-rule-suites` | read | — | generated | List repository rule suites |
| `repos/get-repo-rule-suite` | `GET /repos/{owner}/{repo}/rulesets/rule-suites/{rule_suite_id}` | `gthb <profile> api repos get-repo-rule-suite` | read | — | generated | Get a repository rule suite |
| `repos/get-repo-ruleset` | `GET /repos/{owner}/{repo}/rulesets/{ruleset_id}` | `gthb <profile> api repos get-repo-ruleset` | read | — | generated | Get a repository ruleset |
| `repos/get-repo-ruleset-history` | `GET /repos/{owner}/{repo}/rulesets/{ruleset_id}/history` | `gthb <profile> api repos get-repo-ruleset-history` | read | — | generated | Get repository ruleset history |
| `repos/get-repo-ruleset-version` | `GET /repos/{owner}/{repo}/rulesets/{ruleset_id}/history/{version_id}` | `gthb <profile> api repos get-repo-ruleset-version` | read | — | generated | Get repository ruleset version |
| `secret-scanning/list-alerts-for-repo` | `GET /repos/{owner}/{repo}/secret-scanning/alerts` | `gthb <profile> api secret-scanning list-alerts-for-repo` | read | — | generated | List secret scanning alerts for a repository |
| `secret-scanning/get-alert` | `GET /repos/{owner}/{repo}/secret-scanning/alerts/{alert_number}` | `gthb <profile> api secret-scanning get-alert` | read | — | generated | Get a secret scanning alert |
| `secret-scanning/list-locations-for-alert` | `GET /repos/{owner}/{repo}/secret-scanning/alerts/{alert_number}/locations` | `gthb <profile> api secret-scanning list-locations-for-alert` | read | — | generated | List locations for a secret scanning alert |
| `secret-scanning/list-repo-custom-patterns` | `GET /repos/{owner}/{repo}/secret-scanning/custom-patterns` | `gthb <profile> api secret-scanning list-repo-custom-patterns` | read | — | generated | List repository custom patterns |
| `secret-scanning/get-scan-history` | `GET /repos/{owner}/{repo}/secret-scanning/scan-history` | `gthb <profile> api secret-scanning get-scan-history` | read | — | generated | Get secret scanning scan history for a repository |
| `security-advisories/list-repository-advisories` | `GET /repos/{owner}/{repo}/security-advisories` | `gthb <profile> api security-advisories list-repository-advisories` | read | — | generated | List repository security advisories |
| `security-advisories/get-repository-advisory` | `GET /repos/{owner}/{repo}/security-advisories/{ghsa_id}` | `gthb <profile> api security-advisories get-repository-advisory` | read | — | generated | Get a repository security advisory |
| `security-advisories/list-repository-advisory-comments` | `GET /repos/{owner}/{repo}/security-advisories/{ghsa_id}/comments` | `gthb <profile> api security-advisories list-repository-advisory-comments` | read | — | generated | List repository security advisory comments |
| `security-advisories/get-repository-advisory-comment` | `GET /repos/{owner}/{repo}/security-advisories/{ghsa_id}/comments/{comment_id}` | `gthb <profile> api security-advisories get-repository-advisory-comment` | read | — | generated | Get a repository advisory comment |
| `pull-request-stacks/list` | `GET /repos/{owner}/{repo}/stacks` | `gthb <profile> api pulls pull-request-stacks-list` | read | — | generated | List pull request stacks |
| `pull-request-stacks/get` | `GET /repos/{owner}/{repo}/stacks/{stack_number}` | `gthb <profile> api pulls pull-request-stacks-get` | read | — | generated | Get a pull request stack |
| `activity/list-stargazers-for-repo` | `GET /repos/{owner}/{repo}/stargazers` | `gthb <profile> api activity list-stargazers-for-repo` | read | — | generated | List stargazers |
| `activity/get-stargazer-count-for-repo` | `GET /repos/{owner}/{repo}/stargazers/count` | `gthb <profile> api activity get-stargazer-count-for-repo` | read | — | generated | Get stargazer count |
| `activity/get-stargazer-history-for-repo` | `GET /repos/{owner}/{repo}/stargazers/history` | `gthb <profile> api activity get-stargazer-history-for-repo` | read | — | generated | Get repository star history |
| `repos/get-code-frequency-stats` | `GET /repos/{owner}/{repo}/stats/code_frequency` | `gthb <profile> api repos get-code-frequency-stats` | read | — | generated | Get the weekly commit activity |
| `repos/get-commit-activity-stats` | `GET /repos/{owner}/{repo}/stats/commit_activity` | `gthb <profile> api repos get-commit-activity-stats` | read | — | generated | Get the last year of commit activity |
| `repos/get-contributors-stats` | `GET /repos/{owner}/{repo}/stats/contributors` | `gthb <profile> api repos get-contributors-stats` | read | — | generated | Get all contributor commit activity |
| `repos/get-participation-stats` | `GET /repos/{owner}/{repo}/stats/participation` | `gthb <profile> api repos get-participation-stats` | read | — | generated | Get the weekly commit count |
| `repos/get-punch-card-stats` | `GET /repos/{owner}/{repo}/stats/punch_card` | `gthb <profile> api repos get-punch-card-stats` | read | — | generated | Get the hourly commit count for each day |
| `activity/list-watchers-for-repo` | `GET /repos/{owner}/{repo}/subscribers` | `gthb <profile> api activity list-watchers-for-repo` | read | — | generated | List watchers |
| `activity/get-repo-subscription` | `GET /repos/{owner}/{repo}/subscription` | `gthb <profile> api activity get-repo-subscription` | read | — | generated | Get a repository subscription |
| `repos/list-tags` | `GET /repos/{owner}/{repo}/tags` | `gthb <profile> api repos list-tags` | read | — | generated | List repository tags |
| `repos/download-tarball-archive` | `GET /repos/{owner}/{repo}/tarball/{ref}` | `gthb <profile> api repos download-tarball-archive` | read | — | generated | Download a repository archive (tar) |
| `repos/list-teams` | `GET /repos/{owner}/{repo}/teams` | `gthb <profile> api repos list-teams` | read | — | generated | List repository teams |
| `repos/get-all-topics` | `GET /repos/{owner}/{repo}/topics` | `gthb <profile> api repos get-all-topics` | read | — | generated | Get all repository topics |
| `repos/get-clones` | `GET /repos/{owner}/{repo}/traffic/clones` | `gthb <profile> api repos get-clones` | read | — | generated | Get repository clones |
| `repos/get-top-paths` | `GET /repos/{owner}/{repo}/traffic/popular/paths` | `gthb <profile> api repos get-top-paths` | read | — | generated | Get top referral paths |
| `repos/get-top-referrers` | `GET /repos/{owner}/{repo}/traffic/popular/referrers` | `gthb <profile> api repos get-top-referrers` | read | — | generated | Get top referral sources |
| `repos/get-views` | `GET /repos/{owner}/{repo}/traffic/views` | `gthb <profile> api repos get-views` | read | — | generated | Get page views |
| `repos/check-vulnerability-alerts` | `GET /repos/{owner}/{repo}/vulnerability-alerts` | `gthb <profile> api repos check-vulnerability-alerts` | read | — | generated | Check if vulnerability alerts are enabled for a repository |
| `repos/download-zipball-archive` | `GET /repos/{owner}/{repo}/zipball/{ref}` | `gthb <profile> api repos download-zipball-archive` | read | — | generated | Download a repository archive (zip) |
| `repos/list-public` | `GET /repositories` | `gthb <profile> api repos list-public` | read | — | generated | List public repositories |
| `search/code` | `GET /search/code` | `gthb <profile> api search code` | read | — | generated | Search code |
| `search/commits` | `GET /search/commits` | `gthb <profile> api search commits` | read | — | generated | Search commits |
| `search/issues-and-pull-requests` | `GET /search/issues` | `gthb <profile> api search issues-and-pull-requests` | read | — | generated | Search issues and pull requests |
| `search/labels` | `GET /search/labels` | `gthb <profile> api search labels` | read | — | generated | Search labels |
| `search/repos` | `GET /search/repositories` | `gthb <profile> api search repos` | read | — | generated | Search repositories |
| `search/topics` | `GET /search/topics` | `gthb <profile> api search topics` | read | — | generated | Search topics |
| `search/users` | `GET /search/users` | `gthb <profile> api search users` | read | — | generated | Search users |
| `teams/get-legacy` | `GET /teams/{team_id}` | `gthb <profile> api teams get-legacy` | read | — | deprecated | Get a team (Legacy) |
| `teams/list-pending-invitations-legacy` | `GET /teams/{team_id}/invitations` | `gthb <profile> api teams list-pending-invitations-legacy` | read | — | deprecated | List pending team invitations (Legacy) |
| `teams/list-members-legacy` | `GET /teams/{team_id}/members` | `gthb <profile> api teams list-members-legacy` | read | — | deprecated | List team members (Legacy) |
| `teams/get-member-legacy` | `GET /teams/{team_id}/members/{username}` | `gthb <profile> api teams get-member-legacy` | read | — | deprecated | Get team member (Legacy) |
| `teams/get-membership-for-user-legacy` | `GET /teams/{team_id}/memberships/{username}` | `gthb <profile> api teams get-membership-for-user-legacy` | read | — | deprecated | Get team membership for a user (Legacy) |
| `teams/list-repos-legacy` | `GET /teams/{team_id}/repos` | `gthb <profile> api teams list-repos-legacy` | read | — | deprecated | List team repositories (Legacy) |
| `teams/check-permissions-for-repo-legacy` | `GET /teams/{team_id}/repos/{owner}/{repo}` | `gthb <profile> api teams check-permissions-for-repo-legacy` | read | — | deprecated | Check team permissions for a repository (Legacy) |
| `teams/list-child-legacy` | `GET /teams/{team_id}/teams` | `gthb <profile> api teams list-child-legacy` | read | — | deprecated | List child teams (Legacy) |
| `users/get-authenticated` | `GET /user` | `gthb <profile> api users get-authenticated` | read | — | generated | Get the authenticated user |
| `users/list-blocked-by-authenticated-user` | `GET /user/blocks` | `gthb <profile> api users list-blocked-by-authenticated-user` | read | — | generated | List users blocked by the authenticated user |
| `users/check-blocked` | `GET /user/blocks/{username}` | `gthb <profile> api users check-blocked` | read | — | generated | Check if a user is blocked by the authenticated user |
| `codespaces/list-for-authenticated-user` | `GET /user/codespaces` | `gthb <profile> api codespaces list-for-authenticated-user` | read | — | generated | List codespaces for the authenticated user |
| `codespaces/list-secrets-for-authenticated-user` | `GET /user/codespaces/secrets` | `gthb <profile> api codespaces list-secrets-for-authenticated-user` | read | — | generated | List secrets for the authenticated user |
| `codespaces/get-public-key-for-authenticated-user` | `GET /user/codespaces/secrets/public-key` | `gthb <profile> api codespaces get-public-key-for-authenticated-user` | read | — | generated | Get public key for the authenticated user |
| `codespaces/get-secret-for-authenticated-user` | `GET /user/codespaces/secrets/{secret_name}` | `gthb <profile> api codespaces get-secret-for-authenticated-user` | read | — | generated | Get a secret for the authenticated user |
| `codespaces/list-repositories-for-secret-for-authenticated-user` | `GET /user/codespaces/secrets/{secret_name}/repositories` | `gthb <profile> api codespaces list-repositories-for-secret-for-authenticated-user` | read | — | generated | List selected repositories for a user secret |
| `codespaces/get-for-authenticated-user` | `GET /user/codespaces/{codespace_name}` | `gthb <profile> api codespaces get-for-authenticated-user` | read | — | generated | Get a codespace for the authenticated user |
| `codespaces/get-export-details-for-authenticated-user` | `GET /user/codespaces/{codespace_name}/exports/{export_id}` | `gthb <profile> api codespaces get-export-details-for-authenticated-user` | read | — | generated | Get details about a codespace export |
| `codespaces/codespace-machines-for-authenticated-user` | `GET /user/codespaces/{codespace_name}/machines` | `gthb <profile> api codespaces codespace-machines-for-authenticated-user` | read | — | generated | List machine types for a codespace |
| `packages/list-docker-migration-conflicting-packages-for-authenticated-user` | `GET /user/docker/conflicts` | `gthb <profile> api packages list-docker-migration-conflicting-packages-for-authenticated-user` | read | — | generated | Get list of conflicting packages during Docker migration for authenticated-user |
| `users/list-emails-for-authenticated-user` | `GET /user/emails` | `gthb <profile> api users list-emails-for-authenticated-user` | read | — | generated | List email addresses for the authenticated user |
| `users/list-followers-for-authenticated-user` | `GET /user/followers` | `gthb <profile> api users list-followers-for-authenticated-user` | read | — | generated | List followers of the authenticated user |
| `users/list-followed-by-authenticated-user` | `GET /user/following` | `gthb <profile> api users list-followed-by-authenticated-user` | read | — | generated | List the people the authenticated user follows |
| `users/check-person-is-followed-by-authenticated` | `GET /user/following/{username}` | `gthb <profile> api users check-person-is-followed-by-authenticated` | read | — | generated | Check if a person is followed by the authenticated user |
| `users/list-gpg-keys-for-authenticated-user` | `GET /user/gpg_keys` | `gthb <profile> api users list-gpg-keys-for-authenticated-user` | read | — | generated | List GPG keys for the authenticated user |
| `users/get-gpg-key-for-authenticated-user` | `GET /user/gpg_keys/{gpg_key_id}` | `gthb <profile> api users get-gpg-key-for-authenticated-user` | read | — | generated | Get a GPG key for the authenticated user |
| `apps/list-installations-for-authenticated-user` | `GET /user/installations` | `gthb <profile> api apps list-installations-for-authenticated-user` | read | — | generated | List app installations accessible to the user access token |
| `apps/list-installation-repos-for-authenticated-user` | `GET /user/installations/{installation_id}/repositories` | `gthb <profile> api apps list-installation-repos-for-authenticated-user` | read | — | generated | List repositories accessible to the user access token |
| `interactions/get-restrictions-for-authenticated-user` | `GET /user/interaction-limits` | `gthb <profile> api interactions get-restrictions-for-authenticated-user` | read | — | generated | Get interaction restrictions for your public repositories |
| `users/list-issue-fields-for-authenticated-user` | `GET /user/issue-fields` | `gthb <profile> api users list-issue-fields-for-authenticated-user` | read | — | generated | List issue fields |
| `users/list-issue-types-for-authenticated-user` | `GET /user/issue-types` | `gthb <profile> api users list-issue-types-for-authenticated-user` | read | — | generated | List issue types |
| `issues/list-for-authenticated-user` | `GET /user/issues` | `gthb <profile> api issues list-for-authenticated-user` | read | — | generated | List user account issues assigned to the authenticated user |
| `users/list-public-ssh-keys-for-authenticated-user` | `GET /user/keys` | `gthb <profile> api users list-public-ssh-keys-for-authenticated-user` | read | — | generated | List public SSH keys for the authenticated user |
| `users/get-public-ssh-key-for-authenticated-user` | `GET /user/keys/{key_id}` | `gthb <profile> api users get-public-ssh-key-for-authenticated-user` | read | — | generated | Get a public SSH key for the authenticated user |
| `apps/list-subscriptions-for-authenticated-user` | `GET /user/marketplace_purchases` | `gthb <profile> api apps list-subscriptions-for-authenticated-user` | read | — | generated | List subscriptions for the authenticated user |
| `apps/list-subscriptions-for-authenticated-user-stubbed` | `GET /user/marketplace_purchases/stubbed` | `gthb <profile> api apps list-subscriptions-for-authenticated-user-stubbed` | read | — | generated | List subscriptions for the authenticated user (stubbed) |
| `orgs/list-memberships-for-authenticated-user` | `GET /user/memberships/orgs` | `gthb <profile> api orgs list-memberships-for-authenticated-user` | read | — | generated | List organization memberships for the authenticated user |
| `orgs/get-membership-for-authenticated-user` | `GET /user/memberships/orgs/{org}` | `gthb <profile> api orgs get-membership-for-authenticated-user` | read | — | generated | Get an organization membership for the authenticated user |
| `migrations/list-for-authenticated-user` | `GET /user/migrations` | `gthb <profile> api migrations list-for-authenticated-user` | read | — | generated | List user migrations |
| `migrations/get-status-for-authenticated-user` | `GET /user/migrations/{migration_id}` | `gthb <profile> api migrations get-status-for-authenticated-user` | read | — | generated | Get a user migration status |
| `migrations/get-archive-for-authenticated-user` | `GET /user/migrations/{migration_id}/archive` | `gthb <profile> api migrations get-archive-for-authenticated-user` | read | — | generated | Download a user migration archive |
| `migrations/list-repos-for-authenticated-user` | `GET /user/migrations/{migration_id}/repositories` | `gthb <profile> api migrations list-repos-for-authenticated-user` | read | — | generated | List repositories for a user migration |
| `orgs/list-for-authenticated-user` | `GET /user/orgs` | `gthb <profile> api orgs list-for-authenticated-user` | read | — | generated | List organizations for the authenticated user |
| `packages/list-packages-for-authenticated-user` | `GET /user/packages` | `gthb <profile> api packages list-packages-for-authenticated-user` | read | — | generated | List packages for the authenticated user's namespace |
| `packages/get-package-for-authenticated-user` | `GET /user/packages/{package_type}/{package_name}` | `gthb <profile> api packages get-package-for-authenticated-user` | read | — | generated | Get a package for the authenticated user |
| `packages/get-all-package-versions-for-package-owned-by-authenticated-user` | `GET /user/packages/{package_type}/{package_name}/versions` | `gthb <profile> api packages get-all-package-versions-for-package-owned-by-authenticated-user` | read | — | generated | List package versions for a package owned by the authenticated user |
| `packages/get-package-version-for-authenticated-user` | `GET /user/packages/{package_type}/{package_name}/versions/{package_version_id}` | `gthb <profile> api packages get-package-version-for-authenticated-user` | read | — | generated | Get a package version for the authenticated user |
| `users/list-public-emails-for-authenticated-user` | `GET /user/public_emails` | `gthb <profile> api users list-public-emails-for-authenticated-user` | read | — | generated | List public email addresses for the authenticated user |
| `repos/list-for-authenticated-user` | `GET /user/repos` | `gthb <profile> api repos list-for-authenticated-user` | read | — | generated | List repositories for the authenticated user |
| `repos/list-invitations-for-authenticated-user` | `GET /user/repository_invitations` | `gthb <profile> api repos list-invitations-for-authenticated-user` | read | — | generated | List repository invitations for the authenticated user |
| `users/list-social-accounts-for-authenticated-user` | `GET /user/social_accounts` | `gthb <profile> api users list-social-accounts-for-authenticated-user` | read | — | generated | List social accounts for the authenticated user |
| `users/list-ssh-signing-keys-for-authenticated-user` | `GET /user/ssh_signing_keys` | `gthb <profile> api users list-ssh-signing-keys-for-authenticated-user` | read | — | generated | List SSH signing keys for the authenticated user |
| `users/get-ssh-signing-key-for-authenticated-user` | `GET /user/ssh_signing_keys/{ssh_signing_key_id}` | `gthb <profile> api users get-ssh-signing-key-for-authenticated-user` | read | — | generated | Get an SSH signing key for the authenticated user |
| `activity/list-repos-starred-by-authenticated-user` | `GET /user/starred` | `gthb <profile> api activity list-repos-starred-by-authenticated-user` | read | — | generated | List repositories starred by the authenticated user |
| `activity/check-repo-is-starred-by-authenticated-user` | `GET /user/starred/{owner}/{repo}` | `gthb <profile> api activity check-repo-is-starred-by-authenticated-user` | read | — | generated | Check if a repository is starred by the authenticated user |
| `activity/list-watched-repos-for-authenticated-user` | `GET /user/subscriptions` | `gthb <profile> api activity list-watched-repos-for-authenticated-user` | read | — | generated | List repositories watched by the authenticated user |
| `teams/list-for-authenticated-user` | `GET /user/teams` | `gthb <profile> api teams list-for-authenticated-user` | read | — | generated | List teams for the authenticated user |
| `users/get-by-id` | `GET /user/{account_id}` | `gthb <profile> api users get-by-id` | read | — | generated | Get a user using their ID |
| `users/list` | `GET /users` | `gthb <profile> api users list` | read | — | generated | List users |
| `users/get-by-username` | `GET /users/{username}` | `gthb <profile> api users get-by-username` | read | — | generated | Get a user |
| `users/list-attestations` | `GET /users/{username}/attestations/{subject_digest}` | `gthb <profile> api users list-attestations` | read | — | generated | List attestations |
| `copilot-spaces/list-for-user` | `GET /users/{username}/copilot-spaces` | `gthb <profile> api copilot-spaces list-for-user` | read | — | generated | List Copilot Spaces for a user |
| `copilot-spaces/get-for-user` | `GET /users/{username}/copilot-spaces/{space_number}` | `gthb <profile> api copilot-spaces get-for-user` | read | — | generated | Get a Copilot Space for a user |
| `copilot-spaces/list-collaborators-for-user` | `GET /users/{username}/copilot-spaces/{space_number}/collaborators` | `gthb <profile> api copilot-spaces list-collaborators-for-user` | read | — | generated | List collaborators for a Copilot Space for a user |
| `copilot-spaces/list-resources-for-user` | `GET /users/{username}/copilot-spaces/{space_number}/resources` | `gthb <profile> api copilot-spaces list-resources-for-user` | read | — | generated | List resources for a Copilot Space for a user |
| `copilot-spaces/get-resource-for-user` | `GET /users/{username}/copilot-spaces/{space_number}/resources/{space_resource_id}` | `gthb <profile> api copilot-spaces get-resource-for-user` | read | — | generated | Get a resource for a Copilot Space for a user |
| `packages/list-docker-migration-conflicting-packages-for-user` | `GET /users/{username}/docker/conflicts` | `gthb <profile> api packages list-docker-migration-conflicting-packages-for-user` | read | — | generated | Get list of conflicting packages during Docker migration for user |
| `activity/list-events-for-authenticated-user` | `GET /users/{username}/events` | `gthb <profile> api activity list-events-for-authenticated-user` | read | — | generated | List events for the authenticated user |
| `activity/list-org-events-for-authenticated-user` | `GET /users/{username}/events/orgs/{org}` | `gthb <profile> api activity list-org-events-for-authenticated-user` | read | — | generated | List organization events for the authenticated user |
| `activity/list-public-events-for-user` | `GET /users/{username}/events/public` | `gthb <profile> api activity list-public-events-for-user` | read | — | generated | List public events for a user |
| `users/list-followers-for-user` | `GET /users/{username}/followers` | `gthb <profile> api users list-followers-for-user` | read | — | generated | List followers of a user |
| `users/list-following-for-user` | `GET /users/{username}/following` | `gthb <profile> api users list-following-for-user` | read | — | generated | List the people a user follows |
| `users/check-following-for-user` | `GET /users/{username}/following/{target_user}` | `gthb <profile> api users check-following-for-user` | read | — | generated | Check if a user follows another user |
| `gists/list-for-user` | `GET /users/{username}/gists` | `gthb <profile> api gists list-for-user` | read | — | generated | List gists for a user |
| `users/list-gpg-keys-for-user` | `GET /users/{username}/gpg_keys` | `gthb <profile> api users list-gpg-keys-for-user` | read | — | generated | List GPG keys for a user |
| `users/get-context-for-user` | `GET /users/{username}/hovercard` | `gthb <profile> api users get-context-for-user` | read | — | generated | Get contextual information for a user |
| `apps/get-user-installation` | `GET /users/{username}/installation` | `gthb <profile> api apps get-user-installation` | read | — | generated | Get a user installation for the authenticated app |
| `users/list-public-keys-for-user` | `GET /users/{username}/keys` | `gthb <profile> api users list-public-keys-for-user` | read | — | generated | List public keys for a user |
| `orgs/list-for-user` | `GET /users/{username}/orgs` | `gthb <profile> api orgs list-for-user` | read | — | generated | List organizations for a user |
| `packages/list-packages-for-user` | `GET /users/{username}/packages` | `gthb <profile> api packages list-packages-for-user` | read | — | generated | List packages for a user |
| `packages/get-package-for-user` | `GET /users/{username}/packages/{package_type}/{package_name}` | `gthb <profile> api packages get-package-for-user` | read | — | generated | Get a package for a user |
| `packages/get-all-package-versions-for-package-owned-by-user` | `GET /users/{username}/packages/{package_type}/{package_name}/versions` | `gthb <profile> api packages get-all-package-versions-for-package-owned-by-user` | read | — | generated | List package versions for a package owned by a user |
| `packages/get-package-version-for-user` | `GET /users/{username}/packages/{package_type}/{package_name}/versions/{package_version_id}` | `gthb <profile> api packages get-package-version-for-user` | read | — | generated | Get a package version for a user |
| `projects/list-for-user` | `GET /users/{username}/projectsV2` | `gthb <profile> api projects list-for-user` | read | — | generated | List projects for user |
| `projects/get-for-user` | `GET /users/{username}/projectsV2/{project_number}` | `gthb <profile> api projects get-for-user` | read | — | generated | Get project for user |
| `projects/list-fields-for-user` | `GET /users/{username}/projectsV2/{project_number}/fields` | `gthb <profile> api projects list-fields-for-user` | read | — | generated | List project fields for user |
| `projects/get-field-for-user` | `GET /users/{username}/projectsV2/{project_number}/fields/{field_id}` | `gthb <profile> api projects get-field-for-user` | read | — | generated | Get project field for user |
| `projects/list-items-for-user` | `GET /users/{username}/projectsV2/{project_number}/items` | `gthb <profile> api projects list-items-for-user` | read | — | generated | List items for a user owned project |
| `projects/get-user-item` | `GET /users/{username}/projectsV2/{project_number}/items/{item_id}` | `gthb <profile> api projects get-user-item` | read | — | generated | Get an item for a user owned project |
| `projects/list-view-items-for-user` | `GET /users/{username}/projectsV2/{project_number}/views/{view_number}/items` | `gthb <profile> api projects list-view-items-for-user` | read | — | generated | List items for a user project view |
| `activity/list-received-events-for-user` | `GET /users/{username}/received_events` | `gthb <profile> api activity list-received-events-for-user` | read | — | generated | List events received by the authenticated user |
| `activity/list-received-public-events-for-user` | `GET /users/{username}/received_events/public` | `gthb <profile> api activity list-received-public-events-for-user` | read | — | generated | List public events received by a user |
| `repos/list-for-user` | `GET /users/{username}/repos` | `gthb <profile> api repos list-for-user` | read | — | generated | List repositories for a user |
| `billing/get-github-billing-ai-credit-usage-report-user` | `GET /users/{username}/settings/billing/ai_credit/usage` | `gthb <profile> api billing get-github-billing-ai-credit-usage-report-user` | read | — | generated | Get billing AI credit usage report for a user |
| `billing/get-github-billing-premium-request-usage-report-user` | `GET /users/{username}/settings/billing/premium_request/usage` | `gthb <profile> api billing get-github-billing-premium-request-usage-report-user` | read | — | generated | Get billing premium request usage report for a user |
| `billing/get-github-billing-usage-report-user` | `GET /users/{username}/settings/billing/usage` | `gthb <profile> api billing get-github-billing-usage-report-user` | read | — | generated | Get billing usage report for a user |
| `billing/get-github-billing-usage-summary-report-user` | `GET /users/{username}/settings/billing/usage/summary` | `gthb <profile> api billing get-github-billing-usage-summary-report-user` | read | — | generated | Get billing usage summary for a user |
| `users/list-social-accounts-for-user` | `GET /users/{username}/social_accounts` | `gthb <profile> api users list-social-accounts-for-user` | read | — | generated | List social accounts for a user |
| `users/list-ssh-signing-keys-for-user` | `GET /users/{username}/ssh_signing_keys` | `gthb <profile> api users list-ssh-signing-keys-for-user` | read | — | generated | List SSH signing keys for a user |
| `activity/list-repos-starred-by-user` | `GET /users/{username}/starred` | `gthb <profile> api activity list-repos-starred-by-user` | read | — | generated | List repositories starred by a user |
| `activity/list-repos-watched-by-user` | `GET /users/{username}/subscriptions` | `gthb <profile> api activity list-repos-watched-by-user` | read | — | generated | List repositories watched by a user |
| `meta/get-all-versions` | `GET /versions` | `gthb <profile> api meta get-all-versions` | read | — | generated | Get all API versions |
| `meta/get-zen` | `GET /zen` | `gthb <profile> api meta get-zen` | read | — | generated | Get the Zen of GitHub |

## Pagination

| Operation | Style | Request | Answer | Source |
|---|---|---|---|---|
| `agent-automations/list-repo-automations` | page | query `page`, query `per_page` | items `automations`, total `total_count` | detected |
| `agent-automations/list-repo-automation-tasks` | page | query `page`, query `per_page` | items `tasks` | detected |
| `agent-tasks/list-tasks-for-repo` | page | query `page`, query `per_page` | items `tasks` | detected |
| `agent-tasks/list-tasks` | page | query `page`, query `per_page` | items `tasks` | detected |
| `dependabot/repository-access-for-enterprise` | page | query `page`, query `per_page` | items `accessible_repositories` | detected |
| `apps/list-repos-accessible-to-installation` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |
| `actions/get-actions-cache-usage-by-repo-for-org` | page | query `page`, query `per_page` | items `repository_cache_usages`, total `total_count` | detected |
| `actions/list-hosted-runners-for-org` | page | query `page`, query `per_page` | items `runners`, total `total_count` | detected |
| `actions/list-selected-repositories-enabled-github-actions-organization` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |
| `actions/list-selected-repositories-self-hosted-runners-organization` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |
| `actions/get-org-actions-policies` | page | query `page`, query `per_page` | items `policies`, total `total_count` | detected |
| `actions/list-self-hosted-runner-groups-for-org` | page | query `page`, query `per_page` | items `runner_groups`, total `total_count` | detected |
| `actions/list-github-hosted-runners-in-group-for-org` | page | query `page`, query `per_page` | items `runners`, total `total_count` | detected |
| `actions/list-repo-access-to-self-hosted-runner-group-in-org` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |
| `actions/list-self-hosted-runners-in-group-for-org` | page | query `page`, query `per_page` | items `runners`, total `total_count` | detected |
| `actions/list-self-hosted-runners-for-org` | page | query `page`, query `per_page` | items `runners`, total `total_count` | detected |
| `actions/list-org-secrets` | page | query `page`, query `per_page` | items `secrets`, total `total_count` | detected |
| `actions/list-selected-repos-for-org-secret` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |
| `actions/list-org-variables` | page | query `page`, query `per_page` | items `variables`, total `total_count` | detected |
| `actions/list-selected-repos-for-org-variable` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |
| `agents/list-org-secrets` | page | query `page`, query `per_page` | items `secrets`, total `total_count` | detected |
| `agents/list-selected-repos-for-org-secret` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |
| `agents/list-org-variables` | page | query `page`, query `per_page` | items `variables`, total `total_count` | detected |
| `agents/list-selected-repos-for-org-variable` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |
| `codespaces/list-in-organization` | page | query `page`, query `per_page` | items `codespaces`, total `total_count` | detected |
| `codespaces/list-org-secrets` | page | query `page`, query `per_page` | items `secrets`, total `total_count` | detected |
| `codespaces/list-selected-repos-for-org-secret` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |
| `copilot/list-copilot-seats` | page | query `page`, query `per_page` | items `seats` | detected |
| `copilot/list-copilot-coding-agent-selected-repositories-for-organization` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |
| `dependabot/repository-access-for-org` | page | query `page`, query `per_page` | items `accessible_repositories` | detected |
| `dependabot/list-org-secrets` | page | query `page`, query `per_page` | items `secrets`, total `total_count` | detected |
| `dependabot/list-selected-repos-for-org-secret` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |
| `orgs/list-app-installations` | page | query `page`, query `per_page` | items `installations`, total `total_count` | detected |
| `codespaces/get-codespaces-for-user-in-org` | page | query `page`, query `per_page` | items `codespaces`, total `total_count` | detected |
| `private-registries/list-org-private-registries` | page | query `page`, query `per_page` | items `configurations`, total `total_count` | detected |
| `orgs/get-immutable-releases-settings-repositories` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |
| `hosted-compute/list-network-configurations-for-org` | page | query `page`, query `per_page` | items `network_configurations`, total `total_count` | detected |
| `actions/list-artifacts-for-repo` | page | query `page`, query `per_page` | items `artifacts`, total `total_count` | detected |
| `actions/get-actions-cache-list` | page | query `page`, query `per_page` | items `actions_caches`, total `total_count` | detected |
| `actions/list-repo-organization-secrets` | page | query `page`, query `per_page` | items `secrets`, total `total_count` | detected |
| `actions/list-repo-organization-variables` | page | query `page`, query `per_page` | items `variables`, total `total_count` | detected |
| `actions/get-repo-actions-policies` | page | query `page`, query `per_page` | items `policies`, total `total_count` | detected |
| `actions/list-self-hosted-runners-for-repo` | page | query `page`, query `per_page` | items `runners`, total `total_count` | detected |
| `actions/list-workflow-runs-for-repo` | page | query `page`, query `per_page` | items `workflow_runs`, total `total_count` | detected |
| `actions/list-workflow-run-artifacts` | page | query `page`, query `per_page` | items `artifacts`, total `total_count` | detected |
| `actions/list-jobs-for-workflow-run-attempt` | page | query `page`, query `per_page` | items `jobs`, total `total_count` | detected |
| `actions/list-jobs-for-workflow-run` | page | query `page`, query `per_page` | items `jobs`, total `total_count` | detected |
| `actions/list-repo-secrets` | page | query `page`, query `per_page` | items `secrets`, total `total_count` | detected |
| `actions/list-repo-variables` | page | query `page`, query `per_page` | items `variables`, total `total_count` | detected |
| `actions/list-repo-workflows` | page | query `page`, query `per_page` | items `workflows`, total `total_count` | detected |
| `actions/list-workflow-runs` | page | query `page`, query `per_page` | items `workflow_runs`, total `total_count` | detected |
| `agents/list-repo-organization-secrets` | page | query `page`, query `per_page` | items `secrets`, total `total_count` | detected |
| `agents/list-repo-organization-variables` | page | query `page`, query `per_page` | items `variables`, total `total_count` | detected |
| `agents/list-repo-secrets` | page | query `page`, query `per_page` | items `secrets`, total `total_count` | detected |
| `agents/list-repo-variables` | page | query `page`, query `per_page` | items `variables`, total `total_count` | detected |
| `checks/list-for-suite` | page | query `page`, query `per_page` | items `check_runs`, total `total_count` | detected |
| `codespaces/list-in-repository-for-authenticated-user` | page | query `page`, query `per_page` | items `codespaces`, total `total_count` | detected |
| `codespaces/list-devcontainers-in-repository-for-authenticated-user` | page | query `page`, query `per_page` | items `devcontainers`, total `total_count` | detected |
| `codespaces/list-repo-secrets` | page | query `page`, query `per_page` | items `secrets`, total `total_count` | detected |
| `checks/list-for-ref` | page | query `page`, query `per_page` | items `check_runs`, total `total_count` | detected |
| `checks/list-suites-for-ref` | page | query `page`, query `per_page` | items `check_suites`, total `total_count` | detected |
| `dependabot/list-repo-secrets` | page | query `page`, query `per_page` | items `secrets`, total `total_count` | detected |
| `repos/get-all-environments` | page | query `page`, query `per_page` | items `environments`, total `total_count` | detected |
| `repos/list-deployment-branch-policies` | page | query `page`, query `per_page` | items `branch_policies`, total `total_count` | detected |
| `repos/list-custom-deployment-rule-integrations` | page | query `page`, query `per_page` | items `available_custom_deployment_protection_rule_integrations`, total `total_count` | detected |
| `actions/list-environment-secrets` | page | query `page`, query `per_page` | items `secrets`, total `total_count` | detected |
| `actions/list-environment-variables` | page | query `page`, query `per_page` | items `variables`, total `total_count` | detected |
| `repos/get-all-topics` | page | query `page`, query `per_page` | items `names` | detected |
| `search/code` | page | query `page`, query `per_page` | items `items`, total `total_count` | detected |
| `search/commits` | page | query `page`, query `per_page` | items `items`, total `total_count` | detected |
| `search/issues-and-pull-requests` | page | query `page`, query `per_page` | items `items`, total `total_count` | detected |
| `search/labels` | page | query `page`, query `per_page` | items `items`, total `total_count` | detected |
| `search/repos` | page | query `page`, query `per_page` | items `items`, total `total_count` | detected |
| `search/topics` | page | query `page`, query `per_page` | items `items`, total `total_count` | detected |
| `search/users` | page | query `page`, query `per_page` | items `items`, total `total_count` | detected |
| `codespaces/list-for-authenticated-user` | page | query `page`, query `per_page` | items `codespaces`, total `total_count` | detected |
| `codespaces/list-secrets-for-authenticated-user` | page | query `page`, query `per_page` | items `secrets`, total `total_count` | detected |
| `apps/list-installations-for-authenticated-user` | page | query `page`, query `per_page` | items `installations`, total `total_count` | detected |
| `apps/list-installation-repos-for-authenticated-user` | page | query `page`, query `per_page` | items `repositories`, total `total_count` | detected |

## Sign-in

Not from the source: GitHub's description names no sign-in; every call sends the token as a bearer Authorization header (<https://docs.github.com/en/rest/authentication/authenticating-to-the-rest-api>)

## Permission keys

| Operation | Key | When |
|---|---|---|
| `projects/delete-item-for-org` | `gthb.delete` | always |

## Spec corrections

- left out 607 operations that write: the CLI sends only the issue, pull request and project item writes of src/github/writer.ts, code-writer.ts and project-writer.ts
