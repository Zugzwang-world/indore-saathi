# B6: the polish round (27 Nov, while the founder is online)

From the thinking partner, 27 Nov 2026, 11:45 IST, written against main at `f2000d9` (NOW.md "night run complete"; DECISIONS up to 82). Build from this brief and say so in the hand-back.

## Why now

- The founder has about 23% of his weekly Claude usage left, and it resets at 21:30 IST tonight. Unused usage is lost, so today goes on the heavy jobs Claude Code can run on its own.
- The light jobs that need the founder (Meta, the WhatsApp clip, uploads, the form) can wait until after the reset, or the weekend.
- The founder is online: show him what needs a choice, take the recommended option, and keep going.

## Rules

- **The freeze lifts for this round only.** Every job works on its own branch. L work gets a reviewer pass. At the end there is one full gate 3 walk (both sizes, with voice), then re-freeze with the tag `polish-freeze`.
- **Spend:**
  - Anthropic: the app's daily cap (3 USD) stays. Today's testing uses at most 2 USD of it, so the live app never shows the cap notice.
  - ElevenLabs and TTS: within their ledgers.
  - fal: within the 20 USD ledger. About 8.5 USD is left; the Media lane may use up to 5 of it.
- **Parallel lanes,** with no two lanes on the same files. The Coordinator puts any shared change on main first.
- **NOW.md** after every merge. Ask the founder only for choices, logins and keys.

## Jobs

### J1: the AI evaluator's read (M, read first, then the Media lane fixes)

**Read**
- One agent reads, as the AI Evaluation Score would, without the code:
  - `README.md`
  - the form text in `docs/submission.md`
  - the deck PDF's text
  - the video's narration and captions
- It scores each against a stated rubric:
  1. the four things the organisers' score must find in plain words: the problem, the fit with The Rise of New India, the architecture, the working proof
  2. the usual hackathon criteria: impact, innovation, feasibility and scale, technical depth, user experience, and Indore and Indian relevance
- Output: `docs/verify/j1-evaluator-read.md`, with a score per criterion, the ten weakest sentences or slides with a fix for each, and anything a judge would find unclear or unproven.

**Fix**
- The Media lane applies the fixes to the templates (`*.tpl`, `deck.yaml`), runs `fill.py` and `check_form.py`, and rebuilds the deck PDF (5 MB at most).
- Numbers come only from `numbers.json`.

### J2: visual flair on the judge-facing screens (L, UI lane; founder chooses)

**Choose**
- `/kit:shotgun`: three visual directions for `/tour`'s first screen and the map with its chat panel, as screenshots or a short page each.
- Show them to the founder with a recommendation. He picks one; if he doesn't answer, use the recommended one.

**Apply**
- Apply the chosen direction to `/tour`, `/`, `/chat`, `/official`, `/memory` and `/how`: type, colour, spacing, motion on pin drop and merge, and empty and loading states. Use the 3D layer's look as the reference, so the product and the opening shot feel like one thing.
- Keep it fast and readable at 390x844 and 360x800. Keep every DEMO.md line working.

### J3: hard cases (L, API and Data lanes)

**The hard set**
- About 60 cases, typed and voice. Voice cases use TTS through its ledger, labelled synthetic.
- It covers:
  - background noise and code-mixed Hinglish
  - Hindi numerals
  - ambiguous or misspelled Indore places (Rajwada, Sarafa, Palasia, Vijay Nagar, 56 Dukan)
  - two issues in one message
  - off-topic chat, abuse, and personal data such as phone numbers and faces in photos
  - near-duplicates just outside the merge rule
  - a report with no place, where the bot should ask for a pin

**The loop**
1. Run the set against a preview.
2. List the failures in `docs/verify/j3-hard-cases.md`.
3. Fix them in the sorter, the placer, the check and the reply, and add the places that are missing.
4. Run it again.

**Publish:** add the hard-set results as their own `HARD_*` keys in `numbers.json`, never pooled with the main set, and one honest line in the README and the deck.

### J4: the Demo Day pack (M, Media lane, text on Sonnet)

Nothing is built after 30 Nov, so this is written now, in `docs/DEMO-DAY.md` and as a PDF:
- **The spoken script,** chapter by chapter alongside `/tour`, with what to say if a step fails.
- **Twenty likely judge questions with short answers,** each taken from the repo's own facts and numbers:
  - scale and cost
  - privacy and moderation
  - how it plugs into the city's existing grievance systems and the existing WhatsApp complaint bot
  - why WhatsApp; Hindi accuracy; adoption; what was built versus planned
- **A one-page leave-behind PDF:** the problem, the loop, three numbers, the QR, the links.

### J5: repo hygiene before it goes public (S, Coordinator)

- Move `docs/verify/img/` out of git in a normal commit, to `out/verify-img/`, which is gitignored. Keep every written report, and add a line to each saying the images were archived locally. No history rewrite.
- Bring every CHECKLIST row's status and evidence up to date.

### J6: the 3D flair round (S, Coordinator)

- Once `lane-3d` d0f0c08 is on origin, merge it after the B5 preview check.
- Don't rebuild the video yet (J7 does).

### J7: re-shoot, after J1 to J3 merge (M, Media lane)

1. Gate 3 runs in full on production, then `polish-freeze`.
2. Re-record the screenshots for the README and deck, and re-record the video from production with the new look and the J6 opening.
3. Keep the WhatsApp slot card until the founder's clip arrives (`inbox/D1.mov`); after that, one more `make_video.sh` run.
4. Copy the video to the Desktop again.

## Order

| Wave | Jobs |
| --- | --- |
| A, now and in parallel | J1 read, J2 shotgun, J3 hard set and first run, J4, J5, J6 |
| B, after the founder's pick and J1's findings | J1 fixes, J2 apply, J3 fixes |
| C | gate 3 and `polish-freeze`, then J7, then the morning-style summary at the top of NOW.md |

## Not in this round

- Meta and the live WhatsApp check, the challenge screenshot, the video upload, making the repo public, and the form: all after the reset, with the founder.
- A full Hindi UI toggle: too wide a change this late. The assistant already speaks Hindi.
