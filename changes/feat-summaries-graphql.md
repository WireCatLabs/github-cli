### Added

- **Four summaries answer common repository questions live, in one or two requests each**
  ([#32](https://github.com/WireCatLabs/github-cli/issues/32)). Before, each took one REST call per branch, push or
  pull request: 10 to 62 calls where `gh` used 1 to 6.
  - `repos branches <owner/name>`: each branch with its last commit, how far it is ahead of and behind the default
    branch, and whether its work landed, a squash merge included. `--unmerged` and `--before-time 90d` keep the stale
    ones.
  - `repos force-pushes <owner/name>`: each force push since `--since` and the commits it dropped.
  - `repos stats <owner/name>`: open pull request age, time to first review and to merge, reviews per person, issue
    close time, the check failure rate on the default branch and the gaps between releases, as medians and 90th
    percentiles.
  - `people activity <login>`: the pull requests a person opened, merged and reviewed, the issues they opened and
    their commits in the profile owner's repositories, with what the sign-in cannot see.
- **`api graphql '<query>'` sends one read-only GraphQL query.** It refuses a mutation or a subscription, any field
  that serves code, a diff or a credential, and a query over 10,000 nodes, before anything is sent. Its permission key
  is `api.graphql`.
