<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API

Every operation of the GitHub API this CLI offers is a command of its own. Read only the group
you need: `gthb skill show api-<group>` prints it, as does the file `api/api-<group>.md` beside
this one. Each command lists its usage and flags as `--help` prints them. A large group is cut into parts,
runs of its commands in name order: read the part whose range holds the command.

Effects: `read` changes nothing; `write` changes the service; `destructive` deletes or overwrites there.

## Groups

| Group | Read with | Commands | read | write | destructive |
|---|---|---|---|---|---|
| actions, part 1 of 6: `enterprises-actions-cache-retention-limit-list` to `orgs-actions-permissions-self-hosted-runners-list` | `gthb skill show api-actions-1` | 24 | 24 | 0 | 0 |
| actions, part 2 of 6: `orgs-actions-permissions-self-hosted-runners-repositories-list` to `orgs-actions-secrets-list` | `gthb skill show api-actions-2` | 16 | 16 | 0 | 0 |
| actions, part 3 of 6: `orgs-actions-secrets-public-key-list` to `repos-actions-permissions-artifact-and-log-retention-list` | `gthb skill show api-actions-3` | 15 | 15 | 0 | 0 |
| actions, part 4 of 6: `repos-actions-permissions-fork-pr-contributor-approval-list` to `repos-actions-runs-attempts-jobs-list` | `gthb skill show api-actions-4` | 16 | 16 | 0 | 0 |
| actions, part 5 of 6: `repos-actions-runs-concurrency-groups-list` to `repos-actions-workflows-list` | `gthb skill show api-actions-5` | 11 | 11 | 0 | 0 |
| actions, part 6 of 6: `repos-actions-workflows-runs-list` to `repos-environments-secrets-public-key-list` | `gthb skill show api-actions-6` | 5 | 5 | 0 | 0 |
| activity, part 1 of 2: `events-list` to `user-starred-get` | `gthb skill show api-activity-1` | 15 | 15 | 0 | 0 |
| activity, part 2 of 2: `user-starred-list` to `users-subscriptions-list` | `gthb skill show api-activity-2` | 9 | 9 | 0 | 0 |
| agent-automations | `gthb skill show api-agent-automations` | 8 | 8 | 0 | 0 |
| agent-merge | `gthb skill show api-agent-merge` | 1 | 1 | 0 | 0 |
| agent-tasks | `gthb skill show api-agent-tasks` | 4 | 4 | 0 | 0 |
| agents | `gthb skill show api-agents` | 8 | 8 | 0 | 0 |
| apps | `gthb skill show api-apps` | 19 | 19 | 0 | 0 |
| billing | `gthb skill show api-billing` | 10 | 10 | 0 | 0 |
| campaigns | `gthb skill show api-campaigns` | 2 | 2 | 0 | 0 |
| checks | `gthb skill show api-checks` | 5 | 5 | 0 | 0 |
| classroom | `gthb skill show api-classroom` | 6 | 6 | 0 | 0 |
| code-quality | `gthb skill show api-code-quality` | 3 | 3 | 0 | 0 |
| code-scanning, part 1 of 2: `orgs-code-scanning-ai-scan-list` to `repos-code-scanning-analyses-list` | `gthb skill show api-code-scanning-1` | 9 | 9 | 0 | 0 |
| code-scanning, part 2 of 2: `repos-code-scanning-codeql-databases-get` to `repos-code-scanning-sarifs-get` | `gthb skill show api-code-scanning-2` | 6 | 6 | 0 | 0 |
| code-security | `gthb skill show api-code-security` | 9 | 9 | 0 | 0 |
| codes-of-conduct | `gthb skill show api-codes-of-conduct` | 2 | 2 | 0 | 0 |
| codespaces, part 1 of 2: `orgs-codespaces-list` to `repos-codespaces-secrets-public-key-list` | `gthb skill show api-codespaces-1` | 14 | 14 | 0 | 0 |
| codespaces, part 2 of 2: `user-codespaces-exports-get` to `user-codespaces-secrets-repositories-list` | `gthb skill show api-codespaces-2` | 8 | 8 | 0 | 0 |
| copilot | `gthb skill show api-copilot` | 25 | 25 | 0 | 0 |
| copilot-spaces | `gthb skill show api-copilot-spaces` | 6 | 6 | 0 | 0 |
| dependabot, part 1 of 2: `enterprises-dependabot-alerts-list` to `repos-dependabot-alerts-get` | `gthb skill show api-dependabot-1` | 9 | 9 | 0 | 0 |
| dependabot, part 2 of 2: `repos-dependabot-alerts-list` to `repos-dependabot-secrets-public-key-list` | `gthb skill show api-dependabot-2` | 5 | 5 | 0 | 0 |
| dependency-graph | `gthb skill show api-dependency-graph` | 3 | 3 | 0 | 0 |
| emojis | `gthb skill show api-emojis` | 1 | 1 | 0 | 0 |
| gitignore | `gthb skill show api-gitignore` | 2 | 2 | 0 | 0 |
| hosted-compute | `gthb skill show api-hosted-compute` | 3 | 3 | 0 | 0 |
| interactions | `gthb skill show api-interactions` | 6 | 6 | 0 | 0 |
| issues, part 1 of 3: `issues-list` to `repos-issues-dependencies-blocked-by-list` | `gthb skill show api-issues-1` | 11 | 11 | 0 | 0 |
| issues, part 2 of 3: `repos-issues-dependencies-blocking-list` to `repos-issues-suggestions-list` | `gthb skill show api-issues-2` | 12 | 12 | 0 | 0 |
| issues, part 3 of 3: `repos-issues-timeline-list` to `user-issues-list` | `gthb skill show api-issues-3` | 7 | 7 | 0 | 0 |
| licenses | `gthb skill show api-licenses` | 2 | 2 | 0 | 0 |
| meta | `gthb skill show api-meta` | 5 | 5 | 0 | 0 |
| migrations | `gthb skill show api-migrations` | 9 | 9 | 0 | 0 |
| oidc | `gthb skill show api-oidc` | 3 | 3 | 0 | 0 |
| orgs, part 1 of 4: `organizations-list` to `orgs-insights-api-summary-stats-list` | `gthb skill show api-orgs-1` | 14 | 14 | 0 | 0 |
| orgs, part 2 of 4: `orgs-insights-api-summary-stats-users-get` to `orgs-organization-roles-list` | `gthb skill show api-orgs-2` | 15 | 15 | 0 | 0 |
| orgs, part 3 of 4: `orgs-organization-roles-teams-list` to `orgs-public-members-get` | `gthb skill show api-orgs-3` | 13 | 13 | 0 | 0 |
| orgs, part 4 of 4: `orgs-public-members-list` to `users-orgs-list` | `gthb skill show api-orgs-4` | 10 | 10 | 0 | 0 |
| packages, part 1 of 2: `orgs-docker-conflicts-list` to `users-packages-list` | `gthb skill show api-packages-1` | 13 | 13 | 0 | 0 |
| packages, part 2 of 2: `users-packages-versions-get` to `users-packages-versions-list` | `gthb skill show api-packages-2` | 2 | 2 | 0 | 0 |
| private-registries | `gthb skill show api-private-registries` | 3 | 3 | 0 | 0 |
| projects, part 1 of 2: `orgs-projects-v2-fields-get` to `users-projects-v2-items-list` | `gthb skill show api-projects-1` | 12 | 12 | 0 | 0 |
| projects, part 2 of 2: `users-projects-v2-list` to `users-projects-v2-views-items-list` | `gthb skill show api-projects-2` | 2 | 2 | 0 | 0 |
| pulls, part 1 of 2: `repos-pulls-comments-get` to `repos-pulls-reviews-list` | `gthb skill show api-pulls-1` | 13 | 13 | 0 | 0 |
| pulls, part 2 of 2: `repos-stacks-get` to `repos-stacks-list` | `gthb skill show api-pulls-2` | 2 | 2 | 0 | 0 |
| rate-limit | `gthb skill show api-rate-limit` | 1 | 1 | 0 | 0 |
| reactions | `gthb skill show api-reactions` | 5 | 5 | 0 | 0 |
| repos, part 1 of 7: `orgs-repos-list` to `repos-branches-protection-enforce-admins-list` | `gthb skill show api-repos-1` | 13 | 13 | 0 | 0 |
| repos, part 2 of 7: `repos-branches-protection-list` to `repos-commits-comments-list` | `gthb skill show api-repos-2` | 16 | 16 | 0 | 0 |
| repos, part 3 of 7: `repos-commits-get` to `repos-deployments-statuses-get` | `gthb skill show api-repos-3` | 11 | 11 | 0 | 0 |
| repos, part 4 of 7: `repos-deployments-statuses-list` to `repos-keys-get` | `gthb skill show api-repos-4` | 15 | 15 | 0 | 0 |
| repos, part 5 of 7: `repos-keys-list` to `repos-rulesets-history-get` | `gthb skill show api-repos-5` | 20 | 20 | 0 | 0 |
| repos, part 6 of 7: `repos-rulesets-history-list` to `repos-vulnerability-alerts-list` | `gthb skill show api-repos-6` | 17 | 17 | 0 | 0 |
| repos, part 7 of 7: `repositories-list` to `users-repos-list` | `gthb skill show api-repos-7` | 4 | 4 | 0 | 0 |
| search | `gthb skill show api-search` | 6 | 6 | 0 | 0 |
| secret-scanning, part 1 of 2: `orgs-secret-scanning-alerts-list` to `repos-secret-scanning-alerts-list` | `gthb skill show api-secret-scanning-1` | 5 | 5 | 0 | 0 |
| secret-scanning, part 2 of 2: `repos-secret-scanning-alerts-locations-list` to `repos-secret-scanning-scan-history-list` | `gthb skill show api-secret-scanning-2` | 3 | 3 | 0 | 0 |
| security-advisories | `gthb skill show api-security-advisories` | 7 | 7 | 0 | 0 |
| teams | `gthb skill show api-teams` | 17 | 17 | 0 | 0 |
| users, part 1 of 2: `user-blocks-get` to `users-gpg-keys-list` | `gthb skill show api-users-1` | 24 | 24 | 0 | 0 |
| users, part 2 of 2: `users-hovercard-list` to `users-ssh-signing-keys-list` | `gthb skill show api-users-2` | 5 | 5 | 0 | 0 |