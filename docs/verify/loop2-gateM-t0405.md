# Gate M (B14, loop2), the free lines on fixtures: t0405

- URL: http://localhost:5831
- Sizes: 1440x900, 1280x720
- Made by: docs/verify/loop2-gateM.mjs (raw results: loop2-gateM-t0405-1440x900.json, loop2-gateM-t0405-1280x720.json)

| Line | What the script reads | 1440x900 | 1280x720 | Evidence |
| --- | --- | --- | --- | --- |
| M1 | The arrival: the large loop, alive, with the hook and the three years; nothing of round 1; six chapters on the rail. | **FAIL** (1 of 8) | **FAIL** (1 of 8) | [1440x900](img/loop2/t0405-1440x900-frame-arrival.jpg) [1280x720](img/loop2/t0405-1280x720-frame-arrival.jpg) |
| M2 | Stepping: 14 steps by → and PageDown, a press during a step lands on its end frame, ← and PageUp show the previous end frame, the keys leave the chapter at both ends, "Do it for me" reaches the closing page, a held frame's life changes nothing. | pass (40) | pass (39) | [1440x900](img/loop2/t0405-1440x900-frame-arrival.jpg) [1280x720](img/loop2/t0405-1280x720-frame-arrival.jpg) |
| M3 | Layout: thumbnail beside the title on beats 1 to 5, large on the arrival, 6.1's end frame and the closing page (thumbnail on 6.2 and 6.3); one loop per frame; every word inside the frame and at least 18 px. | pass (63) | pass (63) | [1440x900](img/loop2/t0405-1440x900-frame-arrival.jpg) [1280x720](img/loop2/t0405-1280x720-frame-arrival.jpg) |
| M4 | What he removed is gone; the closing page has no source line and no links; "Indore Saathi" is its largest text. | pass (4) | pass (4) | [1440x900](img/loop2/t0405-1440x900-frame-closing.jpg) [1280x720](img/loop2/t0405-1280x720-frame-closing.jpg) |
| M6 | Honest: "Sample reports", the model's label on every screen, "Simulated" (beat 3), "Trained once" (4), "Crews simulated" (5), the honest line and the proof line on 6.3 (no 222, 174 or 560); no banned word ("right now" allowed). | **FAIL** (1 of 25) | **FAIL** (1 of 25) | [1440x900](img/loop2/t0405-1440x900-frame-arrival.jpg) [1280x720](img/loop2/t0405-1280x720-frame-arrival.jpg) |
| M9 | Everything else (free parts): /how and /memory?view=model open clean, no sideways scroll, the phone's list, reduced motion shows end frames, no sound. | pass (10) | pass (8) | [1440x900](img/loop2/t0405-1440x900-reduced-2.1.jpg) [1280x720](img/loop2/t0405-1280x720-reduced-2.1.jpg) |

Not read by this script (by eye, or other tools): M5 (`node scripts/loop/check.mjs`, `uv run scripts/loop/figs.py --check`), M7 (the jury), M8 (the timed run and frame budget), M9's smoke and gate S, M10 (`git diff main --stat`), and the parts of M1 to M6 listed in the hand-back.

## 1440x900: 2 FAIL of 150 checks

- **FAIL [M1] only 2026 is lit (a warm fill at 0.75 or more; 2027 and 2036 unlit)**: 2026 27.2px readable unlit (fill rgb(255,181,71) at 0.7, stroke rgb(11,8,24) at 0.6, arrival); 2027 27.2px readable unlit (fill rgb(255,243,230) at 0.35, stroke rgb(11,8,24) at 0.3, arrival); 2036 27.2px readable unlit (fill rgb(255,243,230) at 0.35, stroke rgb(11,8,24) at 0.3, arrival) ([shot](img/loop2/t0405-1440x900-frame-arrival.jpg))
- **FAIL [M6] none of the banned words on any frame (retrains, accurate, correct (anywhere; appendix A's two tree lines allowed), right (whole word; "right now", appendix A's label, left out), trained on citizens' data, MAE, a percentage, the chief's answer, TiE 2027, cleanest)**: a percentage: "…eft / After the first tree: 100% / After 199 trees: 57% / 199 …" on 4.2
- info [M2] steps with "hold": false (they must play through): none in loop.json

## 1280x720: 2 FAIL of 147 checks

- **FAIL [M1] only 2026 is lit (a warm fill at 0.75 or more; 2027 and 2036 unlit)**: 2026 23.7px readable unlit (fill rgb(255,181,71) at 0.7, stroke rgb(11,8,24) at 0.6, arrival); 2027 23.7px readable unlit (fill rgb(255,243,230) at 0.35, stroke rgb(11,8,24) at 0.3, arrival); 2036 23.7px readable unlit (fill rgb(255,243,230) at 0.35, stroke rgb(11,8,24) at 0.3, arrival) ([shot](img/loop2/t0405-1280x720-frame-arrival.jpg))
- **FAIL [M6] none of the banned words on any frame (retrains, accurate, correct (anywhere; appendix A's two tree lines allowed), right (whole word; "right now", appendix A's label, left out), trained on citizens' data, MAE, a percentage, the chief's answer, TiE 2027, cleanest)**: a percentage: "…eft / After the first tree: 100% / After 199 trees: 57% / 199 …" on 4.2
- info [M2] steps with "hold": false (they must play through): none in loop.json
