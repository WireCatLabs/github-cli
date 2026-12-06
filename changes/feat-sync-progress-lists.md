### Added

- **A long sync says what it reads and how much is left.** A large first sync of a repository says once at the start
  why it takes minutes (gthb sends at most 60 requests a minute), and the line every 10 seconds now reads
  `code octo-org/app: pull requests 150/260, commits 40/150, 85 reads queued, about 3 min left` instead of
  `sync: 29 saved so far, still reading`. Before, the line could also say `27 of 1 saved`.
- **`status` shows the code part of the sync, while it runs and after it.** Under `code`, each repository has its pull
  requests held of GitHub's count, its commits and the reads still queued, with a `line` and a `state`.
