#!/bin/bash
# B8 MODEL: rebuild the simulated history and the backtest (fixed seed: the same files every run).
#   scripts/model/run.sh
# Writes web/content/model/history.json, web/content/model/backtest.json and the MODEL_* keys of web/content/numbers.json.
# Node 22.18 or later (type stripping runs web/server/model/core.ts, the server's own model code).
set -euo pipefail
cd "$(dirname "$0")/../.."
node --no-warnings scripts/model/generate.mjs
node --no-warnings scripts/model/backtest.mjs
