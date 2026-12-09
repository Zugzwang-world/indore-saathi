# B13 lane ENGINE: the stage, the dial, the keys

Branch `loop-engine-wt` (not `loop-engine`: the harness isolated this lane in its own worktree, `.claude/worktrees/agent-a042bf062dd59ada5`, and refuses git in the `loop-engine` worktree; `loop-engine-wt` was cut from `loop-engine` at e2c55f8). Dev page on port 5301.

## Calls

- 18:25 Worked on branch `loop-engine-wt` in the harness's own worktree; told the lead by message. The `loop-engine` worktree is untouched.
- 18:27 The dev page has its own Vite config (`loop/dev/vite.config.ts`, root = that folder) with its dep cache in `<worktree>/out/loop/vite-cache`, because `web/node_modules` is shared by every worktree and two lanes writing one `.vite` cache would collide.
- 18:28 The stage's state lives at module level (`engine/store.ts`), as B12's `learn/Frame.tsx` did, so the keys, StoryPage's run, the dial and the dev page step one stage.
- 18:30 Capture adds `window.__seek(ms)` (a beat's own ms, exact at any rate) besides the reference's `__start` and `__tick`, and `window.__loop` (next, prev, go, snap) so the capture can film the chapter. `__scene` also carries `rate` and `keys`.
- 18:31 A missing `{{KEY}}` in a beat's title or line leaves the figure out rather than throw (FIGS's keys were not in yet).
- 18:33 `engine/stage.tsx` keeps the contract's exports; the state is in `engine/store.ts`, the drawing in `engine/drawing.tsx`, the chrome in `LoopPanel.tsx`, so nothing imports in a circle. `LoopStage` takes an optional `head` (the chapter's number, title, line, actions, note) besides the contract's props.
- 18:34 The dial's names are HTML at a fixed px size round an SVG ring, so they stay 18 px or more at every stage size while the ring scales. Docked, the column is 28% of the stage (330 to 520 px); the ring fills what the names leave.
- 18:35 (replaced at 18:50) Beat 6: the dial sat large at `DIAL6` over the beat's drawing, drawing only its ring.
- 18:36 "222 of 560" sits at the dial's centre once beat 6 has been shown and he is on another screen (it is S4's meter in beat 6 itself; the future page hides the dial). A stop passed keeps its figure when he steps back (`far`, the furthest screen shown).
- 18:36 The dial's figures and their few words are in `Dial.tsx` as `{{KEY}}` templates (`SIGNALS_N`, `MODEL_HISTORY_DAYS`, `MODELS_N`, `REPLAY_DAY90_CHIEF_TTF_H`, `MODEL_DAY90_HITS_N/M`): a contract ask for FIGS to move them into `loop.json` (`labels.dial`).
- 18:37 The arrival's head has a "Start" button (loop.json `labels.start`) beside "Do it for me": the mouse's way into beat 1.
- 18:38 Chapter 6's section is one screen (`.story .s-ch-6 { height: 100svh }`); under 700 px it grows to the posters' list.
- 18:39 "Start over" also puts the loop back on the arrival (`resetLoop()` in StoryPage's forgetProgress). "Do it all for me" ends with chapter 6 in view (the closing frame it scrolled to is gone).
- 18:41 Chapter 6's number, side and buttons are 18 px on the stage (story.css's shared `.s-num` is 16 px at 1280).
- 18:42 The hand-off (stretch, landed early): when a beat follows the one before it (1 to 5; never with reduced motion, never on ←), the last poster stays over the next beat's first frame and fades in 300 ms; if both beats export anchors (`handOut` on the last, `handIn` on the next) the poster also moves and scales so the one meets the other. Beat 5 to 6 is a plain fade: the stage's layout changes there.
- 18:43 The dial's centre is CAST's `Chief` and eight `AgentNode`s (lit), not icons of its own: one cast.
- 18:44 Perf, all six beats live at 1920x1080 (stubs for 1 and 5): 0 frames over 50 ms in any beat (worst 17 ms).
- 18:45 "Do it for me" on the chapter: beats 1 to 6 each play to their poster, 1.2 s on each, then the future page, at 93.8 s (dev page, 1440x900).
- 18:50 The lead's call: beat 6 draws its own loop (S4's ring at 520, 330, radius 145; `DIAL6` now says so). The stage hides its dial at 6: on the step from 5 the docked dial glides to the beat's ring in 650 ms and fades as it lands. The model's label sits in a strip under the scene there, one line. The dial's centre shows "222 of 560" on any later screen.
- 18:50 The future page builds the first time he steps onto it and shows built when he comes back to it (`again` in the stage's state) or under reduced motion. The keys stop there.
- 18:51 `?beat=N&still&capture` is the poster (still wins over capture's seek to 0); `capture.mjs frames --chapter` films the chapter stepped by the keys (arrival, six posters, the future page).
- 18:52 Docked dial: the column is 33% of the stage (360 to 560 px), the stop names and figures 20 px, the model's label 19 px.
- 18:53 The ring's light holds still while a beat plays: no animation at all, parked just past that beat's stop; it orbits on from there while the poster holds.

## Hand-back, round 1 (18:55 IST)

Landed on `loop-engine-wt`: the stage in chapter 6 (LearnPanel is a thin wrapper; nothing under learn/ is imported), the keys (useStageKeys(6): a press plays one beat and holds its poster, a press with more than 500 ms left lands on the poster, ← the previous poster with no replay, ← on the arrival to chapter 5, after beat 6 the future page, then nothing), the arrival (head left, dial large right, light travelling; "Start" and "Do it for me"), the dial (five stops in CAST's StopIcon, the chief and eight agents in CAST's pieces, lit stop amber, passed stops keep their figure, click a stop to play its beat), the model's label as HTML on every screen, each beat's title and line over its scene, the hairline, the posters held, the hand-off between beats 1 to 5, the phone's list (under 700 px: the head, the label, six posters, the future page), reduced motion (posters only), "Do it for me" and "Do it all for me", "Start over" resets the loop. Nothing makes a sound.

- Contact sheets (1280x720): the chapter stepped, `out/loop/engine/chapter-1280-sheet.png`; the arrival, `out/loop/engine/arrival-1280-sheet.png`.
- Perf: every beat 0 frames over 50 ms at 1920x1080 (worst 17 ms).
- For the lead: the thin frame round the scene in beats 1 and 5 is the stub's own rect (`scenes/stub.tsx`, line 8, the lead's file); it goes when S1's beats 1 and 5 land, or drop that rect. The dial's figure templates (in Dial.tsx) want a home in loop.json (`labels.dial`) if FIGS takes them.

## Round 2 (from 18:56 IST)

- 18:57 The dial's figures and words come from loop.json's labels (`dial_signals` ... `dial_forecast`, each `_words`, `dial_centre`, `dial_centre_words`) through `say(0, key)`, so `fill`/`fig`: no word or digit in Dial.tsx. Docked shows the figure; the arrival adds the words. Once beat 6 has been seen, the dial's centre shows the day-90 picks (`dial_centre`, its first word large, the rest under it; on the arrival also `dial_centre_words`) in place of the chief and the agents, which would crowd it.
- 19:00 The hand-off layer ends on its own animationend (a 1.5 s net if no animation runs; none in capture, so the film holds it), and covers 5 to 6 too.
- 19:01 5 to 6, one ring at a time: the dial no longer glides; it fades out where it stands in 200 ms, and beat 6's drawing (its ring at kit.ts DIAL6, the lead's value, untouched) fades in only after, from 200 ms. Beat 5's poster fades in its old docked box (kept in stage px) while the scene takes the whole stage at once. `capture.mjs handoff --beat 5` shows the dial gone by 200 ms and beat 6's ring from 240 ms.
- 19:02 The hand-offs, judged on `capture.mjs handoff` sheets with the real beats: 1 to 2 moves (beat 1's sample report lands on beat 2's card); 2 to 3 is in place (the anchors are the same point); 3 to 4 fades (beat 3's handOut at 430, 430 and beat 4's sheet at about 250, 560 are a third of the stage apart: a slide of the whole year's sheet read as a jump); 4 to 5 moves (the 17 models shrink into beat 5's row of seals); 5 to 6 fades (above). `MOVES` in LoopPanel.tsx.
- 19:03 The chapter's film sets the stage's own CSS motion (hand-off, the dial's move, the words' fade) to the beat's clock for each beat's first 1.1 s, so the film shows the hand-offs as they play, not as a cut.
- 19:04 Arrival to beat 1 (`capture.mjs handoff --beat 0`): the model's label jumped into the ring as the dial shrank (its top was the new size at once). It now hangs from the dial's bottom edge (`calc(100% + px)`) and, as it reflows to a new width, re-enters 500 ms after the step; the stop names ease their size.
- 19:05 The pack's film is filmed with no edit in flight (the first take ran while I changed CSS under the dev server; thrown away).
- 19:09 Beat 5's token comes back into the loop (the lead's top item; `engine/ride.tsx`): at 11.0 s of beat 5's own time (the clock scales it by the rate) an amber dot with a short glowing trail appears at beat 5's handOut, where S1's token fades; it flies onto the dial's ring at the Forecast stop by 11.38 s, rides the last arc to Report by 11.78 s, and Report flashes amber to 12.0 s. From 11.78 s and on the poster Report stays softly lit (the Dial's `home`), Forecast keeps its figure, and the ring's light sets out again from Report. While beat 5 plays the dial's own light is hidden (the ride is the light). Reduced motion and the still: no ride, Report lit. `capture.mjs frames --beat 5 --at 10900,...,12000` shows it.
- 19:10 The flight from the scene's edge to the Forecast stop arcs a little upward and crosses the ring's right side in about 0.4 s; there is no path to the Forecast stop from the right that crosses nothing.
- 19:13 At 6 the dial fades out with beat 5's look (Forecast lit, Report home), so nothing on it changes as it goes. S4's measurement (the dial landing 43 px low and 5% large) was of round 1's glide, which is gone: the dial no longer moves at 6 (the lead's option b, stricter: it is gone by 200 ms, and beat 6's drawing starts to show only from 200 ms).

## Hand-back, round 2 (19:16 IST)

- The ride (the new top item): `out/loop/engine/beat5-1280-sheet.png` (10.9 s to 12.0 s); the poster under reduced motion, Report lit and no ride, `out/loop/engine/beat5-1280-poster.png`.
- 1. The dial's words come from loop.json's `dial_*` labels; none in Dial.tsx.
- 2. Beat 5 to 6: no frame shows two rings (`out/loop/engine/handoff5-1280-sheet.png`).
- 3. Hand-offs: 0 to 1 and 1 to 5 in `out/loop/engine/handoff0-1280-sheet.png` ... `handoff4-1280-sheet.png`. Moves: 1 to 2, 4 to 5. In place: 2 to 3. Fades: 3 to 4 (the anchors are a third of the stage apart), 5 to 6.
- 4. The pack's film: `out/loop/engine/loop-1920.mp4`, 110.2 s, 1920x1080 at 30 fps, video only (no sound stream); arrival 2 s, each beat once, each poster 2 s, the future page built and held. Live perf at 1920x1080: no frame over 50 ms in any beat (worst 50 ms exactly in beat 5 before the ride, 33 ms after).
- 5. The phone's list: `out/loop/engine/phone-390-posters.png`; chapter 6 under reduced motion (beat 3's poster): `out/loop/engine/reduced-1280-beat3.png`.
- For the lead: on the phone's 4:3 posters, anything a beat draws outside the 1200 x 900 safe area is cut (beat 2's "Claude reads it" at the left edge); beat 3's "28 nights kept for the test" sits on "Monsoon" at that size. Both are the beats' own.
