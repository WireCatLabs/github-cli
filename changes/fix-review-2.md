### Added

- **`api` commands come in GitHub's own groups**, named by GitHub's operation ids: `gthb <profile> api issues
  list-for-repo`, `api pulls get`, `api repos list-releases`. `api list` prints each as the words to type.
- **GitHub's secondary rate limit is waited out**, up to two minutes: a 403 or 429 answer with `retry-after` is sent
  again after the wait, in `sync` and in the `api` group.
- **Errors name their cause**: a moved or renamed repository answers with reason `repo.moved`, a repository GitHub
  blocks (410, 451) with `repo.unavailable`, a spent rate limit with `provider.rate-limited`, and a repository list
  file that cannot be read with `config.unreadable`.
- **WireCat Desktop starts gthb's MCP server on port 8750.**
- **The sign-in screen names what `sync` keeps of commits**: the names and e-mail addresses of authors and committers,
  and the paths of the files each commit changed.
