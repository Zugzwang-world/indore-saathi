# Gate M (B14, loop2) on the frozen build: t-rc3

- Build of record: commit 46c19aa on loop2 (the gate's M5 fix after the reviewer's max read), https://indore-saathi-pe2oqma7q-hrizzup.vercel.app, reached through docs/verify/loop-rc-oidc-proxy.mjs
- Run: 10 Dec 2026, 05:44 to 06:01 IST, by GATE, on fixtures (`?mock=1`), no paid call; every non-GET `/api/` request refused by the script
- Sizes: 1920x1080, 1440x900 and 1280x720 (each with "Do it for me"), 390x844; the timed run at 1920x1080; the regress walk at 1440x900; M5's check.mjs at 1920x1080; the free smoke at 1440x900 and 390x844

## The verdict, line by line (worst first)

- **M1 PASS.** The arrival: 1920x1080 8/8, 1440x900 8/8, 1280x720 8/8 checks pass.
- **M2 PASS.** Stepping (with "Do it for me" at each desktop size): 1920x1080 40/40, 1440x900 40/40, 1280x720 40/40 checks pass.
- **M3 PASS.** The layout: 1920x1080 63/63, 1440x900 63/63, 1280x720 63/63 checks pass.
- **M4 PASS.** What he removed is gone: 1920x1080 4/4, 1440x900 4/4, 1280x720 4/4, 390x844 1/1 checks pass.
- **M5 PASS.** True: `node scripts/loop/check.mjs 'http://localhost:5831/?mock=1&chapter=6' --size 1920x1080` on 46c19aa: all 16 screens (the arrival, the 14 end frames, the closing page) show only numbers from the files and no banned word; `uv run scripts/loop/figs.py --check`: loop.figs.json is current. Not read by script: whether each size stands for its number (the reviewer's M5 point; the lead's fix 46c19aa makes 5.1's pools follow chance and 4.3's trees the square root of their counts) and the tree's questions against the bundle's first tree.
- **M6 PASS.** Honest: 1920x1080 25/25, 1440x900 25/25, 1280x720 25/25, 390x844 2/2 checks pass.
- **M9 PASS.** Everything else: chapter 6's free parts (no sideways scroll, the phone's list, reduced motion shows end frames, no sound, /how and /memory?view=model open) 1920x1080 10/10, 1440x900 10/10, 1280x720 10/10, 390x844 10/10; the regress walk of chapters 1 to 5 at 1440x900 (gate S's S1, S2 and S7, /how, /map, /presenter, /privacy, the share image; on 46c19aa) 15/15; the free smoke (`node scripts/gate/smoke.mjs`, every route at 1440x900 and 390x844 on fixtures) 22 of 22 lines PASS. Gate S's S3 to S5 need typed reports in a live room (an AI call) and are not read here.
- **M10 PASS.** Left alone: `git diff main --stat` on 46c19aa (and on the checkout's head, 55d9dab, docs only since) shows nothing under web/server/, web/api/, web/shared/, contract/, model/, web/content/model/, web/content/numbers.json, web/content/agents.json or design/.
- **M7 lead's.** The bar (strangers, critics, the jury): run by the lead with his own pairing script.
- **M8 lead's.** The timed run and the frame budget: the lead's line. For reference, GATE's timed run at 1920x1080 on 46c19aa (loop2-timed-t-rc3-1920x1080.json) passes all 5 checks: the 14 steps take 108.8 s at rate 1 (limit 115 s; 109.4 s measured in real time); the closing page has built 7.5 s after the press (limit 8 s); the frame budget, measured by `capture.mjs perf --gpu` on a production build of the dev page at 46c19aa, has its worst median at 6.1 ms on 5.1 (limit 12 ms) and its worst frame at 17.5 ms on 5.2 (limit 33 ms), with no frame gap over 33 ms; no page errors.

## Near the limit (passing, little to spare)

None of these needs a fix; each passes with little to spare, so any later shrink or move would fail. Owners: the arrival's chapter header words ("6", "Under the hood", "Start", "Do it for me") are exactly 18 px at every size (ENGINE, LoopPanel.tsx); the beat band's words are 18.3 px at 1280x720 (ENGINE's loop.css; the words are FIGS's loop.json); the closing page's three body lines ("One loop, running on simulated history." and the two after it) are 18.5 px at 1440x900 and 1280x720 (LOOP, future.css); the model's label is 19 px everywhere (ENGINE). The same values as the dry run on c2d5f54 (t0510) and the first frozen run on 30cf96a (t-rc).

- 1920x1080: smallest word 18 px on arrival
- 1920x1080: 2026's fill 0.7 against 0.35 and 0.35, ratio 2.00 (the rule is 1.5)
- 1920x1080: the closing page's lowest element at 1036 of 1080 px (44 px to spare)
- 1920x1080: "Indore Saathi" 127.6px; next largest "Our plan for Indore" 60.9px
- 1440x900: smallest word 18 px on arrival
- 1440x900: smallest word 18.5 px on closing
- 1440x900: 2026's fill 0.7 against 0.35 and 0.35, ratio 2.00 (the rule is 1.5)
- 1440x900: the closing page's lowest element at 856 of 900 px (44 px to spare)
- 1440x900: "Indore Saathi" 93px; next largest "Our plan for Indore" 44.1px
- 1280x720: smallest word 18 px on arrival
- 1280x720: smallest word 18.3 px on all 14 steps
- 1280x720: smallest word 18.5 px on closing
- 1280x720: 2026's fill 0.7 against 0.35 and 0.35, ratio 2.00 (the rule is 1.5)
- 1280x720: the closing page's lowest element at 676 of 720 px (44 px to spare)
- 1280x720: "Indore Saathi" 81.5px; next largest "Our plan for Indore" 38.8px

## Not read by these scripts

- M7 (strangers, critics, the jury): the lead's.
- M5's sizes-for-numbers judgement and the tree's questions against the bundle (see M5).
- Gate S's S3 to S5 (typed reports in a live room: an AI call).
- By eye: "alive" on the arrival, whether each step's motion explains its beat, the look against ART.md.
- On the phone (390x844, 01be38f and 46c19aa) a separate read found the closing page's loop in the column's flow, 334x334 px at the top, with none of the 23 words under it (shot: docs/verify/img/loop2/t-rc3-390x844-narrow-closing.jpg, gitignored). For the eye only: the orange sky band above that loop ends in a hard horizontal edge partway down the loop.

## Superseded runs (earlier frozen builds, kept for the record)

- https://indore-saathi-d3j2rl7k3-hrizzup.vercel.app at 30cf96a (tag loop2-rc first placed here), tag t-rc: gate M 1920x1080 150/150, 1440x900 150/150, 1280x720 150/150, 390x844 13/13; regress at 1440x900 15/15; no FAIL.
- https://indore-saathi-qneebql84-hrizzup.vercel.app at 01be38f (the phone-only closing fix), tag t-rc2: gate M 1440x900 150/150, 390x844 13/13; no FAIL. Its timed run was stopped when 46c19aa arrived.

On 30cf96a GATE also ran M10 (clean) and figs.py --check (current). The near-limit values were the same on all three builds.

Their raw results are loop2-gateM-t-rc-*.json, loop2-gateM-t-rc2-*.json and loop2-regress-t-rc-1440x900.json; the script's own report for t-rc2 is loop2-gateM-t-rc2.md, and for t-rc it is at the end of this file.

## The gate script's own report (46c19aa, t-rc3)

- URL: http://localhost:5831
- Sizes: 1920x1080, 1440x900, 1280x720, 390x844
- Made by: docs/verify/loop2-gateM.mjs (raw results: loop2-gateM-t-rc3-1920x1080.json, loop2-gateM-t-rc3-1440x900.json, loop2-gateM-t-rc3-1280x720.json, loop2-gateM-t-rc3-390x844.json)

| Line | What the script reads | 1920x1080 | 1440x900 | 1280x720 | 390x844 | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | The arrival: the large loop, alive, with the hook and the three years; nothing of round 1; six chapters on the rail. | pass (8) | pass (8) | pass (8) | n/a | [1920x1080](img/loop2/t-rc3-1920x1080-frame-arrival.jpg) [1440x900](img/loop2/t-rc3-1440x900-frame-arrival.jpg) [1280x720](img/loop2/t-rc3-1280x720-frame-arrival.jpg) |
| M2 | Stepping: 14 steps by → and PageDown, a press during a step lands on its end frame, ← and PageUp show the previous end frame, the keys leave the chapter at both ends, "Do it for me" reaches the closing page, a held frame's life changes nothing. | pass (40) | pass (40) | pass (40) | n/a | [1920x1080](img/loop2/t-rc3-1920x1080-frame-arrival.jpg) [1440x900](img/loop2/t-rc3-1440x900-frame-arrival.jpg) [1280x720](img/loop2/t-rc3-1280x720-frame-arrival.jpg) |
| M3 | Layout: thumbnail beside the title on beats 1 to 5, large on the arrival, 6.1's end frame and the closing page (thumbnail on 6.2 and 6.3); one loop per frame; every word inside the frame and at least 18 px. | pass (63) | pass (63) | pass (63) | n/a | [1920x1080](img/loop2/t-rc3-1920x1080-frame-arrival.jpg) [1440x900](img/loop2/t-rc3-1440x900-frame-arrival.jpg) [1280x720](img/loop2/t-rc3-1280x720-frame-arrival.jpg) |
| M4 | What he removed is gone; the closing page has no source line and no links; "Indore Saathi" is its largest text. | pass (4) | pass (4) | pass (4) | pass (1) | [1920x1080](img/loop2/t-rc3-1920x1080-frame-closing.jpg) [1440x900](img/loop2/t-rc3-1440x900-frame-closing.jpg) [1280x720](img/loop2/t-rc3-1280x720-frame-closing.jpg) |
| M6 | Honest: "Sample reports", the model's label on every screen, "Simulated" (beat 3), "Trained once" (4), "Crews simulated" (5), the honest line and the proof line on 6.3 (no 222, 174 or 560); no banned word ("right now" allowed). | pass (25) | pass (25) | pass (25) | pass (2) | [1920x1080](img/loop2/t-rc3-1920x1080-frame-arrival.jpg) [1440x900](img/loop2/t-rc3-1440x900-frame-arrival.jpg) [1280x720](img/loop2/t-rc3-1280x720-frame-arrival.jpg) |
| M9 | Everything else (free parts): /how and /memory?view=model open clean, no sideways scroll, the phone's list, reduced motion shows end frames, no sound. | pass (10) | pass (10) | pass (10) | pass (10) | [1920x1080](img/loop2/t-rc3-1920x1080-reduced-2.1.jpg) [1440x900](img/loop2/t-rc3-1440x900-reduced-2.1.jpg) [1280x720](img/loop2/t-rc3-1280x720-reduced-2.1.jpg) [390x844](img/loop2/t-rc3-390x844-route-how-mock.jpg) |

Not read by this script (by eye, or other tools): M5 (`node scripts/loop/check.mjs`, `uv run scripts/loop/figs.py --check`), M7 (the jury), M8 (the timed run and frame budget), M9's smoke and gate S, M10 (`git diff main --stat`), and the parts of M1 to M6 listed in the hand-back.

## 1920x1080: 0 FAIL of 150 checks

- info [M2] steps with "hold": false (they must play through): none in loop.json

## 1440x900: 0 FAIL of 150 checks

- info [M2] steps with "hold": false (they must play through): none in loop.json

## 1280x720: 0 FAIL of 150 checks

- info [M2] steps with "hold": false (they must play through): none in loop.json

## 390x844: 0 FAIL of 13 checks


## Superseded: the gate script's own report for t-rc (30cf96a)

- URL: http://localhost:5831
- Sizes: 1920x1080, 1440x900, 1280x720, 390x844
- Made by: docs/verify/loop2-gateM.mjs (raw results: loop2-gateM-t-rc-1920x1080.json, loop2-gateM-t-rc-1440x900.json, loop2-gateM-t-rc-1280x720.json, loop2-gateM-t-rc-390x844.json)

| Line | What the script reads | 1920x1080 | 1440x900 | 1280x720 | 390x844 | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | The arrival: the large loop, alive, with the hook and the three years; nothing of round 1; six chapters on the rail. | pass (8) | pass (8) | pass (8) | n/a | [1920x1080](img/loop2/t-rc-1920x1080-frame-arrival.jpg) [1440x900](img/loop2/t-rc-1440x900-frame-arrival.jpg) [1280x720](img/loop2/t-rc-1280x720-frame-arrival.jpg) |
| M2 | Stepping: 14 steps by → and PageDown, a press during a step lands on its end frame, ← and PageUp show the previous end frame, the keys leave the chapter at both ends, "Do it for me" reaches the closing page, a held frame's life changes nothing. | pass (40) | pass (40) | pass (40) | n/a | [1920x1080](img/loop2/t-rc-1920x1080-frame-arrival.jpg) [1440x900](img/loop2/t-rc-1440x900-frame-arrival.jpg) [1280x720](img/loop2/t-rc-1280x720-frame-arrival.jpg) |
| M3 | Layout: thumbnail beside the title on beats 1 to 5, large on the arrival, 6.1's end frame and the closing page (thumbnail on 6.2 and 6.3); one loop per frame; every word inside the frame and at least 18 px. | pass (63) | pass (63) | pass (63) | n/a | [1920x1080](img/loop2/t-rc-1920x1080-frame-arrival.jpg) [1440x900](img/loop2/t-rc-1440x900-frame-arrival.jpg) [1280x720](img/loop2/t-rc-1280x720-frame-arrival.jpg) |
| M4 | What he removed is gone; the closing page has no source line and no links; "Indore Saathi" is its largest text. | pass (4) | pass (4) | pass (4) | pass (1) | [1920x1080](img/loop2/t-rc-1920x1080-frame-closing.jpg) [1440x900](img/loop2/t-rc-1440x900-frame-closing.jpg) [1280x720](img/loop2/t-rc-1280x720-frame-closing.jpg) |
| M6 | Honest: "Sample reports", the model's label on every screen, "Simulated" (beat 3), "Trained once" (4), "Crews simulated" (5), the honest line and the proof line on 6.3 (no 222, 174 or 560); no banned word ("right now" allowed). | pass (25) | pass (25) | pass (25) | pass (2) | [1920x1080](img/loop2/t-rc-1920x1080-frame-arrival.jpg) [1440x900](img/loop2/t-rc-1440x900-frame-arrival.jpg) [1280x720](img/loop2/t-rc-1280x720-frame-arrival.jpg) |
| M9 | Everything else (free parts): /how and /memory?view=model open clean, no sideways scroll, the phone's list, reduced motion shows end frames, no sound. | pass (10) | pass (10) | pass (10) | pass (10) | [1920x1080](img/loop2/t-rc-1920x1080-reduced-2.1.jpg) [1440x900](img/loop2/t-rc-1440x900-reduced-2.1.jpg) [1280x720](img/loop2/t-rc-1280x720-reduced-2.1.jpg) [390x844](img/loop2/t-rc-390x844-route-how-mock.jpg) |

Not read by this script (by eye, or other tools): M5 (`node scripts/loop/check.mjs`, `uv run scripts/loop/figs.py --check`), M7 (the jury), M8 (the timed run and frame budget), M9's smoke and gate S, M10 (`git diff main --stat`), and the parts of M1 to M6 listed in the hand-back.

## 1920x1080: 0 FAIL of 150 checks

- info [M2] steps with "hold": false (they must play through): none in loop.json

## 1440x900: 0 FAIL of 150 checks

- info [M2] steps with "hold": false (they must play through): none in loop.json

## 1280x720: 0 FAIL of 150 checks

- info [M2] steps with "hold": false (they must play through): none in loop.json

## 390x844: 0 FAIL of 13 checks

