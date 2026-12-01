# Start with gthb

Your agent answers questions about your account in your own words, straight from the account. You run the same
commands in a terminal or a script, and you decide for each profile what an agent may change.

`gthb` is the command-line tool that does this.
It copies the issues of the GitHub repositories you choose, with their comments, labels and milestones, into the
local store, and never writes to GitHub. Its `api` group reaches GitHub's REST API, read operations only, one command
per operation.

`gthb doctor` shows what is set up, and the [command reference](commands.md) lists every command: `session`,
`repos`, `sync`, `issues`, `status`, the lists, and the shared ones such as `config` and `mcp`.

Start with [installation](installation.md), then [usage](usage.md).
