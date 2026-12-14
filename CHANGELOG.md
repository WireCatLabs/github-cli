# Changelog

Notable changes to `@wirecat/github-cli`. One section per version, newest first.

## 0.5.0 — 14.12.2026

### Changed — may break callers

- **A locked or unreachable keyring is its own error, never "not signed in"** (cli-core 3.22.0, cli-base 3.8.0). The
  command fails with `provider_unavailable` and reason `credentials.unreachable` (exit 12) and asks to unlock the
  keyring. It was `configuration_error` with `keyring.unreachable` (exit 3). Watch for: a script that matched the old
  reason or exit 3 must match the new ones.

## 0.4.2 — 10.12.2026

### Fixed

- **The people of your issues and pull requests are people.** Each GitHub user becomes a person in WireCat with the
  issues they opened, were assigned or commented on, and the pull requests they wrote, merged, reviewed or commented
  on. A user with a public e-mail address joins the person who already has it. A user nobody else knows stays a
  stranger, out of `people list` and the person results of `search all`. The user the sync signs in as is linked to
  you (cli-core 3.20.11).
- **cli-core 3.20.11** (from 3.20.4): contacts never list the owner as a contact of their own, and the shared store
  moves to version 93, so every other WireCat CLI that opens it needs a version that speaks it (`<cli> upgrade`).

## 0.4.1 — 09.12.2026

### Fixed

- **The author of an issue or a comment is a user of the copy, assigned or not.** GitHub lists only assignees as a
  repository's users, so an author never assigned had an id and no name: `creator_name` and `author_name` were empty,
  and search could not say who wrote it. `sync` now keeps the authors of every issue and comment it reads, and
  `issues create`, `issues update` and `issues comments create` keep the author GitHub names in its answer. When the
  copy cannot keep that author, the write still counts as done and a warning on stderr says the next sync keeps it.

## 0.4.0 — 09.12.2026

### Added

- **`gthb <profile> account remove`.** Removes a profile from this computer: its WireCat App sign-in or token from the
  keyring, its section of the config file, its request cache and the files cli-core keeps for it. Say what happens to
  what it copied: `--keep-data` leaves the issues and pull requests searchable and keeps the chosen repositories,
  `--delete-data` deletes them all. `--dry-run` lists what would go and changes nothing. GitHub keeps the sign-in
  itself; revoke it as `session end` says. WireCat Desktop uses this command to remove an account (WC-ACCT-14).

### Changed — may break callers

- **`mcp add` installs a profile that may write without `--allow-writes`** (cli-core 3.20). It says on stderr how many
  tools may write and how to turn writes off. `--allow-writes` is still accepted and does nothing.

### Fixed

- **Fewer "database is locked" waits in a store shared with other WireCat tools** (cli-core 3.20.3 and 3.20.4). Store
  writes hold the write lock for less time, and on a slow disk the write-ahead log is synced outside the lock.
- **`serve` no longer keeps one CPU core busy** (cli-core 3.19.2).
- Built on @wirecat/cli-core 3.20.4 and @wirecat/cli-base 3.5.0 (were 3.19.0 and 3.4.0).

## 0.3.0 — 08.12.2026

### Changed — may break callers

- **Rename `GTHB_*` to `WCGTHB_*`.** From this release gthb reads only the `WCGTHB_` names (`WCGTHB_PROFILE`,
  `WCGTHB_TOKEN`, `WCGTHB_TOKEN_OWNER`, `WCGTHB_GITHUB_CLIENT_ID`, `WCGTHB_READ_ONLY`, `WCGTHB_CONFIG_DIR`,
  `WCGTHB_REQUESTS_PER_MINUTE`, `WCGTHB_NO_UPDATE_CHECK`, …); the old `GTHB_*` names do nothing. Rename them in your
  shell profile, scripts, CI jobs, cron jobs and systemd units, and restart a running `mcp serve` or
  `mcp server start`.
- **Built on @wirecat/cli-core 3.19.0 (was 3.17.5) and @wirecat/cli-base 3.4.0.** `readonly` now stops only a
  change at GitHub: `repos remove`, which changes only the local copy, runs at `readonly` and through the MCP read
  tool. The terminal checks a profile's permission levels before every command, as MCP does.

## 0.2.9 — 08.12.2026

### Fixed

