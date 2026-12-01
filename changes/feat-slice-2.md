### Changed — may break callers

- `session start` takes `--owner <name>`, the user or organization whose repositories the token reads; the account is
  the host, the user id and that owner from sign-in on. `GTHB_TOKEN` takes `GTHB_TOKEN_OWNER` beside it.
- Milestones are listed by `milestones list`, and the chosen repositories by gthb's own `repos list`; `teams list` and
  `sprints list` are gone.
- `repos remove` takes a repository out of scope: its issues stay in the copy, leave lists and search, and come back
  when `repos add` chooses it again. Nothing is marked deleted for it.
- `sync` reads each repository's issues, comments, labels and milestones with a cursor and a deletion pass of its own,
  so a repository GitHub refuses marks nothing deleted and is named in `scopes.refused`.
- The `api` operations whose path parameter is named `version` take it as `--version-name`.

### Added

- `sync` copies the code of the chosen repositories into the store's code domain after the issues and READMEs: pull
  requests with their files, commits, reviews, line and conversation comments, branches and tags, commits walked from
  each head back to 90 days (file names and line counts, never contents or diffs), and releases. The first sync reads
  every pull request the repository has. The report is under `documents.code`.
