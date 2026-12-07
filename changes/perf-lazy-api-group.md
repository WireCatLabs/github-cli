### Fixed

- **gthb's own commands start faster.** The `api` group's 598 commands are built only for a command line that names
  `api`, and for help, `commands`, completion and MCP. `doctor`, `status` and `repos branches` use 0.15 to 0.19 s less
  CPU and about 20 MB less memory; a live `api graphql` call 0.11 s less. A profile's `api.*` permission keys still
  apply as before, and no longer depend on the group being built
  ([cli-core#3734](https://github.com/WireCatLabs/cli-core/issues/3734)).
- gthb runs on cli-core 3.16.3; its changes are in
  [cli-core's changelog](https://github.com/WireCatLabs/cli-core/blob/main/CHANGELOG.md).
