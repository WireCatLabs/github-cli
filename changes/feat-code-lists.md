### Added

- **Pull requests, commits and releases are listed from the copy.** `pulls list` takes `state:` (`open`, `closed`,
  `merged`), `author:`, `repo:`, `created:`, `updated:` and `merged:`
  (`gthb work pulls list state:open author:octocat`, `pulls list 'merged>=7d'`); `commits list` takes `repo:`,
  `author:`, `date:` and `path:` (`commits list repo:app 'date>=2026-11-01'`); `releases list` takes `repo:` and
  `date:`. They answer offline, newest first, paged with `--limit` and `--page`; a pull request's or a release's
  `ref` opens with `pulls show`. Until now these questions went to the live `api` group, 2 to 3 s and up to 250 KB
  each (gthb#17). `owner/name` and paths go in quote marks: `'repo:"octo-org/app"'`.
