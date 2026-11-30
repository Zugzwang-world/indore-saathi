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
- **Chapter 6's take now scrolls about one screen on a desktop (1.2 screens), two on the phone viewport.** On b10 chapter 6 is a deck of plates; the recorder's old target (the last "day 90" block) sat 4334 px down, so the 10 s take raced past every plate and ended mid-table. Capped in `record.mjs` after my recording (no budget left for a third take): the committed `reel.mp4` still has the fast scroll in its last seconds; the lead's re-record at the freeze picks the cap up.
- **The first recording attempt failed and was stopped**: the b10 preview did not answer the report within 60 s ("Your report did not reach the map"), then a page load timed out at 30 s. No Anthropic spend (the ledger did not move); the retry five minutes later ran clean. If it happens at the freeze: run `run.sh` again.
- `shots.mjs --readme` lays the page out at 1440x900 and renders it at 1200/1440 (deviceScaleFactor 0.833), so the shot is 1200x750 with no resize step; JPEG quality steps down from 82 until the file is at most 200 KB. It writes `docs/readme/` by default, `--out <dir>` for a dry run.

## Measurements

- **The recording** (`scripts/reel/run.sh https://indore-saathi-git-b10-hrizzup.vercel.app`, 19:37 to 19:43 IST, about 6 minutes for both takes and the make): landscape take room `t-qfb3q7` (chapter 3 done at 16 s, the run 109 s), portrait take room `t-t4d09k` (chapter 3 at 42 s, the run 123 s). Every chapter 3 to 6 was reached by "Do it all for me" in both takes.
- **Files** (`web/public/reel/`): `reel.mp4` 5,145,879 bytes (4.91 MiB, 1280x720, 41.1 s, crf 21); `reel-portrait.mp4` 4,545,975 bytes (4.34 MiB, 720x900, 41.1 s, crf 21); `poster.jpg` 48 KB; `poster-portrait.jpg` 60 KB; `stills/ch2..6.jpg` 37 to 78 KB each; `stills/portrait/ch2..6.jpg` 35 to 70 KB each; `reel-voice.mp3` 330 KB, `hook-voice.mp3` 161 KB (both from the voice cache: no new voice). Before: `reel.mp4` 5,495,422 bytes, no portrait cut.
- **Gate C3 on the branch preview** (`https://indore-saathi-git-b10-reel-hrizzup.vercel.app`, Playwright, the pitch jumped to chapters 3, 5 and 6; screenshots `out/b10/reel/preview-*.jpg`):
  - 390x844: the frame is 358x448; it plays `reel-portrait.mp4` (720x900), contained: the picture is 321x402 at y 203, wholly inside the frame; the chip's bottom is at 195 (clear). Caption 15 px, with "Recorded from the live site" under it.
  - 1440x900: the frame is 1226x690; it plays `reel.mp4`, contained: the picture is 1127x634 at y 214; the chip's bottom is at 204 (clear of every recorded pixel, so of the page's heading). Caption 19 px.
  - Muted at the start at both sizes; one tap on the stage turns the sound on (video unmuted, the button reads "Synthetic voice").
- **First paint of /** (`?mock=1`, 4 loads each, median FCP): b10 preview 792 ms at 1440, 752 ms at 390; this branch 818 ms at 1440, 792 ms at 390. The same within the noise of single loads (the spread is 650 to 1700 ms on both): the pitch is a lazy chunk and nothing in the first paint changed.
- **`shots.mjs --readme --mock`** against a local Vite into a temp folder: six files, 1200x750, 67 to 132 KB each at quality 82 (`1-landing.jpg` ... `6-city-learns.jpg`). Not run live (it spends one "Do it all for me"); the lead runs it after the merges.
- **Portrait recorder on fixtures** (`record.mjs --cut portrait --mock`, local Vite): screencast frames were 400x500 until the browser ran with `--force-device-scale-factor=2`; then 800x1000.
- **Spend** (the b10 preview's ledger, all lanes share it): Anthropic total 8.2702 to 8.6408 USD (+0.37, two "Do it all for me" runs plus any other lane's tests in that window), ElevenLabs 2.9405 to 3.0628 (+0.12, same caveat). TTS ledger: nothing (every narration line was cached). fal: none.

## Outside my files

- None needed. `StoryPage.tsx` is untouched: the recorder only scrolls the page and reads `.s-auto`, as before.

## Done / Not done

- Done: **C3** on the branch preview: on a phone the whole picture is visible (the portrait cut, contained) and the captions can be read; at 1440 the chip is clear of the recorded page's heading; it plays muted, one tap for sound.
- Done: `scripts/reel/run.sh URL` makes both cuts, both posters, the stills (landscape and portrait) and `reel.json` in one go, with no hand steps; a failed portrait take leaves the landscape cut alone and the player shows it whole on a phone.
- Done: each mp4 under 5 MiB (4.91 and 4.34).
- Done: `git grep /Users/ -- scripts/reel` is empty.
- Done: `cd web && npx tsc --noEmit -p api && npm run build` passes; first paint of / unchanged.
- Done: `shots.mjs --out <dir>` unchanged in output (numbering, both sizes, the plates); `shots.mjs --readme` writes `docs/readme/1-landing.jpg` ... `6-city-learns.jpg` (tested on fixtures into a temp folder only; no image committed under `docs/readme/`).
- Not done: a live run of `shots.mjs --readme` (it spends a "Do it all for me"; the lead's after the merges).
- Not done: the committed `reel.mp4`'s chapter 6 still has the old fast scroll at its end (the cap landed after my recording); the lead's re-record fixes it.
- Note for the lead's re-record: `scripts/reel/run.sh https://indore-saathi-git-b10-hrizzup.vercel.app` from any checkout (worktree or main); about 6 minutes and about 0.4 USD of the preview's Anthropic budget for both takes.
