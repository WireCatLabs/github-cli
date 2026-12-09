# gthb: GitHub CLI and MCP server for AI agents

<p align="center">
  Know what is open in your repositories without opening GitHub. Ask Claude, ChatGPT, Codex or any AI agent, and it
  answers from a copy of your issues, comments and READMEs on your computer, even offline.
</p>

<p align="center">
  <a href="https://github.com/WireCatLabs/github-cli/blob/main/docs/index.md">Docs</a> ·
  <a href="https://github.com/WireCatLabs/github-cli/blob/main/docs/installation.md">Install</a> ·
  <a href="https://github.com/WireCatLabs/github-cli/blob/main/docs/usage.md">Usage</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@wirecat/github-cli"><img src="https://img.shields.io/npm/v/@wirecat/github-cli" alt="npm"></a>
  <a href="https://github.com/WireCatLabs/github-cli/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="License: Apache 2.0"></a>
</p>

- **Ask instead of searching.** "Is there an issue about the login timeout?" gets an answer without opening GitHub, in Claude
  Code, Codex, Claude Desktop or any app that speaks MCP.
- **Your issues, offline.** Issues, comments, labels, milestones and READMEs are read from your computer, with no
  request to GitHub and no cost to your rate limit.
- **Your repositories, your pick, and no code.** Sign in with a code on GitHub's page through WireCat App, installed
  only on the repositories you pick. `gthb` never copies your code or a diff, and writes to GitHub only what you
  turned on, one kind of write at a time.

## What you get

- **The answer, not the search.** Ask about an issue in your own words. The agent finds it by its words, and by
  meaning once `sync` has run, with its state, labels, assignee and newest comments. With `wcat`, it also finds it
  beside your messages, mail and notes.
- **What is open, by repository.** Open issues by repository, label, milestone or assignee, in one command.
- **READMEs beside the issues.** Each repository's README, description and topics are in the copy too.
- **Pull requests by their words.** Synced pull requests, their reviews and comments, and releases are found by
  their words offline, and each opens with its reviews and comments.
- **Pull requests, commits and releases by state, author and date.** Open pull requests by an author, what merged
  last week, a repository's commits since a date, its releases: listed offline from the copy.
- **The rest of GitHub when you need it.** Anything else through the `api` group, which asks GitHub live, read
  operations only.
- **Your open issues as your tasks.** Issues assigned to you become tasks in WireCat, and close when the issue does.

```text
You:    Is anyone working on the login timeout?
Agent:  (runs gthb work issues search login timeout, then issues context octo-org/app#12)
        · octo-org/app#12 "Login fails after an hour", open, assigned to octocat, milestone v2.4
        · The last comment, from yesterday, says a fix is in review.
You:    What else is open in v2.4 with nobody on it?
Agent:  (runs gthb work issues list is:open milestone:v2.4 assignee:none)
        · octo-org/app#15 "Dark theme for the settings page", label: enhancement
```

*Invented issues, illustrative output.*

## Why gthb

- **A copy of your repositories on your computer.** `sync` copies the issues, comments, labels, milestones and
  READMEs of the repositories you choose into a local store, and the next sync takes only what changed. Lists and
  search then answer with no request to GitHub, also offline.
- **Sign in as with `gh auth login`.** Enter a code on GitHub's page, and WireCat App reads only the repositories you
  gave it. A fine-grained token works too, and a classic token, which can write to every repository you
  can, is refused.
- **The sign-in stays in your system keyring.** It never appears in output, errors or run records, and is never taken
  as an argument.
- **Your issues beside your other context.** They sit in the same local store as your messages, mail, notes and
  meetings from the other WireCat tools, so one search covers all of them.
- **Free and open source.** Apache 2.0.

## Quick start

```sh
pnpm add -g @wirecat/github-cli   # or: npm install -g @wirecat/github-cli
gthb skill install                         # the agent skill, for Claude Code, Codex, Gemini CLI and OpenClaw
gthb work session start                    # enter the code it shows on GitHub's page
gthb work repos add octo-org/app           # choose a repository
gthb work sync                             # copy its issues, comments and README
gthb work issues list is:open              # its open issues
```

`work` is a profile, a name you choose for one GitHub owner. It is the first word of every command that uses an
account, and none is ever assumed. `octo-org` stands for your user or organization.

