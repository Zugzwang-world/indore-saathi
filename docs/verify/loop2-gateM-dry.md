# Gate M (B14, loop2), the free lines on fixtures: dry

- URL: http://localhost:5831
- Sizes: 1440x900
- Made by: docs/verify/loop2-gateM.mjs (raw results: loop2-gateM-dry-1440x900.json)

| Line | What the script reads | 1440x900 | Evidence |
| --- | --- | --- | --- |
| M1 | The arrival: the large loop, alive, with the hook and the three years; nothing of round 1; six chapters on the rail. | pass (7) | [1440x900](img/loop2/dry-1440x900-frame-arrival.jpg) |
| M2 | Stepping: 14 steps by → and PageDown, a press during a step lands on its end frame, ← and PageUp show the previous end frame, the keys leave the chapter at both ends, "Do it for me" reaches the closing page, a held frame's life changes nothing. | pass (40) | [1440x900](img/loop2/dry-1440x900-frame-arrival.jpg) |
| M3 | Layout: thumbnail beside the title on beats 1 to 5, large on the arrival, the end of beat 6 and the closing page; one loop per frame; every word inside the frame and at least 18 px. | **FAIL** (3 of 59) | [1440x900](img/loop2/dry-1440x900-frame-2.1.jpg) |
| M4 | What he removed is gone; the closing page has no source line and no links; "Indore Saathi" is its largest text. | pass (4) | [1440x900](img/loop2/dry-1440x900-frame-closing.jpg) |
| M6 | Honest: "Sample reports", the model's label on every screen, "Simulated" (beat 3), "Trained once" (4), "Crews simulated" (5), "has not seen this summit" (6); no banned word. | **FAIL** (2 of 22) | [1440x900](img/loop2/dry-1440x900-frame-arrival.jpg) |
| M9 | Everything else (free parts): /how and /memory?view=model open clean, no sideways scroll, the phone's list, reduced motion shows end frames, no sound. | pass (10) | [1440x900](img/loop2/dry-1440x900-reduced-2.1.jpg) |

Not read by this script (by eye, or other tools): M5 (`node scripts/loop/check.mjs`, `uv run scripts/loop/figs.py --check`), M7 (the jury), M8 (the timed run and frame budget), M9's smoke and gate S, M10 (`git diff main --stat`), and the parts of M1 to M6 listed in the hand-back.

## 1440x900: 5 FAIL of 142 checks

- **FAIL [M3] 2.1: no word under 18 px; every word inside the frame**: 17 words, smallest 19px; under 18: none; outside: none; under the rail: "Recent reports" at 120,471; "reports here last night" at 89,401 ([shot](img/loop2/dry-1440x900-frame-2.1.jpg))
- **FAIL [M3] 4.1: no word under 18 px; every word inside the frame**: 15 words, smallest 19px; under 18: none; outside: none; under the rail: "More than 10 reports here" at -2,452; "at any hour, last 7 days?" at 107,493 ([shot](img/loop2/dry-1440x900-frame-4.1.jpg))
- **FAIL [M3] 6.3: the end of beat 6: the loop is large**: floating (small) 100x100 at 166,15; large means height >= 315px ([shot](img/loop2/dry-1440x900-frame-6.3.jpg))
- **FAIL [M6] none of the banned words on any frame (retrains, accurate, correct, right (whole word), trained on citizens' data, MAE, a percentage, the chief's answer, TiE 2027, cleanest)**: right (whole word): "…calendar / Weather / The city right now / Dec / 14 / From the cit…" on 2.1, 2.2
- **FAIL [M6] beat 6 says the model has not seen this summit**: missing
- info [M2] steps with "hold": false (they must play through): none in loop.json
- info [M3] 6.1: beat 6 (the loop's size, for the eye): floating 518x518 at 541,211; large means height >= 315px
- info [M3] 6.2: beat 6 (the loop's size, for the eye): floating (small) 100x100 at 166,15; large means height >= 315px
- info [M4] near the removed things (hidden nights, the simple rule, time to fix): for the eye: 4.3: "…y reports tonight? / How long to fix? / Is this report real? / 17 …"; 6.3: "… at BCC, 2027 / 18:00 / On 28 hidden nights it named more trouble spots t…"
- info [M6] "corrects" (each new tree corrects the ones before it: boosting, not a claim about a forecast), for the eye: on 4.2
