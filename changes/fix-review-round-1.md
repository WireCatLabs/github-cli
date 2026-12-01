### Fixed

- A renamed or moved repository is a gap, not a failed run: `sync` names it as moved, with `repos add` and the new name
  as the fix, in the tracker's, the code sync's and the READMEs' gaps, and the other repositories still sync. `repos
  add` of the old name says the same.
- A never-signed-in profile answers `not_found` with reason `profile.unknown`, as linear-cli does, instead of an
  authentication failure.
- `issues context` keeps `issues show`'s field names on its card and finds an issue by id, key or `tracker:` ref; a ref
  to another account, kind or provider is refused as `issues show` refuses it.
- The code sync's existence check no longer hides a failure other than a spent budget, and a README GitHub refuses
  (403, a moved repository) is named as refused, not as missing.
- A repository `repos add` chooses is also a README folder at once, and `repos remove` drops both together.
- gthb's own error reasons are registered, so an error's `reason` reaches the caller.

### Security

- gthb takes only a fine-grained personal access token (`github_pat_`): `session start` and every request refuse a
  classic or OAuth one, also one in `GTHB_TOKEN`, before anything is sent. Those can write to every repository the user
  can.
- The `api` group also removes a repository's `temp_clone_token` (a Git credential), a check run's `output.summary`
  and any `payload`.
- The description, the skill and the docs now say what `sync` keeps of people: authors of issues, comments, pull
  requests and reviews, and the names and e-mail addresses in commits.
