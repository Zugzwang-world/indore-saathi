#!/bin/bash
# B10 preview, full gate at 1440x900: the story's chain in one room (F2 to F6, F7's /chat), after the prod chain of B9. Usage: story-chain.sh <room> <chatroom> <logfile>
SIZE=1440x900; ROOM=$1; CHATROOM=$2; LOG=$3
export GATE_STAMP=20261130-B10PD GATE_IMGDIR=prod-full-desk
V=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b10/docs/verify
cd /Users/hrishikesh/code/indore-saathi
run() { echo "=== $*" >> "$LOG"; GATE_NOAUTH=1 GATE_URL=https://indore-saathi.vercel.app node $V/b10-prod-full-desk-$1.mjs --size $SIZE --room $ROOM "${@:2}" >> "$LOG" 2>&1; }
run f2d --phase f2d --part all
run s3 --phase s3
run s4 --phase s4
run recheck-f4 --phase r-f4 --run 0
run s6 --phase s6-report --tag report
run s5 --phase s5
run s4 --phase s4-locked --norun 1 --expectlocked 1
run s6 --phase s6-fixed --tag fixed
run chatconv --phase chatconv --room $CHATROOM
echo "=== CHAIN DONE" >> "$LOG"