- **Built on @wirecat/cli-core 3.17.5 (was 3.17.3).** Search by meaning uses `embeddinggemma-gpu` by default: the
  same EmbeddingGemma model through llama.cpp, 3-5x faster where a GPU answers, and a store moves to it a part per
  sync. Every WireCat tool that shares the store must be on this core, or it embeds the old vectors again.

## 0.2.8 — 08.12.2026

### Added

- **Organization projects in the local copy.** `sync` also copies the projects (GitHub Projects) of each organization
  whose repositories you chose: their fields, with the options of a single-select or iteration field, and their rows
  (GitHub calls them items) with each field's value. `gthb <profile> projects fields list <project>` and
  `gthb <profile> projects rows list <project>` read them offline; a project is its id (`octo-org/5`) or its title.
  `archived:true` lists the archived rows, `type:single_select` one kind of field.
- **Project writes.** `projects rows add <project> <issue>` puts an issue or pull request into a project,
  `projects rows update <row> --field Status=Done` sets a text, number, date, single-select or iteration field
  (`--field Due=` clears it; repeat `--field` for more), `projects rows archive` archives a row and
  `projects rows remove` takes it out. Add, update and archive are `allow` by default; remove is `ask`. Each key under
  `projects.rows` can be set to `ask` or `deny`, the `writes off` switches stop them too, and `--dry-run` sends
  nothing.
- **A project GitHub hides says why.** The WireCat App and fine-grained tokens reach organization projects only, so a
  personal account's projects are not copied, and the sync says so. An organization that has not granted Projects
  makes the sync incomplete with a gap that names where to grant it.

### Fixed

