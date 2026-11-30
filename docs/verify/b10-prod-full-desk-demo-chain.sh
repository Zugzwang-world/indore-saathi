#!/bin/bash
# B10 preview, full gate at 1440x900, the bench-room lines: G1 to G3 (resets the bench room), O1 and O2 (typed), O3 and O4, O5 and O6, the app pages (F7), lines 5 to 7, F7's Hinglish. Usage: demo-chain.sh <logfile>
SIZE=1440x900; LABEL=desktop; LOG=$1
export GATE_STAMP=20261130-B10PD GATE_IMGDIR=prod-full-desk
V=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b10/docs/verify
cd /Users/hrishikesh/code/indore-saathi
run() { echo "=== $*" >> "$LOG"; GATE_NOAUTH=1 GATE_URL=https://indore-saathi.vercel.app node $V/b10-prod-full-desk-$1.mjs --size $SIZE --label $LABEL "${@:2}" >> "$LOG" 2>&1; }
run g1g3 --phase g1g3
run ops12 --phase o12 --mode text
run crew34 --phase o34
run chat56 --phase o56
run official --phase official --reset 1
run tools --phase tools
run official --phase official-hinglish --hinglish 1 --fresh 1 --reset 1
echo "=== DEMO DONE" >> "$LOG"
