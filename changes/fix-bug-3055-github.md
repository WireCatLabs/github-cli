### Changed — may break callers

- **`session end` fails when the keyring is locked** (cli-core 3.23.0), with `provider_unavailable` and reason
  `credentials.unreachable` (exit 12). It answered that nothing was signed in, with exit 0, and the sign-in was there
  again after the unlock. Watch for: a script that signs out must unlock the keyring first and run it again.
- **A refused write or project change carries its own reason:** `github.write-field`, `github.write-dropped`,
  `github.write-refused`, `github.project`, `github.project-write` or `github.projects-refused`. It carried the general
  reason of its code. Watch for: a script that matched the general reason must match these.

### Fixed

- `projects rows list` lists every row, by `--limit` and `--page`. Before, rows past 500 could not be read, and the next
  step it offered named options the command did not have. A row past the first 500 is now also found by its issue's
  key in `projects rows update`, `archive` and `remove`, and `archived:true` lists every archived row.
- `sync` with a request budget (`--max-pages`, `--timeout`) goes on with the projects where the last run stopped.
  Before, each run started from the first project, so projects larger than the budget were never read whole.
- `repos force-pushes` follows each commit's parents to find what a push dropped. Before, a branch that main had been
  merged into was counted only up to the first commit of main, with the count called complete.
- When GitHub makes an issue or changes one but drops its labels or assignees, the error names the issue and its
  address, so that it is not made a second time.
