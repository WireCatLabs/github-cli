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
launcher and `cli-dev lint`'s `wcat-bin-name` rule expect). The owner keeps all three (NEED-2961 C, 2026-12-01); review
round 2's suggestion to drop `wcat-github` was overruled by that ruling.

## MCP port

WireCat Desktop starts gthb's MCP server on 8750 (`mcpPort` in the Desktop manifest, `src/identity.ts`). Run by
hand, `mcp serve --http` and `mcp server start` keep cli-core's default unless `--port` names one. WireCat Desktop's
catalog gives the official tools 8751 to 8769, and
cli-docs' `scripts/official-tools.ts` keeps official tools inside 8700 to 8769 (a user's own tool starts at 8770).
8750 is the free port next to that range; no WireCat repository used it on 2026-12-03.

## Reference CLI

linear-cli, the other tracker: the same `sync`, `issues`, lists and envelope through cli-core's `addTrackerCommands`.
tg-cli for sync, stats, search and answers in later slices. Every review compares with both.

## Content languages

Languages: en.

## Further answers

- **Writes on by default** (owner, NEED-3027, 2026-12-07: "write should work by default"; replaces NEED-3013's `deny`
  of 2026-12-05, which replaced "read-only" of 2026-12-01). Every issue and pull request key is `allow` in
  `WRITE_DEFAULTS` (`src/config.ts`), named there because cli-core builds the pull request writes in at `deny`
  (`codeWriteDefaults`); `issues.assign-others` keeps cli-core's `deny`. A built-in `allow` never loosens the owner's
  broader level (WC-PERM-7), so `pulls: ask` or `issues: deny` covers every write under it. cli-core's switches
  `config set writes off` and `writes.all off` (WC-PERM-24, cli-core 3.17.0) and `WCGTHB_READ_ONLY` stop every write
  with `permission.ceiling`. `session status` and `doctor --online` say whether the sign-in can write (`can_write`:
  the app installation's Issues and Pull requests permissions; `null` for a token, whose permissions GitHub does not
  expose, with `grant_write_at` its page) and whether WireCat writes are on (`writes`, from cli-core's
  `writesState`, with `writes_fix` when off), per WC-PERM-25. cli-core's code writes have no assign-others key, so
  `pulls.update` alone decides a pull request's assignees.
- **Writes to issues** (plan: cli-private `plans/2026-12-01-github-cli/writes.md`). cli-core's `issues create`,
  `issues update` and `issues comments create` run over `githubWriter` (`src/github/writer.ts`). The writer sends through `serviceApiWriter` over the three allowlisted operations
  (`WRITES` in `scripts/spec-model.ts`) with the command's key among its `keys`, so the send path checks it again and
  asks once (`confirmed`); `permissions.api: deny` stops these writes too. The copy keeps ids; the writer reads a
  label's name and a user's login back from it, and writes only to the profile's chosen repositories. Labels change in
  one PATCH of the whole list, built from a fresh `GET`, so no DELETE (and no delete key) is needed; a label changed
  on GitHub between the two is lost. A write follows no redirect: cli-core follows one for a manifest without server
  variables and sends a PATCH again with its body, so an issue transferred since the sync would change in a repository
  the owner never chose; the 301 is refused instead (security review, 2026-12-06). Since cli-core#3798 cli-core itself
  sends every write with `redirect: "manual"` and refuses a 3xx, so gthb's own `redirect` override is gone and
  `writeRedirectCases` proves its write path (`src/pull-writes.test.ts`). `--assignee`
  replaces all assignees (the copy keeps one). GitHub drops labels and assignees of a sign-in without push or triage
  access in silence; the writer compares the answer and fails with `sent: true`. `--priority`, `--project`,
  `--milestone`, `--due`, `--parent`, moving an issue and creating a closed one are refused before any call (cli-core
  mounts them for every tracker: gap G-W1). A 403 on a write names Issues: Read and write. No merge, no code write,
  no Projects write yet (slice 3 of the plan).
