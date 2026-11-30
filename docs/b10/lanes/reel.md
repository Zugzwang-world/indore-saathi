# B10 REEL: nothing cropped on a phone

Lane REEL, branch `b10-reel` (cut from `origin/b10` at 6d89f5d), 30 Nov 2026 from 19:12 IST. Built from `docs/briefs/B10-core-freeze.md`, section "REEL: nothing cropped on a phone", against gate C3 (`docs/b10/DEMO-C.md`).

## Decisions

- **The portrait cut is 4:5 (720x900), filmed at a 400x500 phone viewport at 2x.** The phone's pitch frame is 4:5 (`landing.css`), so the cut matches it and is shown whole. 400 wide is the phone layout (`max-width: 767px`); the page is filmed as a touch phone (`isMobile`, `hasTouch`). The browser runs with `--force-device-scale-factor=2`, because the screencast otherwise sends frames at the CSS size (400x500) even with a 2x context.
- **The portrait cut shares the landscape cut's timeline.** Each chapter's portrait clip is held on its last frame or cut to the landscape clip's exact length, so one `reel.json`, one set of captions and one voice track serve both cuts, and the player's clock and chips need nothing new. Chapter 2 is the site's own 3D loop in both (it is 720x900 already); a chapter the portrait take lacks falls back to the landscape clip, contained.
- **While a chapter runs, the portrait recorder scrolls to its live part** (2.4 s in, just under the phone's top bar): chapter 3's chat sheet opens over the page on its own; chapter 4 the live map (`#ch-4 .s-live`); chapter 5 the city tree (`#ch-5 .s-graphic`). Chapter 6's slow scroll is capped at 2.2 screens on a phone (its "day 90" block is about 7000 px down there).
- **The player picks the cut by its own shape**: a portrait frame (width < height) plays `portrait.video` when the manifest has one; otherwise the 16:9 cut. When the frame turns, the new cut carries on from the pitch's clock.
- **Both cuts are shown whole (`object-fit: contain`) under a band at the top** (56 px on a landscape frame, 46 px on a portrait one) that holds the chapter chip and the controls, on the dusk backdrop (the recorded page's own background). This is the 1440 chip fix: the chip can no longer sit on any recorded pixel. It is also the brief's fallback built in: a portrait frame with no portrait cut shows the whole landscape frame, contained.
- **On a portrait frame the reel's honest label rides in the caption** ("Recorded from the live site" as a small line under the caption), so the band holds one row. The hook's labels ("Redrawn by us, not a screenshot") stay where they were. No label was dropped.
- **No home paths: `scripts/reel/paths.mjs`.** REPO is the scripts' own checkout; MAIN is the first entry of `git worktree list` (the shared voice cache and the TTS ledger live there); the kit launcher is `<repo>/.claude/skills/kit/scripts/pw.mjs`, else the main checkout's. `run.sh` takes the Vercel-linked folder as the repo root when it has `.vercel/project.json`, else the main checkout. **No new environment name.** `run.sh` reads an optional `REEL_RECORD` (extra recorder flags, for `--mock` test runs only); the lead may add it to `.env.example` or leave it, nothing needs it.
- **Each mp4 at most 5 MB**: `make.mjs`'s cap went from 7.6 to 5 MB, with one more rung on the encoder's ladder (crf 33).
- **`--mock`** on `record.mjs` (and `REEL_RECORD=--mock` on `run.sh`) and on `shots.mjs` films the fixtures (`?mock=1`): no spend, for testing the scripts only. I tested the recorder and `shots.mjs --readme` this way against a local Vite server.
- **`make.mjs`'s TTS cap default is 3 USD** (the shared ledger's cap, as the brief says), not the B9 5.77. The captions did not change, so every line came from the voice cache: no new voice.
- `shots.mjs --readme` lays the page out at 1440x900 and renders it at 1200/1440 (deviceScaleFactor 0.833), so the shot is 1200x750 with no resize step; JPEG quality steps down from 82 until the file is at most 200 KB. It writes `docs/readme/` by default, `--out <dir>` for a dry run.

## Measurements

(filled in below as the runs land)

## Outside my files

- None needed. `StoryPage.tsx` is untouched: the recorder only scrolls the page and reads `.s-auto`, as before.

## Done / Not done

(filled in at the end)
