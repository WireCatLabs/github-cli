#!/usr/bin/env bash
# The release's live check against the real service (WC-TEST-18, WC-REL-17). The owner runs bin/live, which prints
# the `# Needs:` lines below, passes the token on stdin and records the pass. Every folder is a temporary one and the
# keyring is out of reach, so nothing touches the owner's store, keyring or settings.
#   scripts/live.sh < token-file
# Needs: a fine-grained read-only GitHub token for a test account, never one that matters
# Needs: GTHB_LIVE_REPO set to owner/name, a repository that token reads, with at least one issue
set -euo pipefail
root=$(cd -- "$(dirname -- "$0")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

export GTHB_CONFIG_DIR="$work/config" GTHB_STATE_DIR="$work/state" GTHB_CACHE_DIR="$work/cache"
export MESSAGING_STORE="$work/wirecat.db"
export DBUS_SESSION_BUS_ADDRESS="disabled:"
unset GTHB_TOKEN
repo=${GTHB_LIVE_REPO:?set GTHB_LIVE_REPO to the owner/name of a repository the test token reads}
cli=(node "$root/dist/bin/gthb.js")

pnpm --dir "$root" -s build >/dev/null
# Set after the build, which needs the owner's pnpm store: a CLI that moves its folders on start must not see the
# owner's home.
export HOME="$work/home" XDG_CONFIG_HOME="$work/xdg/config" XDG_DATA_HOME="$work/xdg/data"
export XDG_STATE_HOME="$work/xdg/state" XDG_CACHE_HOME="$work/xdg/cache"
mkdir -p "$HOME"

"${cli[@]}" --wcat-describe | node -e '
  const answer = JSON.parse(require("fs").readFileSync(0, "utf8"))
  if (answer.wcat_describe !== 2 || !/^[0-9a-f]{64}$/.test(answer.manifest_sha256)) throw new Error("not format 2")'

"${cli[@]}" live session start token --owner "${repo%%/*}" --credential-storage file --json >/dev/null
trap '"${cli[@]}" live session end --json >/dev/null 2>&1 || true; rm -rf "$work"' EXIT

"${cli[@]}" live repos add "$repo" --json >/dev/null
"${cli[@]}" live sync --json >"$work/sync.json"
# A second sync with nothing new asks with the ETags the first one kept: GitHub, not the fake, must answer 304 (gthb#33).
"${cli[@]}" live sync --json >"$work/again.json"
"${cli[@]}" live issues list --json >"$work/list.json"
node -e '
  for (const file of [process.argv[1], process.argv[3]]) {
    const sync = JSON.parse(require("fs").readFileSync(file, "utf8"))
    const failed = sync.item.synced.filter((kind) => kind.error)
    if (failed.length) throw new Error(`kinds failed: ${JSON.stringify(failed).slice(0, 300)}`)
  }
  const list = JSON.parse(require("fs").readFileSync(process.argv[2], "utf8"))
  if (!Array.isArray(list.items) || list.items.length === 0) throw new Error(`no issues: ${JSON.stringify(list).slice(0, 200)}`)' \
  "$work/sync.json" "$work/list.json" "$work/again.json"
# Writes are off by default: a comment is refused by the profile's level before any request. With the key at `ask`,
# a --dry-run resolves the issue against the real copy and still sends nothing; no step here writes to GitHub.
issue=$(node -e 'const list = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")); console.log(list.items[0].key)' "$work/list.json")
if "${cli[@]}" live issues comments create "$issue" --text "gthb live check" --yes --json >/dev/null 2>"$work/refused.json"; then
  echo "a write went through at the built-in levels" >&2
  exit 1
fi
grep -q '"permission_error"' "$work/refused.json" || { cat "$work/refused.json" >&2; exit 1; }
"${cli[@]}" live config set permissions.issues.comments.create ask --json >/dev/null
"${cli[@]}" live issues comments create "$issue" --text "gthb live check" --dry-run --json >/dev/null
"${cli[@]}" live status --json >/dev/null
"${cli[@]}" live doctor --json >/dev/null

"${cli[@]}" live session end --json >/dev/null
echo "live check passed: describe format 2, sign-in, repos add, sync twice, issues list, a write refused by default" \
  "and its dry run, status, doctor, sign-out"
