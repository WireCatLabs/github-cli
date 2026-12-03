import type { RepoDetails } from "./wire.js"

/** A repository the owner chose to sync, as GitHub named it when it was added. */
export interface ChosenRepo {
  /** GitHub's own id: it stays when the repository is renamed or moved. */
  id: number
  /** `owner/name`. */
  name: string
  owner: string
  /** What GitHub said of it at `repos add` or the last sync, for `repos show`. */
  details?: RepoDetails
}
