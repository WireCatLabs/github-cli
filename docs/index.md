# Start with gthb

Know what is open in your GitHub repositories without opening GitHub. Your AI agent answers your questions about
issues in your own words, with the issue, its comments and its labels. `gthb`, the GitHub command-line tool, keeps a
copy of the issues, comments and READMEs of the repositories you choose on your computer, so the agent reads them even
offline. It reads unless you turn a write on: commenting, opening, closing and labelling issues are each off until
you allow them, and it never copies your code.

## Choose your starting point

- **New to gthb:** [install it and sign in](installation.md) with a read-only GitHub token. It takes about five
  minutes.
- **Already signed in:** [choose repositories and find issues](usage.md).
- **Before you connect an agent:** read what the token reaches and what the copy holds on
  [security](security.md).

## What you can do

- Find issues and comments by their words, or by meaning once `sync` has run, in every repository you chose.
- List open issues by repository, label, milestone or assignee, and read one issue with its newest comments.
- Read each repository's README, description and topics from the copy.
- Find synced pull requests, their reviews and comments, and releases by their words, offline.
- Read commits and anything else through the `api` group, which asks GitHub live.
- Give the same commands to Claude Code, Codex and other agents through the skill, or to any MCP app.

## What it does not do

`gthb` does not create, close or comment on issues, and it never copies your code or a diff. The README is the one file whose text it copies. One profile
reads one GitHub user or organization, because a fine-grained token reads one owner's repositories.

The [command reference](commands.md) lists every command. When something fails, start with
[troubleshooting](troubleshooting.md).
