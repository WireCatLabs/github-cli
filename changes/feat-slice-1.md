### Added

- `session start` takes a fine-grained GitHub token, read-only, and checks it with `GET /user`; it shows how to make
  one first.
- `repos add|list|remove` chooses the repositories a profile copies; one profile reads one owner.
- `sync`, `issues list|show|search` and the lists of repositories (`teams`), users, states, labels and milestones
  (`sprints`), from cli-core's tracker commands: issues, comments, labels, milestones and assignees of the chosen
  repositories, with four states per repository (open, closed as completed, as not planned, as a duplicate). Pull
  requests are left out.
- `status` names the chosen repositories and what the last sync could not read.
- The `api` group from GitHub's REST description: read operations only, without those that return file contents,
  archives, gists, logs, webhooks, Actions variables or code search, and with diffs, secrets and download links taken
  out of every answer.
