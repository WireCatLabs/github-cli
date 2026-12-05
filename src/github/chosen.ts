import type { RepoDetails } from "./wire.js"

/** A repository the owner chose to sync, as GitHub named it when it was added. */
export interface ChosenRepo {
  /** GitHub's own id: it stays when the repository is renamed or moved. */
  id: number
  name: string
  owner: string
  /** What GitHub said of it at `repos add` or the last sync, for `repos show`. */
  details?: RepoDetails
  /**
   * Which pull requests its first code sync reads, as the owner answered before it (gthb#18): `all`, or `recent`, those
   * updated in the last 90 days; `widen` is `recent` that `repos add --pull-requests all` turned into `all`, until the round
   * starts over. Absent: no first sync asked, which reads them all.
   */
  pulls?: PullsChoice
}

export type PullsChoice = "all" | "recent" | "widen"
