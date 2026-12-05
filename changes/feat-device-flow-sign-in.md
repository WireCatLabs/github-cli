### Added

- **`session start` signs in through WireCat App with a code on GitHub's page**, as `gh auth login` does
  ([#38](https://github.com/WireCatLabs/github-cli/issues/38)). Install the app on your account or organization at
  <https://github.com/apps/wirecat-app/installations/new> and pick its repositories, run `session start`, and enter
  the code it shows at <https://github.com/login/device>. No token to make by hand, and `--owner` is needed only when
  the app is installed on several owners. The sign-in lasts 8 hours and renews itself for up to 6 months.
- **`session status --check` says how the profile signed in** (`method`: `app` or `token`), the owner it reads, how
  many repositories the app reads there, and when the sign-in ends (`refresh_expires_at`).
- **A clear refusal when the app cannot read something.** `github.app-not-installed` carries the install link,
  `github.owner-choice` lists the owners to choose from, and `repos add` answers `github.repo-not-granted` with the
  page that gives the app the repository.
- **WireCat Desktop signs gthb in through the app.** It shows the code and opens GitHub's page; no `--owner` field is
  needed when the app is on one owner.
- `doctor` reports the GitHub App a sign-in uses (`oauth_client`). `GTHB_GITHUB_CLIENT_ID` or `--client-id` choose
  your own GitHub App instead of WireCat App.

### Changed — may break callers

- **A fine-grained token now signs in with `session start token --owner <name>`.** `session start --owner <name>`
  with a token on stdin starts the app's sign-in instead. Scripts that pipe a token in add the word `token`.
  `GTHB_TOKEN` with `GTHB_TOKEN_OWNER` works as before, and so does a profile already signed in with a token.
- **`session end` answers `ended: true` or `false`, and the places it removed in `removed`.** It answered the list of
  places in `ended` before. It also forgets both kinds of sign-in, and names the page that revokes the app.
- **`session list` and `session status` add `method`.** Signing a profile in one way forgets the other way's sign-in
  on this computer.
- **The token's guide asks for five read-only permissions**: Metadata, Contents, Issues, Pull requests and Actions,
  the same as WireCat App reads. A token made with four still works for `sync`; Actions is for the `api` group.
