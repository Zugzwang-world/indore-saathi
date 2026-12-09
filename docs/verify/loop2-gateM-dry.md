# Gate M (B14, loop2), the free lines on fixtures: dry

- URL: http://localhost:5831
- Sizes: 1440x900
- Made by: docs/verify/loop2-gateM.mjs (raw results: loop2-gateM-dry-1440x900.json)

| Line | What the script reads | 1440x900 | Evidence |
| --- | --- | --- | --- |
| M1 | The arrival: the large loop, alive, with the hook and the three years; nothing of round 1; six chapters on the rail. | **FAIL** (1 of 7) | [1440x900](img/loop2/dry-1440x900-frame-arrival.jpg) |
| M2 | Stepping: 14 steps by → and PageDown, a press during a step lands on its end frame, ← and PageUp show the previous end frame, the keys leave the chapter at both ends, "Do it for me" reaches the closing page, a held frame's life changes nothing. | pass (40) | [1440x900](img/loop2/dry-1440x900-frame-arrival.jpg) |
| M3 | Layout: thumbnail beside the title on beats 1 to 5, large on the arrival, 6.1's end frame and the closing page (thumbnail on 6.2 and 6.3); one loop per frame; every word inside the frame and at least 18 px. | **FAIL** (4 of 63) | [1440x900](img/loop2/dry-1440x900-frame-2.1.jpg) |
| M4 | What he removed is gone; the closing page has no source line and no links; "Indore Saathi" is its largest text. | pass (4) | [1440x900](img/loop2/dry-1440x900-frame-closing.jpg) |
| M6 | Honest: "Sample reports", the model's label on every screen, "Simulated" (beat 3), "Trained once" (4), "Crews simulated" (5), the honest line and the proof line on 6.3 (no 222, 174 or 560); no banned word ("right now" allowed). | **FAIL** (1 of 24) | [1440x900](img/loop2/dry-1440x900-frame-6.3.jpg) |
| M9 | Everything else (free parts): /how and /memory?view=model open clean, no sideways scroll, the phone's list, reduced motion shows end frames, no sound. | pass (10) | [1440x900](img/loop2/dry-1440x900-reduced-2.1.jpg) |

Not read by this script (by eye, or other tools): M5 (`node scripts/loop/check.mjs`, `uv run scripts/loop/figs.py --check`), M7 (the jury), M8 (the timed run and frame budget), M9's smoke and gate S, M10 (`git diff main --stat`), and the parts of M1 to M6 listed in the hand-back.

## 1440x900: 6 FAIL of 148 checks

- **FAIL [M1] the arrival shows the three years**: none
- **FAIL [M3] 2.1: no word under 18 px; every word inside the frame**: 33 words, smallest 19px; under 18: none; outside: none; under the rail: "Recent reports" at 129,479; "reports here last night" at 85,405 ([shot](img/loop2/dry-1440x900-frame-2.1.jpg))
- **FAIL [M3] 2.2: no word under 18 px; every word inside the frame**: 29 words, smallest 19px; under 18: none; outside: "Dec" at 1433,316-1482,356; "14" at 1444,347-1479,384 (off screen); under the rail: "Street" at 31,362; "lights" at 106,362; "the" at 31,394 ([shot](img/loop2/dry-1440x900-frame-2.2.jpg))
- **FAIL [M3] 4.1: no word under 18 px; every word inside the frame**: 15 words, smallest 19px; under 18: none; outside: none; under the rail: "at this time of day, last 28 days?" at 126,588; "More than 10 reports here" at 120,461; "at any hour, last 7 days?" at 79,491 ([shot](img/loop2/dry-1440x900-frame-4.1.jpg))
- **FAIL [M3] 4.3: no word under 18 px; every word inside the frame**: 10 words, smallest 19px; under 18: none; outside: none; under the rail: "199 trees" at 90,689 ([shot](img/loop2/dry-1440x900-frame-4.3.jpg))
- **FAIL [M6] 6.3: the proof line ("On N hidden nights it named more trouble spots than the best simple rule.")**: missing ([shot](img/loop2/dry-1440x900-frame-6.3.jpg))
- info [M2] steps with "hold": false (they must play through): none in loop.json
- info [M4] near the removed things (nights kept back, time to fix): for the eye: 4.3: "…y reports tonight? / How long to fix? / Is this report real? / 199…"
- info [M6] "corrects" (each new tree corrects the ones before it: boosting, not a claim about a forecast), for the eye: on 4.2
