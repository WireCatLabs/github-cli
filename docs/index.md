# Start with gthb

Your agent answers questions about your account in your own words, straight from the account. You run the same
commands in a terminal or a script, and you decide for each profile what an agent may change.

`gthb` is the command-line tool that does this.
Its `api` group reaches GitHub v3 REST, one command per operation of its API description. The sample's `comments`
group shows how a command reaches a service; its made-up address never resolves.

`gthb doctor` shows what is set up, and the [command reference](commands.md) lists every command: the shared ones
such as `config` and `mcp`,
and the sample's `session` and `comments`.

Start with [installation](installation.md), then [usage](usage.md).
