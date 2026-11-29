#!/bin/bash
# The reel, end to end (B9 LANDING): film chapters 2 to 6 from a deployed site, then cut, stitch and narrate it into
# web/public/reel/ (reel.mp4, poster.jpg, stills/, the voices, reel.json). bash 3.2 (macOS).
#
#   scripts/reel/run.sh https://indore-saathi-git-story-hrizzup.vercel.app     # a protected preview (OIDC via the Vercel CLI)
#   scripts/reel/run.sh https://indore-saathi.vercel.app                       # production
#   scripts/reel/run.sh URL --no-video                                         # stills and voices only: the montage
#
# One "Do it all for me" runs live in a fresh sandbox room (about 0.2 USD of the preview's Anthropic budget); the
# narration's lines are voiced once each through the TTS ledger and cached under out/reel/voice/.
set -euo pipefail
URL="${1:?usage: scripts/reel/run.sh URL [make.mjs flags]}"
shift || true
HERE="$(cd "$(dirname "$0")" && pwd)"
LINKED=/Users/hrishikesh/code/indore-saathi   # the folder linked to the Vercel project (vercel env run gives the OIDC token)
OUT="$(cd "$HERE/../.." && pwd)/out/reel/$(date -u +%Y%m%dT%H%M)"
mkdir -p "$OUT"

case "$URL" in
  *-git-*.vercel.app*|*-hrizzup.vercel.app*)
    (cd "$LINKED" && vercel env run -- node "$HERE/record.mjs" --url "$URL" --out "$OUT") ;;
  *)
    node "$HERE/record.mjs" --url "$URL" --out "$OUT" ;;
esac

case "$URL" in
  *-git-*.vercel.app*|*-hrizzup.vercel.app*)
    (cd "$LINKED" && vercel env run -- node "$HERE/make.mjs" --take "$OUT" --url "$URL" "$@") ;;
  *)
    node "$HERE/make.mjs" --take "$OUT" --url "$URL" "$@" ;;
esac
ls -la "$HERE/../../web/public/reel"
