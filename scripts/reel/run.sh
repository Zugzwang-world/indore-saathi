#!/bin/bash
# The reel, end to end (B9 LANDING, B10 REEL): film chapters 2 to 6 from a deployed site twice, as a desktop (16:9) and
# from the phone layout (4:5), then cut, stitch and narrate both into web/public/reel/ (reel.mp4, reel-portrait.mp4,
# poster.jpg, poster-portrait.jpg, stills/ and stills/portrait/, the voices, reel.json). bash 3.2 (macOS).
#
#   scripts/reel/run.sh https://indore-saathi-git-story-hrizzup.vercel.app     # a protected preview (OIDC via the Vercel CLI)
#   scripts/reel/run.sh https://indore-saathi.vercel.app                       # production
#   scripts/reel/run.sh URL --no-video                                         # stills and voices only: the montage
#   REEL_RECORD='--mock' scripts/reel/run.sh URL                               # film on the fixtures (?mock=1), no spend: tests only
#
# Each take runs one "Do it all for me" live in a fresh sandbox room (about 0.2 USD of the preview's Anthropic budget,
# so about 0.4 USD for both cuts); the narration's lines are voiced once each through the TTS ledger and cached under
# the main checkout's out/reel/voice/. A portrait take that fails leaves the landscape cut alone: the player then shows
# the whole landscape frame on a phone.
#
# No home paths: everything resolves from this script's place in the repo. The Vercel-linked folder (where
# `vercel env run` gives the OIDC token for a protected preview) is the repo root when it has .vercel/project.json,
# else the main checkout (the first entry of `git worktree list`).
set -euo pipefail
URL="${1:?usage: scripts/reel/run.sh URL [make.mjs flags]}"
shift || true
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
if [ -f "$REPO/.vercel/project.json" ]; then
  LINKED="$REPO"
else
  LINKED="$(git -C "$REPO" worktree list --porcelain | sed -n 's/^worktree //p' | head -1)"
  [ -n "$LINKED" ] || LINKED="$REPO"
fi
OUT="$REPO/out/reel/$(date -u +%Y%m%dT%H%M)"
mkdir -p "$OUT"
REC="${REEL_RECORD:-}"

# Runs node under `vercel env run` from the linked folder for a protected preview, plainly otherwise.
nodego() {
  case "$URL" in
    *-git-*.vercel.app*|*-hrizzup.vercel.app*) (cd "$LINKED" && vercel env run -- node "$@") ;;
    *) node "$@" ;;
  esac
}

# shellcheck disable=SC2086
nodego "$HERE/record.mjs" --url "$URL" --out "$OUT" $REC
# shellcheck disable=SC2086
nodego "$HERE/record.mjs" --url "$URL" --out "$OUT/portrait" --cut portrait $REC || echo "run: the portrait take failed; the landscape cut goes on alone"
nodego "$HERE/make.mjs" --take "$OUT" --portrait "$OUT/portrait" --url "$URL" "$@"
ls -la "$REPO/web/public/reel" "$REPO/web/public/reel/stills" "$REPO/web/public/reel/stills/portrait" 2>/dev/null || true
