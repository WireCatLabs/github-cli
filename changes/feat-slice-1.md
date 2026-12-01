### Added

- `session start` takes a fine-grained GitHub token, read-only, and checks it with `GET /user`; it shows how to make
  one first.
- `repos add|list|show|remove` chooses the repositories a profile copies; one profile reads one owner. `repos add
  --clone <dir>` keeps the owner's clone for later commit history. `repos show` answers from this computer: the
  description, topics, default branch and the README's path, ref and sha.
- `sync`, `issues list|show|search` and the lists of repositories (`teams`), users, states, labels and milestones
  (`sprints`), from cli-core's tracker commands: issues, comments, labels, milestones and assignees of the chosen
  repositories, with four states per repository (open, closed as completed, as not planned, as a duplicate). Pull
  requests are left out.
- Each chosen repository's README is a document: `sync` copies it beside the issues, asking GitHub with the last
  ETag so an unchanged README costs no rate limit, and `documents`, `search`, `catalog`, notes, tags, memories and
  facts read it. `status` shows the README sync's state.
- `issues context` packs one issue from the copy: the card, the newest comments, milestone, labels and assignee, and
  what this version does not copy (pull requests, timeline, commits, reactions).
- A second command name, `wcat-gthb`, beside `gthb` and `wcat-github`.
- The `api` group from GitHub's REST description: read operations only, without those that return file contents,
  archives, gists, logs, webhooks, Actions variables, code search, the README and LICENSE, check-run annotations,
  CODEOWNERS errors or Copilot Space resources, and with diffs, a check run's report text, secrets and download links
  taken out of every answer.
