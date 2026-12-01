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
  variables, the README and LICENSE text, check-run annotations, whose `raw_details` quote what a linter read,
  CODEOWNERS errors, whose `source` and `message` quote the file's lines, and Copilot Space resources, whose
  `metadata` holds a file's or a note's text). It removes `patch`, `diff_hunk`, a check run's `output.text` (a
  linter's or a test's report; only a check run has an `output` with `text`), `secret`, `temp_download_token` and
  download links from every other answer, so commits, compares and pull request files are offered without their
  diffs. `api show` names why an operation is left out. Three runner reads whose path parameter is `version` cannot
  run: the program's `--version` answers first (a cli-core gap: it renames `timeout` but not `version`).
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
- **READMEs are documents** through cli-core's `documentLibrary` with `sourceFolders`: `repos add` makes the
  repository a folder (`repo-<id>`) and `repos remove` drops it, so `folders add|remove` are not mounted. The README
  keeps one id per repository (`readme-<id>`) across renames and branch changes; its version is the blob sha, the ref
  and the path, so a rename or a new default branch reads it again. The tracker's `sync` runs the documents sync as
  its second part. The listing reads of the README and of the repository go with the last answer's ETag, kept in a
  private file under the state folder (sha, path, ref and the repository's fields, never the text or a download
  link), so an unchanged README costs no rate limit; the text is read once, after a change. A README over 1 MB, which
  GitHub answers without text, is kept by name with `notRead`. The api group leaves `readme` out: its text reaches only the store.
- **`status` is cli-core's documents status**, as in linear-cli: the README sync's last run, documents and pending
  work. The tracker's gaps are in `sync`'s `meta.issues`, the chosen repositories in `repos list`, the sign-in in
  `session status`. Tracker sync state inside `status` waits on cli-core: its builder owns the tracker's progress shape.
- **`issues context` is built from the copy** (plan 6.3): the card, the newest 20 comments, milestone, labels and
  assignee, `missing` for what slice 1 does not sync (pull requests, timeline, commits, reactions) and `truncated` for
  what it cut. No request, no model call. **`repos show`** answers Q15 from what `repos add` and the last sync saved:
  description, topics, default branch, homepage, language, visibility, the README's path, ref and sha; the latest
  release is `missing` until releases sync.
- **READMEs are stored in full** (owner, 2026-12-01: READMEs are required). Text people write is kept, as plan section
  1 says; only code stays out: file contents, diffs (`patch`, `diff_hunk`), a check run's report text and annotations.
  The design answer "keep only metadata" is read as "keep no code".
- **The account file holds the whole account after a sync.** cli-core's documents claim writes
  `github.com/<user id>/<owner>` where `session start` wrote `github.com/<user id>`; `accountOf` reads only the host
  and the id back. Between a new `session start` and the next sync, `documents` reads look under the user alone and
  find nothing. Waits on cli-core: a `claim` hook in `tokenSessionCommand` that writes the whole account at sign-in.
- **`repos add --clone <dir>`** keeps the owner's clone (the plan's `--path`, named by cli-base 3.1.6's vocabulary).
  Nothing reads it before the code slice.
- **Not in slice 1 yet:** a test of a sync stopped and resumed through the CLI (the source's resume is tested through
  `trackerSourceContract`).
- **Users come from each repository's assignees only.** An author who is not assignable has no user row, so an issue
  shows the author's login, not a name. Collecting authors from issue and comment pages is a later change.
- **A pull request's comment is told apart by its `html_url` (`/pull/`)**, as GitHub's issue comment answers link to
  the pull request page. Not yet checked against a live answer: the live check (`bin/live`) shows it.

## Open questions for the owner
