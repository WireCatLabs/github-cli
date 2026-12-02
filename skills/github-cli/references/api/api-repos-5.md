<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: repos, part 5

## Contents

- `repos-keys-list`
- `repos-languages-list`
- `repos-pages-builds-get`
- `repos-pages-builds-latest-list`
- `repos-pages-builds-list`
- `repos-pages-deployments-get`
- `repos-pages-health-list`
- `repos-pages-list`
- `repos-planning-statuses-list`
- `repos-private-vulnerability-reporting-list`
- `repos-properties-values-list`
- `repos-releases-assets-get`
- `repos-releases-assets-list`
- `repos-releases-get`
- `repos-releases-latest-list`
- `repos-releases-list`
- `repos-releases-tags-get`
- `repos-rules-branches-get`
- `repos-rulesets-get`
- `repos-rulesets-history-get`

## `gthb api repos-keys-list [options]`

- What: List deploy keys
- Call: `GET /repos/{owner}/{repo}/keys`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-languages-list [options]`

- What: List repository languages
- Call: `GET /repos/{owner}/{repo}/languages`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-pages-builds-get [options]`

- What: Get GitHub Pages build
- Call: `GET /repos/{owner}/{repo}/pages/builds/{build_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--build-id <value>` | yes | build\_id |

## `gthb api repos-pages-builds-latest-list [options]`

- What: Get latest Pages build
- Call: `GET /repos/{owner}/{repo}/pages/builds/latest`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-pages-builds-list [options]`

- What: List GitHub Pages builds
- Call: `GET /repos/{owner}/{repo}/pages/builds`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-pages-deployments-get [options]`

- What: Get the status of a GitHub Pages deployment
- Call: `GET /repos/{owner}/{repo}/pages/deployments/{pages_deployment_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--pages-deployment-id <value>` | yes | The ID of the Pages deployment. You can also give the commit SHA of the deployment. |

## `gthb api repos-pages-health-list [options]`

- What: Get a DNS health check for GitHub Pages
- Call: `GET /repos/{owner}/{repo}/pages/health`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-pages-list [options]`

- What: Get a GitHub Pages site
- Call: `GET /repos/{owner}/{repo}/pages`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-planning-statuses-list [options]`

- What: List planning statuses for a repository
- Call: `GET /repos/{owner}/{repo}/planning-statuses`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-private-vulnerability-reporting-list [options]`

- What: Check if private vulnerability reporting is enabled for a repository
- Call: `GET /repos/{owner}/{repo}/private-vulnerability-reporting`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-properties-values-list [options]`

- What: Get all custom property values for a repository
- Call: `GET /repos/{owner}/{repo}/properties/values`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-releases-assets-get [options]`

- What: Get a release asset
- Call: `GET /repos/{owner}/{repo}/releases/assets/{asset_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--asset-id <value>` | yes | The unique identifier of the asset. |

## `gthb api repos-releases-assets-list [options]`

- What: List release assets
- Call: `GET /repos/{owner}/{repo}/releases/{release_id}/assets`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--release-id <value>` | yes | The unique identifier of the release. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-releases-get [options]`

- What: Get a release
- Call: `GET /repos/{owner}/{repo}/releases/{release_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--release-id <value>` | yes | The unique identifier of the release. |

## `gthb api repos-releases-latest-list [options]`

- What: Get the latest release
- Call: `GET /repos/{owner}/{repo}/releases/latest`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-releases-list [options]`

- What: List releases
- Call: `GET /repos/{owner}/{repo}/releases`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-releases-tags-get [options]`

- What: Get a release by tag name
- Call: `GET /repos/{owner}/{repo}/releases/tags/{tag}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--tag <value>` | yes | tag parameter |

## `gthb api repos-rules-branches-get [options]`

- What: Get rules for a branch
- Call: `GET /repos/{owner}/{repo}/rules/branches/{branch}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--branch <value>` | yes | The name of the branch. Cannot contain wildcard characters. To use wildcard characters in branch names, use \[the GraphQL API\](https://docs.github.com/graphql). |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-rulesets-get [options]`

- What: Get a repository ruleset
- Call: `GET /repos/{owner}/{repo}/rulesets/{ruleset_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ruleset-id <value>` | yes | The ID of the ruleset. |
| `--includes-parents <value>` | no | Include rulesets configured at higher levels that apply to this repository |

## `gthb api repos-rulesets-history-get [options]`

- What: Get repository ruleset version
- Call: `GET /repos/{owner}/{repo}/rulesets/{ruleset_id}/history/{version_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ruleset-id <value>` | yes | The ID of the ruleset. |
| `--version-id <value>` | yes | The ID of the version |
