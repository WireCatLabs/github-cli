### Fixed

- **The author of an issue or a comment is a user of the copy, assigned or not.** GitHub lists only assignees as a
  repository's users, so an author never assigned had an id and no name: `creator_name` and `author_name` were empty,
  and search could not say who wrote it. `sync` now keeps the authors of every issue and comment it reads, and
  `issues create`, `issues update` and `issues comments create` keep the author GitHub names in its answer.
