#!/bin/bash
# B10 preview, full gate at 390x844: the story walk in a fresh room, step by step (protected preview: through `vercel env run`, the OIDC token never printed).
# Usage: b10-prev-full-phone-chain-story.sh <t-xxxxxx> <t-yyyyyy for the chat conversation> <logfile>
ROOM=$1; CHATROOM=$2; LOG=$3
export GATE_URL=https://indore-saathi-7iug3fexr-hrizzup.vercel.app
V=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b10/docs/verify
cd /Users/hrishikesh/code/indore-saathi
run() { echo "=== $*" >> "$LOG"; date >> "$LOG"; vercel env run -- node $V/b10-prev-full-phone-$1.mjs --size 390x844 --room $ROOM "${@:2}" >> "$LOG" 2>&1; }
run f2p --phase f2p
run s3 --phase s3
run s4 --phase s4
run recheck-f4 --phase r-f4 --run 0
run s6 --phase s6-report --tag report
run s5 --phase s5
run s4 --phase s4-locked --norun 1 --expectlocked 1
run s6 --phase s6-fixed --tag fixed
run chatconv --phase chatconv --room $CHATROOM
echo "=== CHAIN DONE" >> "$LOG"; date >> "$LOG"
