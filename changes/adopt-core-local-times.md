### Fixed

- **Times show in your own time zone.** With cli-core 3.9.0, text output prints times in the computer's zone with the
  offset (`2026-06-10 14:33 +02:00`) and days as `2026-06-10`. `--json` keeps the UTC fields and adds a `<field>_local`
  beside each one, plus `meta.timezone`.
- **Shorter help and skill references.** cli-core 3.9.0 gives a shorter first `--help` screen. cli-base 3.2.1 splits
  the large `api` skill references into numbered parts (`api-repos-1.md` and on), so an agent loads a smaller file.
