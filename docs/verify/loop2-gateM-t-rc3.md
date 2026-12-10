# Gate M (B14, loop2), the free lines on fixtures: t-rc3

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

