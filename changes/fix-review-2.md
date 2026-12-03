### Fixed

- **`sync` sends one request per step.** A step that read users across several repositories could send many requests
  in one call, past the run's budget. Each call now reads one page and hands over to the next repository.
- **A repository GitHub refuses keeps its place.** Its issues and comments are read again from where they stopped once
  GitHub shows it again, instead of from the time of the refused round.
- **GitHub's secondary rate limit is waited out.** A 403 answer with `retry-after` is retried after the wait, as a 429
  is, in `sync` and in the `api` group.
- **Clearer errors.** A moved or renamed repository answers with reason `repo.moved`, a repository GitHub blocked
  (410, 451) with `repo.unavailable`, a rate limit with `github.rate-limited`, and a repository list file that cannot
  be read with `config.unreadable`.
- **Text cut to fit stays whole.** A README or a comment cut at its limit no longer splits an emoji or another
  character made of two code units.
- **The sign-in screen names what `sync` keeps of commits**: the names and e-mail addresses of authors and committers,
  and the paths of the files each commit changed.
