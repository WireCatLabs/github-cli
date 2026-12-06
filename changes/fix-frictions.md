### Fixed

- **GitHub's 422 says why.** A refused `api` call named only the status. It now names the field GitHub refused and
  its code word (`q invalid`), and a search of issues without `is:issue` or `is:pr`, which GitHub refuses for an
  app's or a fine-grained token's sign-in, says to add one and search twice for both. GitHub's own message is not
  repeated, as it can quote what was sent ([#21](https://github.com/WireCatLabs/github-cli/issues/21),
  [#39](https://github.com/WireCatLabs/github-cli/issues/39)).
- **`api … --all` reads from the first page without `--page 1`.** GitHub numbers its pages from 1, and gthb now
  says so to the shared `api` group ([#39](https://github.com/WireCatLabs/github-cli/issues/39)).
- **`requests_per_minute` paces gthb.** The setting (`gthb work config set requests_per_minute 120`, or
  `GTHB_REQUESTS_PER_MINUTE`) was accepted and ignored: gthb always sent at most 60 requests a minute. `0` sends
  without a pace. The sync's progress line and time left use the same pace
  ([#35](https://github.com/WireCatLabs/github-cli/issues/35)).
- **`sync --json` answers the code part in snake_case** (`backfill_done`, `given_up`), as the rest of the answer
  ([#34](https://github.com/WireCatLabs/github-cli/issues/34)).
- **`issues context` and `repos show` say when the copy was read** (`meta.as_of`, `meta.stale`; for `repos show`,
  when that repository's details were last read), as `issues show` does, and their `run_id` is one `runs show` finds; so is that of `repos list` and `repos remove`
  ([#34](https://github.com/WireCatLabs/github-cli/issues/34)).
- **The skill says when an agent may choose repositories:** only those the owner named. `repos add` works over MCP
  too ([#35](https://github.com/WireCatLabs/github-cli/issues/35)).
