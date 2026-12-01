# Security

Know where `gthb` keeps your token and settings, what a run record holds, and how to end every browser login.
The keyring, the permissions and the MCP rules that every WireCat tool shares are on the
[shared security page](https://wirecat.dev/en/docs/security).

`gthb` keeps its settings in `config.json` and its state in the folders `gthb doctor` shows.
It reaches only api.github.com, and only reads: the `api` group keeps GitHub's read operations, less those that return code or secrets.
`session start` keeps the service's token in the OS
keyring, or in a private file where no keyring works; the token goes only into the request's Authorization header,
never into an address, an answer, a run record or the send journal (the list of writes a command made, kept
so that a retry does not repeat one).

`gthb` takes only a fine-grained personal access token, one that begins with `github_pat_`, in `session start` and in
`GTHB_TOKEN` alike. A classic or OAuth token can write to every repository you can, so `gthb` refuses it before it
asks GitHub anything.

`sync` keeps people's data from the repositories you choose: who wrote each issue, comment, pull request and review,
and the name and e-mail address in each commit's author and committer lines, as GitHub shows them. It never keeps a
file's contents or a diff.

`gthb personal mcp serve --http` listens on `127.0.0.1` only, for browser apps that reach it through your own
tunnel. Each app logs in with a one-time code, and the server keeps a hash of each login it gives, in the state
folder, readable by you only. `gthb personal mcp revoke` forgets every one of them.

A run record keeps the command line as you typed it, so `gthb runs show` tells you what was run. A secret is still
stored as `[redacted]`: an option named like a token or password, a password in a link, a long opaque string. A
phone number is replaced by `[redacted]` inside the word you typed, message text included: one written with its "+" and
country code, or 11 to 15 digits in a row, so a long id of that length is hidden as well. To keep none of the words
you type, run `gthb personal config set record_input false`.

A secret is also found by what it looks like, in a run record and in a kept error message: a token in a known
format (GitHub, OpenAI, Slack, AWS, Stripe, npm and the like), a `Bearer` credential, a random-looking string of 20 or
more characters, and a random-looking run of 20 or more lower-case hex characters, such as a hex key or a full commit
hash. The value after a secret name is hidden too, whether it follows `=`, `:` or a space: `password=`, `API_TOKEN=`,
`password hunter2`, `pin 1234`. Some secrets look like ordinary words and stay: a value of letters only after a
secret name and a space (`pin this message` stays), a hex key in upper case, a short commit hash or a UUID, a short
password typed without a secret name before it, and a secret inside a link or a file path unless it is in a known
format or after a secret name.

`config.json` is saved readable by you only (`0600`), and its folder is created for you only (`0700`). A file or
folder made by an older version may be open to other users of the computer: `gthb doctor` lists each under
`files.problems` and prints the `chmod` that fixes it. Windows is not checked. Report a vulnerability as [SECURITY.md](https://github.com/WireCatLabs/github-cli/blob/main/SECURITY.md)
says.
