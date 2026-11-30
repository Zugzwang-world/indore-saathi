#!/bin/bash
# Gate F on production, the demo-room lines for one size, in the order DEMO.md needs: G1 to G3 (resets demo), O1 and O2 (typed DEMO line), O3 and O4, O5 and O6, the app pages (F7),
# then lines 5 to 7 on /official with a fresh Hinglish reporter (resets demo). Usage: gateF-prod-demo.sh <1440x900|390x844> <desktop|phone> <logfile>
SIZE=$1; LABEL=$2; LOG=$3
export GATE_NOAUTH=1 GATE_URL=https://indore-saathi.vercel.app GATE_STAMP=20261130-P GATE_IMGDIR=gateF-prod
V=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b9-verify/docs/verify
cd /Users/hrishikesh/code/indore-saathi
run() { echo "=== $*" >> "$LOG"; node $V/gateF-$1.mjs --size $SIZE --label $LABEL "${@:2}" >> "$LOG" 2>&1; }
run g1g3 --phase g1g3
run ops12 --phase o12 --mode text
run crew34 --phase o34
run chat56 --phase o56
run tools --phase tools
run official --phase official-hinglish --hinglish 1 --fresh 1 --reset 1
echo "=== DEMO DONE" >> "$LOG"
