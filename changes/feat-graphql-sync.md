### Changed

- `sync` reads pull requests 25 to a request through GitHub's GraphQL API, with their files, commits, reviews and
  comments in the same request. Before, every pull request cost five REST requests and every commit one more, and
  the first sync of a repository with 100 pull requests ran for hours
  ([#18](https://github.com/WireCatLabs/github-cli/issues/18)). A part longer than one GraphQL page, and a page GitHub
  fails to answer in time, still comes through REST.
- A commit's file list is read only for commits that no synced pull request holds or merged as. A pull request's
  files already cover its commits, and GitHub charges one request per commit.
- A text `sync` that runs longer than 10 seconds says how much it has saved every 10 seconds.
