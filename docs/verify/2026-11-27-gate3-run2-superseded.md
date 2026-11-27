# Verify: Gate 3: the demo path on the frozen main (typed walk; voice, per-size and cap checks are in the supplemental scripts), 2026-11-27

- URL: https://indore-saathi.vercel.app
- Sizes: 1440x900, 390x844
- Result: **FAIL**, 14 of 17 demo-path lines pass
- Raw results: 2026-11-27-gate3.json

| Line | Demo path | 1440x900 | 390x844 | Owner | Evidence |
| --- | --- | --- | --- | --- | --- |
| G1 | Reset demo (/presenter), open /chat?room=demo (phone); report the bins at the BCC food court (typed here; the talk button and the file button are in gate3-voice-g1g3.mjs): the pin card says first to report; then n02 (the same bins, in Hindi): the card says 2 people reported this | pass | FAIL: step 11 expect: locator.waitFor: Timeout 45000ms exceeded. | ? | [1440x900](img/2026-11-27-gate3-1440x900-11.jpg) [390x844](img/2026-11-27-gate3-390x844-11.jpg) |
| G2 | Open /?room=demo in a second tab before sending n02: the live garbage pin at the BCC food court is the topmost readable marker, filled, and its badge goes 1 to 2 without reloading (gate3-voice-g1g3.mjs; here the page is opened after both reports and must show the badge 2) | pass | FAIL: step 14 expect: locator.waitFor: Timeout 10000ms exceeded. | ? | [1440x900](img/2026-11-27-gate3-1440x900-14.jpg) [390x844](img/2026-11-27-gate3-390x844-14.jpg) |
| G3 | Open /how?room=demo: the last turn lists the steps, each with its model (where one ran) and milliseconds | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-17.jpg) [390x844](img/2026-11-27-gate3-390x844-17.jpg) |
| 1 | Open /tour: within 2 seconds a card states the problem in two lines and shows a Next button; the map of Indore is behind it | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-21.jpg) [390x844](img/2026-11-27-gate3-390x844-21.jpg) |
| 2 | The tour opens the Saathi chat beside the map; tap the talk button and speak, or tap a suggested line; a filler plays at once; the reply plays in the same language within about 5 seconds | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-26.jpg) [390x844](img/2026-11-27-gate3-390x844-26.jpg) |
| 3 | The new pin drops on the map, placed at the right spot, in the colour of its kind | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-27.jpg) [390x844](img/2026-11-27-gate3-390x844-27.jpg) |
| 4 | Press Watch: three more reports about the same bins arrive; the pin's count goes 1, 2, 3, 4 instead of four pins; a caption says merging is code: same kind, within 120 metres and 12 hours | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-33.jpg) [390x844](img/2026-11-27-gate3-390x844-33.jpg) |
| 5 | The dashboard opens with the queue, the merged garbage pin on top; press Assign; the pin turns assigned on the map | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-39.jpg) [390x844](img/2026-11-27-gate3-390x844-39.jpg) |
| 7 | Ask the dashboard What is urgent near the venue? (right after Assign, before Close): the answer lists active pins near the venue with counts, and the tool calls are shown | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-44.jpg) [390x844](img/2026-11-27-gate3-390x844-44.jpg) |
| 6 | Press Close, add the sample photo, confirm: the pin turns closed; the citizen's thread shows Fixed with the official's note and the photo; on a phone the confirmation stays in view; the photo is on the dashboard only, never on the public map | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-52.jpg) [390x844](img/2026-11-27-gate3-390x844-52.jpg) |
| 8 | Press Replay: the past event's reports appear on the map in time order, with a clock; garbage bunches at the food court after 22:00 | FAIL: step 53 click: locator.click: Timeout 10000ms exceeded. | pass | ? | [1440x900](img/2026-11-27-gate3-1440x900-53.jpg) [390x844](img/2026-11-27-gate3-390x844-56.jpg) |
| 9 | The plan for the next event appears unasked: each line has a number and the count it rests on; press Accept; the plan shows accepted | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-60.jpg) [390x844](img/2026-11-27-gate3-390x844-60.jpg) |
| 10 | The judge's own report from chapter 2 is shown step by step: model, effort and milliseconds per step, time to pin and time to first audio | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-64.jpg) [390x844](img/2026-11-27-gate3-390x844-64.jpg) |
| 11 | The architecture card shows the channels, the one assistant core, the code steps and the AI steps, the store, and the measured numbers from the benchmark | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-70.jpg) [390x844](img/2026-11-27-gate3-390x844-70.jpg) |
| 12 | (phone) / shows a QR code on desktop and a Talk to Saathi button on a phone; the QR opens /chat on a phone (per-size check in gate3-always.mjs; here only that the map page loads) | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-72.jpg) [390x844](img/2026-11-27-gate3-390x844-72.jpg) |
| 13 | /presenter: one tap resets the demo room to its seed; the map shows only the seeded pins afterwards | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-77.jpg) [390x844](img/2026-11-27-gate3-390x844-77.jpg) |
| 14 | At the spend cap, a typed report still makes a pin, and the reply says Saathi has used today's demo budget (local forced-cap run in extra-gate3-cap-local.mjs; here only that /presenter shows its Spend light) | pass | pass |  | [1440x900](img/2026-11-27-gate3-1440x900-79.jpg) [390x844](img/2026-11-27-gate3-390x844-79.jpg) |

