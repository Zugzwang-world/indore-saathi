# B4: Phase 4, the judging pack and ship

From the thinking partner, 26 Nov 2026, written against main at `ff12618` plus B2 and B3. Build from this brief and say so in the hand-back.

**Night run (N0):**
- **Part A runs tonight, unattended.** Items 2 and 7 start at once, in the Media lane. Items 1, 3, 4 and 5 follow gate 3, on frozen main.
- **Part B needs the founder** and runs in the morning.

## Goal

The form goes in with every CHECKLIST row done and its evidence in place. The AI score reads words, so the problem, the fit with The Rise of New India, the architecture and the working proof are each stated plainly, in the README, the form, the deck and the video.

## Part A: tonight

### 1. Final benchmark (PLAN 22; after gate 3)

- Run `uv run scripts/bench/run.py` against the frozen production site; it writes `web/content/numbers.json`.
- At most two runs tonight (N0's spend guard).

### 2. Honest words (start now)

**Synthetic test voices**
- Say plainly that the audio of the 30 test notes is made with ElevenLabs voices and transcribed by ElevenLabs Scribe. It comes from the same vendor, so the transcription numbers are a best case.
- Leave space for a real-voice set, `REAL_*` keys in `numbers.json`, filled in the morning if the founder records notes. If those keys are absent, the line about them disappears.
- This goes in the README's benchmark section and its "Honest notes", and on the deck's performance slide.

**The README's first screen**
- the problem
- the fit with The Rise of New India
- the architecture in one sentence
- the working proof, with the live links (`/tour`, `/`, `/chat`) and the benchmark date

The challenge's exact words wait on the founder's screenshot (OPEN 12). Until then, use the paraphrase in BRIEF.md, kept in `facts.json` as `CHALLENGE_TEXT` and marked as a paraphrase.

**The form's two fields**
- Use labelled sentences: "Problem:", "Fit:", "Architecture:", "Working proof:".
- `check_form.py` must pass.
- Edit the templates (`docs/deck/*.tpl`), then run `fill.py`. Never edit the outputs.

### 3. Screenshots and the deck (after gate 3)

**Screenshots**, for the Snapshots slide and the README:
- Take them with `record_page.py`, on production, in room `demo` just after a reset.
- Shots: the map with pins; the chat with a Hindi reply; the merge at 4; the officials' close showing "Fixed"; the replay and the plan; `/how` with a trace. Add `/explore` if B5 merged.

**The deck**
- One slide per template section (CHECKLIST 11), built by `build_deck.py` with `numbers.json` and `facts.json`.
- **Estimated implementation cost:** cost per report, plus a monthly figure for a stated volume. A script works the figure out into `numbers.json`; no arithmetic by hand.
- **Performance:** time to pin, time to first audio, the accuracies, N and the date.
- Render with `render_deck.py --max-mb 5` and the Poppins flags (DECISIONS 33).

### 4. The video cut (after gate 3; up to 3 minutes, OPEN 8)

- Follow `docs/video/script.md`, with captions, narrated in Saathi's ElevenLabs voice through the ledger.
- Record everything from production.
- If B5's opening shot (`out/3d/opening.mp4`) exists, open with it; otherwise open on the map's fly-over.
- **Leave one marked slot** for the founder's WhatsApp phone recording: a card reading "WhatsApp on a real phone (recorded 27 Nov)" until it arrives.
- Build `out/video/demo.mp4`, and copy it to the founder's Desktop (CHECKLIST 18). It gets rebuilt in the morning with his clip.

### 5. History scan (after gate 3; no visibility change)

- Scan the whole git history for key patterns: Anthropic, Supabase, Meta and ElevenLabs key prefixes, and anything shaped like a long token.
- Confirm nothing under `inbox/` or `private/` is tracked.
- Record the result in DECISIONS.
- Do not make the repo public tonight.

### 7. Demo Day runbook: `docs/DEMO-DAY.md` (start now)

Nothing is built after 30 Nov, so the runbook is written now. It covers:
- the presenter's sequence, from `/presenter` (B3 item 2e)
- the spoken script, mapped to the tour's chapters
- what to do:
  - if the venue network fails: play the video from the Desktop
  - if WhatsApp fails: use the Saathi chat
  - if the spend cap hits: the cap notice is the design working
- resetting between runs

## Part B: in the morning, with the founder

1. **Real voice notes, optional:** the founder records six short Hindi and Hinglish notes on his phone. Run them as a separate set, written to the `REAL_*` keys in `numbers.json`; never pooled with the synthetic set.
2. **WhatsApp live (B2 item 3):** Meta login, then the webhook check. The founder screen-records one Hindi voice note on his phone, with the reply and then "Fixed". The clip goes into the video's slot, and the video is rebuilt.
3. **The challenge screenshot** replaces the paraphrase (OPEN 12), and the README and form are refilled.
4. **Upload the video** unlisted to YouTube, or to Drive as "anyone with the link", in Chrome with his login. The link must open logged out (CHECKLIST 6). Put `VIDEO_URL` in `facts.json`, then refill the README and form.
5. **Make the repo public** with `gh` (CHECKLIST 5). Open production and `/tour` in a logged-out browser (CHECKLIST 7).
6. **The form (CHECKLIST 1 to 4)**, in Chrome on Hack2skill after he logs in:

   | Field | Value |
   | --- | --- |
   | Challenge | The Rise of New India |
   | Prototype Brief and Tech stack | from `docs/submission.md` |
   | GitHub repository | the repo link |
   | Demo video | the video link |
   | Deployed link | `https://indore-saathi.vercel.app/tour` |
   | Deck | the PDF |

   He reads it once and clicks Submit. Save a screenshot to `private/` (CHECKLIST 1). Submit as soon as the pack passes; check whether the portal allows edits afterwards (unverified).
7. **Close-out:** every CHECKLIST row done with its evidence, NOW.md final, `/kit:learn`.

## Done when

Every CHECKLIST row is done with its evidence, and the screenshot of the submitted form is in `private/`.
