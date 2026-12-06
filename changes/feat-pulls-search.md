### Added

- `pulls search <words>` finds the synced pull requests, their reviews, conversation and line comments, and
  releases by their words, offline, and `pulls show <owner/name#n | ref>` opens one with its reviews and comments
  (no diff). Before, no local search found a pull request, and on a repository without issues the copy answered
  nothing. With a `wcat` built on cli-core 3.15.0 or newer, `wcat search all` finds them too
  ([#17](https://github.com/WireCatLabs/github-cli/issues/17)).

### Changed

- cli-core 3.15.0.