- **`api` events keep their `payload`** ([gthb#21](https://github.com/WireCatLabs/github-cli/issues/21)). An event
  from `api activity list-repo-events` and the other Events API lists now says what happened: the pull request and its
  action, the ref, and the commits before and after a push, so a force push can be traced. Diffs inside it are still
  removed, and a deployment's `payload`, which its deployer wrote, still is.
- **`missing` names where a removed field was**: `commit.verification.payload` (a commit signature's text) or
  `files.patch`, not a bare `payload` that read as a lost event on every commit.
- **A search or a user's events say what the sign-in cannot see.** gthb signs in with a fine-grained token or WireCat
  App, and both see public repositories and the ones they were granted. `api search issues-and-pull-requests`,
  `search commits`, `search repos` and the user's events now say so under `missing`, instead of answering as complete.
- **`api search … --all` stops at GitHub's 1,000 results** ([gthb#39](https://github.com/WireCatLabs/github-cli/issues/39))
  with `has_more: true` and how many match, instead of failing on page 11 and losing what it read. A `--page` past
  them says GitHub serves only the first 1,000 and to narrow `--q`.
- **No `folders list` beside `repos list`** ([gthb#35](https://github.com/WireCatLabs/github-cli/issues/35)). Both
  listed the chosen repositories, and the folder ids worked in no other command.
- **`issues assign` says it changes nothing on GitHub**, and `doctor` says that its `profiles` are the config file's
  and that `gthb session list` shows the signed-in ones
  ([gthb#25](https://github.com/WireCatLabs/github-cli/issues/25), [gthb#39](https://github.com/WireCatLabs/github-cli/issues/39)).
- gthb runs on cli-core 3.17.3; its changes are in
  [cli-core's changelog](https://github.com/WireCatLabs/cli-core/blob/main/CHANGELOG.md).
- [Usage](docs/usage.md) says that `commits list` holds the commits of every branch and tag, not only the default
  branch's.

## 0.2.7 — 08.12.2026

### Added

- **Writes to issues and pull requests work out of the box.** `issues create`, `issues update`,
  `issues comments create`, `pulls comments create`, `pulls comments reply` and `pulls update` are `allow` without a
  `config set`. This also holds for a profile you already have that never set these keys, and for an agent already
  connected over MCP: it can now comment, label, close and reopen. Each key, or a group such as `pulls`, can still be
  set to `ask` or `deny`, and a level you saved stays as it is. Assigning someone other than you to an issue stays
  `deny` until you allow it. `--dry-run` still sends nothing.
- **Two switches stop writes.** `gthb config set writes off` stops every `gthb` write and
  `gthb config set writes.all off` every WireCat tool's; a refused write ends with the line that turns it back on,
  which only you run, at a terminal or in WireCat Desktop. `GTHB_READ_ONLY` still stops every write too.
- **`session status` says whether you can write.** It shows `writes` (on or off, with the line to turn it on),
  and with `--check`, for the WireCat App sign-in, `can_write` from the permissions the installation was given, with
  the page to grant them when it cannot. GitHub does not show a token's permissions, so a token's `can_write` is
  unknown and `grant_write_at` names the token page. `doctor --online` reports the same.
- The token guide asks for Issues and Pull requests: Read and write, and a write GitHub refuses with 403 names where
  on GitHub to grant it.
- gthb runs on cli-core 3.17.0 and cli-base 3.3.0; their changes are in
  [cli-core's changelog](https://github.com/WireCatLabs/cli-core/blob/main/CHANGELOG.md).

## 0.2.6 — 07.12.2026

### Added

- **Writes to pull requests, each off until you turn it on.** `pulls comments create` adds a comment to a pull
  request's conversation, `pulls comments reply` answers in a review thread, and `pulls update` closes or reopens a
  pull request and adds or takes away labels and assignees. Each is `deny` until you set its own key
  (`pulls.comments.create`, `pulls.comments.reply`, `pulls.update`); at `ask` you confirm each write, and `--dry-run`
  sends nothing. `gthb` refuses before any request what GitHub cannot do (a merged pull request, a label the
  repository does not have, a reply to a reply) and says so when GitHub drops a label or assignee without telling.
  No command merges or writes code.

### Fixed

- **gthb's own commands start faster.** The `api` group's 598 commands are built only for a command line that names
  `api`, and for help, `commands`, completion and MCP. `doctor`, `status` and `repos branches` use 0.15 to 0.19 s less
  CPU and about 20 MB less memory; a live `api graphql` call 0.11 s less. A profile's `api.*` permission keys still
  apply as before, and no longer depend on the group being built
  ([cli-core#3734](https://github.com/WireCatLabs/cli-core/issues/3734)).
- gthb runs on cli-core 3.16.3; its changes are in
  [cli-core's changelog](https://github.com/WireCatLabs/cli-core/blob/main/CHANGELOG.md).

## 0.2.5 — 06.12.2026

### Fixed

- The MCP Registry entry has a description under its 100-character limit again, so releases publish there.

## 0.2.4 — 06.12.2026

### Added

- **Writes to GitHub issues, off until you turn each one on.** `issues comments create`, `issues update` (title,
  text, `--status Closed`, `"Closed as not planned"` or `Open`, `--add-label`, `--remove-label`, `--assignee`) and
  `issues create` now reach GitHub. Each is `deny` until you set its own key, such as
  `gthb work config set permissions.issues.comments.create ask`; a broader `issues: allow` does not turn one on. At
  `ask` a terminal asks before each write and other runs need `--yes`; over MCP `ask` goes ahead, so keep `deny` for
  what an agent must not do. `--dry-run` shows the change and sends nothing. GitHub's answer is stored at once, a label
  or assignee GitHub drops for a sign-in without push access is reported, and a read-only token's 403 says it needs
  Issues: Read and write. No merge and no code write.

## 0.2.3 — 06.12.2026

### Added

- **Pull requests, commits and releases are listed from the copy.** `pulls list` takes `state:` (`open`, `closed`,
  `merged`), `author:`, `repo:`, `created:`, `updated:` and `merged:`
  (`gthb work pulls list state:open author:octocat`, `pulls list 'merged>=7d'`); `commits list` takes `repo:`,
  `author:`, `date:` and `path:` (`commits list repo:app 'date>=2026-11-01'`); `releases list` takes `repo:` and
  `date:`. They answer offline, newest first, paged with `--limit` and `--page`; a pull request's or a release's
  `ref` opens with `pulls show`. Until now these questions went to the live `api` group, 2 to 3 s and up to 250 KB
  each (gthb#17). `owner/name` and paths go in quote marks: `'repo:"octo-org/app"'`.

### Fixed

- **GitHub's 422 says why.** A refused `api` call named only the status. It now names the field GitHub refused and
  its code word (`q invalid`), and a search of issues without `is:issue` or `is:pr`, which GitHub refuses for an
  app's or a fine-grained token's sign-in, says to add one and search twice for both. GitHub's own message is not
  repeated, as it can quote what was sent ([#21](https://github.com/WireCatLabs/github-cli/issues/21),
  [#39](https://github.com/WireCatLabs/github-cli/issues/39)).
- **`api … --all` reads from the first page without `--page 1`.** GitHub numbers its pages from 1, and gthb now
  says so to the shared `api` group ([#39](https://github.com/WireCatLabs/github-cli/issues/39)).
- **`requests_per_minute` paces gthb.** The setting (`gthb work config set requests_per_minute 120`, or
  `GTHB_REQUESTS_PER_MINUTE`) was accepted and ignored: gthb always sent at most 60 requests a minute. `0` sends
  without a pace. The sync's progress line and time left use the same pace
  ([#35](https://github.com/WireCatLabs/github-cli/issues/35)).
- **`sync --json` answers the code part in snake_case** (`backfill_done`, `given_up`), as the rest of the answer
  ([#34](https://github.com/WireCatLabs/github-cli/issues/34)).
- **`issues context` and `repos show` say when the copy was read** (`meta.as_of`, `meta.stale`; for `repos show`,
  when that repository's details were last read), as `issues show` does, and their `run_id` is one `runs show` finds; so is that of `repos list` and `repos remove`
  ([#34](https://github.com/WireCatLabs/github-cli/issues/34)).
- **The skill says when an agent may choose repositories:** only those the owner named. `repos add` works over MCP
  too ([#35](https://github.com/WireCatLabs/github-cli/issues/35)).
- **`issues list` takes GitHub's words.** `'repo:"octo-org/app"'` narrows to one repository and `milestone:v2.4` to a
  milestone (`team:` and `sprint:` still work), `is:open` and `is:closed` read the state, and `created`, `updated` and
  `closed` take a day, a range or `'updated>=7d'`. `--state`, `--label`, `--assignee`, `--since` and `--search` are
  refused with the query term that does the same ([#20](https://github.com/WireCatLabs/github-cli/issues/20)).
- **An issue is found by what you type for it.** `issues show` and `issues context` take `12`, `'#12'`, `app#12` or
  the issue's web address as well as `octo-org/app#12`, and refuse a number two repositories share with each full
  name. In `issues show`, a pull request's key names `pulls show`, and a repository the copy does not hold is refused
  with those it does ([#22](https://github.com/WireCatLabs/github-cli/issues/22)).
- **With `embedding_provider` set to `openai`, every `sync` sends new and changed text to OpenAI**, since every sync
  now embeds what it saved; before, only `sync --embed` did.
- **A next page reads the same words**, `--brief` leaves bodies out of `issues list` and `issues search`, and
  `--compact` shows issues by key and state name ([#23](https://github.com/WireCatLabs/github-cli/issues/23)).
- **Issue rows name the creator and the labels** (`creator_name`, `labels_names`) beside their ids
  ([#24](https://github.com/WireCatLabs/github-cli/issues/24)).
- **gthb starts faster.** An `api` read no longer loads GitHub's generated schemas unless a flag or body is checked
  against one, `node:http` loads only where it is needed, and the query examples' dates are checked with one
  formatter per time zone.
- **The package is less than half its size.** It shipped all of `dist`, though the `gthb` bin runs only
  `dist/bin` and `dist/bundle`: the unbundled files and the generated API description beside the bundle were 11 MB
  that no command loads. Unpacked 20.3 MB becomes 9.0 MB, the download 1.5 MB becomes 0.7 MB
  ([#36](https://github.com/WireCatLabs/github-cli/issues/36)). `dist/program.js` still ships: `upgrade` finds the
  installed package from its path.

## 0.2.2 — 06.12.2026

### Added

- **WireCat Desktop signs gthb in both ways, with the owner.** The Desktop manifest names the WireCat App sign-in as a
  device-code sign-in that takes `--owner` when you give one, and lists the fine-grained token sign-in again
  (`session start token`), with the owner Desktop asks for beside the token. Needs WireCat Desktop newer than 0.12.13.
- **Four summaries answer common repository questions live, in one or two requests each**
  ([#32](https://github.com/WireCatLabs/github-cli/issues/32)). Before, each took one REST call per branch, push or
  pull request: 10 to 62 calls where `gh` used 1 to 6.
  - `repos branches <owner/name>`: each branch with its last commit, how far it is ahead of and behind the default
    branch, and whether its work landed, a squash merge included. `--unmerged` and `--before-time 90d` keep the stale
    ones.
  - `repos force-pushes <owner/name>`: each force push since `--since` and the commits it dropped.
  - `repos stats <owner/name>`: open pull request age, time to first review and to merge, reviews per person, issue
    close time, the check failure rate on the default branch and the gaps between releases, as medians and 90th
    percentiles.
  - `people activity <login>`: the pull requests a person opened, merged and reviewed, the issues they opened and
    their commits in the profile owner's repositories, with what the sign-in cannot see.
- **`api graphql '<query>'` sends one read-only GraphQL query.** It refuses a mutation or a subscription, any field
  that serves code, a diff or a credential, and a query over 10,000 nodes, before anything is sent. Its permission key
  is `api.graphql`.
- **A long sync says what it reads and how much is left.** A large first sync of a repository says once at the start
  why it takes minutes (gthb sends at most 60 requests a minute), and the line every 10 seconds now reads
  `code octo-org/app: pull requests 150/260, commits 40/150, 85 reads queued, about 3 min left` instead of
  `sync: 29 saved so far, still reading`. Before, the line could also say `27 of 1 saved`.
- **`status` shows the code part of the sync, while it runs and after it.** Under `code`, each repository has its pull
  requests held of GitHub's count, its commits and the reads still queued, with a `line` and a `state`.

## 0.2.1 — 06.12.2026

### Added

- `pulls search <words>` finds the synced pull requests, their reviews, conversation and line comments, and
  releases by their words, offline, and `pulls show <owner/name#n | ref>` opens one with its reviews and comments
  (no diff). Before, no local search found a pull request, and on a repository without issues the copy answered
  nothing. With a `wcat` built on cli-core 3.15.0 or newer, `wcat search all` finds them too
  ([#17](https://github.com/WireCatLabs/github-cli/issues/17)).

## 0.2.0 — 06.12.2026

### Added

- **`session start` signs in through WireCat App with a code on GitHub's page**, as `gh auth login` does
  ([#38](https://github.com/WireCatLabs/github-cli/issues/38)). Install the app on your account or organization at
  <https://github.com/apps/wirecat-app/installations/new> and pick its repositories, run `session start`, and enter
  the code it shows at <https://github.com/login/device>. No token to make by hand, and `--owner` is needed only when
  the app is installed on several owners. The sign-in lasts 8 hours and renews itself for up to 6 months.
- **`session status --check` says how the profile signed in** (`method`: `app` or `token`), the owner it reads, how
  many repositories the app reads there, and when the sign-in ends (`refresh_expires_at`).
- **A clear refusal when the app cannot read something.** `github.app-not-installed` carries the install link,
  `github.owner-choice` lists the owners to choose from, and `repos add` answers `github.repo-not-granted` with the
  page that gives the app the repository.
- **WireCat Desktop signs gthb in through the app.** It shows the code and opens GitHub's page; no `--owner` field is
  needed when the app is on one owner.
- `doctor` reports the GitHub App a sign-in uses (`oauth_client`). `GTHB_GITHUB_CLIENT_ID` or `--client-id` choose
  your own GitHub App instead of WireCat App.
- Before a repository's first code sync, `sync` counts its pull requests. When reading them all would not fit
  one run, a terminal asks whether to read them all or those updated in the last 90 days. A script, `--json` and an agent
  are never asked: they read them all, and the answer says how many and how long under `documents.code.estimates`
  and in a line on stderr. `repos add <repo> --pull-requests all` or `recent` answers before the question; `all`
  later reads the older ones of a repository that read the recent ones
  ([#18](https://github.com/WireCatLabs/github-cli/issues/18)).

### Changed — may break callers

- **A fine-grained token now signs in with `session start token --owner <name>`.** `session start --owner <name>`
  with a token on stdin starts the app's sign-in instead. Scripts that pipe a token in add the word `token`.
  `GTHB_TOKEN` with `GTHB_TOKEN_OWNER` works as before, and so does a profile already signed in with a token.
- **`session end` answers `ended: true` or `false`, and the places it removed in `removed`.** It answered the list of
  places in `ended` before. It also forgets both kinds of sign-in, and names the page that revokes the app.
- **`session list` and `session status` add `method`.** Signing a profile in one way forgets the other way's sign-in
  on this computer.
- **The token's guide asks for five read-only permissions**: Metadata, Contents, Issues, Pull requests and Actions,
  the same as WireCat App reads. A token made with four still works for `sync`; Actions is for the `api` group.

### Fixed

- A `sync` whose code part stopped at its request budget now says how many reads are left in which repository and
  offers the same `sync` again, with its `--max-pages` and `--timeout`, in `next` and in the line on stderr. Before, only `complete: false` said
  that anything was left ([#18](https://github.com/WireCatLabs/github-cli/issues/18)).
- A `sync` with nothing new costs almost no rate limit. The repository's record is read once a run instead of four
  times, and the lists of labels, milestones, assignees, branches, tags and releases, an issue or comment feed with
  nothing new and the newest pull request are asked with their last ETag, which GitHub answers with a free 304. The
  GraphQL page of pull requests is read only when one changed. On the test double, a sync of two repositories with
  nothing new went from 25 counted requests to 1 ([#33](https://github.com/WireCatLabs/github-cli/issues/33)).

## 0.1.2 — 05.12.2026

### Fixed

- `sync` reads pull requests 25 to a request through GitHub's GraphQL API, with their files, commits, reviews and
  comments in the same request. Before, every pull request cost five REST requests and every commit one more, and
  the first sync of a repository with 100 pull requests ran for hours
  ([#18](https://github.com/WireCatLabs/github-cli/issues/18)). A part longer than one GraphQL page, and a page GitHub
  fails to answer in time, still comes through REST.
- A commit's file list is read only for commits that no synced pull request holds or merged as. A pull request's
  files already cover its commits, and GitHub charges one request per commit.
- A text `sync` that runs longer than 10 seconds says how much it has saved every 10 seconds.

## 0.1.1 — 05.12.2026

### Fixed

- A repository without a README no longer keeps every `sync` at `complete: false`. Having no README is the
  repository's normal state, and `repos show` still names it under `missing`.
- When an organization's token policy refuses the token because it stays valid too long, gthb now says so and links
  the token's page on GitHub. Before, it printed only that GitHub denied the request.
- `session start` and `doctor --online` now read one page of the owner's repositories, so a token the owner refuses
  fails at sign-in with the reason, not at the first sync.
- A rate limit now says when to try again (`retry_after_ms`), for GitHub's hourly limit and for a secondary limit
  longer than gthb waits.
- `sync --allow-deletions` now reaches the pull requests, branches and releases too, not only the issues. A failed
  README sync no longer skips them.
- `repos list` on a profile that does not exist answers `profile.unknown` with the profiles on this computer, as the
  other commands do, instead of an empty list. An empty list says how to add a repository.
- A classic token is refused with the page that makes a fine-grained one and the four read-only permissions to give
  it. `session end --help` links the page where the token is deleted.
- The agent skill points fuzzy or plain-language searches over issues to GitHub's meaning search
  (`--search-type semantic`), says pull requests fall back to word search,
  names the force-push activity list for lost commits, says that local search reads only what `sync` copied, and
  shows how to search a word that starts with dashes.

### Security

- 0.1.0 shipped on `@wirecat/cli-core` 3.13.0 and `@wirecat/cli-base` 3.2.8, not 3.12.0 and 3.2.5 as its notes say.
  cli-base 3.2.8 fixes the cross-spawn advisory
  [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f).

## 0.1.0 — 01.12.2026

### Added

- The first release, started from `@wirecat/cli-template` 0.41.0. Three command names: `gthb`, `wcat-gthb` and
  `wcat-github`.
- `session start --owner <name>` takes a fine-grained GitHub token, read-only, and checks it with `GET /user`; it shows
  how to make one first. The account is the host, the user id and the owner (the user or organization whose
  repositories the token reads). `GTHB_TOKEN` takes `GTHB_TOKEN_OWNER` beside it. A never-signed-in profile answers
  `not_found` with reason `profile.unknown`.
- `repos add|list|show|remove` chooses the repositories a profile copies; one profile reads one owner. `repos show`
  answers from this computer: the description, topics, default branch and the README's path, ref and sha. `repos remove` takes a repository out of
  scope: its issues stay in the copy, leave lists and search, and come back when `repos add` chooses it again.
- `sync`, `issues list|show|search`, `milestones list` and the lists of users, states and labels, from cli-core's
  tracker commands: issues, comments, labels, milestones and assignees of the chosen repositories, with four states per
  repository (open, closed as completed, as not planned, as a duplicate). Each repository has its own cursor and
  deletion pass, so a repository GitHub refuses marks nothing deleted and is named in `scopes.refused`. A renamed or
  moved repository is a gap named as moved, with `repos add` and the new name as the fix; the others still sync.
- Each chosen repository's README is a document: `sync` copies it beside the issues, asking GitHub with the last ETag
  so an unchanged README costs no rate limit, and `documents`, `search`, `catalog`, notes, tags, memories and facts
  read it. `status` shows the README sync's state.
- `sync` copies the code of the chosen repositories into the store's code domain after the issues and READMEs: pull
  requests with their files, commits, reviews, line and conversation comments, branches and tags, commits walked from
  each head (file names and line counts, never contents or diffs), and releases. The first sync walks commits of the
  last 30 days and later syncs extend that in 30-day steps to 90 days; pull requests are read in full from the first
  sync. The report is under `documents.code`.
- `issues context` packs one issue from the copy: the card with `issues show`'s field names, the newest comments,
  milestone, labels and assignee, and what this version does not copy. It finds an issue by id, key or `tracker:` ref,
  also a ref another profile printed.
- The `api` group from GitHub's REST description: read operations only, without those that return file contents, archives, gists, logs, webhooks, Actions variables,
  code search, the README and LICENSE, check-run annotations, CODEOWNERS errors, Copilot Space resources or an
  organisation's private registries. Operations whose path parameter is named `version` take it as `--version-name`.
- **`api` commands come in GitHub's own groups**, named by GitHub's operation ids: `gthb <profile> api issues
  list-for-repo`, `api pulls get`, `api repos list-releases`. `api list` prints each as the words to type.
- **GitHub's secondary rate limit is waited out**, up to two minutes: a 403 or 429 answer with `retry-after` is sent
  again after the wait, in `sync` and in the `api` group.
- **Errors name their cause**: a moved or renamed repository answers with reason `repo.moved`, a repository GitHub
  blocks (410, 451) with `repo.unavailable`, a spent rate limit with `provider.rate-limited`, and a repository list
  file that cannot be read with `config.unreadable`.
- **WireCat Desktop starts gthb's MCP server on port 8750.**
- **The sign-in screen names what `sync` keeps of commits**: the names and e-mail addresses of authors and committers,
  and the paths of the files each commit changed.
- `issues comments list` lists an issue's comments from the local copy, newest change first.

### Fixed

- **Times show in your own time zone.** With cli-core 3.9.0, text output prints times in the computer's zone with the
  offset (`2026-06-10 14:33 +02:00`) and days as `2026-06-10`. `--json` keeps the UTC fields and adds a `<field>_local`
  beside each one, plus `meta.timezone`.
- **Shorter help and skill references.** cli-core 3.9.0 gives a shorter first `--help` screen. cli-base 3.2.1 splits
  the large `api` skill references into numbered parts (`api-repos-1.md` and on), so an agent loads a smaller file.
- **The skill's description sends every read and search to `wcat search all`**, even when the question names GitHub;
  `gthb`'s own search and reads are the fallback when wcat is not installed. In a test, an agent picked a skill by
  its description and never tried wcat.
- **A shorter agent skill.** `skill show` prints the core, the typical flow and the common mistakes. It says to
  search with `wcat search all` first and to use `gthb`'s own search when wcat is not installed. It no longer says
  that `issues list` fields take only ids: they take a name too, as `issues list --help` says.
- **`gthb --help` lists what you can do** with gthb, in seven lines.
- **gthb reads and writes the store the other WireCat tools now use.** cli-core 3.12.0 moves the store to version 89
  (notifications), and a CLI on an older cli-core cannot read a store a newer one has migrated. A sync started from
  WireCat Desktop prints progress lines that Desktop shows. Built on @wirecat/cli-core 3.12.0 and @wirecat/cli-base
  3.2.5 (were 3.9.0 and 3.2.1).

### Security

- gthb takes only a fine-grained personal access token (`github_pat_`): `session start` and every request refuse a
  classic or OAuth one, also one in `GTHB_TOKEN`, before anything is sent. Those can write to every repository the user
  can.
- The `api` group removes diffs, a check run's report text and summary, secrets, download links, a repository's
  `temp_clone_token` (a Git credential) and any `payload` from every answer.
- The description, the skill and the docs say what `sync` keeps of people: authors of issues, comments, pull requests
  and reviews, and the names and e-mail addresses in commits.
