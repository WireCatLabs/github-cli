<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub v3 REST API: licenses

## `gthb api licenses-get [options]`

- What: Get a license
- Call: `GET /licenses/{license}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--license <value>` | yes | license |

## `gthb api licenses-list [options]`

- What: Get all commonly used licenses
- Call: `GET /licenses`, effect: read

| Flag | Required | What |
|---|---|---|
| `--featured <value>` | no | featured |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-license-list [options]`

- What: Get the license for a repository
- Call: `GET /repos/{owner}/{repo}/license`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ref <value>` | no | The Git reference for the results you want to list. The \`ref\` for a branch can be formatted either as \`refs/heads/&lt;branch name&gt;\` or simply \`&lt;branch name&gt;\`. To reference a pull request use \`refs/pull/&lt;number&gt;/merge\`. |
