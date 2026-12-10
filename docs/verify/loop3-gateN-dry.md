# Gate N (B15, loop3), the free lines on fixtures: dry

- URL: http://localhost:5520
- Sizes: 1440x900
- Made by: docs/verify/loop3-gateN.mjs (raw results: loop3-gateN-dry-1440x900.json)

| Line | What the script reads | 1440x900 | Evidence |
| --- | --- | --- | --- |
| N1 | Stepping: the arrival, 8 presses (9 with 6.2 held) by → and PageDown to the closing page, a press during a step lands on its end frame, ← and PageUp show the previous end frame, the keys leave the chapter, "Do it for me" reaches the closing page, a held frame's life changes nothing, the phone's list. | **FAIL** (1 of 33) | [1440x900](img/loop3/dry-1440x900-frame-arrival.jpg) |
| N1 | Stepping: the arrival, 8 presses (9 with 6.2 held) by → and PageDown to the closing page, a press during a step lands on its end frame, ← and PageUp show the previous end frame, the keys leave the chapter, "Do it for me" reaches the closing page, a held frame's life changes nothing, the phone's list. | **FAIL** (1 of 33) | [1440x900](img/loop3/dry-1440x900-frame-arrival.jpg) |
| N6 | Everything else (free parts): every word 18 px or more and inside the frame, one loop per frame, no sideways scroll, reduced motion shows end frames, no sound, /how and /memory?view=model open clean. | pass (44) | [1440x900](img/loop3/dry-1440x900-frame-arrival.jpg) |
| N2 | What he removed is gone: the orbs' legend, "199 trees", "Still wrong", the grove's count, "56 real places", "How a city behaves", the festival card, "Every ward", "All of Indore"; the closing page has no source line and no links; "Indore Saathi" its largest text. (Orbs, beads, marbles and lanterns as drawings: by eye.) | pass (5) | [1440x900](img/loop3/dry-1440x900-frame-closing.jpg) |
| N5 | Honest: "Sample reports" where the three show, "Sample report" on the bins card, "Sample words" and "Simulated" on the table, the model's label on every screen, "Trained once", "Crews simulated", the honest line on 6.3; no banned word. | **FAIL** (2 of 19) | [1440x900](img/loop3/dry-1440x900-frame-arrival.jpg) |
| N6 | Everything else (free parts): every word 18 px or more and inside the frame, one loop per frame, no sideways scroll, reduced motion shows end frames, no sound, /how and /memory?view=model open clean. | pass (44) | [1440x900](img/loop3/dry-1440x900-frame-arrival.jpg) |

Not read by this script: N4 (`node scripts/loop/check.mjs`, `uv run scripts/loop/figs.py --check`), N6's smoke and `git diff main --stat`, N7 (the strangers' reads), N8 (time and frame budget), and the drawings N2 names (by eye).

## 1440x900: 5 FAIL of 104 checks

- **FAIL [N1] loop.json: 11 steps, 7 that hold (2, 1, 1, 2, 2, 3 = 11 steps; 8 presses, or 9 with 6.2 held)**: 2, 1, 1, 2, 2, 3 steps; 7 hold
- **FAIL [N5] "Simulated" on beat 3 (besides the model's label)**: missing
- **FAIL [N3] beat 2 shows the bins report's own words**: missing "The bins at the BCC food court are overflowing."
- **FAIL [N3] beat 3 shows the bins report's own words**: missing "The bins at the BCC food court are overflowing."
- **FAIL [N5] "Sample words" on the table (beat 3)**: missing
- info [N1] steps with "hold": false (they must play through): 1.1, 5.1, 6.1, 6.2
- info [N5] banned words present only in the DOM (hidden text or labels), for the eye: right (whole word; "right now", appendix A's label, left out): "right"
