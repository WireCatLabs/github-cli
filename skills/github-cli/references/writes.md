# Writes to issues and pull requests

Each command below is off until the owner turns its own key on (the key is its path: `issues.update`,
`pulls.comments.reply`). Run it with `--dry-run` first: that shows the target and the change, and sends nothing.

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
