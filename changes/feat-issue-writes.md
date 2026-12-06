### Added

- **Writes to GitHub issues, off until you turn each one on.** `issues comments create`, `issues update` (title,
  text, `--status Closed`, `"Closed as not planned"` or `Open`, `--add-label`, `--remove-label`, `--assignee`) and
  `issues create` now reach GitHub. Each is `deny` until you set its own key, such as
  `gthb work config set permissions.issues.comments.create ask`; a broader `issues: allow` does not turn one on. At
  `ask` a terminal asks before each write and other runs need `--yes`; over MCP `ask` goes ahead, so keep `deny` for
  what an agent must not do. `--dry-run` shows the change and sends nothing. GitHub's answer is stored at once, a label
  or assignee GitHub drops for a sign-in without push access is reported, and a read-only token's 403 says it needs
  Issues: Read and write. No merge and no code write.