**Before you sign in,** [install WireCat App](https://github.com/apps/wirecat-app/installations/new) on your account
or organization and pick its repositories. `session start` shows a code. Enter it at `github.com/login/device`. In
WireCat Desktop, choose GitHub and enter the code Desktop shows. With the app on several owners, name one with
`--owner octo-org`. A fine-grained token is the second way:
`gthb work session start token --owner octo-org`.

You need Node.js 22.16 or a later 22.x, or Node.js 24 or later. `gthb doctor` needs no network and shows what is set
up.

More: [installation and sign-in, step by step](https://github.com/WireCatLabs/github-cli/blob/main/docs/installation.md)

## Use it with your agent

Ask in plain words. The agent picks the commands.

> *"Use gthb. What bugs are still open in `octo-org/app`?"*
> *"Use gthb. Summarise the discussion on issue 12."*

- **Claude Code, Codex, Gemini CLI** and other agents with a terminal run `gthb` themselves.
  `gthb skill install` teaches them how.
- **Claude Desktop, Cursor** and other MCP apps connect to the GitHub MCP server, `gthb work mcp serve`.
- **ChatGPT or Claude in the browser** reach it through your own tunnel, after a login with a one-time code.

```sh
gthb work mcp add claude-code --allow-writes    # or: codex
gthb work mcp config                            # the entry for Claude Desktop, Cursor and others
gthb work config set permissions.api deny       # keep the agent away from the live GitHub API
gthb work config set permissions.pulls deny     # no pull request writes for this profile
```

Out of the box an agent can open issues, and comment on, label, close and reopen issues and pull requests
([writing to GitHub](#writing-to-github)), but never merge or change code. `mcp add` asks for `--allow-writes` to
confirm that you know the profile offers those tools, and tools that write to the copy on your computer (notes and
tags). Over MCP `ask` goes ahead without a question, so set `deny` for what an agent must not do.

More: [agents and MCP](https://github.com/WireCatLabs/github-cli/blob/main/docs/usage.md#agents)

## What it can do

### Issues

```sh
gthb work issues search login token             # every word, in any order, quoted words are one phrase
gthb work issues list label:bug assignee:none
gthb work issues show octo-org/app#12           # one issue with its state, assignee and comments
gthb work issues context octo-org/app#12        # the same with its newest comments, and what the copy lacks
gthb work milestones list
```

### Repositories and READMEs

```sh
gthb work repos add octo-org/docs
gthb work repos list
gthb work repos show octo-org/app               # description, topics, default branch and README
gthb work documents list                        # the READMEs
gthb work search "release checklist"
```

### Pull requests, commits, releases and the rest of GitHub's API

```sh
gthb work pulls list state:open author:octocat  # pull requests by state, author, repository or date, offline
gthb work pulls list 'merged>=7d'               # merged in the last 7 days
gthb work commits list repo:app 'date>=2026-11-01' # a repository's commits since a date; also author: and path:
gthb work releases list 'repo:"octo-org/app"'   # releases, newest first
gthb work pulls search cache limit              # pull requests, reviews, comments and releases, by words, offline
gthb work pulls show octo-org/app#431           # one pull request with its reviews and comments, no diff
gthb work api list                              # every read operation, without calling GitHub
gthb skill show api                             # the operations by group, with their commands
```

`sync` copies pull requests with their reviews and comments, commits, branches, tags and releases into the store too.
`pulls list`, `commits list` and `releases list` list them from there, newest first, narrowed by `field:value`
terms. Pull requests take `repo:`, `state:` (`open`, `closed`, `merged`), `author:`, `created:`, `updated:` and
`merged:`. Commits take `repo:`, `author:`, `date:` and `path:`, and releases take `repo:` and `date:`. A
repository's `owner/name` and a path go in quote marks (`'repo:"octo-org/app"'`), but its name alone does not. `pulls search` finds
pull requests, their reviews and comments, and releases by their words, and `pulls show` opens one with the ref a
list or a search printed.

Before the first sync of a repository with many pull requests, `sync` in a terminal says how many and how long, and
asks whether to read them all or those updated in the last 90 days. A script or an agent is not asked: it reads them
all, over several runs when they do not fit one, and the answer says how many. To answer before the question, choose
the repository with `--pull-requests all` or `--pull-requests recent` on `repos add`. Later, `all` reads the older ones
of a repository that read the last 90 days.

A large first sync takes minutes: gthb sends at most 60 requests a minute, so most of your GitHub limit stays free.
In a terminal it says so once at the start, then every 10 seconds says what is left:

```text
sync: code octo-org/app: pull requests 150/260, commits 40/150, 85 reads queued, about 3 min left (gthb reads at most 60 requests a minute)
```

`gthb work status` shows each repository's pull requests held of GitHub's count, the commits held and the reads
queued, under `code`, while a sync runs and after it.

### Projects

```sh
gthb work projects list                         # the organization's projects, from the last sync
gthb work projects fields list octo-org/7       # project 7's fields, with the options of each single-select
gthb work projects rows list "Roadmap"          # its rows (GitHub's items) with their field values
gthb work projects rows list Roadmap archived:true   # the archived ones
```

`sync` copies the projects of each organization whose repositories you chose, with their fields and items. GitHub
lets the WireCat App and fine-grained tokens reach organization projects only, so a personal account's projects are
not copied, and `sync` says so. An organization's projects also need its consent: an owner grants Projects to the app
under the organization's settings, Installed GitHub Apps. Until then `sync` names the page and counts the gap.

### Summaries and GraphQL, live

```sh
gthb work repos branches octo-org/app --unmerged --before-time 90d   # stale branches whose work never landed
gthb work repos force-pushes octo-org/app --since 30d              # each force push and the commits it dropped
gthb work repos stats octo-org/app --since 90d     # pull request age, review and merge times, checks, releases
gthb work people activity octocat --since 14d      # one person's pull requests, reviews, issues and commits
gthb work api graphql 'query { viewer { login } }' # any read-only GraphQL query
```

Each summary answers a common question in one or two requests where the REST API takes one per branch, push or pull
request. They ask GitHub live and do not need a sync. Each answer names its repository or owner and its time window,
and says under `missing` what it left out. `people activity` reads the profile owner's repositories. `api graphql`
refuses a mutation or a subscription, and any field that serves code, a diff or a credential (`object`, `text`,
`diffHunk`, `tempCloneToken`), before it sends anything. It also refuses a query that asks for more than 10,000
nodes.

More: [every command](https://github.com/WireCatLabs/github-cli/blob/main/docs/commands.md)

## How it works

- **WireCat App or a fine-grained token.** The app's sign-in lasts 8 hours and renews itself for up to 6 months. It
  reads what both the app and you can read. It is kept in the system keyring, or in a private file on a computer
  without one.
- **A local copy.** `sync` copies the chosen repositories into the WireCat local store, and later syncs read only what
  changed. It sends at most 60 requests a minute, so your own tools keep a share of GitHub's limit.
  `requests_per_minute` changes that ([usage](docs/usage.md)).
- **Writes to issues and pull requests.** `issues create`, `issues update` (title, text, open or closed, labels,
  assignee), `issues comments create`, and on pull requests `pulls comments create`, `pulls comments reply` and
  `pulls update` (open or closed, labels, assignees) work out of the box, and you can turn each one off
  ([writing to GitHub](#writing-to-github)). `projects rows` adds, updates, archives and removes project rows.
  No command merges or touches code, and the `api` group offers read operations only, without those that return code
  or secrets.
- **Made for scripts.** `--json` prints one JSON value for every command, and an error comes as JSON with a code to
  branch on.

## Settings and permissions

Each profile has a level for every command and every GitHub API operation: `allow`, `ask`, `readonly` or `deny`.

```sh
gthb work config set permissions.api deny       # no live GitHub API on this profile
gthb work config show                           # each setting and where it came from
```

More: [settings](https://github.com/WireCatLabs/github-cli/blob/main/docs/configuration.md)

## Writing to GitHub

Every write is `allow` on a new profile, except assigning someone other than you to an issue. Each has its own key,
and a broader key such as `issues: deny` or `pulls: ask` covers every write under it. `pulls update --add-assignee`
has no key of its own: set `pulls.update` to `ask` to confirm each assignee change.

```sh
gthb work config set permissions.issues.comments.create ask   # comment on an issue
gthb work config set permissions.issues.update ask            # title, text, close and reopen, labels, assignee
gthb work config set permissions.issues.create deny           # open a new issue
gthb work config set permissions.issues.assign-others ask     # assign someone other than you: deny until you set it
gthb work config set permissions.pulls.comments.create ask    # comment on a pull request
gthb work config set permissions.pulls.comments.reply ask     # reply in a review thread
gthb work config set permissions.pulls.update ask             # close and reopen, labels, assignees
gthb work config set permissions.projects.rows.update ask     # set a project field (add and archive have keys too)
gthb work config set permissions.projects.rows.remove allow   # take a row out of a project: ask until you set it
```

Two switches stop writes above every profile: `gthb config set writes off` for `gthb` alone, and
`gthb config set writes.all off` for every WireCat tool. Only you, at a terminal or in WireCat Desktop, turn them back
on (`… on`), and an agent cannot. `session status` shows whether writes are on.

At `ask` a terminal asks before each write, and a run without a terminal needs `--yes`. Over MCP `ask` goes ahead, so
the agent app's own approval is the only question there. `--dry-run` shows what a write would change and sends nothing.

```sh
gthb work issues comments create octo-org/app#12 --text "Fixed in 1.4"
gthb work issues update octo-org/app#12 --status Closed       # or "Closed as not planned", Open
gthb work issues update octo-org/app#12 --add-label bug --assignee octo-owner
gthb work issues create --team octo-org/app --title "Export fails for EUR" --label bug
gthb work pulls comments create octo-org/app#40 --text "Looks good once the tests pass"
gthb work pulls comments reply octo-org/app#40 2001 --text "Renamed"   # 2001: the thread's first comment
gthb work pulls update octo-org/app#40 --status closed --add-label wontfix --remove-assignee octo-owner
gthb work projects rows add octo-org/7 octo-org/app#12
gthb work projects rows update octo-org/app#12 --field "Status=In progress" --field Estimate=3
gthb work projects rows update octo-org/app#12 --project octo-org/7 --field Due=   # nothing after = clears it
gthb work projects rows archive octo-org/app#12
```

`pulls show` prints each review comment's `external_id`, and a reply names the first comment of its thread. A merged pull
request can be neither closed nor reopened, and a label must be one the repository has on GitHub now (`gthb` asks before the write). Labels and assignees are
sent as whole lists built from a fresh read, so one added on GitHub in that second is lost. No command merges, approves or
writes code.

The sign-in must be allowed to write: WireCat App has Issues and Pull requests: Read and write, and a fine-grained
token needs the same, set on GitHub at [your tokens](https://github.com/settings/personal-access-tokens). Project
writes need the organization's Projects: Read and write.
`session status --check` says whether the app's sign-in can write. GitHub drops labels and assignees of a person
without push or triage access, and `gthb` then says what was dropped. `--assignee` sets the one assignee and takes the others away.

## Security

The sign-in reaches only the repositories you pick, and `gthb` writes only to their issues and pull requests, never
to code. Each write can be turned off ([writing to GitHub](#writing-to-github)). `gthb` keeps the sign-in in the system
keyring and never prints it. `session end` forgets it here. To revoke the app, go to
[Authorized GitHub Apps](https://github.com/settings/apps/authorizations). Text from GitHub is marked as untrusted, so an agent reads an issue as data, not as an instruction. Commits in the
copy carry their authors' names and e-mail addresses, as GitHub shows them.

More: [security](https://github.com/WireCatLabs/github-cli/blob/main/docs/security.md) · Report a vulnerability:
[SECURITY.md](https://github.com/WireCatLabs/github-cli/blob/main/SECURITY.md)

## When something goes wrong

```sh
gthb doctor                           # what is set up, without connecting
gthb work session status --check      # asks GitHub whose sign-in it is
```

More: [troubleshooting](https://github.com/WireCatLabs/github-cli/blob/main/docs/troubleshooting.md) · Bugs go to this
repository's [issues](https://github.com/WireCatLabs/github-cli/issues).

## Documentation

Everything is in [docs/](https://github.com/WireCatLabs/github-cli/blob/main/docs/index.md): installation, usage,
settings, security, troubleshooting and the command reference.

## Development

You need Node.js 22.16 or a later 22.x, or Node.js 24 or later, and pnpm.

```sh
pnpm install && pnpm test
pnpm build && node dist/bin/gthb.js doctor
```

Every request is tested against a strict fake of GitHub built from GitHub's own API description, with invented
records, and nothing reaches a real account. The CLI was started from
[cli-template](https://github.com/WireCatLabs/cli-template).

More: [design](https://github.com/WireCatLabs/github-cli/blob/main/docs/dev/DESIGN.md) ·
[working rules](https://github.com/WireCatLabs/github-cli/blob/main/AGENTS.md)

## Part of WireCat

`gthb` is one of the [WireCat](https://wirecat.dev) tools: open-source, local-first command-line tools that give AI
agents your context from messengers, mail, calendars, trackers and documents. Each one works on its own.

## License

[Apache 2.0](https://github.com/WireCatLabs/github-cli/blob/main/LICENSE)
