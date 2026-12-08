# Writes to issues and pull requests

Each command below runs on a new profile. Its key is its path (`issues.update`, `pulls.comments.reply`), and the
owner may set it, or a group such as `pulls`, to `ask` or `deny`. Assigning someone other than the sign-in's user to
an issue takes `issues.assign-others`, which is `deny` until the owner allows it; on a pull request only
`pulls.update` decides, so add an assignee only when the owner named that person. `--dry-run` shows the target and the change,
and sends nothing.

`config set writes off` (this tool) or `writes.all off` (every WireCat tool) refuses every write with
`permission.ceiling`; only the owner turns it on. A refused write is a `permission_error` whose message ends with the
fix the owner runs: a `config set` line, or for
GitHub's own 403 the page where the sign-in gets Issues and Pull requests: Read and write. Show it; do not run it.

## Issues

- `issues comments create <owner/name#n> --text '<text>'`: a comment, in the owner's words.
- `issues update <owner/name#n>`: `--title`, `--description`, `--status Closed` (`"Closed as not planned"`,
  `"Closed as duplicate"`, `Open`), `--add-label`, `--remove-label`, `--label` (replaces all), `--assignee`
  (replaces all assignees; empty clears).
- `issues create --team <owner/name> --title '<title>'`, with `--description`, `--label`, `--assignee`.

## Pull requests

- `pulls comments create <owner/name#n> --text '<text>'`: a comment on a pull request's conversation.
- `pulls comments reply <owner/name#n> <comment> --text '<text>'`: a reply in a review thread. `<comment>` is the
  `external_id` of the thread's first comment, as `pulls show` prints it; a reply to a reply is refused and names the
  first comment.
- `pulls update <owner/name#n>`: `--status open|closed`, `--add-label`, `--remove-label`, `--add-assignee`,
  `--remove-assignee`, each repeatable; the rest is kept. A merged pull request takes no status, and a label must be
  one the repository has.

No command merges, approves or writes code.
