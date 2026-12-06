### Added

- **WireCat Desktop signs gthb in both ways, with the owner.** The Desktop manifest names the WireCat App sign-in as a
  device-code sign-in that takes `--owner` when you give one, and lists the fine-grained token sign-in again
  (`session start token`), with the owner Desktop asks for beside the token. Needs WireCat Desktop newer than 0.12.13.
