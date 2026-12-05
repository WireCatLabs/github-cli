### Added

- Before a repository's first code sync, `sync` counts its pull requests. When reading them all would not fit
  one run, a terminal asks whether to read them all or those updated in the last 90 days. A script, `--json` and an agent
  are never asked: they read them all, and the answer says how many and how long under `documents.code.estimates`
  and in a line on stderr. `repos add <repo> --pull-requests all` or `recent` answers before the question; `all`
  later reads the older ones of a repository that read the recent ones
  ([#18](https://github.com/WireCatLabs/github-cli/issues/18)).

### Fixed

- A `sync` whose code part stopped at its request budget now says how many reads are left in which repository and
  offers the same `sync` again, with its `--max-pages` and `--timeout`, in `next` and in the line on stderr. Before, only `complete: false` said
  that anything was left ([#18](https://github.com/WireCatLabs/github-cli/issues/18)).
- A `sync` with nothing new costs almost no rate limit. The repository's record is read once a run instead of four
  times, and the lists of labels, milestones, assignees, branches, tags and releases, an issue or comment feed with
  nothing new and the newest pull request are asked with their last ETag, which GitHub answers with a free 304. The
  GraphQL page of pull requests is read only when one changed. On the test double, a sync of two repositories with
  nothing new went from 25 counted requests to 1 ([#33](https://github.com/WireCatLabs/github-cli/issues/33)).
