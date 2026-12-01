<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub v3 REST API: dependency-graph

## `gthb api repos-dependency-graph-compare-get [options]`

- What: Get a diff of the dependencies between commits
- Call: `GET /repos/{owner}/{repo}/dependency-graph/compare/{basehead}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--basehead <value>` | yes | The base and head Git revisions to compare. The Git revisions will be resolved to commit SHAs. Named revisions will be resolved to their corresponding HEAD commits, and an appropriate merge base will be determined. This parameter expects the format \`{base}...{head}\`. |
| `--name <value>` | no | The full path, relative to the repository root, of the dependency manifest file. |

## `gthb api repos-dependency-graph-sbom-fetch-report-get [options]`

- What: Fetch a software bill of materials (SBOM) for a repository.
- Call: `GET /repos/{owner}/{repo}/dependency-graph/sbom/fetch-report/{sbom_uuid}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
| `--sbom-uuid <value>` | yes | The unique identifier of the SBOM export. |

## `gthb api repos-dependency-graph-sbom-generate-report-list [options]`

- What: Request generation of a software bill of materials (SBOM) for a repository.
- Call: `GET /repos/{owner}/{repo}/dependency-graph/sbom/generate-report`, effect: read

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |

## `gthb api repos-dependency-graph-sbom-list [options]`

- What: Export a software bill of materials (SBOM) for a repository.
- Call: `GET /repos/{owner}/{repo}/dependency-graph/sbom`, effect: read, deprecated

| Flag | Required | What |
|---|---|---|
| `--owner <value>` | yes | The account owner of the repository. The name is not case sensitive. |
| `--repo <value>` | yes | The name of the repository without the \`.git\` extension. The name is not case sensitive. |
