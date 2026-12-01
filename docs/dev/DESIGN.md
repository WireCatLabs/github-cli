# gthb — design

The owner's answers to the design interview and the decisions made since. The full plan, with the questions it must
answer, the code domain and the slices, is private (cli-private `plans/2026-12-01-github-cli/plan.md`).

## Answers

- **Category:** issue tracker (issues, projects, teams)
- **Kinds:** tracker, documents
- **Content languages:** en
- **Sign-in:** an API token or key
- **The API:** official API documentation only
- **API description:** OpenAPI 3.0 or 3.1
- **How people filter:** by time, by person, by container (chat, folder, calendar), by words in the text, by status or label
- **Never in the store, a log or the output:** tokens and passwords, links that carry a secret, the full content, keep only metadata
- **Untrusted input:** issues and comments others wrote, deals, contacts and comments others entered, names and titles set by others, links

## Commands on PATH

Three bins run the same file: `gthb`, `wcat-github` (the name the owner chose) and `wcat-gthb` (the name WireCat's
launcher and `cli-dev lint`'s `wcat-bin-name` rule expect). All three stay until the owner picks one.

## Reference CLI

linear-cli, the other tracker: the same `sync`, `issues`, lists and envelope through cli-core's `addTrackerCommands`.
tg-cli for sync, stats, search and answers in later slices. Every review compares with both.

## Content languages

Languages: en.

## Further answers

- **Read-only** (owner, 2026-12-01). No command writes to GitHub. `scripts/spec-model.ts` generates GitHub's GET
  operations only. `limits` in `src/config.ts` (cli-core's api group) then leaves out every path that serves code or a
  secret (file contents, git objects and refs, archives, gists, logs, signed downloads, code search, webhooks, Actions
  variables) and removes `patch`, `diff_hunk`, `secret`, `temp_download_token` and download links from every other
  answer, so commits, compares and pull request files are offered without their diffs. `api show` names why an
  operation is left out. Three runner reads whose path parameter is `version` cannot run: the program's `--version`
  answers first (a cli-core gap: it renames `timeout` but not `version`).
- **Sign-in: a fine-grained personal access token** (NEED-2955 A), read-only, checked with `GET /user`. A GitHub App
  with device flow comes in a later slice.
- **The account is the host, the GitHub user id and the owner** (plan, section 4). `session start` keeps
  `github.com/<user id>`; the store's account adds the owner of the profile's repositories
  (`github.com/<user id>/<owner>`). A fine-grained token covers one owner, so a profile reads one owner: `repos add`
  refuses a repository of another owner and names another profile. Two profiles on the same login with different
  owners are two accounts, and one's deletion pass never touches the other's issues.
- **Repositories are chosen** with `repos add|list|remove`, kept per profile in the configuration folder
  (`repos/<profile>.json`).
- **Issues stay in the tracker** (NEED-2953 D). A repository is a tracker team, a milestone a sprint, and each
  repository has four states: open, closed as completed, as not planned, as a duplicate. An issue's id is the
  repository's id and its number (`101#12`), its key `owner/name#12`. Pull requests, which GitHub's issues list also
  returns, and their conversation comments are left out: they belong to the code domain (a later slice).
- **Text from other people is untrusted**: issue titles and bodies, comments, names, labels, milestones, links.

## Known differences from the plan

- **`teams list` and `sprints list`, not `repos` and `milestones` lists.** cli-core's `addTrackerCommands` mounts the
  tracker's own words and takes no per-provider names yet (a cli-core gap). The plan (6.1) wants `repos list|show` and
  `milestones list`; `repos list` here lists the chosen repositories from this computer, and `teams list` the copied
  ones.
- **`repos remove` and the deletion pass.** The next full id pass marks the removed repository's issues deleted: the
  tracker port has one id pass per kind, not one per repository and stream that tells "removed from scope" from
  "deleted" (plan gap G2). A repository GitHub refuses (403, 404) holds the pass instead: nothing is marked deleted.
- **The account's owner comes from the first repository**, not from the token: GitHub's `GET /user` does not say which
  owner a fine-grained token covers, and cli-core's token session keeps only what `verify` answers.
- **`docs/dev/API_COVERAGE.md` lists every generated read**, those `limits` leaves out too: the coverage page is
  written before `limits` applies (`api show` names why each is left out).
- **No README documents yet.** The plan's READMEs as documents (`documentLibrary` with `sourceFolders`) come next.
- **Not in slice 1 yet:** `issues context`, `repos show`, and a test of a sync stopped and resumed through the CLI
  (the source's resume is tested through `trackerSourceContract`). The plan's `--path` (the owner's clone) is left out:
  `cli-dev lint` knows no role for such a flag (`option-role`), and nothing reads it before the code slice, which
  needs the flag in cli-base's vocabulary first.
- **Users come from each repository's assignees only.** An author who is not assignable has no user row, so an issue
  shows the author's login, not a name. Collecting authors from issue and comment pages is a later change.
- **A pull request's comment is told apart by its `html_url` (`/pull/`)**, as GitHub's issue comment answers link to
  the pull request page. Not yet checked against a live answer: the live check (`bin/live`) shows it.
- **`status` gives no progress shape yet** (WC-LIFE-14): cli-core's tracker sync keeps no checkpoint counts that
  `progressOf` could read. `sync --json` reports each kind's state.

## Open questions for the owner
