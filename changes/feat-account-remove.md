### Added

- **`gthb <profile> account remove`.** Removes a profile from this computer: its WireCat App sign-in or token from the
  keyring, its section of the config file, its request cache and the files cli-core keeps for it. Say what happens to
  what it copied: `--keep-data` leaves the issues and pull requests searchable and keeps the chosen repositories,
  `--delete-data` deletes them all. `--dry-run` lists what would go and changes nothing. GitHub keeps the sign-in
  itself; revoke it as `session end` says. WireCat Desktop uses this command to remove an account (WC-ACCT-14).
