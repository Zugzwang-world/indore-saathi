# B15 EDGE lane

Built from [docs/briefs/B15-loop-round-3.md](../../briefs/B15-loop-round-3.md): "The chapter, press by press" rows 0, 1, 6, 7 and 8; "Press 1", "Press 6", "Press 7", "Press 8"; R63, R66, R71, C46, C53, C54, C55; appendix A's arrival, beat 1, beat 5, beat 6 and the closing page. Owns `loop/scenes/b1/`, `b5/`, `b6/`, `loop/Arrival.tsx`, `loop/Future.tsx`, `loop/future.css`, `loop/future-art.tsx`. Port 5509. Frames under `$OUT3/EDGE/` (`OUT3=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop3/out/loop-3`). Beats 1, 5 and 6 are trimmed, not rebuilt (C54).

## Done (first hand-back, T+60)

- **Press 1 (1.1 plays on into 1.2).** No redraw. From 6,150 ms into 1.2 the jam's and the dark road's cards, their routes and their agents (Traffic, Women safety, Streetlights) step back to 40%; the bins card glows in its colour; Sanitation and its route stay bright; "We follow this one." (`say(1,'follow')`) lands in amber just over the bins card, right of Sanitation's face. "The chief" steps up beside his head to make the room. "Sample reports" stays. `handOut` is now the bins card in Sanitation's hands (was the dark road's). 1.1 trimmed 8,500 to 8,000 ms (its last half second only waited on the landed hold).
- **Press 6 (5.1 plays on into 5.2).** Every marble rail is the kit's `TenBar` (flat parts, a dark ground under each), the words "8 of 10" kept; BCC's bar fills in order. One card added, the brightest thing on 5.1: `say(5,'ours')`, cut at ": " and " on " into three lines on paper with the bins report's colour at its edge (as its slip in beat 1), "45th of 2,352" large, a leader to BCC's hall. The other places, the legend and BCC's bar step back as it lands (4,500 ms). In 5.2 the card leaves with the bar. 5.2's history row (was a marble rail) is flat parts on a dark ground, `past` from `summit.tonight.with` (BCC's in10, was typed as nine), and the part that flies in now leaves the emptied bins (our report's fix), not the lamp.
- **Press 7 (6.1 rate 3, 6.2 plays on, 6.3 holds).** 6.2: the garbage lines lead, under each cloud at 42 units: Day 1 "Garbage as on any evening" (cream), Day 90 `garbage_lead` "Garbage: 1.9 times a usual evening" (amber, the brightest words); the bin in Day 90's cloud glows. The crowd answers drop a line, to 30 units and 78%; the light lines stay in the clouds' sky at 72%; the "12.6x" is cream at 34. They stay to 6.2's end and leave with Day 1 as 6.3 opens. 6.3: "Bins x1.9" is amber at the lead's size (the thread); nothing else changed. "It has not seen this summit" stays. Beat 6 had no marble or bead drawn (its nights are window pictures); its unused module-level read of beat 3's `tonight` label is gone (it would have thrown in dev once FIGS cleans beat 3).
- **The arrival.** The new hook keeps a sentence a line (it broke after "summit", leaving "at BCC." below). Nothing else changed.
- **The closing page.** "Our plan" and the 2036 words come from loop.json (FIGS). 2036's drawing is new (C55): Indore's lit blocks at the front with the loop round it (its light going round), and the loop's light hopping city to city along the horizon, twelve cities' dark skylines with lit windows, smaller with distance, then a line of specks to the drawing's end. No map, no border, no city named. "Indore Saathi" stays the largest thing. Nothing in my files says "Every ward" or "All of Indore" on screen.

## Lengths at rate 1 (C53)

- Press 1: 1.1 8.0 s + 1.2 7.4 s = 15.4 s (target 12).
- Press 6: 5.1 7.3 s + 5.2 9.0 s = 16.3 s (target 12).
- Press 7: 6.1 6.0 s at rate 3 (2.0 s on stage) + 6.2 9.0 s + 6.3 10.0 s = 21.0 s on stage (target 16).
- Not trimmed further: each would be a retime of choreographed character motion (C54 says trim, not rebuild). The lead's lever is `rate` in loop.json (FIGS).

## Calls (one line each)

- The bins card's "follow" label sits over the card's right half, not under it: under it is Sanitation's bin body.
- "The chief" moves beside his head when the follow label lands (they stacked otherwise).
- The ours card is paper like the beat 1 slips (the report's own card coming back), not a label; ART's "no pill, no badge" is about icons, and this is the report.
- The ours card's words are split in code at ": " and " on "; if FIGS changes the sentence, it falls back to fewer lines, never breaks.
- 5.2's flying part leaves the bins, not the lamp: the bins are the thread.
- 6.2's garbage line reads `garbage_lead` first, then `garbage` (FIGS kept both).
- 6.3's bins figure made amber: C54's "the bins report is the lit thread in each".
- The capture's `still --closing` films the closing page at 1.5 s of life, when the drawings have barely begun; EDGE films it built with its own script (`closing-built-*.png`).

## Open, for the lead

- The Ring (`loop/ring/`, leave-alone) draws a glass jar of beads at Signals and a tree with violet marble leaves at Models: on the arrival, the thumbnail, beat 6.1's large loop and the closing page (N2 "by eye").
- Beat 1.1's report lights (a spark leaving each phone) and 5.1's forecast lights falling onto the places are small glowing dots; they are the report and the forecast in motion, not data marbles, and were left.

## First hand-back (17:55 IST)

Branch `worktree-agent-a67fa55e14164c8ff`, committed; loop3 merged in twice (the second after FIGS's `garbage_lead`, 17:41). Every commit builds (`npm run build`, `tsc -p api`). Commits: 14b7897 (beats 1 and 5), 1884ceb (beat 6), f48b10f and 1c8afae (2036), 924735a (hook, 5.2's row ground, 6.3's bins, 1.1 trim), 8b64307 (N2's words out of comments and names).

Frames, `$OUT3/EDGE/r1/`, at 1920 and 1280 each:

- 1.2: `b1s2-{1920,1280}-end.png`, sheet `b1s2-1280-sheet.png`
- 5.1's held moment (its end, as it plays into 5.2): `b5s1-{1920,1280}-end.png`, sheet `b5s1-1280-sheet.png`
- 5.2: `b5s2-{1920,1280}-end.png`
- 6.2 (the middle is on the sheet; its end holds both garbage lines): `b6s2-{1920,1280}-end.png`, sheet `b6s2-1280-sheet.png`
- 6.3: `b6s3-{1920,1280}-end.png`
- the arrival: `screen-{1920,1280}-00-arrival.png`
- the closing page, built (life 9 s): `closing-built-{1920,1280}.png`; as `still --closing` films it (1.5 s, drawings barely begun): `screen-{1920,1280}-15-closing.png`

Errors on every capture: none.

Checks:
- Grep of EDGE's files for orb, bead, pearl, marble, lantern and the nine phrases: no hits (8b64307).
- Every number from `fig()` or `summit`: the follow, ours and garbage words are loop.json's labels; the history row's count is `summit.tonight.with` BCC's in10.
- Nothing under 30 units: the smallest added text is 30 (6.2's crowd answers, the ours card's head line).

Perf (`capture.mjs perf --beat 1/5/6`, 1920x1080), on a loaded machine. Load average was 4 to 28 while other lanes ran, and the same code measured up to twice as slow between runs. All steps were OVER:

- 1.1: median 18.3 to 24.1 ms. Its drawing was not changed (B14 recorded 10.4 ms).
- 1.2: 17.7 to 23.3 ms.
- 5.1: 27 to 43.9 ms (5,339 SVG nodes, nearly all the map's blocks).
- 5.2: 20.7 to 42.4 ms.
- 6.1: 21.4 to 31.3 ms.
- 6.2: 18.5 / 17.9 ms.
- 6.3: 15.5 / 18.3 ms.

These numbers are not a reading of the scenes. The lead needs to rerun them on a quiet machine. The lines are in `r1/log-perf_--beat_*.txt` and `r1/perf2/`.

6.2 goes by too fast to read. The two garbage lines land at about 6.0 s of 6.2's 9.0 s, so they are up about 3 s before 6.3 opens, with the crowd line under them. Options:
- hold at 6.2 (loop.json `hold`, one more press);
- a slower 6.2 rate;
- in round two, EDGE moves 6.3's clock 1.5 s later (all of `R` in b6/time.ts).

## Second hand-back (round two, the lead's 17:55 and 18:0x)

Merged loop3 with FIGS's b43e5b9 (6.2 holds; 1.1, 1.2, 5.1, 5.2 at rate 1.3) and the lead's ring. No step got longer. Frames are in `$OUT3/EDGE/r2/`.

1. **6.2 as a held step.**
   - Once the garbage lines are in, the question and Day 90's heading step back to 68%. Day 1's garbage line is at 82%.
   - On the held end frame, "Garbage: 1.9 times a usual evening" (amber, 42) is the brightest words.
   - Nothing driven by the step's clock moves after about 14.3 s. I diffed frames at a fixed life: only the band's progress bar and the ring thumbnail change.
   - The last 0.4 s only waited on 6.3, so 6.2 now ends at 14.6 s (was 15.0). 6.3's clock (`R`, `START[2]`, `END[2]`) moves 400 ms earlier, and 6.3's length is unchanged.
   - The two bottom lines rise 5 and 8 units, clear of the honest band (overlap had found them 2 px into it).
   - Frames: `b6s2-{1920,1280}-end.png`.
2. **Words at rate 1.3** in 1.1, 1.2, 5.1 and 5.2 (`overlap`, both sizes, every 250 ms; times from EDGE's word timer, in real seconds).
   - **Cut or overlapping:**
     - 1.1 at 0 ms: the ring's station names from the arrival's ring flight ("Report" over the title band; "Signals" outside the frame). This is the ring's move, not EDGE's.
     - 1.1 at 7.5 s: the dark road's phone text, at 2 to 3 px, is too close. It is a drawing at that size.
     - 5.2 at 0.75 s: our card over the first crew's "18:00". It came in with this round's longer card and is fixed: the card is gone by 0.55 s.
     - None of these is on an end frame.
   - **Up under 2 s:**
     - 1.1: each phone's report text is up 1.0 s (bins), 0.85 s (jam) and 0.7 s (dark road). The card titles that carry them stay.
     - 1.2: the chief's open slips show their text for 0.5, 0.2 and 0.15 s.
     - 5.1: "Summit tonight", flying to BCC, is up 0.2 s.
     - 5.2: each crew's time tag is up 1.7 s, one at a time by design. The patrol's tag (0.2 s, under the push) is removed.
     - Our card was up 2.2 s. It now lands 0.3 s sooner (4.2 s) and is up about 2.5 s in all.
     - Words that land late in 1.2 ("Eight AI agents", "We follow this one.") are on the held frame.
3. `capture.mjs`: the closing page's still now ticks life 9 s in 100 ms steps, so it films the page built. That was the only change to the file. Frames: `screen-{1920,1280}-15-closing.png`.
4. `check.mjs --timing` gives a press length as the sum of the steps up to each hold; there is no per-press line.
   - Press 1 (1.1 and 1.2) 11.9 s.
   - Press 2 (2.1) 13.0 s.
   - Press 3 (3.1) 16.0 s.
   - Press 4 (4.1) 16.6 s.
   - Press 5 (4.2) 9.0 s.
   - Press 6 (5.1 and 5.2) 12.5 s.
   - Press 7 (6.1 and 6.2) 10.6 s.
   - Press 8 (6.3) 10.0 s.
   - Press 9: the closing page, built in 7.5 s.
   - On stage: 99.6 s (was 100.0; EDGE's 6.2 trim).
   - The check still FAILs: 110.9 s at rate 1, against a 100 s limit, because the check counts rate 1.
