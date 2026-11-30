# LAND lane log (B11)

Built from docs/briefs/B11-final-site-and-submission.md, the LAND lane. Branch `final-land`, cut from `final` at
`f3897c6` (worked in this agent's own worktree: the harness refused git in the shared checkout, so no
`.claude/worktrees/final-land` folder; the branch is the same).

## Floor

- **R1, the caption.** The pitch's pictures (the hook's scenes and the reel) now end above a band of their own, and
  the caption sits in that band, under the picture, never on it. Measured on `vite preview`, `?mock=1`: 1440x900,
  30 px, one line for scene 2's caption (frame 1226 px wide); 390x844, 18 px, at most two lines, under the picture.
  The phone's frame is now 2:3 (was 4:5) so the 4:5 picture keeps its size above the band.
  A phone caption longer than 58 characters with several sentences shows in parts, one after the other across its
  scene (scene 2: "Its helpline bot is a fixed menu." then "It takes your complaint, and never learns from it."),
  so no phone caption runs to three lines and every word still shows.
- **R3.** Scene 2's caption is the brief's text, exactly, in `web/content/story/hook.json` (which now carries the
  hook's three captions before the reel's five) and in the manifest.
- **R4.** `scripts/reel/recut.mjs`: chapter 2 is cut from `web/public/3d/story-loop.mp4` (read only) to four
  moments, found from a one-frame-a-second contact sheet: the drop-off 5.8 to 7.0 s, the stall owner (Vitthal Kaka)
  10.2 to 12.8, the phone asking about Rajwada 14.5 to 17.5, the mission marker ("Register a complaint") 21.6 to 24.8.
  10.0 s in all, hard cuts, the scene's order. Spliced in front of B10's chapters 3 to 6 in both cuts (16:9 and the
  phone's 4:5). The reel is now 42.7 s; reel.mp4 3.90 MB, reel-portrait.mp4 3.97 MB.
- **R5.** The narrator, Monika Sogam (eleven_v4, the lead's pick in `web/content/voice.json`), voices the hook's three
  lines and the reel's five; both tracks re-made and re-muxed into both cuts. Still labelled "Synthetic voice" on
  the page. TTS ledger: 0.886 to 1.026 of 3 USD for this lane (8 lines, about 0.14 USD).

## Decisions

- B10's take had no frames left (make.mjs removes them), so `make.mjs --take` could not re-cut chapters 3 to 6.
  `recut.mjs` works on B10's finished reels instead, read from the git tag `core-freeze`, so a rerun never cuts an
  already cut reel. make.mjs also reads `narrator_voice_id` / `narrator_model` now, for a future full re-film.
- The caption is under the picture at both sizes (the brief asks it on a phone); on a desktop a 30 px two-line
  caption over the reel would cover the recorded page.
- A long phone caption shows in sentence parts rather than shrinking below 18 px.

## Checks

- `cd web && npm run build && npx tsc --noEmit -p api`: pass.
- `node scripts/gate/smoke.mjs http://localhost:4302 --jobs 1`: all 22 lines pass.
