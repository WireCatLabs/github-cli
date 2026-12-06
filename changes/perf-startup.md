### Fixed

- **The package is less than half its size.** It shipped all of `dist`, though the `gthb` bin runs only
  `dist/bin` and `dist/bundle`: the unbundled files and the generated API description beside the bundle were 11 MB
  that no command loads. Unpacked 20.3 MB becomes 9.0 MB, the download 1.5 MB becomes 0.7 MB
  ([#36](https://github.com/WireCatLabs/github-cli/issues/36)). `dist/program.js` still ships: `upgrade` finds the
  installed package from its path.
