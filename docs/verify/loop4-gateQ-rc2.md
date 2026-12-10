# Gate Q (B16, loop4), the free lines on fixtures: rc2

- URL: http://localhost:5811
- Sizes: 1920x1080, 1280x720
- Presses from the arrival to the closing page (loop.json): 11; seconds on stage: 163.9 s at 1920x1080, 163.9 s at 1280x720
- Made by: docs/verify/loop4-gateQ.mjs (raw results: loop4-gateQ-rc2-1920x1080.json, loop4-gateQ-rc2-1280x720.json)

| Line | What the script reads | 1920x1080 | 1280x720 | Evidence |
| --- | --- | --- | --- | --- |
| Q1 | Stepping: the arrival, loop.json's presses (11 from the arrival to the closing page: one per step that holds, and the closing page) by → and PageDown, a press during a step lands on its end frame, ← and PageUp show the previous end frame, the keys leave the chapter, "Do it for me" reaches the closing page, a held frame's life changes nothing, the band's titles, the phone's list. | **FAIL** (1 of 41) | pass (41) | [1920x1080](img/loop4/rc2-1920x1080-frame-arrival.jpg) [1280x720](img/loop4/rc2-1280x720-frame-arrival.jpg) |
| Q2 | What he removed is gone (R75, R77, R78, R79), on every end frame and every frame sampled while steps play: the models table's words (read from round 3's loop.json), "1 model", "N + N + N", LightGBM, "N of 10", "evenings in 10", "<n>th of <n>", "It has not seen this summit", "On N hidden nights", "What gets fixed becomes history", "One small answer", "A model adds up many small trees", "Summit tonight", "Tonight becomes one more night", "How many reports tonight?"; gate N's removed words; the closing page unchanged. (Ten-part bars and circles standing for a count: reported by shape, judged by eye.) | pass (5) | pass (5) | [1920x1080](img/loop4/rc2-1920x1080-frame-closing.jpg) [1280x720](img/loop4/rc2-1280x720-frame-closing.jpg) |
| Q3 | The bridge (R76): press 3 ends on "Reports tonight?" and "Hours to fix?"; press 6 shows the same two; press 5's sum shows; our row's priority on press 7 equals press 6's and the data's; press 7's eight places sort by priority with BCC Food Court seventh; press 7 opens on press 6's rows. One example (C64): the other two reports only on press 1 and press 8. | pass (14) | pass (14) | [1920x1080](img/loop4/rc2-1920x1080-frame-3.1.jpg) [1280x720](img/loop4/rc2-1280x720-frame-3.1.jpg) |
| Q5 | Honest (C78): the model's label on every screen; "Sample report(s)" on presses 1 to 3; "Simulated" on the history table, the curve and the tiles; "Crews simulated" on presses 7 and 8; "Measured on N test reports" and "assumed" on press 9; "Our aim" on press 10; none of B14's banned words (gate M6, "retrains" among them). | pass (26) | pass (26) | [1920x1080](img/loop4/rc2-1920x1080-frame-arrival.jpg) [1280x720](img/loop4/rc2-1280x720-frame-arrival.jpg) |
| Q6 | Pace (R81): no step above rate 1 (loop.json's rate × pace); the chapter's seconds on stage (steps' lengths from window.__scene / rate × pace) at most 165 s. | pass (2) | pass (2) |  |
| Q7 | Everything else (free parts): every word 18 px or more and inside the frame, one loop per frame (large on the arrival, the closing lap's end frame and the closing page, else the thumbnail), no sideways scroll, the closing page in one screen, reduced motion shows end frames, no sound, no page errors, /how and /memory?view=model open clean, `git diff main...HEAD` touches nothing under "Leave alone". | pass (59) | pass (59) | [1920x1080](img/loop4/rc2-1920x1080-frame-arrival.jpg) [1280x720](img/loop4/rc2-1280x720-frame-arrival.jpg) |

Not read by this script:

- **Q4 True**: `node scripts/loop/check.mjs URL` and `uv run scripts/loop/figs.py --check` (the two parity checks among them). The walk checks only the bridge's figures it draws on (Q3).
- **Q6's other tools**: `node scripts/loop/check.mjs --words URL` and `node scripts/loop/pace.mjs` (the word budget and the read times).
- **Q7's other parts**: the smoke (`node scripts/gate/smoke.mjs URL`), the 1920x1080 frame budget on a production build.
- **Q8 Clear**: the three reads (the stranger, the back row, the number check) on presses 4 to 10, final frames, by fresh agents; three or more stranger fails keep production on `loop3`.
- The drawings Q2 names (ten-part bars, circles standing for a count): by eye on every end frame; the walk lists what it finds by shape.

## 1920x1080: 1 FAIL of 147 checks

- **FAIL [Q1] → from chapter 5 comes back to chapter 6's arrival**: chapter 6 on screen false; {"at":0,"step":0,"state":"idle","t":0,"far":7,"again":false}
- info [Q1] loop.json: 11 steps in 6 beats (2, 1, 1, 2, 2, 3); 11 presses from the arrival to the closing page (the brief: eleven, or as logged): steps that play on ("hold": false): 1.1 three-reports; presses: 1=1.2 one-chief, 2=2.1 signals, 3=3.1 history, 4=4.1 one-tree, 5=4.2 climb, 6=5.1 answers, 7=5.2 crews, 8=6.1 closes, 9=6.2 result, 10=6.3 aim, 11=the closing page
- info [Q2] ten-part bars and runs of equal circles, found by shape on the end frames (for the eye: drawings are judged by eye): none found
- info [Q3] press 6's rows top to bottom (for the eye: the cast's department order, not sorted): Rajwada food stalls sanitation; BCC Food Court sanitation; Yashwant Niwas Road women_safety; Rajendra Nagar traffic; Super Corridor roads; Chhatri Bagh water; Bengali Square streetlights; Brilliant Convention Centre event_ops
- info [Q7] animation-frame gaps on the steps from beat 4 that played by themselves (for the eye; the frame budget is read at 1920x1080 on a production build): 4.1: 1358 frames, p95 33 ms, max 267 ms, 1.6% over 50 ms; 5.1: 1472 frames, p95 17 ms, max 200 ms, 0.7% over 50 ms; 6.1: 599 frames, p95 100 ms, max 283 ms, 15.7% over 50 ms; 6.3: 281 frames, p95 67 ms, max 217 ms, 10.3% over 50 ms
- info [Q7] changed on this branch, for the eye (allowed only as the brief says; outside chapter 6's folders): web/src/components/story/loop/ring/geom.ts (loop/ring/ (only the closing lap, CLOSE)); web/src/components/story/loop/ring/index.tsx (loop/ring/ (only the closing lap, CLOSE))
- note: round4 read from loop.figs.json round4 (through data.ts); round 3's words from refs/tags/loop3; pace 1; 11 steps, 11 presses
- note: the closing page's words: Report | Signals | History | Models | Forecast | Our plan | 2026 | Built and working | One loop, running on simulated history. | 2027 | Ready for the next summit at BCC | The city's own reports take the place of simulated ones. More of Indore on the map, more local businesses on board. | 2036 | A Saathi for every Indian city | All of India on the loop, built on what Indor

## 1280x720: 0 FAIL of 147 checks

- info [Q1] loop.json: 11 steps in 6 beats (2, 1, 1, 2, 2, 3); 11 presses from the arrival to the closing page (the brief: eleven, or as logged): steps that play on ("hold": false): 1.1 three-reports; presses: 1=1.2 one-chief, 2=2.1 signals, 3=3.1 history, 4=4.1 one-tree, 5=4.2 climb, 6=5.1 answers, 7=5.2 crews, 8=6.1 closes, 9=6.2 result, 10=6.3 aim, 11=the closing page
- info [Q2] ten-part bars and runs of equal circles, found by shape on the end frames (for the eye: drawings are judged by eye): none found
- info [Q3] press 6's rows top to bottom (for the eye: the cast's department order, not sorted): Rajwada food stalls sanitation; BCC Food Court sanitation; Yashwant Niwas Road women_safety; Rajendra Nagar traffic; Super Corridor roads; Chhatri Bagh water; Bengali Square streetlights; Brilliant Convention Centre event_ops
- info [Q7] animation-frame gaps on the steps from beat 4 that played by themselves (for the eye; the frame budget is read at 1920x1080 on a production build): 4.1: 1363 frames, p95 17 ms, max 50 ms, 0% over 50 ms; 5.1: 1539 frames, p95 17 ms, max 50 ms, 0% over 50 ms; 6.1: 1057 frames, p95 17 ms, max 83 ms, 0.1% over 50 ms; 6.3: 377 frames, p95 33 ms, max 83 ms, 0.5% over 50 ms
- info [Q7] changed on this branch, for the eye (allowed only as the brief says; outside chapter 6's folders): web/src/components/story/loop/ring/geom.ts (loop/ring/ (only the closing lap, CLOSE)); web/src/components/story/loop/ring/index.tsx (loop/ring/ (only the closing lap, CLOSE))
- note: round4 read from loop.figs.json round4 (through data.ts); round 3's words from refs/tags/loop3; pace 1; 11 steps, 11 presses
- note: the closing page's words: Report | Signals | History | Models | Forecast | Our plan | 2026 | Built and working | One loop, running on simulated history. | 2027 | Ready for the next summit at BCC | The city's own reports take the place of simulated ones. More of Indore on the map, more local businesses on board. | 2036 | A Saathi for every Indian city | All of India on the loop, built on what Indor
