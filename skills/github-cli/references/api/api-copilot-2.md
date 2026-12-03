<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: copilot, part 2

## `gthb api copilot repos-copilot-code-review-settings-list [options]`

- What: Get Copilot code review settings for a repository
- Call: `GET /repos/{owner}/{repo}/copilot/code-review/settings`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
