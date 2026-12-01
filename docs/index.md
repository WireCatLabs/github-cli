# Start with gthb

Your agent answers questions about your account in your own words, straight from the account. You run the same
commands in a terminal or a script, and you decide for each profile what an agent may change.

`gthb` is the command-line tool that does this.
It copies the GitHub repositories you choose into the local store: issues with their comments, labels and
milestones, READMEs, pull requests with their reviews and comments, branches, tags, commit messages with their
authors' names and e-mail addresses, and releases. It never copies the code and never writes to GitHub. Its `api` group reaches GitHub's REST API, read operations only, one command
per operation.

`gthb doctor` shows what is set up, and the [command reference](commands.md) lists every command: `session`,
`repos`, `sync`, `issues`, `status`, the lists, and the shared ones such as `config` and `mcp`.

Start with [installation](installation.md), then [usage](usage.md).
