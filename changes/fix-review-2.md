### Fixed

- **`sync` sends one request per step.** A step that read across several repositories sent a request for each in one
  step, and when the run's budget ran out the rows it had already read were dropped. Each step now reads one page and
  hands over to the next repository.
- **A repository GitHub refuses is named by its id** in the sync's gaps, as `scopes.refused` names it, and keeps its
  cursor, so it is read from where it stopped once GitHub shows it again.
- **GitHub's secondary rate limit is waited out.** A 403 answer with `retry-after` is retried after the wait, as a 429
  is, in `sync` and in the `api` group.
- **Clearer errors.** A moved or renamed repository answers with reason `repo.moved`, a repository GitHub blocked
  (410, 451) with `repo.unavailable`, a rate limit with `github.rate-limited`, and a repository list file that cannot
  be read with `config.unreadable`.
- **Text cut to fit stays whole.** A README or a comment cut at its limit no longer splits an emoji or another
  character made of two code units.
- **The sign-in screen names what `sync` keeps of commits**: the names and e-mail addresses of authors and committers,
  and the paths of the files each commit changed.
