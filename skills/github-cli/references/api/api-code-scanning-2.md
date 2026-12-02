<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: code-scanning, part 2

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
