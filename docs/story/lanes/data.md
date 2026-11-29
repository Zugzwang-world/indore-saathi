# B9 DATA lane log

Branch `b9-data`, from `story`. Written 30 Nov 2026 by the DATA lane (builder-fast). Sections: Decisions, Spec changes, Outside my folders, Done / Not done, Spend.

## Decisions

1. **The dark lane uses the existing place `rajwada`, not a new one.** MODEL-SPEC.md fixes the model to the 56 places in `places.json`; a 57th would be unknown to the exported bundle. Rajwada's point (22.71802, 75.85476) is about 95 m from the stalls' pin (the stalls sit east, in front of the palace), so the two pins stay apart on the map. The resolver's text "lane behind Rajwada" contains the whole-word alias `rajwada` (no other place's alias matches), so it resolves to `rajwada`.
2. **Flow places** (all in places.json): sanitation `rajwada-stalls`, sanitation_2 `bcc-food-court`, women_safety `rajwada`, traffic `vijay-nagar-square`, emergency `bhawarkua-square`, roads `ab-road`, water `choithram-mandi`, event_ops `holkar-stadium`. The stories are simulated and labelled so; only the places are real.
3. **`by_flow` stores `rejected` and `verified` for every flow with photos, and `before` only for sanitation** (the visitor's bins photo). The display pair is `before` (else `rejected`) and `after` (= `verified`), the same pictures, so no image is stored twice (storing all four roles would have doubled the file to 1.97 MB; it is 1.49 MB).
4. **Flow sample photos are 640 px, quality 70** (21 to 52 KB each); the two Sanitation pairs are re-encoded the same way from the existing JPEGs. All ten `rejected`/`verified` photos were run through the live photo check's own prompt (Sonnet 5.5, medium effort) before use: every rejected one came back `not_fixed`, every verified one `fixed`.

## Spec changes

- **`FlowFixture.crew_lines[]` gains two optional fields in the JSON** (additive; the lead may add them to `web/shared/types.ts`, and OPS can follow the fallback rule in brackets if it does not):
  - `agent?: AgentId`: whose crew speaks, for a joint flow. Only Women safety uses it: its Streetlights lines (the lamp) carry `"agent": "streetlights"`; the others are the flow's own `agent`. (Fallback: in a flow with `with`, the lines before `visit` that carry a photo or fix the lamp are the `with` agent's, and `visit` is always the primary agent's patrol.)
  - `photo?: 'rejected' | 'verified'`: which sample photo a `done` line sends. Sanitation sends `rejected` first (the check does not accept it), then `verified`. Every other photo flow sends `verified` once. (Fallback: the n-th `done` sends the n-th of [rejected, verified] when `photos.rejected` is used in that flow, else `verified`.)
- `close: 'ack'` flows (Traffic, Event operations) end with a `done` line that carries **no photo**; the close note is the marshal's or steward's acknowledgement. `close: 'tracked'` (Emergency) has no `done` line at all.
- `crew-samples.json` gains `by_flow` and `_note_by_flow` (see decision 3); the existing keys are untouched.

## Outside my folders

None.

## Done / Not done

(Updated as each piece is pushed.)

- Step 1, flow fixtures and sample photos: done. `web/content/flows.json`, `web/public/samples/flows/*.jpg`, `web/content/crew-samples.json` (`by_flow`), `scripts/seed/flow_samples.py`, `scripts/seed/check_b9.py`, the samples README.

## Spend

- **fal:** 18 calls, 0.324 USD on the ledger (13.256 to 13.580 of the cap 24; my share was 3.5, the stop 16.8).
- **Anthropic:** about 0.2 USD (ten photo checks run by hand, 1,300 input tokens each, outside the preview ledger).
- **ElevenLabs:** none yet.
