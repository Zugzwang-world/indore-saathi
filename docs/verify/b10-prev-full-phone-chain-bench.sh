#!/bin/bash
# B10 preview, full gate at 390x844: the lines that say demo, in the bench room bench-b10p, in the order DEMO.md needs.
# Usage: b10-prev-full-phone-chain-bench.sh <logfile>
LOG=$1
export GATE_URL=https://indore-saathi-7iug3fexr-hrizzup.vercel.app
V=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b10/docs/verify
cd /Users/hrishikesh/code/indore-saathi
run() { echo "=== $*" >> "$LOG"; date >> "$LOG"; vercel env run -- node $V/b10-prev-full-phone-$1.mjs --size 390x844 --label phone "${@:2}" >> "$LOG" 2>&1; }
run g1g3 --phase g1g3
run ops12 --phase o12 --mode text
run crew34 --phase o34
run chat56 --phase o56
run tools --phase tools
run official --phase official-hinglish --hinglish 1 --fresh 1 --reset 1
echo "=== CHAIN DONE" >> "$LOG"; date >> "$LOG"
