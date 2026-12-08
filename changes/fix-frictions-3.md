### Fixed

- **`api` events keep their `payload`** ([gthb#21](https://github.com/WireCatLabs/github-cli/issues/21)). An event
  from `api activity list-repo-events` and the other Events API lists now says what happened: the pull request and its
  action, the ref, and the commits before and after a push, so a force push can be traced. Diffs inside it are still
  removed, and a deployment's `payload`, which its deployer wrote, still is.
- **`missing` names where a removed field was**: `commit.verification.payload` (a commit signature's text) or
  `files.patch`, not a bare `payload` that read as a lost event on every commit.
- **A search or a user's events say what the sign-in cannot see.** gthb signs in with a fine-grained token or WireCat
  App, and both see public repositories and the ones they were granted. `api search issues-and-pull-requests`,
  `search commits`, `search repos` and the user's events now say so under `missing`, instead of answering as complete.
- **`api search … --all` stops at GitHub's 1,000 results** ([gthb#39](https://github.com/WireCatLabs/github-cli/issues/39))
  with `has_more: true` and how many match, instead of failing on page 11 and losing what it read. A `--page` past
  them says GitHub serves only the first 1,000 and to narrow `--q`.
- **No `folders list` beside `repos list`** ([gthb#35](https://github.com/WireCatLabs/github-cli/issues/35)). Both
  listed the chosen repositories, and the folder ids worked in no other command.
- **`issues assign` says it changes nothing on GitHub**, and `doctor` says that its `profiles` are the config file's
  and that `gthb session list` shows the signed-in ones
  ([gthb#25](https://github.com/WireCatLabs/github-cli/issues/25), [gthb#39](https://github.com/WireCatLabs/github-cli/issues/39)).
- gthb runs on cli-core 3.17.3; its changes are in
  [cli-core's changelog](https://github.com/WireCatLabs/cli-core/blob/main/CHANGELOG.md).
- [Usage](../docs/usage.md) says that `commits list` holds the commits of every branch and tag, not only the default
  branch's.
