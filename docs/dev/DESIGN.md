# gthb — design

The owner's answers to the design interview and the decisions made since. The full plan, with the questions it must
answer, the code domain and the slices, is private (cli-private `plans/2026-12-01-github-cli/plan.md`).

## Answers

- **Category:** issue tracker (issues, projects, teams)
- **Kinds:** tracker, documents, code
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
  diffs. `api show` names why an operation is left out. A path parameter named `version` is `--version-name`.
- **Sign-in: a fine-grained personal access token** (NEED-2955 A), read-only, checked with `GET /user`. A GitHub App
  with device flow comes in a later slice.
- **The account is the host, the GitHub user id and the owner** (plan, section 4). `session start --owner <name>`
  keeps `github.com/<user id>/<owner>` from sign-in on (cli-core's `tokenSessionCommand({ owner })`); `GTHB_TOKEN`
  takes `GTHB_TOKEN_OWNER` beside it. A fine-grained token covers one owner, so a profile reads one owner: `repos add`
  refuses a repository of another owner and names another profile. Two profiles on the same login with different
  owners are two accounts, and one's deletion pass never touches the other's issues.
- **Repositories are chosen** with `repos add|list|remove`, kept per profile in the configuration folder
  (`repos/<profile>.json`).
- **Issues stay in the tracker** (NEED-2953 D). A repository is a tracker team, a milestone a sprint, and each
  repository has four states: open, closed as completed, as not planned, as a duplicate. An issue's id is the
  repository's id and its number (`101#12`), its key `owner/name#12`. Pull requests, which GitHub's issues list also
  returns, and their conversation comments are left out of the tracker: they belong to the code domain.
- **Text from other people is untrusted**: issue titles and bodies, comments, names, labels, milestones, links.

## Known differences from the plan

- **Code is its own domain** (NEED-2953, cli-core's code domain): `src/github/code-source.ts` is the `CodeSource`
  for GitHub, REST only. Repositories one a page; branches and tags in full each round (refs are cheap and their pass
  runs every round); pull requests by `updated_at`, newest first, down to the cursor less 5 minutes (GitHub's list
  takes no `since`); a pull request's files, commits, reviews, line comments and conversation comments read per pull
  request; commits walked from each head with `since`; a commit's files from `commits/<sha>`; releases in full. Every
  answer goes through `withoutForbiddenCodeFields`: `patch`, `diff_hunk` and contents never reach the store. A
  change's id is its repository's id and number (`101#12`), as an issue's: the store keeps a change id unique in the
  account, and a part is read by number. `codeSourceContract` and `codeSyncContract` run over the strict REST fake
  (`src/github/code-source.test.ts`).
- **`sync` runs the code sync after the READMEs**, in the same budget. cli-core's `addTrackerCommands` has no code
  step yet, so the code report rides on the documents answer as `documents.code`, and a code failure is named in
  `meta.issues` with `source: "code"` (a cli-core gap: a `code` step beside `documents`). Two limits follow from
  that: `--allow-deletions` does not reach the code sync (its deletion cap is cli-core's default), and a documents step
  that throws skips the code sync for the run.
- **What the code sync does not do yet.** The first sync reads every pull request a repository ever had (GitHub's list
  has no floor), while commits are walked back 90 days only. A repository `repos remove` drops becomes
  `inaccessible` in the code domain, not out of scope: `store.code` has no out-of-scope mark yet. A refused list read
  holds the whole repository for the run (cli-core's gap has no stream level), and only a 404 marks a pull request or
  release deleted; a 403 keeps it. A pull request's 3,000-file and 250-commit caps are flagged when a read ends at or
  past the cap, a guess GitHub does not confirm. Repositories are read by name, so a renamed repository answers
  through GitHub's redirect.
- **`repos list` and `milestones list`** (cli-core's `addTrackerCommands({ words })`): `repos list` is gthb's own, the
  chosen repositories from this computer, so the tracker mounts no list for its teams.
- **Each repository is a tracker container** (`traits.scoped`, `scopes()`): issues, comments, labels, milestones and
  states have a cursor and an id pass per repository. `repos remove` takes a repository out of scope: its issues stay,
  marked `out_of_scope_at`, and leave lists and search until `repos add` chooses it again. A repository GitHub refuses
  (403, 404) is named in `scopes.refused` and its pass marks nothing deleted. `issues show` still answers an
  out-of-scope issue but does not print the mark (cli-core's show has no such field yet).
- **Desktop's sign-in has no owner yet.** The manifest's sign-in method takes no `--owner` slot (cli-base), so a
  Desktop sign-in fails until it does; the terminal's `session start --owner` works.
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
- **`repos add --clone <dir>`** keeps the owner's clone (the plan's `--path`, named by cli-base 3.1.6's vocabulary).
  Nothing reads it before the code slice.
- **Not in slice 1 yet:** a test of a sync stopped and resumed through the CLI (the source's resume is tested through
  `trackerSourceContract`).
- **Users come from each repository's assignees only.** An author who is not assignable has no user row, so an issue
  shows the author's login, not a name. Collecting authors from issue and comment pages is a later change.
- **A pull request's comment is told apart by its `html_url` (`/pull/`)**, as GitHub's issue comment answers link to
  the pull request page. Not yet checked against a live answer: the live check (`bin/live`) shows it.

## Open questions for the owner
