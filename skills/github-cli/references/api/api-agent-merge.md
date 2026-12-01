<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub v3 REST API: agent-merge

## `gthb api agents-repos-pulls-agent-merge-list [options]`

- What: Get Agent Merge configuration for a pull request
- Call: `GET /agents/repos/{owner}/{repo}/pulls/{pull_number}/agent-merge`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository. The name is not case sensitive. |
| `--pull-number <value>` | yes | The number that identifies the pull request. |
