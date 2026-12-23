#!/usr/bin/env bash
# version.sh <app> <bump>: in the checked-out source (current folder), writes the next version, the notes ($RUNNER_TEMP/notes.md)
# and TechPOS's update history. Every job runs it on the same commit, so no source change travels in a public artifact.
# GH_TOKEN reads the private releases (update history).
set -euo pipefail
app="$1"; bump="$2"
node .github/scripts/release.mjs bump "$app" "$bump" | tr -d '\r' > "$RUNNER_TEMP/version.txt"
cat "$RUNNER_TEMP/version.txt"
version="$(sed -n 's/^version=//p' "$RUNNER_TEMP/version.txt")"
GITHUB_REPOSITORY="$SOURCE_REPO" node .github/scripts/release.mjs changelog "$app" "$version" > "$RUNNER_TEMP/notes.md"
if [ "$app" = pme-local ]; then
  gh api "repos/$SOURCE_REPO/releases?per_page=100" --paginate --jq '.[]' > "$RUNNER_TEMP/releases.ndjson"
  node .github/scripts/release.mjs history "$app" "$version" "$RUNNER_TEMP/notes.md" "$RUNNER_TEMP/releases.ndjson"
fi
