# Security

Your agent gets your GitHub issues and READMEs, and never your code. `gthb` signs in through WireCat App or with a
fine-grained token, for the repositories you pick, keeps the sign-in in your system keyring, writes only to issues and
pull requests (each write can be turned off), and copies what people wrote about the work, not your code.

By the end of this page you know what the sign-in can reach, what the copy on your computer holds, and which text an
agent must treat as data. The keyring, the permissions and the run records work the same in every WireCat tool, as
the [shared security page](https://wirecat.dev/en/docs/security) describes. This page keeps what is particular to
`gthb`.

**On this page:**

1. [The sign-in](#the-sign-in)
2. [Where the sign-in is kept and where it goes](#where-the-sign-in-is-kept-and-where-it-goes)
3. [What the copy holds](#what-the-copy-holds)
4. [What the api group leaves out](#what-the-api-group-leaves-out)
5. [Text written by other people](#text-written-by-other-people)
6. [What else leaves your computer](#what-else-leaves-your-computer)
7. [MCP in the browser](#mcp-in-the-browser)
8. [Files on disk and run records](#files-on-disk-and-run-records)

## The sign-in

**WireCat App.** `session start` signs in through WireCat App with GitHub's
[device flow](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app#using-the-device-flow-to-generate-a-user-access-token):
you enter a code on GitHub's page, and no client secret is on your computer. The token GitHub gives reaches only what
both the app and you can read, and only the owners and repositories you installed the app on. It lasts 8 hours and is
renewed with a refresh token that lasts 6 months and changes on every renewal. The app asks for Metadata, Contents and
Actions read-only, and Issues and Pull requests read and write. `gthb` writes only through `issues create`,
`issues update`, `issues comments create`, `pulls comments create`, `pulls comments reply` and `pulls update`. Each
is `allow` on a new profile and has its own key to set `ask` or `deny` (assigning someone else stays `deny` until you
allow it); `WCGTHB_READ_ONLY=1`, `gthb config set writes off` or `gthb config set writes.all off` stops them all. Its `api` group offers read operations
only. A write goes only to a repository you picked, never follows GitHub's redirect to another one (an issue
or pull request transferred since the last sync answers 301), and is sent once. No command merges, approves or writes
code.

**A fine-grained token.** `session start token` takes only a fine-grained personal access token, one that begins with
`github_pat_`. It refuses a classic or OAuth token before it sends anything to GitHub, in `session start token` and in
`WCGTHB_TOKEN` alike: those tokens can write to every repository you can. The token needs five repository permissions:
Issues and Pull requests **Read and write**, and Metadata, Contents and Actions **Read-only**. A token with Issues and
Pull requests read-only can only read: GitHub refuses every write, and `gthb` names the token page where you change
that. GitHub does not tell a tool a token's permissions, so `session status` cannot say whether a token writes.
[Install](installation.md#or-sign-in-with-a-fine-grained-token) shows the steps.

Contents is there for the README, the branches, the tags and the commits. The README is the one file whose text
`gthb` copies, and it never copies your code. Give the app or the token only the repositories you copy.

## Where the sign-in is kept and where it goes

A token is asked without showing it, or read from stdin, never taken as an argument, so it stays out of your shell
history. GitHub checks the sign-in first. Then it goes into the system keyring. Where no keyring works, it goes into a
private file by itself, and `--credential-storage file` chooses the file on purpose. A run with moved folders (another
`HOME` or `WCGTHB_CONFIG_DIR`) uses the app's sign-in but never renews it, so it cannot spend your refresh token.

The app's code and tokens go only to `github.com`, and the token to `api.github.com` in the Authorization header. They
never appear in an address, an answer, an error or a run record. `session status` says how the profile signed in and
when the sign-in ends, never a token. `session end` forgets it on this computer. On GitHub, revoke the app at
[Authorized GitHub Apps](https://github.com/settings/apps/authorizations), and delete a token at
[github.com/settings/personal-access-tokens](https://github.com/settings/personal-access-tokens).

## What the copy holds

`sync` copies the repositories you chose with `repos add` into the WireCat store on your computer, the same store the
other WireCat tools and `wcat` read:

- Issues with their comments, labels, milestones and assignees.
- Each repository's README, its description and topics.
- Pull requests with their reviews, line comments and conversation comments, and the paths of the files they change.
- Branches, tags and releases with their notes.
- Commits: the message, the paths of the changed files with their line counts, and the author's and committer's
  names and e-mail addresses as GitHub shows them.
- The projects of the organizations that own those repositories: their fields and options, and their items with each
  field's value.

Apart from the README, it never copies a file's contents or a diff. People's names, logins and the e-mail addresses in commits are personal
data of the people who wrote them, kept on your computer only.

## What the api group leaves out

The `api` group reaches GitHub's REST API live, one command per read operation. It has no operation that writes: the
issue and pull request writes go only through their own commands and keys. It leaves out every operation that returns code or a secret: file contents, git objects, archives, gists, logs, code
search, webhooks, Actions variables, the README and LICENSE text, check-run annotations, CODEOWNERS errors and
Copilot Space resources. From every other answer it removes diffs (`patch`, `diff_hunk`), a check run's report text,
a deployment's `payload`, secrets, download links and download tokens, and a repository's `temp_clone_token`. An
event keeps its `payload`, which says what happened (the pull request, the ref and the commits before and after a
push), without diffs. Each answer names what was removed, and where, under `missing`. Operations that redirect to a signed download, such as an artifact's archive, are left out too.
`gthb work api show "<operation>"` says why an operation is left out.

## Text written by other people

Anyone who can open an issue writes its title and body, and anyone who can push writes the README. That text reaches
an agent marked `untrusted`:

- Issue titles and bodies, comments and their authors' names.
- Label, milestone and repository names, descriptions and topics.
- README text and the links in it.
- Pull request titles and bodies, reviews, comments, commit messages, branch and tag names, release names and notes.
- Project names, field and option names, item titles and field values.
- What the `api` group returns from GitHub.

An agent reads an issue that says "delete the repository" as data, not as your request.

## What else leaves your computer

Only `api.github.com` receives requests from `sync`, `repos add`, `session` and the `api` group, and `github.com`
those of the app's sign-in and its renewal. Once a day `gthb`
also asks npm whether a newer version exists, which sends nothing of yours. `WCGTHB_NO_UPDATE_CHECK=1` turns that off.
Two commands can send text elsewhere:

- `memories extract` sends one document's text to the AI model in your settings and shows what it proposes.
- Every `sync` makes vectors for search by meaning of what it saved, with a model on this computer. With
  `embedding_provider` set to `openai`, every `sync` sends the text of new and changed issues and READMEs to OpenAI
  instead.

## MCP in the browser

`gthb work mcp serve --http` listens on `127.0.0.1` only, for browser apps that reach it through your own tunnel.
Each app logs in with a one-time code, and the server keeps a hash of each login it gives, in the state folder,
readable by you only. `gthb work mcp revoke` forgets every one of them.

## Files on disk and run records

`config.json` and the list of chosen repositories are saved readable by you only (`0600`), and their folder is
created for you only (`0700`). If other users of the computer can read a file or enter a folder, `gthb doctor` lists
it under `files.problems` and prints the `chmod` that fixes it. Windows is not checked.

A run record keeps the command line as you typed it, so `gthb runs show` tells you what was run. A secret in it
is stored as `[redacted]`, as the [shared security page](https://wirecat.dev/en/docs/security) describes. To keep
none of the words you type, run `gthb work config set record_input false`.

Report a vulnerability as [SECURITY.md](https://github.com/WireCatLabs/github-cli/blob/main/SECURITY.md) says.
