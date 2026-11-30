#!/bin/bash
# Gate F on production: one size's story walk in a fresh room, step by step (public site: no token). Usage: gateF-prod-chain.sh <1440x900|390x844> <t-xxxxxx> <logfile> <t-yyyyyy>
SIZE=$1; ROOM=$2; LOG=$3; CHATROOM=$4   # rooms must be t- plus exactly 6 lowercase letters or digits (ROOM_RE); anything else is not a room
export GATE_NOAUTH=1 GATE_URL=https://indore-saathi.vercel.app GATE_STAMP=20261130-P GATE_IMGDIR=gateF-prod
V=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b9-verify/docs/verify
cd /Users/hrishikesh/code/indore-saathi
run() { echo "=== $*" >> "$LOG"; node $V/gateF-$1.mjs --size $SIZE --room $ROOM "${@:2}" >> "$LOG" 2>&1; }
if [ "$SIZE" = "1440x900" ]; then run f2d --phase f2d --part all; else run f2p --phase f2p; fi
run s3 --phase s3
run s4 --phase s4
run recheck-f4 --phase r-f4 --run 0
run s6 --phase s6-report --tag report
run s5 --phase s5
run s4 --phase s4-locked --norun 1 --expectlocked 1
run s6 --phase s6-fixed --tag fixed
run chatconv --phase chatconv --room $CHATROOM
echo "=== CHAIN DONE" >> "$LOG"
