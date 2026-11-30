#!/bin/bash
# bench room, second pass: O5/O6 again (the first run's emergency turn timed out in the browser), then lines 12 to 13 ("always").
export GATE_URL=https://indore-saathi-7iug3fexr-hrizzup.vercel.app
V=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b10/docs/verify
LOG=$1
cd /Users/hrishikesh/code/indore-saathi
run() { echo "=== $*" >> "$LOG"; date >> "$LOG"; vercel env run -- node $V/b10-prev-full-phone-$1.mjs --size 390x844 --label phone "${@:2}" >> "$LOG" 2>&1; }
run chat56 --phase o56
run always --phase always
echo "=== CHAIN DONE" >> "$LOG"; date >> "$LOG"
