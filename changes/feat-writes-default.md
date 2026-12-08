### Added

- **Writes to issues and pull requests work out of the box.** `issues create`, `issues update`,
  `issues comments create`, `pulls comments create`, `pulls comments reply` and `pulls update` are `allow` without a
  `config set`. This also holds for a profile you already have that never set these keys, and for an agent already
  connected over MCP: it can now comment, label, close and reopen. Each key, or a group such as `pulls`, can still be
  set to `ask` or `deny`, and a level you saved stays as it is. Assigning someone other than you to an issue stays
  `deny` until you allow it. `--dry-run` still sends nothing.
- **Two switches stop writes.** `gthb config set writes off` stops every `gthb` write and
  `gthb config set writes.all off` every WireCat tool's; a refused write ends with the line that turns it back on,
  which only you run, at a terminal or in WireCat Desktop. `GTHB_READ_ONLY` still stops every write too.
- **`session status` says whether you can write.** It shows `writes` (on or off, with the line to turn it on),
  and with `--check`, for the WireCat App sign-in, `can_write` from the permissions the installation was given, with
  the page to grant them when it cannot. GitHub does not show a token's permissions, so a token's `can_write` is
  unknown and `grant_write_at` names the token page. `doctor --online` reports the same.
- The token guide asks for Issues and Pull requests: Read and write, and a write GitHub refuses with 403 names where
  on GitHub to grant it.
- gthb runs on cli-core 3.17.0 and cli-base 3.3.0; their changes are in
  [cli-core's changelog](https://github.com/WireCatLabs/cli-core/blob/main/CHANGELOG.md).
