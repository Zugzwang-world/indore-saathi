# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 27 Nov 2026, 12:52 IST, B6 wave B: J3 done, J2 apply running

## B6 polish round (27 Nov; docs/briefs/B6-polish-round.md)

- The freeze is lifted for this round; it ends with a full gate 3 and the tag `polish-freeze`. Previews keep their own spend ledger, so testing never touches the live app's cap (DECISIONS 83).
- **Done and merged:** J1 (the evaluator's read: README 7.7, form 6.5, deck 6.2, video 5.6 of 10; fixes merged: the fit in our own words, N of M on every percentage, a rollout plan, no placeholders in artefacts, form 1,007 and 1,007 characters, deck 3.45 MB; DECISIONS 86, 88), J4 (the Demo Day script, twenty judge questions, the one-page leave-behind; DECISIONS 87), J5 (screenshots out of git, CHECKLIST current; DECISIONS 84), J6 (the 3D flair round, after its B5 check; DECISIONS 85).
- **J2:** look A is being applied across the app (UI lane, branch `ui-look-a`; DECISIONS 89, BRIEF 15). Three looks on a private board, https://claude.ai/artifact/LQCCrNJ1pEJ5HD8gGBM7aU: A "Dusk over Indore" (recommended: the opening film's look carried into the app), B "Civic daylight", C "Marigold bazaar". The founder picked A (13:10 IST); a reviewer checks the branch before merge.
- **J3 done:** 64 hard cases (30 voice, synthetic), 56 of 64 before the fixes, 64 of 64 after (a regression check on a set the fixes were written for); fixes: one pin per turn with a clear ask for a second issue, a "couldn't hear clearly" reply for garbled audio, gender-neutral Hindi in every prompt, reply guards, three new places (DECISIONS 89 to 92); HARD_* keys in numbers.json, never pooled with the main set.
- **Next:** J2 apply and its review, then wave C (gate 3, `polish-freeze`, J7 re-shoot of screenshots, deck and video with the new look and the 3D v2 opening).
- **Founder asks today:** the name for the deck's team leader line.

## Morning summary

**Where it stands:** the whole product is live and judge-ready at https://indore-saathi.vercel.app/tour, all three gates passed, and the judging pack (README, form text, deck PDF, video) is built and waits only for your parts below.

- **Merged tonight** (every L reviewed, every merge logged, DECISIONS 52 to 78):
  - B2: officials (`/official`: queue, assign, close with a photo, "Fixed" with the photo in the reporter's chat, the ask box with tools), memory (`/memory`: the replay and the plan counted in code: 4 sweepers at the food court from 22:00, lights and 1 patrol on the parking road from 21:00, 2 volunteers at Gate 2 from 18:00; Accept), WhatsApp adapter in dry-run (outbox, dedupe, Ogg Opus voice notes made in the function), seed dates (the next event is 14 Dec).
  - B3: the judges' tour `/tour` with all six chapters, the voice guide (Rajwada and Sarafa, sourced text, "Hear its story"), the caps proven, `/presenter` as the Demo Day run-sheet with health lights, the speed work (first audio median 4.1 s).
  - B4 part A: honest words (synthetic test voices, the README's first screen, labelled form sentences), `docs/DEMO-DAY.md`, the final benchmark, screenshots, the deck (`out/deck/deck.pdf`, 14 slides, 3.8 MB), the cost figure (about 1,320 USD or ₹1,22,100 a month for an assumed 100,000 reports), the narrated video (`out/video/demo.mp4`, 2:12, also on your Desktop as `indore-saathi-demo.mp4`) with a slot card for your WhatsApp clip, the history scan (clean).
  - After the freeze, fixes only: the tour's chapter 4 on phones, `/presenter` at 390 px, the ask answer (leads with the pin to act on, no "nothing urgent", no pin ids, Hindi too), bigger story landmarks, a new turn stops the playing reply.
- **Gates:** gate 1 PASS (docs/verify/gate1-20261126-1524-desktop-recheck.json); gate 2 PASS after its line 6 fix (docs/verify/gate2-20261126-2223.md); **gate 3 PASS, all 17 demo lines at both sizes with voice** (docs/verify/gate3-20261127-0320.md); the post-freeze fixes re-walked and PASS (docs/verify/gate3-fixes-20261127-0354.md, DECISIONS 79).
- **Final numbers** (27 Nov, 30 synthetic-voice notes on frozen production): pin median 2.6 s (p90 3.1), first spoken word 4.1 s (p90 4.8), kind 96 percent, place, merge and publish check 100 percent, 0.0132 USD a report.
- **Spend tonight** (to about 04:05 IST): Anthropic about 2.89 USD of the 6 allowed (the product's total is 4.43 of 30 until 14 Dec), ElevenLabs about 0.51 of 2 (total 1.41 of 10), fal 1.86 of 20 (mostly the 3D lane), TTS ledger 0.40 of 3. No cap was hit or raised.
- **3D (B5): merged** under its rule (DECISIONS 81, docs/verify/b5-merge-20261127-0400.md): `/explore` walks Rajwada and the Brilliant Convention Centre in stylised 3D (60 fps on the M4), loaded only on that page; the video now opens on B5's 15 s 3D shot (`out/video/demo.mp4`, 2:21, on your Desktop; DECISIONS 80).
- **Deployments** were never refused: the team is on Vercel Pro (DECISIONS 73).
- **Blocked:** nothing.

## Next

1. Morning, with you: B4 part B (below), in this order: the Meta login and the WhatsApp live check (then film the phone clip), the challenge screenshot, the ElevenLabs balance, the video upload, the repo public, the form.

## Founder asks (morning, B4 part B)

- **3D flair round** (DECISIONS 82): the 3D session made a richer opening shot and textured `/explore` (fal 11.28 USD of its 15), committed locally as `lane-3d` d0f0c08 but not pushed, because its second push was refused. Say yes to merge it (it gets the B5 preview check first) and to rebuild the video with the new opening; or keep what is live.

- The Meta login, then the webhook's live check (stopped for tonight). Also add `WHATSAPP_APP_SECRET` (key-ask) so the webhook checks Meta's signature; until then anyone with the URL could post fake WhatsApp payloads (DECISIONS 71).
- The challenge screenshot from the Hack2skill dashboard into `inbox/` (OPEN 12).
- The ElevenLabs balance from its dashboard, so the voice caps are sized right.
- Before the repo goes public: `docs/verify/` holds about 69 MB of screenshots; say whether to keep them or move them out (DECISIONS 75).
- One native read of the Hindi notices and the Rajwada and Sarafa stories (`web/content/notices.json`, `places.json`).
- The real-phone mic test: scan the QR and send one hold-to-talk voice note.
- Optional: six real Hindi and Hinglish voice notes for the `REAL_*` benchmark set.
- The WhatsApp phone recording for the video's slot: drop it as `inbox/D1.mov` and the video rebuilds with `scripts/video/make_video.sh`.
- Listen once to the video's narration and Saathi's voice (`~/Desktop/indore-saathi-demo.mp4`); fill `docs/deck/facts.json`: TEAM_LEADER (your name for the deck) and, after the upload, VIDEO_URL.
- The video upload (unlisted), making the repo public, and the form and the submit (B4 part B).
