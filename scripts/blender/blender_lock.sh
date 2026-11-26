#!/usr/bin/env bash
# One Blender at a time on this Mac, across every repo, worktree and session (generalised from the Innodata run's blender_lock.sh).
# Each Cycles render of a real scene takes about 6.6 GB of a 24 GB machine; two at once swapped the disk full. So:
#   - the lock is machine-wide: ${XDG_CACHE_HOME:-$HOME/.cache}/kit/blender.lock (not per repo)
#   - it also waits while ANY other Blender process runs (one started without this script, another app's lock, the GUI)
#   - it refuses to start below the disk floor (20 GB free), logs disk, swap and free memory, runs the command, releases the lock
#
#   scripts/blender/blender_lock.sh [--no-wait] [--max-wait SECONDS] LABEL -- COMMAND ...
#
#   --no-wait   if Blender is busy, exit 75 at once instead of waiting (the smoke test turns that into SKIP)
#   --max-wait  give up after this long (exit 4); default $KIT_BLENDER_MAX_WAIT_S or 3600
# Exit: the command's status; 3 below the disk floor; 4 gave up waiting; 75 busy with --no-wait.
# Env:  KIT_DISK_FLOOR_GB (default 20), KIT_BLENDER_LOCK_DIR (default ${XDG_CACHE_HOME:-$HOME/.cache}/kit)
# A lock whose holder process is gone is cleared. Never kills anything; it only waits.
set -euo pipefail

NOWAIT=0
MAXWAIT="${KIT_BLENDER_MAX_WAIT_S:-3600}"
while [ $# -gt 0 ]; do
  case "$1" in
    --no-wait) NOWAIT=1; shift ;;
    --max-wait) MAXWAIT="${2:?--max-wait needs seconds}"; shift 2 ;;
    *) break ;;
  esac
done
LABEL=${1:?label}
shift
if [ "${1:-}" = "--" ]; then shift; fi
[ $# -gt 0 ] || { echo "blender_lock: no command" >&2; exit 2; }

DIR="${KIT_BLENDER_LOCK_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/kit}"
LOCK="$DIR/blender.lock"
LOG="$DIR/blender_lock.log"
FLOOR_GB="${KIT_DISK_FLOOR_GB:-20}"
mkdir -p "$DIR"

# Another Blender process we do not hold the lock for: its name contains "blender" (the GUI app, a render started by hand).
other_blender() { pgrep -il blender 2>/dev/null | head -1 || true; }

waited=0
while :; do
  busy=""
  if mkdir "$LOCK" 2>/dev/null; then
    other="$(other_blender)"
    if [ -z "$other" ]; then break; fi   # lock is ours and no stray Blender: go
    rmdir "$LOCK" 2>/dev/null || rm -rf "$LOCK"
    busy="another Blender process is running ($other)"
  else
    holder="$(cat "$LOCK/pid" 2>/dev/null || true)"
    if [ -n "$holder" ] && ! kill -0 "$holder" 2>/dev/null; then
      rm -rf "$LOCK"; continue   # the holder is gone: clear its stale lock
    fi
    busy="the Blender lock is held by $(cat "$LOCK/label" 2>/dev/null || echo '?') (pid ${holder:-?})"
  fi
  if [ "$NOWAIT" = 1 ]; then echo "blender_lock: $LABEL: busy: $busy" >&2; exit 75; fi
  if [ "$waited" -ge "$MAXWAIT" ]; then echo "blender_lock: $LABEL: gave up after ${waited}s: $busy" >&2; exit 4; fi
  if [ $((waited % 300)) -eq 0 ]; then echo "[$(date '+%F %T')] $LABEL: waiting: $busy"; fi
  sleep 15
  waited=$((waited + 15))
done
echo $$ >"$LOCK/pid"
echo "$LABEL" >"$LOCK/label"
trap 'rm -rf "$LOCK"' EXIT

free_gb=$(df -g "$DIR" | awk 'NR==2{print $4}')
swap=$(sysctl -n vm.swapusage 2>/dev/null | sed 's/  */ /g' || echo '?')
page=$(sysctl -n hw.pagesize)
avail_gb=$(vm_stat | awk -v p="$page" '/Pages free|Pages inactive|Pages speculative/{gsub(/\./,"",$NF); s+=$NF} END{printf "%.1f", s*p/1e9}')
echo "[$(date '+%F %T')] $LABEL: start; disk free ${free_gb} GB; swap ${swap}; free+inactive ${avail_gb} GB" | tee -a "$LOG"
if [ "$free_gb" -lt "$FLOOR_GB" ]; then
  echo "[$(date '+%F %T')] $LABEL: below the ${FLOOR_GB} GB disk floor; not starting" | tee -a "$LOG" >&2
  exit 3
fi
status=0
"$@" || status=$?
echo "[$(date '+%F %T')] $LABEL: done (exit $status)" | tee -a "$LOG"
exit $status
