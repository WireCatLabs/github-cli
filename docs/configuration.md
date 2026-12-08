# Settings

Your agent reaches only what you allow through `gthb`, lists show as many rows as you like, and runs keep only what you
want kept. Each setting is one command, and `config show` tells you where each value came from: the file, a variable
or the default.

Settings live in one file, `config.json`, in the folder `gthb doctor` shows. Each profile has its own part, and
`defaults` apply to every profile.

**On this page:**

1. [Permissions](#permissions)
2. [Variables](#variables)
3. [Run records](#run-records)
4. [Search by meaning](#search-by-meaning)

```sh
gthb work config show
gthb work config set limit 50
gthb work config unset limit
gthb work config set limit 20 --defaults               # for every profile
```

## Permissions

`permissions` decides what a command may do for this profile: `allow`, `ask`, `readonly` or `deny`, per permission
key. A key is a command's name, such as `issues.list`, or a group, such as `api`:

```sh
gthb work config set permissions.api deny               # no live GitHub API for this profile
gthb work config set permissions.memories deny          # no memories on the READMEs
```

Permissions decide which reads an agent may make, what it may write to the copy on your computer, such as notes and
tags, and which writes to GitHub run. Each write to GitHub is `allow` on a new profile and has its own key:
`issues.create`, `issues.update`, `issues.comments.create`, `pulls.comments.create`, `pulls.comments.reply` and
`pulls.update`. A broader key, such as `issues: deny` or `pulls: ask`, covers every write under it.
`issues.assign-others`, to assign someone other than you, is `deny` until you set it. Over MCP there is no one to ask,
so `ask` lets the command run. Above every profile, `gthb config set writes off` stops all of `gthb`'s writes and
`gthb config set writes.all off` those of every WireCat tool; only you turn them on again, at a terminal or in
WireCat Desktop.
`WCGTHB_READ_ONLY=1` refuses every write to the copy and to GitHub, whatever the permissions say. `mcp serve --permission
api.list=deny` makes one key stricter for that server only.

## Variables

| Variable | What it does |
| --- | --- |
| `WCGTHB_PROFILE` | the profile, for a whole shell session |
| `WCGTHB_TOKEN`, `WCGTHB_TOKEN_OWNER` | a fine-grained token and its owner for a script or CI job, in place of `session start` |
| `WCGTHB_GITHUB_CLIENT_ID` | your own GitHub App's client ID for `session start`, in place of WireCat App's |
| `WCGTHB_READ_ONLY` | `1` refuses every write |
| `WCGTHB_NO_UPDATE_CHECK` | `1` turns off the daily check for a newer version |

## Run records

Each command is kept as a run, for `gthb runs list` and `runs show`. With `record` set to `false` only failed runs are
kept, and `--no-record` keeps nothing for one command. `record_input` decides whether a run keeps the words you typed:
`true`, `false`, or `failed` for failed runs only. `keep_runs_for_days` and `keep_successful_runs_for_days` decide how
long runs stay. Secrets are masked either way, as [security](security.md#files-on-disk-and-run-records) says.

## Search by meaning

Every `sync` makes vectors for search by meaning of what it saved. `embedding_provider` is `local` by default, a model on this
computer. Set it to `openai` only if you accept that the text of your issues and READMEs goes to OpenAI.
