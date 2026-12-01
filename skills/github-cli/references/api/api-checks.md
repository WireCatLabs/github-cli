<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub v3 REST API: checks

## `gthb api repos-check-runs-annotations-list [options]`

- What: List check run annotations
- Call: `GET /repos/{owner}/{repo}/check-runs/{check_run_id}/annotations`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--check-run-id <value>` | yes | The unique identifier of the check run. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |

## `gthb api repos-check-runs-get [options]`

- What: Get a check run
- Call: `GET /repos/{owner}/{repo}/check-runs/{check_run_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--check-run-id <value>` | yes | The unique identifier of the check run. |

## `gthb api repos-check-suites-check-runs-list [options]`

- What: List check runs in a check suite
- Call: `GET /repos/{owner}/{repo}/check-suites/{check_suite_id}/check-runs`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `check_runs`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--check-suite-id <value>` | yes | The unique identifier of the check suite. |
| `--check-name <value>` | no | Returns check runs with the specified \`name\`. |
| `--status <value>` | no | Returns check runs with the specified \`status\`. |
| `--filter <value>` | no | Filters check runs by their \`completed\_at\` timestamp. \`latest\` returns the most recent check runs. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-check-suites-get [options]`

- What: Get a check suite
- Call: `GET /repos/{owner}/{repo}/check-suites/{check_suite_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--check-suite-id <value>` | yes | The unique identifier of the check suite. |

## `gthb api repos-commits-check-runs-list [options]`

- What: List check runs for a Git reference
- Call: `GET /repos/{owner}/{repo}/commits/{ref}/check-runs`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `check_runs`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ref <value>` | yes | The commit reference. Can be a commit SHA, branch name (\`heads/BRANCH\_NAME\`), or tag name (\`tags/TAG\_NAME\`). For more information, see "\[Git References\](https://git-scm.com/book/en/v2/Git-Internals-Git-References)" in the Git documentation. |
| `--check-name <value>` | no | Returns check runs with the specified \`name\`. |
| `--status <value>` | no | Returns check runs with the specified \`status\`. |
| `--filter <value>` | no | Filters check runs by their \`completed\_at\` timestamp. \`latest\` returns the most recent check runs. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--app-id <value>` | no | app\_id |
| `--all` | no | read every page, as the API pages it |

## `gthb api repos-commits-check-suites-list [options]`

- What: List check suites for a Git reference
- Call: `GET /repos/{owner}/{repo}/commits/{ref}/check-suites`, effect: read
- Pages: page number: send `page` (query), one more for each page; items in `check_suites`; the count of all in `total_count`; page size in `per_page` (query)

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--ref <value>` | yes | The commit reference. Can be a commit SHA, branch name (\`heads/BRANCH\_NAME\`), or tag name (\`tags/TAG\_NAME\`). For more information, see "\[Git References\](https://git-scm.com/book/en/v2/Git-Internals-Git-References)" in the Git documentation. |
| `--app-id <value>` | no | Filters check suites by GitHub App \`id\`. |
| `--check-name <value>` | no | Returns check runs with the specified \`name\`. |
| `--per-page <value>` | no | The number of results per page (max 100). For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--page <value>` | no | The page number of the results to fetch. For more information, see "\[Using pagination in the REST API\](https://docs.github.com/rest/using-the-rest-api/using-pagination-in-the-rest-api)." |
| `--all` | no | read every page, as the API pages it |