- **Writes to pull requests** (slice 2 of the same plan, 2026-12-07). cli-core's code writes
  (`addCodeCommands({ writes })`, cli-core `docs/dev/CODE.md` "Writes", gap G-W3) mount `pulls comments create`,
  `pulls comments reply` and `pulls update` over `githubCodeWriter` (`src/github/code-writer.ts`). Their keys
  (`pulls.comments.create`, `pulls.comments.reply`, `pulls.update`) are `deny` built in by cli-core and `allow` in
  `WRITE_DEFAULTS`. GitHub keeps a pull request's conversation, labels, assignees and state on its issue, so a comment
  is `POST …/issues/{n}/comments` and an update one `PATCH …/issues/{n}` with `state`, `labels` and `assignees`
  built from a fresh `GET` of the issue; a reply is `POST …/pulls/{n}/comments/{id}/replies`, the fourth allowlisted
  write. The permission reference lists the issue endpoints under both Issues and Pull requests write, and the reply
  under Pull requests write only
  ([permissions required for GitHub Apps](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps),
  read 2026-12-07). Refused before any request: a target the copy does not hold or a repository it no longer copies
  (cli-core), a merged pull request's status (from the fresh `GET`, as the copy may be older), a label the repository
  does not have (a fresh `GET …/labels/{name}`, since GitHub would make it), a reply to a reply or to a conversation comment. A state, label or
  assignee GitHub left as it was is an error with `sent: true`. Whole lists keep the write to one request with no
  delete key; a label or assignee added on GitHub between the `GET` and the `PATCH` is lost (security review,
  2026-12-07: accepted, as for issues; the add and remove endpoints would make one write several requests). No merge, no review verdict, no new line comment.
