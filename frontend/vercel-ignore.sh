#!/usr/bin/env bash
set -euo pipefail

# Vercel skips a build only when this script exits 0. Build on an unknown diff.
base=${VERCEL_GIT_PREVIOUS_SHA:-}
head=${VERCEL_GIT_COMMIT_SHA:-}
if [[ -z "$base" || -z "$head" || "$base" == "$head" ]]; then
  exit 1
fi

root=$(git rev-parse --show-toplevel) || exit 1
cd "$root" || exit 1
changes=$(bash .github/scripts/changed-paths.sh "$base" "$head") || exit 1
grep -qx 'vercel=false' <<< "$changes"
