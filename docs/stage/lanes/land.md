# B12 LAND: the landing and chapter 2

Built from brief B12 (`docs/briefs/B12-stage-round-1.md`), section "LAND". Lane: Opus 5.5 xhigh, 8 Dec 2026, from 13:57 IST.

## Calls made

- **Branch.** The harness isolates this lane in its own worktree (`.claude/worktrees/agent-a48cc9e021a3f2fda`) and refuses git in `stage-land`, so the work is on branch `worktree-agent-a48cc9e021a3f2fda` (cut from `4b40515`, the same base as `stage-land`). `stage-land` is untouched. The lead was told at 13:58.
- **Part 3's caption** keeps Appendix A's words exactly: "Each complaint is closed and filed. What it could teach the city is lost." It is 14 words, two over the 12-word rule; the words are the founder's to change in round 2.
- **Part 4 has no caption band.** The turn is the founder's line itself ("Explore a city that listens, acts and learns, in a cool way."), set large across the whole frame, so a caption under it would say it twice. Its number shows in the steps at the top.
- **Once the presenter steps, the player waits for him.** It plays once by itself (about 30 s: 7, 8, 8.5 and 6.5 s) and holds on the last; the first → or ← (or a click on a number) stops the timeline, and each part then builds and stays until the next step. → on part 4 and ← on part 1 return false to the stage keys, so the page moves on.
- **Part 3's drawing.** Three columns, one per night (Monday 11 pm, Thursday 10 pm, Sunday 11 pm, in `hook.json`'s `log`), each with the same complaint slip; each gets a "Closed" stamp and drops into its own "Filed" drawer; a dashed line between the nights reaches out from both sides and never meets. Its honest label: "A complaint log, drawn by us". It names no system of the city's.
- **The numbers** are a sequence of four round steps at the top right (the one on screen lit amber, the ones before it outlined), and the caption carries the part's number in an amber square at its start.
- **Kept honest labels:** "A generic city portal, redrawn in our own words", "A helpline bot's menu flow, redrawn in our own words" (C13: "helpline bot" stays).
- **Out:** `Pitch.tsx` (the reel, its chips, both voice tracks, "Tap for sound", the montage fallback, the end card, the progress bar), the QR card, the header's "Do it all for me" and "Start over". Nothing on the landing loads `/reel/*` now; the files under `web/public/reel/` stay. `hook.standin.json` stays (scripts/reel reads it).
- **Contract.** `Landing` takes `setup`, `setupError`, `onStart`; `qrUrl`, `phone`, `running`, `onRunAll`, `onStartOver` stay in its type as optional and ignored (commit `c096195`), so any caller still passing them builds. They can be deleted once nothing passes them.
- **The setup error line** now says "Start over, in the menu on the mark, tries again."
- **Chapter 2's slider.** No timer, no hover pause, no dots: "Previous", "2 of 4", "Next" (text, no arrows), 52 px tall; the stage keys on chapter 2 (`useStageKeys(2, …)`), so → and ← act only while chapter 2 is on screen and the focus is not in the 3D. The drawing fills its column (it was capped at 460 px) and the stage is taller (360:300); the title is 24 to 30 px and the line 19 to 23 px. Each slide's drawing builds again when it comes on. The "simulated" tag in the shops drawing is sentence case now (no letter-spaced capitals).
- **The guide phone** shows no model or effort under an answer; a stored answer still says "Stored answer".

## Stretch

- `hook.json` takes an optional `media` for parts 1 and 2 (`media.portal`, `media.bot`): `{ "video": "/landing/x.mp4", "poster": "…", "label": "…" }` plays a muted clip once and holds its last frame; `{ "stills": [{ "src": "…", "ms": 2500, "cursor": [[x, y], …] }], "label": "…" }` shows stills in turn with a cursor moving from the first point to the last (fractions of the frame). With none (today), the redrawn scene plays. The capture's own `label` replaces the redrawn scene's honest label.

## For the lead

- `scripts/seed/check_b9.py`'s hook check (not this lane's file) still asks for five captions; `hook.json` had eight before this run and has four now (one per part, the last empty), so that B9 check failed before and fails now. Retire it or let it read four.
- Checked on the build: the landing requests nothing under `/reel/` (`performance.getEntriesByType('resource')` is empty for it); no sideways scroll at 1920x1080, 1440x900, 1280x720 and 390x844; under reduced motion each part shows its end state.

- The local smoke on `vite` dev fails only on HTTP 403 for three's draco files (`/@fs/…/web/node_modules/three/…`): the lane's `web/node_modules` is a symlink to the main checkout, outside Vite's allowed root. On `vite preview` of the build, `node scripts/gate/smoke.mjs http://localhost:5182 --only /,/explore` passes all four lines. The `/` route's `/synthetic/i` label still passes (the 3D's "Synthetic voice" label carries it), though the landing's own narration label left.
