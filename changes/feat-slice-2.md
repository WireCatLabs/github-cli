### Changed — may break callers

- `session start` takes `--owner <name>`, the user or organization whose repositories the token reads; the account is
  the host, the user id and that owner from sign-in on. `GTHB_TOKEN` takes `GTHB_TOKEN_OWNER` beside it.
- Milestones are listed by `milestones list`, and the chosen repositories by gthb's own `repos list`; `teams list` and
  `sprints list` are gone.
- `repos remove` takes a repository out of scope: its issues stay in the copy, leave lists and search, and come back
  when `repos add` chooses it again. Nothing is marked deleted for it.
- `sync` reads each repository's issues, comments, labels and milestones with a cursor and a deletion pass of its own,
  so a repository GitHub refuses marks nothing deleted and is named in `scopes.refused`.
- The runner reads whose path parameter is `version` run, with `--version-name`.
