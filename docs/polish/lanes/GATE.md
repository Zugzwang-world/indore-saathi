# GATE (B18): gate U's walk

Lane: `docs/verify/polish-gateU.mjs`, `docs/verify/polish-gateU-*.json`, `docs/verify/polish-gateU.md`, this file. Branch `worktree-agent-a046fe31c1d278d72`.

## How to run

From a worktree whose root holds `.vercel/project.json` (copy it from the main checkout's `.vercel/`; `vercel env run` refuses without it; the folder is gitignored):

```
vercel env run -e preview -- node docs/verify/polish-gateU.mjs --url https://indore-saathi-git-polish-hrizzup.vercel.app \
  --sizes 1440x900,1920x1080,1280x720,390x844 --webkit
```

Sizes run in parallel (one browser each; `--serial` to run one after another). `--skip-doit`, `--skip-u6`, `--out DIR` (default `docs/verify`), `--shots DIR` (default `$OUT5/gate`). About 8 minutes for the full set. For the frozen build, pass its fixed URL (tag `polish-rc`), never the branch alias.

## Done

- The walk, adapted from gate Q's (`loop4-gateQ.mjs`, its helpers from `loop4-lib.mjs`): U1, U2, U3, U5, U6 (the fixture parts), U7 (the free parts), per size, pass or fail per line with the evidence; record `polish-gateU-<size>.json`, `polish-gateU-webkit-1440x900.json`, `polish-gateU-u6.json`, summary `polish-gateU.md`.
- Tested on the polish preview at 23:05 (1440x900, U6) and with the full set after.

## Calls (each [D], one line each)

- [D] Presses: one per block, 43 (2, 7, 4, 6, 4, 4, 3, 6, 4, 3), then one more to the closing page: 44 key presses from the arrival, counted per screen against loop.json and the brief.
- [D] "Nothing moves between presses": the live slot's SVG (`.lp-slot-live`; the engine adds a words copy and the next block's prerender beside it once a block holds) read as one signature per element at 300 ms and 1.5 s after the block lands, then at 1.9, 2.3, 2.7 s; an element that changed from 300 ms to 1.5 s and then stayed still to 2.7 s fails (late motion); one that keeps changing is the ambient life, reported. A late element that moved under 1 scene unit is reported, not judged. On a screen with ambient life (elements that keep changing, or a count that moves), a block that does not pass cleanly is info and its id is listed as "left to the eye" (elements are paired by place, so a changing count makes the late list noise); a quiet screen stays judged: late motion or a count that changes there fails.
- [D] A block's motion: its length from `window.__scene` (end minus the previous end, rate 1) over 4,000 ms fails; the wall time to "held" is reported beside it.
- [D] ← tested on signals-time, tree-q4, econ-thinks; a press during a block on history-more, answers-sort, loop-closed.
- [D] U2 "7 days": only a "7 days" not after "last" fails (the tree's questions say "last 7 days", R93), read on the flat text. "→" judged only on the signals screen (the list's "rank 69 → 45" is C's own). "BCC" judged only on the answers and crews screens. 2.6 s only on the economics screen, not on its first block. The footer line only on the history screen (`footer` "history").
- [D] U3: "0.20", "0.18", "0.5", "4.7", "4.4" standing alone fail on the tree, list, answers, crews and loop end frames; round5's ten priorities (two decimals) from the answers' priority block, its reports expected (three decimals) on every answers block, the tree's 0.203 and 0.180, the list's sum, the crews' priorities, the loop's 0.203, and the economics' parts adding up to its figure; every figure string listed for the number check.
- [D] U6 on fixtures, at 1440x900: Reset = the visible button whose text is loop.json's `stage.reset`; "the chat empties" = no `.bubble.citizen` left in chapter 3; "the chapter stays" = chapter 3 at the window's middle; "no reload" = a window marker survives; under 2 s. Shift+R also tested typed in the chat field (must not reset).
- [D] The stall line: a live page (no mock) with `/api/turn` held by Playwright, never answered and never passed on (nothing reaches the server); shown between 11 and 16 s, not at 6 s.
- [D] No paid call: every `/api` call but a GET refused (503), GETs with `recompute` refused; POST `/api/reset` passes only for a visitor's own `t-*` room (free; what every page load does).
- [D] WebKit parity at 1440x900: the same block walk in Playwright's WebKit (27.2 from the cache, no download), the text set per block equal to Chromium's; each WebKit word is matched to the nearest Chromium word with the same text; over 40 px fails, 6 to 40 px reported (font metrics).
- [D] "Do it for me" once, at 1440x900 (the brief names no size), 360 s at most.
- [D] The deployed stage's block ids are compared with this worktree's loop.json: a mismatch means the preview lags the files the walk reads.
- [D] Skipped the lead's dev page: it is the loop harness, not `/?mock=1&chapter=6`, and the walk reads the story page.
- Advisor consulted a second time (23:31): the rest check's verdict on living screens became info with their ids left to the eye; checked that the lone "4.4" check is sound (the answers now write 4.45 and 4.73); the record of the final run is the 23:35 one if it finished in time.
- Advisor consulted once (23:03): added the WebKit launch to the run, read "7 days" on the flat text only, refused `recompute` GETs, the live-slot SVG, the stale-preview line, the reload marker, dropped a stray click before Shift+R.

## Left to the eye (not read by the walk)

U2's drawings (a highlighted signal name, a highlight on the answers screen before the sort, the strip drawn); U4 (`check.mjs`, `figs.py --check`, `rows_read.mjs`); U6's live turn, Reset live in the `demo` room, `/api/health`; U7's smoke, reduced motion, the frame budget, `git diff`; U8.

## Result on the polish preview (23:20 IST run, https://indore-saathi-git-polish-hrizzup.vercel.app, its deployed block ids equal loop.json's)

The same fails at 1920x1080, 1440x900 and 1280x720. U1 passes the presses (43 blocks, 2, 7, 4, 6, 4, 4, 3, 6, 4, 3, then the closing page), the dots, the titles, ← (three screens), a press mid-block (three screens) and "Do it for me" (175 s); it fails 15 blocks over 4,000 ms (history 4,500 each, answers 6,425 each, crews about 5,130, economics 4,200, as the preview drew them at 23:20) (round 4's screens cut evenly by `asScreen`); the rest check on the summit and the crews street (three-reports, one-chief, crews-room, crews-ahead, crews-citizen) did not pass cleanly and is now left to the eye there. U2 fails on round 4's words still drawn (signals "Bright: changed by this report", "0 → 1"; "BCC Food Court" on the answers; "2.6 s" on the economics' first block). U3 passes the tree and the list; fails the answers (round 4's eight rows), the crews, the loop's Models card and the economics' parts (those screens not landed yet). U5 lacks "Sample photo". U6 fails as expected (Reset, Shift+F, the "Recorded" tag and the stall line not on the preview yet; the stall check held 2 `/api/turn` requests, nothing reached the server). U7 passes at every size; WebKit draws the same words as Chromium on all 43 end frames, no word over 40 px off. The phone shows ten posters, one a screen.

WebKit, for the eye (not judged; five browsers were running at once): crews-room took 10.2 s from the press to held against a 5.1 s block, the other two crews blocks 8.6 s. Chapter 6 has had Safari-only fixes before (DECISIONS 299, 301): worth one look in Safari on the crews screen.

U6's pass path has never been seen: Reset, Shift+F, the "Recorded" tag and the stall line were not on the preview, so the selectors (a visible button whose text is exactly "Reset", `.bubble.citizen` in chapter 3, a leaf whose text is exactly "Recorded", the stall words anywhere in the page) are unproven until STAGE's work deploys.

## The live path on the preview at 23:40 (STAGE's work deployed; `polish-gateU-u6.json`)

Reset (the rail's button) passes: the chat empties in 37 ms, chapter 3 stays, no reload. Shift+R passes (6 ms) and is ignored in the chat field. Shift+F from the recorded run goes live (mock=1 leaves the URL, "Recorded" goes, chapter 3 stays). Shift+F back FAILS: on the live page the second Shift+F left the URL at `/?chapter=3&room=t-…`, no "Recorded" tag, within 6 s; not yet known whether the page ignored it (a focused field?) or the walk pressed too early: check by hand. "Recorded" shows on a `?mock=1` load. The stall line shows at 12.1 s with `/api/turn` held (2 requests held, nothing reached the server). The committed size records (1920x1080, 1440x900, 1280x720, the phone, WebKit) are the 23:20 run, before the rest check's verdict change: their rest-check FAILs on the summit and crews blocks are now info under the current script.
