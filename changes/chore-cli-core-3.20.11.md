### Fixed

- **The people of your issues and pull requests are people.** Each GitHub user becomes a person in WireCat with the
  issues they opened, were assigned or commented on, and the pull requests they wrote, merged, reviewed or commented
  on. A user with a public e-mail address joins the person who already has it. A user nobody else knows stays a
  stranger, out of `people list` and the person results of `search all`. The user the sync signs in as is linked to
  you (cli-core 3.20.11).
- **cli-core 3.20.11** (from 3.20.4): contacts never list the owner as a contact of their own, and the shared store
  moves to version 93, so every other WireCat CLI that opens it needs a version that speaks it (`<cli> upgrade`).
