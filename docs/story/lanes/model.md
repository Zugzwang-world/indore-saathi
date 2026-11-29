# MODEL lane log (B9)

Branch `b9-model`. Everything is SIMULATED: a real model, trained and validated for real, on 180 simulated days of Indore. It proves the method, not the city's numbers.

Run: `uv run model/run.py all` (about 40 s, no spend), `uv run model/run.py decisions` (Opus, own ledger), `uv run model/run.py check`.
Explanation of the simulation, the planted effects and what the model found: `model/NOTES.md`.

## Status of the first push

First complete run end to end. `decisions.json` in this push is the **template** version (`model: "template"`, no spend): the real Opus 5.5 pass runs once the model is final, so the stored texts quote the final numbers (rerunning costs the ledger twice for nothing). The shape is the final one.

## Decisions

(see the end of this file, filled as the work goes)

## Spec changes

(filled as the work goes)

## Outside my folders

None.

## Done / Not done

In progress.
