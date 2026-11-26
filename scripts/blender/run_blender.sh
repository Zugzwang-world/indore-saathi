#!/usr/bin/env bash
# Run a Blender Python script headless, under the one-Blender lock.
#
#   scripts/blender/run_blender.sh [--no-wait] LABEL SCRIPT.py [script args...]
#
# Finds Blender in this order: $BLENDER, /Applications/Blender.app/Contents/MacOS/Blender, `blender` on PATH.
# Runs:  blender -b --factory-startup -noaudio -P SCRIPT.py -- script args...
# --factory-startup keeps your user preferences and add-ons out of the render (they change output).
# The script reads its own arguments after "--" (see smoke_render.py).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
LOCKFLAGS=()
if [ "${1:-}" = "--no-wait" ]; then LOCKFLAGS=(--no-wait); shift; fi
LABEL=${1:?label}; SCRIPT=${2:?script.py}; shift 2
BL="${BLENDER:-}"
if [ -z "$BL" ]; then
  if [ -x /Applications/Blender.app/Contents/MacOS/Blender ]; then BL=/Applications/Blender.app/Contents/MacOS/Blender
  else BL="$(command -v blender || true)"; fi
fi
[ -x "$BL" ] || { echo "run_blender: Blender not found (brew install --cask blender, or set BLENDER)" >&2; exit 2; }
exec "$HERE/blender_lock.sh" ${LOCKFLAGS[@]+"${LOCKFLAGS[@]}"} "$LABEL" -- "$BL" -b --factory-startup -noaudio -P "$SCRIPT" -- "$@"
