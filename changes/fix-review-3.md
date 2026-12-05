### Fixed

- A repository without a README no longer keeps every `sync` at `complete: false`. Having no README is the
  repository's normal state, and `repos show` still names it under `missing`.
- When an organization's token policy refuses the token because it stays valid too long, gthb now says so and links
  the token's page on GitHub. Before, it printed only that GitHub denied the request.
- `session start` and `doctor --online` now read one page of the owner's repositories, so a token the owner refuses
  fails at sign-in with the reason, not at the first sync.
- A rate limit now says when to try again (`retry_after_ms`), for GitHub's hourly limit and for a secondary limit
  longer than gthb waits.
- `sync --allow-deletions` now reaches the pull requests, branches and releases too, not only the issues. A failed
  README sync no longer skips them.
- `repos list` on a profile that does not exist answers `profile.unknown` with the profiles on this computer, as the
  other commands do, instead of an empty list. An empty list says how to add a repository.
- A classic token is refused with the page that makes a fine-grained one and the four read-only permissions to give
  it. `session end --help` links the page where the token is deleted.
- The agent skill points fuzzy or plain-language searches over issues to GitHub's meaning search
  (`--search-type semantic`), says pull requests fall back to word search,
  names the force-push activity list for lost commits, says that local search reads only what `sync` copied, and
  shows how to search a word that starts with dashes.

### Security

- 0.1.0 shipped on `@wirecat/cli-core` 3.13.0 and `@wirecat/cli-base` 3.2.8, not 3.12.0 and 3.2.5 as its notes say.
  cli-base 3.2.8 fixes the cross-spawn advisory
  [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f).