## Console errors

None.

## Failed requests

- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5822/3561.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5823/3561.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5823/3565.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5819/3563.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5820/3564.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5819/3562.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5822/3565.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5821/3565.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5820/3562.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5822/3564.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5822/3563.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5821/3564.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5823/3564.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5821/3563.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5823/3563.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5822/3562.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5821/3562.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5820/3563.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5823/3562.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11646/7129.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11643/7125.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11645/7129.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11644/7125.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11642/7127.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11643/7128.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11644/7129.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11642/7126.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11645/7125.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11646/7125.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11646/7128.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11645/7128.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11645/7127.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11644/7128.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11644/7127.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11646/7127.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11645/7126.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11644/7126.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11643/7127.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11646/7126.pbf
- 1440x900: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11643/7126.pbf
- 1440x900: net::ERR_ABORTED https://indore-saathi.vercel.app/api/turn
- 390x844: net::ERR_ABORTED https://indore-saathi.vercel.app/api/turn
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/12/2911/1782.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/12/2910/1782.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/12/2911/1781.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/12/2910/1781.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/12/2911/1783.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/12/2910/1783.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/12/2910/1780.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/11/1455/891.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/11/1455/889.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/11/1454/889.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/11/1455/892.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/11/1455/888.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/12/2910/1778.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/12/2911/1778.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/12/2909/1779.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5821/3564.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5820/3561.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5820/3560.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5822/3565.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5821/3560.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5822/3560.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5821/3563.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5822/3564.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5822/3563.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5822/3562.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5821/3562.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5822/3561.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/13/5821/3561.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11644/7123.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11645/7123.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11644/7128.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11643/7125.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11643/7124.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11645/7128.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11645/7127.pbf
- 390x844: net::ERR_ABORTED https://tiles.openfreemap.org/backup_planet/20261122_124456_pt/14/11644/7127.pbf

## Broken images (naturalWidth 0)

None.

## Slow loads (over 3 s)

- 1440x900: 4.6 s https://indore-saathi.vercel.app/api/turn
- 1440x900: 4.0 s https://indore-saathi.vercel.app/api/turn
- 1440x900: 3.8 s https://indore-saathi.vercel.app/api/official/ask
- 1440x900: 8.8 s https://indore-saathi.vercel.app/api/memory?room=t-1teves
- 390x844: 3.9 s https://indore-saathi.vercel.app/api/turn
- 390x844: 6.5 s https://indore-saathi.vercel.app/api/official/ask
- 390x844: 10.7 s https://indore-saathi.vercel.app/api/memory?room=t-la05gk

## Notes

Verifier: fill Owner for every FAIL from the lanes table in CLAUDE.md, and add one line per finding a judge would notice.

> Screenshots for this report were archived locally to `out/verify-img/` on 27 Nov 2026 (B6 J5) and are no longer in the repo; image paths under `docs/verify/img/` refer to that archive.
