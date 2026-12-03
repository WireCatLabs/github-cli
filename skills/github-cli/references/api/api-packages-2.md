<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: packages, part 2

## `gthb api packages users-packages-versions-get [options]`

- What: Get a package version for a user
- Call: `GET /users/{username}/packages/{package_type}/{package_name}/versions/{package_version_id}`, effect: read

| Flag | Required | What |
|---|---|---|
| `--package-type <value>` | yes | The type of supported package. Packages in GitHub's Gradle registry have the type \`maven\`. Docker images pushed to GitHub's Container registry (\`ghcr.io\`) have the type \`container\`. You can use the type \`docker\` to find images that were pushed to GitHub's Docker registry (\`docker.pkg.github.com\`), even if these have now been migrated to the Container registry. |
| `--package-name <value>` | yes | The name of the package. |
| `--package-version-id <value>` | yes | Unique identifier of the package version. |
| `--username <value>` | yes | The handle for the GitHub user account. |

## `gthb api packages users-packages-versions-list [options]`

- What: List package versions for a package owned by a user
- Call: `GET /users/{username}/packages/{package_type}/{package_name}/versions`, effect: read

| Flag | Required | What |
|---|---|---|
| `--package-type <value>` | yes | The type of supported package. Packages in GitHub's Gradle registry have the type \`maven\`. Docker images pushed to GitHub's Container registry (\`ghcr.io\`) have the type \`container\`. You can use the type \`docker\` to find images that were pushed to GitHub's Docker registry (\`docker.pkg.github.com\`), even if these have now been migrated to the Container registry. |
| `--package-name <value>` | yes | The name of the package. |
| `--username <value>` | yes | The handle for the GitHub user account. |
