# Install

Connect your GitHub repositories once, and from then on your AI agent answers about their issues and READMEs without
you pasting links into the chat. GitHub lets `gthb` in through WireCat App, a GitHub App you install on your account
or organization and give only the repositories you pick. You then sign in with a short code on GitHub's page, as
`gh auth login` does. Installing the app, installing `gthb` and signing in take about five minutes.

When you finish, the agent on this computer reads a copy of your issues, comments and READMEs, even without the
internet. It can also write to issues and pull requests out of the box: comments, labels, closing and reopening. You
can turn each kind of write off, see [security](security.md).

**On this page:**

1. [In short](#in-short)
2. [What you need](#what-you-need)
3. [Install WireCat App on GitHub](#install-wirecat-app-on-github)
4. [Install gthb](#install-gthb)
5. [Sign in](#sign-in)
6. [Sign in from WireCat Desktop](#sign-in-from-wirecat-desktop)
7. [Or sign in with a fine-grained token](#or-sign-in-with-a-fine-grained-token)
8. [Check that it works](#check-that-it-works)
9. [Sign out](#sign-out)

## In short

1. [Install WireCat App](https://github.com/apps/wirecat-app/installations/new) on your account or organization, for
   the repositories you want.
2. Install the tool, sign in with the code it shows and copy one repository:

```sh
npm install -g @wirecat/github-cli
gthb work session start
gthb work repos add octo-org/app
gthb work sync
```

`work` is a profile, a name you choose. `octo-org` and `octo-org/app` stand for your own user or organization and
repository.

## What you need

- A GitHub account that can read the repositories. For an organization's repositories, an owner of the organization
  installs the app, or approves your request to install it.
- Node.js 22.16 or a later 22.x, or Node.js 24 or later. Node 23 is not supported.

## Install WireCat App on GitHub

WireCat App is the GitHub App `gthb` signs in through. It has no server of its own and receives nothing from GitHub:
your computer asks GitHub directly. GitHub describes how an app is
[installed](https://docs.github.com/en/apps/using-github-apps/installing-a-github-app-from-a-third-party).

1. Open [WireCat App's install page](https://github.com/apps/wirecat-app/installations/new).
2. Choose your account or the organization whose repositories you want.
3. Choose **Only select repositories** and pick the ones to copy. You can add or remove repositories there later.
4. Confirm. GitHub shows the permissions the app asks for: Metadata, Contents and Actions read-only, and Issues and
   Pull requests read and write.

The app reaches only what both the app and you can read. `gthb` writes only to issues and pull requests, and **Contents** is for the
README, branches, tags and commits: the README is the one file whose text `gthb` copies, and it never copies your code
or a diff.

## Install gthb

Install `gthb` once on each computer where you or an agent use it:

```sh
npm install -g @wirecat/github-cli
gthb --version
gthb doctor
```

`doctor` needs no network and opens no keyring. It shows the version, where settings live, the profiles that exist,
the GitHub App a sign-in uses (`oauth_client`), and whether other users of the computer can read the settings.

Give your terminal agent the tool's skill, the short guide to its commands. An app that connects to MCP servers uses
the tool over MCP instead, as [use it](usage.md#agents) shows.

```sh
gthb skill install
```

## Sign in

A profile is a name you choose for one GitHub owner, such as `work`. It is the first word of every command that uses
an account. Sign the profile in:

```sh
gthb work session start
```

1. The command shows a one-time code and the page `https://github.com/login/device`. Press Enter to open the page, or
   open it on any device.
2. Enter the code on that page and allow WireCat App. The code works for 15 minutes.
3. `gthb` checks which owners the app is installed on and keeps the sign-in in the system keyring.

When the app is installed on one owner, the profile reads that owner. When it is installed on several, name one:
`gthb work session start --owner octo-org`. When it is installed on none, the command says so with the install link.

The sign-in lasts 8 hours and renews itself while you use it, for up to 6 months. Where no keyring works, it goes into
a private file by itself, and `--credential-storage file` chooses the file on purpose. Signing in is your step: an
agent never runs `session start` for you.

## Sign in from WireCat Desktop

In [WireCat Desktop](https://wirecat.dev), choose GitHub and sign in with WireCat App. Desktop shows the code and
opens GitHub's page; enter the code there and allow WireCat App. Install the app on your account or organization
first, as above. Desktop signs in to the owner the app is installed on. When it is installed on several, type the owner
in the sign-in before you start, or pick it from the list Desktop shows after the code; Desktop then shows a new code.
The token sign-in below is Desktop's second way in: it asks for the owner and the token. Both need a Desktop newer
than 0.12.13.

## Or sign in with a fine-grained token

A fine-grained personal access token still works, for a computer where you cannot use the app, or for a script.
GitHub describes these steps on its page about
[fine-grained personal access tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#creating-a-fine-grained-personal-access-token).

1. Open [Fine-grained personal access tokens](https://github.com/settings/personal-access-tokens/new).
2. **Resource owner**: the user or organization whose repositories this profile reads. You give the same name to
   `--owner` when you sign in. One profile reads one owner: make another profile for another owner.
3. **Repository access**: only the repositories you will copy.
4. **Repository permissions**: **Read and write** for Issues and Pull requests, **Read-only** for Metadata, Contents
   and Actions. Nothing else. Choose Read-only for Issues and Pull requests too if this profile should only read.
5. Generate the token and copy it. GitHub shows it only once, and it begins with `github_pat_`.

```sh
gthb work session start token --owner octo-org
```

The command asks for the token without showing it, or reads it from stdin, never as an argument. GitHub checks the
token first. Then it goes into the system keyring. A classic token (it begins with `ghp_`) is refused, because it can
write to every repository you can.

A script or a CI job can give the token in `WCGTHB_TOKEN` instead, with the owner in `WCGTHB_TOKEN_OWNER` beside it.

A profile keeps one sign-in: signing in one way forgets the other on this computer.

## Check that it works

```sh
gthb work session status --check
gthb work repos add octo-org/app
gthb work sync
gthb work issues list is:open
```

`session status --check` asks GitHub whose sign-in it is, which owner it reads, how many repositories the app reads
there, and when the sign-in ends. `repos add` checks that GitHub lets the profile read the repository before it keeps
it; a repository the app was not given is refused with the page that adds it. `sync` copies the repository, and
`issues list is:open` shows its open issues from the copy.

## Sign out

`gthb work session end` forgets the sign-in on this computer. On GitHub it stays until you remove it:

- WireCat App: revoke it in [Authorized GitHub Apps](https://github.com/settings/apps/authorizations). To stop the app
  reading an owner's repositories, uninstall it in that owner's settings, under **Applications**.
- A token: delete it in [Fine-grained personal access tokens](https://github.com/settings/personal-access-tokens).

Next: [use it](usage.md).
