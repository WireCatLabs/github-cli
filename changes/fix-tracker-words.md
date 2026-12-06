### Fixed

- **`issues list` takes GitHub's words.** `'repo:"octo-org/app"'` narrows to one repository and `milestone:v2.4` to a
  milestone (`team:` and `sprint:` still work), `is:open` and `is:closed` read the state, and `created`, `updated` and
  `closed` take a day, a range or `'updated>=7d'`. `--state`, `--label`, `--assignee`, `--since` and `--search` are
  refused with the query term that does the same ([#20](https://github.com/WireCatLabs/github-cli/issues/20)).
- **An issue is found by what you type for it.** `issues show` and `issues context` take `12`, `'#12'`, `app#12` or
  the issue's web address as well as `octo-org/app#12`. A number two repositories share is refused with each full
  name; `octo-org/app#50` that is a pull request names `pulls show`; a repository the copy does not hold lists those
  it does ([#22](https://github.com/WireCatLabs/github-cli/issues/22)).
- **A next page reads the same words**, `--brief` leaves bodies out of `issues list` and `issues search`, and
  `--compact` shows issues by key and state name ([#23](https://github.com/WireCatLabs/github-cli/issues/23)).
- **Issue rows name the creator and the labels** (`creator_name`, `labels_names`) beside their ids
  ([#24](https://github.com/WireCatLabs/github-cli/issues/24)).
- **Every `sync` makes what it saved findable by meaning**, with no `--embed` (still accepted, and changes nothing).
- **gthb starts faster.** An `api` read no longer loads GitHub's generated schemas unless a flag or body is checked
  against one, `node:http` loads only where it is needed, and the query examples' dates are checked with one
  formatter per time zone.
