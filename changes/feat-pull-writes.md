### Added

- **Writes to pull requests, each off until you turn it on.** `pulls comments create` adds a comment to a pull
  request's conversation, `pulls comments reply` answers in a review thread, and `pulls update` closes or reopens a
  pull request and adds or takes away labels and assignees. Each is `deny` until you set its own key
  (`pulls.comments.create`, `pulls.comments.reply`, `pulls.update`); at `ask` you confirm each write, and `--dry-run`
  sends nothing. `gthb` refuses before any request what GitHub cannot do (a merged pull request, a label the
  repository does not have, a reply to a reply) and says so when GitHub drops a label or assignee without telling.
  No command merges or writes code.
