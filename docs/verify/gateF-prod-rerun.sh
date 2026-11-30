#!/bin/bash
# Gate F on production, rerun after my Mac's network dropped mid-walk (ERR_NETWORK_CHANGED, ERR_NAME_NOT_RESOLVED): strictly serial, a connectivity probe before each step.
# Usage: gateF-prod-rerun.sh <logfile>
LOG=$1
export GATE_NOAUTH=1 GATE_URL=https://indore-saathi.vercel.app GATE_STAMP=20261130-P GATE_IMGDIR=gateF-prod
V=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b9-verify/docs/verify
cd /Users/hrishikesh/code/indore-saathi
net() { for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null --max-time 5 https://indore-saathi.vercel.app/api/health && return 0; sleep 3; done; echo "NETWORK DOWN before $*" >> "$LOG"; return 1; }
run() { net "$@"; echo "=== $*" >> "$LOG"; node $V/gateF-$1.mjs "${@:2}" >> "$LOG" 2>&1; }
# the phone's demo-room lines
for step in "g1g3 --phase g1g3" "ops12 --phase o12 --mode text" "crew34 --phase o34" "chat56 --phase o56" "tools --phase tools" "official --phase official-hinglish --hinglish 1 --fresh 1 --reset 1"; do run $step --size 390x844 --label phone; done
# the desktop's /official lines
run official --phase official-hinglish --hinglish 1 --fresh 1 --reset 1 --size 1440x900 --label desktop
# the story, chapters 3 and 5 and 6 and the lock, in fresh rooms: desktop then phone
for cfg in "1440x900 t-fpd302" "390x844 t-fpp302"; do set -- $cfg; S=$1; R=$2
  run s3 --phase s3 --size $S --room $R
  run s6 --phase s6-report --tag report --size $S --room $R
  run s5 --phase s5 --size $S --room $R
  run lockcheck --phase lockcheck --size $S --room $R
  run s6 --phase s6-fixed --tag fixed --size $S --room $R
done
echo "=== RERUN DONE" >> "$LOG"
