### Changed — may break callers

- **Rename `GTHB_*` to `WCGTHB_*`.** From this release gthb reads only the `WCGTHB_` names (`WCGTHB_PROFILE`,
  `WCGTHB_TOKEN`, `WCGTHB_TOKEN_OWNER`, `WCGTHB_GITHUB_CLIENT_ID`, `WCGTHB_READ_ONLY`, `WCGTHB_CONFIG_DIR`,
  `WCGTHB_REQUESTS_PER_MINUTE`, `WCGTHB_NO_UPDATE_CHECK`, …); the old `GTHB_*` names do nothing. Rename them in your
  shell profile, scripts, CI jobs, cron jobs and systemd units, and restart a running `mcp serve` or
  `mcp server start`.
- **Built on @wirecat/cli-core 3.19.0 (was 3.17.5) and @wirecat/cli-base 3.4.0.** `readonly` now stops only a
  change at GitHub: `repos remove`, which changes only the local copy, runs at `readonly` and through the MCP read
  tool. The terminal checks a profile's permission levels before every command, as MCP does.
