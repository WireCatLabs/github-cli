### Added

- **Organization projects in the local copy.** `sync` also copies the projects (GitHub Projects) of each organization
  whose repositories you chose: their fields, with the options of a single-select or iteration field, and their rows
  (GitHub calls them items) with each field's value. `gthb <profile> projects fields list <project>` and
  `gthb <profile> projects rows list <project>` read them offline; a project is its id (`octo-org/5`) or its title.
  `archived:true` lists the archived rows, `type:single_select` one kind of field.
- **Project writes.** `projects rows add <project> <issue>` puts an issue or pull request into a project,
  `projects rows update <row> --field Status=Done` sets a text, number, date, single-select or iteration field
  (`--field Due=` clears it; repeat `--field` for more), `projects rows archive` archives a row and
  `projects rows remove` takes it out. Add, update and archive are `allow` by default; remove is `ask`. Each key under
  `projects.rows` can be set to `ask` or `deny`, the `writes off` switches stop them too, and `--dry-run` sends
  nothing.
- **A project GitHub hides says why.** The WireCat App and fine-grained tokens reach organization projects only, so a
  personal account's projects are not copied, and the sync says so. An organization that has not granted Projects
  makes the sync incomplete with a gap that names where to grant it.