- **Reads** (owner, 2026-12-01). `scripts/spec-model.ts` generates GitHub's GET operations, and only the three issue
  writes and the review-thread reply beside them; the `api` group's `limits` keep `effects: ["read"]`, so they are no raw command. `limits` in `src/config.ts` (cli-core's api group) then leaves out every path that serves code or a
  secret (file contents, git objects and refs, archives, gists, logs, signed downloads, code search, webhooks, Actions
  variables, the README and LICENSE text, check-run annotations, whose `raw_details` quote what a linter read,
  CODEOWNERS errors, whose `source` and `message` quote the file's lines, and Copilot Space resources, whose
  `metadata` holds a file's or a note's text). It removes `patch`, `diff_hunk`, a check run's `output.text` (a
  linter's or a test's report; only a check run has an `output` with `text`), `secret`, `temp_download_token` and
  download links from every other answer, so commits, compares and pull request files are offered without their
  diffs. It also removes a check run's `output.summary`, a deployment's `payload` (whatever the deployer put there)
  and a repository's `temp_clone_token`, a Git credential. The Events API's lists keep their `payload`
  (`limits.keptFields`, gthb#21): it is what happened (the pull request, the ref, the commits before and after a
  push), the force push an agent asks about, and it still loses its diffs. `missing` names where each field was
  (`commit.verification.payload`, a commit signature's text). A search with `--all` stops at GitHub's 1,000 results
  with `has_more: true` (`limits.mostResults`, gthb#39), and a search or a user's events say under `missing` that a
  fine-grained token or the app sees only public and granted repositories (`gaps`, gthb#21). It leaves out an
  organisation's private registries (their settings name registry hosts and users) and the SBOM report request. The
  full list, with why each is out, is `limits` in [src/config.ts](../../src/config.ts). `api show` names why an
  operation is left out. A path parameter named `version` is `--version-name`.
- **`api` commands are grouped by GitHub's tags and named by its operation ids** (`gthb <profile> api repos get`,
  `api issues list-for-repo`): the generator's `names.groups: "tags"`, without `fromPath`. About 660 reads in one flat
  list were too many to browse, and names from the paths repeated the group word (`api issues repos-issues-get`,
  WC-CMD-33). GitHub's ids are unique; only the 13 that repeat their tag (`copilot/copilot-…`) get a name of their
  own. `api list` prints each as the words to type; `api show` takes them quoted.
- **Sign-in: WireCat App by device flow first, a fine-grained token second** (owner, 2026-12-05, #38). `session start`
  is cli-core's `oauthSessionCommand({ signIn: "device" })` with `devicePreset` on GitHub's device and token URLs, no
  scopes and `rotating: true` (GitHub rotates the refresh token; a run with moved folders then never refreshes,
  WC-SECR-24). The client id is public, `github.app.client_id` in `constants.json` (WC-ARCH-23), overridden by
  `--client-id` or `WCGTHB_GITHUB_CLIENT_ID` (WC-SECR-25); no secret ships. User tokens expire after 8 h, refresh tokens
  after 6 months; cli-core refreshes on the request path under its lock, and a refused refresh is `oauth.expired`
  (cli-core's reason, not a gthb `session.expired`). The keyring entry is `oauth:github:<profile>`.
  `session start token` is cli-core's `tokenSessionCommand` start, mounted under the device start
  (`enablePositionalOptions`, so `start token --owner x` gives `--owner` to the token's start). It and every request
  refuse any token other than `github_pat_`, `WCGTHB_TOKEN` included (a classic or OAuth token can write to every
  repository the user can), and read one page of the owner's repositories (`GET /orgs/{owner}/repos`), so an
  organization's token policy refuses the token at sign-in. Starting one method forgets the other's entry; `WCGTHB_TOKEN`
  wins, then the app's entry, then the token's (`methodOf`). `session status`, `end` and `list` are gthb's own,
  since cli-core's each see one entry (lint override `reserved-shared-command`).
- **The owner comes from the app's installations** (NEED-1 A). After the code, `verify` reads `GET /user` and
  `GET /user/installations`: exactly one installation is the owner; several without `--owner` is
  `github.owner-choice` with `details.owners`; none, or an `--owner` it is not on, is `github.app-not-installed` with
  `details.install_url`. Never the first. The installation's repository count is in the answer and in
  `status --check`. A repository `repos add` cannot read through the app is `github.repo-not-granted` with the
  installation's `configure_url`. At a terminal the install link is printed before the code; under `--json` only the
  refusal carries it, since a second `open_url` would open two pages in Desktop.
- **The account is the host, the GitHub user id and the owner** (plan, section 4): `github.com/<user id>/<owner>`,
  the same for both methods, so a profile that moves from a token to the app stays one account. The token keeps
  `--owner` beside it (cli-core's `tokenSessionCommand({ owner })`; `WCGTHB_TOKEN` takes `WCGTHB_TOKEN_OWNER`); the app's
  owner is read back from the remembered account, lower-cased. A profile reads one owner: `repos add` refuses a
  repository of another owner and names another profile. Two profiles on the same login with different owners are two
  accounts, and one's deletion pass never touches the other's issues.
- **Repositories are chosen** with `repos add|list|remove`, kept per profile in the configuration folder
  (`repos/<profile>.json`).
- **Issues stay in the tracker** (NEED-2953 D). A repository is a tracker team, a milestone a sprint, and each
  repository has four states: open, closed as completed, as not planned, as a duplicate. An issue's id is the
  repository's id and its number (`101#12`), its key `owner/name#12`. Pull requests, which GitHub's issues list also
  returns, and their conversation comments are left out of the tracker: they belong to the code domain.
- **Pull requests are found through cli-core's code commands** (gthb#17, 2026-12-06). After a complete sync, 107
  pull requests could not be found by any local search. `trackerCommands` mounts cli-core's `addCodeCommands` as
  `pulls search|show` over the tracker's `openTracker`, the same store and account: `search` reads pull requests
  (title and body), reviews, conversation and line comments, and releases by their words; `show` takes
  `owner/name#n` or any `code:` ref `search` prints (a review's or comment's ref opens its pull request), with no
  diff. cli-core's github provider entry names the `code` kind with `opens.code: "pulls show"`, so `wcat search all`
  finds pull requests too once wcat runs cli-core 3.15.0 or newer. Words only: no meaning search, no `repo:`/`from:`
  fields.
- **Pull requests, commits and releases are listed from the copy** (gthb#17, cli-core#3778, 2026-12-06). The
  2026-12-03 usability study sent 7 of 14 questions to the live `api` group although `sync` had copied the rows.
  `addCodeCommands` also mounts `pulls list`, and its `revisions`/`releases` options mount `commits list` and
  `releases list`, newest first, paged, narrowed by query terms (WC-CMD-20), not by the `--state`/`--author`/`--since`
  flags the issue named: `repo:`, `state:`, `author:` (a login, an e-mail or GitHub's user id), `created:`,
  `updated:`, `merged:`; commits `repo:`, `author:`, `date:`, `path:`; releases `repo:`, `date:`. A commit inside a
  pull request matches `path:` by the pull request's files, since the sync reads no files for it
  (`revisionFiles: "outside-changes"`). `closed` is closed without merging, where `gh pr list --state closed` also
  returns merged ones. A branch's commits (`ref:`) need the ancestry walk and still come from the `api` group.
- **Text from other people is untrusted**: issue titles and bodies, comments, names, labels, milestones, links.

## Known differences from the plan

- **Three bins, not one** (owner, NEED-2961 C, 2026-12-01): `gthb`, `wcat-github` and `wcat-gthb` all ship; review
  round 2 asked to drop `wcat-github`, and the ruling stands. See [Commands on PATH](#commands-on-path).
- **Code is its own domain** (NEED-2953, cli-core's code domain): `src/github/code-source.ts` is the `CodeSource`
  for GitHub. Repositories one a page; branches and tags in full each round (refs are cheap and their pass
  runs every round); pull requests by `updatedAt`, newest first, down to the cursor less 5 minutes (GitHub's list
  takes no `since`); commits walked from each head with `since`; releases in full.
- **Pull requests come through GraphQL, 25 to a request** (gthb#18; owner, 2026-12-05). Over REST a pull request
  cost five requests (its files, commits, reviews, line comments and conversation comments) and a commit one more for
  its files: 107 pull requests took hours at 60 requests a minute. `src/github/code-graphql.ts` asks
  `repository.pullRequests(first: 25)` with each pull request's first 100 files, 100 commits, 50 reviews, 50 review
  threads of 30 comments and 50 comments (`PART_PAGE`): 14 points
  ([GitHub's formula](https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api)),
  one request of the 60. The parts ride on the card (`CodeChange.parts`, cli-core 3.14.4) and the store saves them
  with it, up to the first part a page could not hold whole; the drain reads that one and the ones after it through
  REST, as before. GraphQL has no old path for a renamed file, so a pull request with a renamed or copied file takes
  its files from REST. Ids are `fullDatabaseId`, the REST id, and a bot's login gets back REST's `[bot]`, which
  GraphQL leaves out (both checked on tj/commander.js, 2026-12-05). A page GitHub fails to answer (a 502 after its
  10 s limit, a field the token may not read) hands the engine a REST page token and reads nothing more, so the walk
  goes on through REST and a run of one request still moves; a 403, 404 or rate limit on the repository does not
  fall back. Parts that came after the first one a card could not hold are kept in memory for the drain of the same
  run only: a new run reads them through REST, never with a GraphQL read of one pull request (whose REST read after
  it would be a second request in one budget unit).
- **A commit's files only for commits outside pull requests** (`traits.revisionFiles: "outside-changes"`; owner,
  2026-12-05). GraphQL has no file list per commit, and a pull request's files already cover its commits: the drain
  drops, unread, a commit's files task when a stored pull request lists the commit or merged as it.
- **No code in the store.** `withoutForbiddenCodeFields` strips `patch`, `diff_hunk` and contents from every REST
  answer, and the GraphQL query asks for no `patch` and no `diffHunk`. A change's id is its repository's id and number
  (`101#12`), as an issue's: the store keeps a change id unique in the account, and a part is read by number.
  `codeSourceContract` and `codeSyncContract` run over the strict fake twice, REST and GraphQL
  (`src/github/code-source.test.ts`).
- **`sync` runs the code sync after the READMEs**, in the same budget. cli-core's `addTrackerCommands` has no code
  step yet, so the code report rides on the documents answer as `documents.code`, and a code failure is named in
  `meta.issues` with `source: "code"` (a cli-core gap: a `code` step beside `documents`,
  [cli-core#3586](https://github.com/WireCatLabs/cli-core/issues/3586)). Two limits follow from that:
  `--allow-deletions` does not reach the code sync (its deletion cap is cli-core's default), and a documents step that
  throws skips the code sync for the run.
- **A large first sync asks, a small one does not** (gthb#18; owner, NEED-3012, 2026-12-05: "all by default, ask only
  when the estimate is large"). Before a repository's first code round (no `code:changes:<id>` state in the store and
  no answer kept), `src/commands/first-sync.ts` counts its pull requests with one GraphQL request (`pullRequests(first:
  1) { totalCount }`). Large means the GraphQL pages (25 a page) do not fit a whole run's request budget, or, with no
  request limit, take over 2 minutes at 5 s a page (2 to 4 s measured on tj/commander.js, plus the pace). Then a
  terminal asks: yes (or Enter) reads them all, no reads those updated in the last 90 days (`RECENT_PULLS_MS`, the
  code history's 90 days). Nobody is asked under `--json`, `--jsonl`, `--no-input`, CI or an agent's run: those read
  them all, and the answer names the count under `documents.code.estimates` and in a stderr line. The answer is kept
  as `pulls` with the chosen repository, so a first round that takes several runs asks once; a repository synced before
  this is never asked. `repos add <repo> --pull-requests all|recent` answers before the question, for a person, a
  script or an agent. The flag is on `repos add`, not on `sync`: `sync` is cli-core's shared command, and
  `documentCommandsContract` holds that no CLI overrides it. `all` on a repository that read the recent ones keeps
  `widen` until the source hands the engine `{ reset: true }` once, so the finished round starts over from no cursor
  and reads the older ones; a first round still walking just reads on. The question waits inside the run, so time
  spent answering comes out of the sync's deadline. The line reader is cli-core's `readSecret` with `echo`; cli-core
  exports no yes/no question that stays silent where nobody can answer (`answerOf` is internal), so `yesOrNo` repeats
  its checks ([cli-core#3765](https://github.com/WireCatLabs/cli-core/issues/3765)).
- **Not built: choosing repositories in the MCP `sync` call** (NEED-3012 asked for a `repos`/`all` argument). Handing
  the sources fewer repositories than the profile chose would mark the others out of scope in the tracker and
  `inaccessible` in the code domain, and cli-core's `next` would drop such an argument. It needs a per-run scope limit
  in cli-core's tracker and code engines first
  ([cli-core#3764](https://github.com/WireCatLabs/cli-core/issues/3764)).
- **What the code sync does not do yet.** GitHub's pull request list takes no `since`, and cli-core's floor applies to
  commit walks only (`floorOf` in cli-core's `dist/code/sync.js`). Commits are walked back 30 days on the first sync,
  then 30 days more on each later sync, to 90 days. A repository `repos remove` drops becomes
  `inaccessible` in the code domain, not out of scope: `store.code` has no out-of-scope mark yet. A refused list read
  holds the whole repository for the run (cli-core's gap has no stream level), and only a 404 marks a pull request or
  release deleted; a 403 keeps it. A pull request's 3,000-file and 250-commit caps are flagged when a read ends at or
  past the cap, a guess GitHub does not confirm. cli-core's `BudgetSpent` is not exported, so `lost()` knows it by
  its class name (cli-core#3586).
- **A sync with nothing new costs almost no rate limit** (gthb#33). Measured on the fake (`src/sync-cost.test.ts`,
  two repositories): 25 counted REST requests and 2 GraphQL pages before, 1 counted request (the 404 of a repository
  with no README) and no GraphQL after; 26 requests still go out, 25 of them answered 304, and each still waits for the
  60-a-minute pace, so the wall time barely drops.
  - The repository's record is read once a run (`syncReads` in `src/commands/api.ts`, one per `Command`, which
    cli-core builds anew for every run, an MCP call's included) and shared by the tracker's teams, the README folder
    and the code repositories round. `lost()` and `exists()` still ask GitHub live.
  - `etagFetch` asks with the last answer's ETag where `syncKept` (`src/github/etag.ts`) keeps one: the repository's
    fields, the README's sha and path, the whole lists of labels, milestones, assignees, branches, tags and releases,
    the probe below, and a feed page only when empty. A 304 reads as the kept answer with its `Link` and the 304's
    `Date`, so a list of several pages reads on and a round's start is GitHub's time. One private file per URL under
    `state/etags/<profile>/`, a feed's named without `since`, so the cache stays the size of the chosen repositories.
  - A feed round (issues, comments) whose one page was empty keeps the cursor it was given: the next round asks the
    same URL and gets a 304. Status' `updated_at` is when the state was saved, which every round does, so a quiet
    repository does not look stale. After a change it takes two rounds to settle: the overlap answers the new rows
    once more, then the new URL's empty page is kept.
  - Before the GraphQL page of a round with a cursor, the code source asks the newest pull request change
    (`pulls/list?per_page=1&sort=updated`, ETag): older than the floor, the round ends with no page. When it changed,
    the page is a second request in the call and spends a budget unit of its own; with none left, the call hands back a
    page token and the next call reads it.
  - Not built: conversation and line comments from the repository-wide feeds (#33, item 3). A pull request that
    changed comes back through GraphQL with its comments; a REST read per pull request is left only for a part longer
    than one GraphQL page and for cli-core's reviews clock (`pulls/list-reviews` of open pull requests every 6 hours).
    A `since` feed gives what changed, and a part read replaces the stored list, so it cannot stand in for one.
- **A run whose code part stopped says what is left** (gthb#18). cli-core's `sync` offers its one `next` only for a
  tracker or a documents step, so a code report that stopped at its budget or deadline (and moved) adds the
  documents' `sync.run` step, which cli-core turns into the same `sync` with `--max-pages` and `--timeout`, the
  queued reads left per repository as `documents.code.left`, and a stderr line. A code part that moved nothing adds
  neither, so an agent cannot loop on a run that gets nowhere; a run whose issues and READMEs spent the whole budget
  first relies on the tracker's or the documents' own `next`, a case no test covers yet.
- **A renamed or moved repository is a refused one.** Repositories are read by name, and GitHub answers a renamed
  one with a 301. cli-core sends GitHub's headers with `redirect: "manual"`, so the redirect is not followed:
  `githubFailure` reads any 3xx as `not_found` ("it moved"; a moved repository needs `repos add` with its new name),
  which the tracker, the code sync and the READMEs name as a gap for that repository while the others sync. `repos
  add` of the old name says the same. GitHub's answer carries no new name, and cli-core's `failure` hook gets no
  `Location` header, so gthb cannot follow a rename itself.
- **The tracker source is hand-written** (`src/github/source.ts`), not built from a manifest as linear's is: the
  manifest source has no scoped mode, one container per repository
  ([cli-core#3587](https://github.com/WireCatLabs/cli-core/issues/3587)). The REST helpers it shares with the code
  source and the README source (`Link` paging, round start, page tokens, the ETag fetch) are gthb's own until
  cli-base has them ([cli-base#784](https://github.com/WireCatLabs/cli-base/issues/784)).
- **The tracker parity group** (`config/parity-groups.json`) holds gthb to linear-cli's commands and entities. Its one
  declared difference is `sync`'s answer, which carries the code report as `documents.code` (cli-core#3586).
- **`repos list` and `milestones list`** (cli-core's `addTrackerCommands({ words })`): `repos list` is gthb's own, the
  chosen repositories from this computer, so the tracker mounts no list for its teams.
- **Each repository is a tracker container** (`traits.scoped`, `scopes()`): issues, comments, labels, milestones and
  states have a cursor and an id pass per repository. `repos remove` takes a repository out of scope: its issues stay,
  marked `out_of_scope_at`, and leave lists and search until `repos add` chooses it again. A repository GitHub refuses
  (403, 404) is named in `scopes.refused` and its pass marks nothing deleted. `issues show` still answers an
  out-of-scope issue but does not print the mark (cli-core's show has no such field yet).
- **Desktop signs in through the app only.** The manifest's one method is `app`, with `--timeout 15m` so the code's
  15 minutes fit (the headless default is 5). The token method waits for an `owner` field in the manifest
  (cli-base#828, then a Desktop release), since its sign-in needs `--owner`; with the app on several owners, Desktop
  cannot name one yet either.
- **`docs/dev/API_COVERAGE.md` lists every generated read**, those `limits` leaves out too: the coverage page is
  written before `limits` applies (`api show` names why each is left out).
- **READMEs are documents** through cli-core's `documentLibrary` with `sourceFolders`: `repos add` makes the
  repository a folder (`repo-<id>`) and `repos remove` drops it, so no `folders` group is mounted: `repos list`
  lists them (cli-core#3624, gthb#35). The README
  keeps one id per repository (`readme-<id>`) across renames and branch changes; its version is the blob sha, the ref
  and the path, so a rename or a new default branch reads it again. The tracker's `sync` runs the documents sync as
  its second part. The listing read of the README goes with the last answer's ETag (sha, path and ref kept, never the
  text or a download link), so an unchanged README costs no rate limit; the text is read once, after a change. A README over 1 MB, which
  GitHub answers without text, is kept by name with `notRead`. The api group leaves `readme` out: its text reaches only the store.
- **`status` is cli-core's documents status**, as in linear-cli: the README sync's last run, documents and pending
  work, and the tracker's rounds under `tracker` (`documentLibrary({ tracker: true })`), so one status answers for the
  one `sync`. The tracker's gaps are in `sync`'s `meta.issues`, the chosen repositories in `repos list`, the sign-in in
  `session status`. The code part is under `code` (`documentLibrary({ code: { changes: "pull requests", revisions:
  "commits" } })`, cli-core's `codeStatus`): per repository the pull requests held against GitHub's count, the
  commits held, the reads queued and `state`, read from the store alone, so it moves while a sync runs.
- **A long code sync says what is left** (owner, 2026-12-06: a first sync of WireCatLabs/cli-template, 260 pull
  requests and 245 commits, printed only `sync: 29 saved so far, still reading` for about 5 minutes). While a
  repository's first round or its history is not done, the count request of `first-sync.ts` also counts the default
  branch's commits from cli-core's floor (`history(since: codeHistoryFrom(...))`, same request), saves the pull
  request count with `saveCodeTotals` for `status`, and makes a `CodePlan`. A copy with both done sends no such
  request, so an unchanged sync stays at one request. `src/commands/code-progress.ts` counts every request and each
  distinct commit in the window a walk returns (every head's walk returns the default branch below it again; a
  resumed first round starts from the commits already held), counts the store at most every 2 s, and hands cli-core's
  ten-second text line its own words (`syncReading`): pull requests held of the count, commits walked of the count,
  reads queued and the time left. The time is the pull request pages left plus the reads queued and the walks the
  pull requests left will queue, one per four as measured below (or the commit pages not walked, when more), at this
  run's seconds per request and never faster than the pace. A first copy of 100 or more pull requests and commits
  that no estimate line or question already sized says once at the start why it is long (`syncNote`). Text only:
  `--json` keeps stderr to machine lines. The later backfill runs (30 more days each, down to 90) get no plan and no
  line: they are short.
- **Where a first sync's time goes** (measured 2026-12-06). On WireCatLabs/cli-template (squash merges) all 150
  default-branch commits of the 30-day window are merge commits of synced pull requests, so their file lists cost no
  request (cli-core's `dropCoveredFiles`); its pull requests' parts all fit their GraphQL page (no pull request over
  100 files or commits, none over 50 comments), and a page took 2.0 to 2.7 s. A strict-fake repository shaped like it
  (240 squash-merged pull requests, 2 commits each) took 94 code requests: 61 history walks, 12 file lists, 11 GraphQL
  pages. The walks dominate: a squash-merged pull request's commits stay off the default branch, and each walk down
  from them is a request. Reading file lists later would save little there, so they are read as before.
- **`issues context` is built from the copy** (plan 6.3): the card, the newest 20 comments, milestone, labels and
  assignee, `missing` for what the copy does not link to the issue (closing pull requests, the timeline, commits
  that name it, reactions) and `truncated` for what it cut. No request, no model call. The card keeps `issues
  show`'s field names, and the issue is found by id, key or `tracker:` ref through cli-core's `trackerIssueNamed`,
  as `issues show` finds it. GitHub's ids are the same for every account, so a ref another profile printed names the
  same issue here. The command is gthb's, inside cli-core's
  `issues` group, until cli-core owns it ([cli-core#3588](https://github.com/WireCatLabs/cli-core/issues/3588)).
- **`repos show`** answers Q15 from what `repos add` and the last sync saved: description, topics, default branch, homepage, language, visibility, the README's path, ref and sha. The latest
  release is `missing`: sync copies releases into the code store, and `repos show` does not read them yet.
- **READMEs are stored in full** (owner, 2026-12-01: READMEs are required). Text people write is kept, as plan section
  1 says; only code stays out: file contents, diffs (`patch`, `diff_hunk`), a check run's report text and annotations.
  The design answer "keep only metadata" is read as "keep no code".
- **No `repos add --clone`.** It kept a path nothing read; it was dropped before the first release.
  The code slice reads GitHub, not a local clone.
- **No test stops a sync and resumes it through the CLI.** The source's resume is tested through
  `trackerSourceContract`.
- **Users come from each repository's assignees only.** An issue's and a comment's author is kept as GitHub's user
  id (`null` when GitHub's answer names no user). An author who is not assignable has no user row, so the copy
  knows the author by id only, with no login or name. cli-core reads users before issues and a tracker page cannot
  name the users it references, so collecting authors would read every issue and comment list twice. A cli-core
  change, not a gthb one.
- **A pull request's comment is told apart by its `html_url` (`/pull/`)**, as GitHub's issue comment answers link to
  the pull request page. Not yet checked against a live answer: `bin/live` does not read comments.
- **The tracker cursor is a time, not a position.** Each repository keeps its own cursor (`tracker:<kind>@<id>`), the
  round's start from GitHub's `Date` header; the next round reads from it less 5 minutes. A page token names the
  repository by id, so a repository removed between two pages restarts the walk instead of reading the wrong one. A
  repository GitHub refuses returns the cursor it was given, so its history is read again once it is back. One call
  is one request: the engine counts the budget per call.
- **The token needs read access to sync**: Metadata, Contents (for READMEs, commits and refs), Issues, Pull requests
  and Actions on the chosen repositories; the writes need Issues and Pull requests: Read and write, which the token
  guide asks for. WireCat App asks for the same five, with Issues and Pull requests read and write. The sync needs no organisation permission. The api group can read
  whatever else the token allows, so an organisation permission given to the token widens what `api` shows; the
  group leaves out private registries, whose settings name registry hosts and users.
- **Summaries and a read-only `api graphql`** (gthb#32; owner chose all four summaries and `api graphql`,
  2026-12-06). A live review answered "which branches are unmerged and stale", "were there force pushes", "what did
  this person do this month" and "repository metrics" correctly, but with 10 to 62 REST calls where `gh` used 1 to 6.
  - `repos branches`, `repos stats` and `people activity` are one GraphQL request each (a later page only past 100
    rows of a list, at most 10 pages); `repos force-pushes` is the activity list and one GraphQL request that reads
    back both heads' last 100 commits, where REST takes a compare per push. All are live: cli-core's code store keeps
    refs, pull requests and reviews, but offers lookups by id only, no list by time or by ref, so an answer from the
    local copy waits for that read in cli-core.
  - Each answer names its repository or owner and its window (`since`, `meta.window`), and lists under `missing` what
    a page cap left out, with `meta.complete: false` and `truncated: true`; the commands declare `partial`, so that
    exits 0. Merged means the default branch has all of the branch's commits, or a pull request from it into the
    default branch merged after its last commit (a squash merge leaves the commits "ahead"); with neither known it is
    `null`. A force push's dropped commits are found by following parents from the old head to what the new one has;
    where the last 100 commits of each do not reach that point it gets `dropped_count: null`, not a guess. Commits in `people activity` are GitHub's contribution count: default-branch commits, over at most a
    year, GitHub's limit; `not_visible.private_contributions` is what the sign-in cannot see.
  - The summaries take any `owner/name`, as the `api` group does: they read live and keep nothing, so the one owner
    rule of the store does not apply. `people activity` reads the profile's owner's repositories (`user:<owner>`).
  - `api graphql` (`src/github/graphql-document.ts`) reads the document before sending: a `mutation` or
    `subscription` is refused, as is any field that serves code, a diff or a credential (`CODE_FIELDS`: `object`,
    `text`, `diffHunk`, `patch`, `tempCloneToken`, `payload`, `gist`, `gists`, `annotations`, `summary`,
    `codeowners`, as the REST group's `limits` leave those out, and the repository's own files through
    `contributingGuidelines`, `codeOfConduct`, `pullRequestTemplates` and `issueTemplates`), a fragment on `Mutation`,
    and a query over 10,000 nodes by GitHub's count, a variable left out counted as a page of 100. The tokenizer
    reads a block string as the GraphQL spec does (only `\"""` escapes), so a write cannot hide in what gthb reads as a
    string and GitHub as code. A block list can miss a field GitHub adds; an allow list is the stronger form, left for
    when the schema is generated here. It goes through the `api` group's fetch (hosts, pace, retry on a secondary limit), sends the token only in
    the header, and records `graphql/<name>` in the run without the query. GitHub's error messages are not repeated:
    the error keeps `type`, the path, the line and column, and the schema's names. Its permission key is
    `api.graphql`, under `api`.
  - Names: `repos stats` is the `stats` view; `branches`, `force-pushes`, `activity`, `graphql`, `--unmerged` and
    `--variables` are not in cli-base's vocabulary yet and have overrides in `lint/overrides.json` until it has them.
- **Projects v2: organizations only, mostly REST** (G-W4, 2026-12-08). `src/github/projects.ts` syncs each owning
  organization's projects, fields and items as the tracker kinds `project`, `field` and `item` (cli-core 3.17.3), each
  project's fields and items swept by its own scope. GitHub's REST API now has project writes (add, update, delete an
  item), so the plan's "GraphQL only" is out of date; archive alone is GraphQL (`archiveProjectV2Item`, in
  `src/github/project-writer.ts`). Fine-grained tokens and GitHub Apps reach no personal account's projects: the
  [permissions page](https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens)
  lists project paths under the organization permission Projects only, and REST `/users/{user}/projectsV2` answered
  403 for both sign-ins on 2026-12-08. GraphQL hides what it cannot read (`totalCount` 0 or null nodes), so the sync
  reads REST and says why a project is missing. Archived items are read apart with `q=is:archived` (one more request
  a project), so `rows list archived:true` shows those archived on GitHub too. A run whose request budget ends keeps
  its place in the store (`github:projects-pass`), and the next sync goes on from it; what GitHub stopped listing is
  marked deleted only at the end of each list. The projects list and fields ride the
  ETag cache; items do not, being many and often changed. A repository record kept before the owner was kept is asked
  for in full (`Keeper.holds`), and an owner whose type is unknown is skipped, never swept as a person.
  The commands call an item a row (`projects rows`, keys `projects.rows.*`): `items` is not in cli-base's vocabulary
  (WC-CMD-2), and `rows` is its word for a record with typed values, as notion's database rows.

## Open questions for the owner
