<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub v3 REST API: code-scanning

## `gthb api orgs-code-scanning-ai-scan-list [options]`

- What: Get the AI Scan setting for an organization
- Call: `GET /orgs/{org}/code-scanning/ai-scan`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |

## `gthb api orgs-code-scanning-alerts-list [options]`

- What: List code scanning alerts for an organization
- Call: `GET /orgs/{org}/code-scanning/alerts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--org <value>` | yes | The organization name. The name is not case sensitive. |
| `--tool-name <value>` | no | The name of a code scanning tool. Only results by this tool will be listed. You can specify the tool by using either \`tool\_name\` or \`tool\_guid\`, but not both. |
| `--tool-guid <value>` | no | The GUID of a code scanning tool. Only results by this tool will be listed. Note that some code scanning tools may not include a GUID in their analysis data. You can specify the tool by using either \`tool\_guid\` or \`tool\_name\`, but not both. |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--direction <value>` | no | The direction to sort the results by. |
| `--state <value>` | no | If specified, only code scanning alerts with this state will be returned. |
| `--sort <value>` | no | The property by which to sort the results. |
| `--severity <value>` | no | If specified, only code scanning alerts with this severity will be returned. |
| `--assignees <value>` | no | Filter alerts by assignees. Provide a comma-separated list of user handles (e.g., \`octocat\` or \`octocat,hubot\`). |

## `gthb api repos-code-scanning-ai-scan-list [options]`

- What: Get AI Scan enablement for a repository
- Call: `GET /repos/{owner}/{repo}/code-scanning/ai-scan`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-code-scanning-alerts-autofix-list [options]`

- What: Get the status of an autofix for a code scanning alert
- Call: `GET /repos/{owner}/{repo}/code-scanning/alerts/{alert_number}/autofix`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--alert-number <value>` | yes | The number that identifies an alert. You can find this at the end of the URL for a code scanning alert within GitHub, and in the \`number\` field in the response from the \`GET /repos/{owner}/{repo}/code-scanning/alerts\` operation. |

## `gthb api repos-code-scanning-alerts-get [options]`

- What: Get a code scanning alert
- Call: `GET /repos/{owner}/{repo}/code-scanning/alerts/{alert_number}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--alert-number <value>` | yes | The number that identifies an alert. You can find this at the end of the URL for a code scanning alert within GitHub, and in the \`number\` field in the response from the \`GET /repos/{owner}/{repo}/code-scanning/alerts\` operation. |

## `gthb api repos-code-scanning-alerts-instances-list [options]`

- What: List instances of a code scanning alert
- Call: `GET /repos/{owner}/{repo}/code-scanning/alerts/{alert_number}/instances`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--alert-number <value>` | yes | The number that identifies an alert. You can find this at the end of the URL for a code scanning alert within GitHub, and in the \`number\` field in the response from the \`GET /repos/{owner}/{repo}/code-scanning/alerts\` operation. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--ref <value>` | no | The Git reference for the results you want to list. The \`ref\` for a branch can be formatted either as \`refs/heads/&lt;branch name&gt;\` or simply \`&lt;branch name&gt;\`. To reference a pull request use \`refs/pull/&lt;number&gt;/merge\`. |
| `--pr <value>` | no | The number of the pull request for the results you want to list. |

## `gthb api repos-code-scanning-alerts-list [options]`

- What: List code scanning alerts for a repository
- Call: `GET /repos/{owner}/{repo}/code-scanning/alerts`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--tool-name <value>` | no | The name of a code scanning tool. Only results by this tool will be listed. You can specify the tool by using either \`tool\_name\` or \`tool\_guid\`, but not both. |
| `--tool-guid <value>` | no | The GUID of a code scanning tool. Only results by this tool will be listed. Note that some code scanning tools may not include a GUID in their analysis data. You can specify the tool by using either \`tool\_guid\` or \`tool\_name\`, but not both. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--ref <value>` | no | The Git reference for the results you want to list. The \`ref\` for a branch can be formatted either as \`refs/heads/&lt;branch name&gt;\` or simply \`&lt;branch name&gt;\`. To reference a pull request use \`refs/pull/&lt;number&gt;/merge\`. |
| `--pr <value>` | no | The number of the pull request for the results you want to list. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--before <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results before this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--after <value>` | no | A cursor, as given in the \[Link header\](https://docs.github.com/rest/guides/using-pagination-in-the-rest-api#using-link-headers). If specified, the query only searches for results after this cursor. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--sort <value>` | no | The property by which to sort the results. |
| `--state <value>` | no | If specified, only code scanning alerts with this state will be returned. |
| `--severity <value>` | no | If specified, only code scanning alerts with this severity will be returned. |
| `--assignees <value>` | no | Filter alerts by assignees. Provide a comma-separated list of user handles (e.g., \`octocat\` or \`octocat,hubot\`). |

## `gthb api repos-code-scanning-analyses-get [options]`

- What: Get a code scanning analysis for a repository
- Call: `GET /repos/{owner}/{repo}/code-scanning/analyses/{analysis_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--analysis-id <value>` | yes | The ID of the analysis, as returned from the \`GET /repos/{owner}/{repo}/code-scanning/analyses\` operation. |

## `gthb api repos-code-scanning-analyses-list [options]`

- What: List code scanning analyses for a repository
- Call: `GET /repos/{owner}/{repo}/code-scanning/analyses`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--tool-name <value>` | no | The name of a code scanning tool. Only results by this tool will be listed. You can specify the tool by using either \`tool\_name\` or \`tool\_guid\`, but not both. |
| `--tool-guid <value>` | no | The GUID of a code scanning tool. Only results by this tool will be listed. Note that some code scanning tools may not include a GUID in their analysis data. You can specify the tool by using either \`tool\_guid\` or \`tool\_name\`, but not both. |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--pr <value>` | no | The number of the pull request for the results you want to list. |
| `--ref <value>` | no | The Git reference for the analyses you want to list. The \`ref\` for a branch can be formatted either as \`refs/heads/&lt;branch name&gt;\` or simply \`&lt;branch name&gt;\`. To reference a pull request use \`refs/pull/&lt;number&gt;/merge\`. |
| `--sarif-id <value>` | no | Filter analyses belonging to the same SARIF upload. |
| `--direction <value>` | no | The direction to sort the results by. |
| `--sort <value>` | no | The property by which to sort the results. |

## `gthb api repos-code-scanning-codeql-databases-get [options]`

- What: Get a CodeQL database for a repository
- Call: `GET /repos/{owner}/{repo}/code-scanning/codeql/databases/{language}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--language <value>` | yes | The language of the CodeQL database. |

## `gthb api repos-code-scanning-codeql-databases-list [options]`

- What: List CodeQL databases for a repository
- Call: `GET /repos/{owner}/{repo}/code-scanning/codeql/databases`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-code-scanning-codeql-variant-analyses-get [options]`

- What: Get the summary of a CodeQL variant analysis
- Call: `GET /repos/{owner}/{repo}/code-scanning/codeql/variant-analyses/{codeql_variant_analysis_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--codeql-variant-analysis-id <value>` | yes | The unique identifier of the variant analysis. |

## `gthb api repos-code-scanning-codeql-variant-analyses-repos-get [options]`

- What: Get the analysis status of a repository in a CodeQL variant analysis
- Call: `GET /repos/{owner}/{repo}/code-scanning/codeql/variant-analyses/{codeql_variant_analysis_id}/repos/{repo_owner}/{repo_name}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the controller repository. |
| `--codeql-variant-analysis-id <value>` | yes | The ID of the variant analysis. |
| `--repo-owner <value>` | yes | The account owner of the variant analysis repository. The name is not case sensitive. |
| `--repo-name <value>` | yes | The name of the variant analysis repository. |

## `gthb api repos-code-scanning-default-setup-list [options]`

- What: Get a code scanning default setup configuration
- Call: `GET /repos/{owner}/{repo}/code-scanning/default-setup`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-code-scanning-sarifs-get [options]`

- What: Get information about a SARIF upload
- Call: `GET /repos/{owner}/{repo}/code-scanning/sarifs/{sarif_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--sarif-id <value>` | yes | The SARIF ID obtained after uploading. |
