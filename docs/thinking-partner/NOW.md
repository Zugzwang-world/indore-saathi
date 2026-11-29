# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 29 Nov 2026, B7 merged, the full gate passes on production, tagged `ops-freeze`; waiting for the founder's refinements

## For the kit, later

- Absorb the founder's question rule (CLAUDE.md, Founder communication; DECISIONS 131) into the kit's template and skills.
- Absorb his new drawing workflow: he draws the frontend story flow on paper and explains it by voice; Claude Code configures everything underneath.

## B7 City Ops: merged (28 Nov)

- **Merged** (DECISIONS 95 to 129, BRIEF 16): City Ops in `/ops` (the chief and the department agents in a chat; brief, counted plan and lessons unasked; approve or edit by voice), the crew in `/crew` (Done with a photo, an AI photo check before a pin closes), emergencies officials-only (a fixed "call 112" reply with a tap-to-call button), tour chapter 4 as City Ops, chapter 5 with the chief's plan and lessons, /official with the tasks, /presenter step 3 the auto crew. Gate O passed on the ops preview (docs/verify/gateO-20261128.md); the main reviewer said merge.
- **Folded:** docs/ops/DEMO-O.md into DEMO.md (lines O1 to O7; lines 5 to 7 now on `/official`), docs/ops/LOG.md into DECISIONS 95 to 128 (both files now point there).
- **On production:** every page answers, the auto crew is off, today's AI spend started at 0 (the day is the IST date).
- **Gate on production: PASS** (docs/verify/gate-ops-prod-20261128-0130.md, DECISIONS 130): G1 to G3, lines 1 to 14 and O1 to O7 at both sizes with voice, 67 of 67 and 75 of 75 checks; spend 0.57 of 3 USD Anthropic and 0.14 of 1 USD ElevenLabs; `city` untouched, the auto crew off, `demo` back to its seed. Phone first spoken word 5.25 to 5.40 s, at the edge of "about 5 s". Not verifiable headless: the "Hear the brief" button when a real Chrome blocks autoplay.
- **Tagged `ops-freeze`** (411016e): from here only fixes and the founder's refinements, each re-walked on production for the lines it touches.
- **Next:** the founder's refinements; then the deliverables pass (README, deck, video, leave-behind, DEMO-DAY.md chapter 4) with City Ops and look A; then B4 part B with the founder (Meta, the WhatsApp clip, uploads, repo public, the form).
- **Noted for the founder's refinements:** each judge's tour chapter 4 now spends on production (the chief, two photo checks, the brief's voice) from the same daily caps as the stage demo; the auto-crew toggle is global and shared with previews (checked Off after each merge).
- **Left for the deliverables pass:** docs/DEMO-DAY.md's chapter 4 script, the README, the deck, the video and the leave-behind (none describe City Ops or look A yet).

## B6 polish round (27 Nov; docs/briefs/B6-polish-round.md): closed

- **Merged:** J1 (the evaluator's read and its first fixes; DECISIONS 86, 88), J2 (look A "Dusk over Indore", the founder's pick, across `/tour`, `/`, `/chat`, `/official`, `/memory`, `/how` and `/presenter`; DECISIONS 93, BRIEF 15), J3 (64 hard cases: 56 of 64 before the fixes, 64 of 64 after; DECISIONS 89 to 92), J4 (the Demo Day pack; DECISIONS 87), J5 (screenshots out of git, CHECKLIST current; DECISIONS 84), J6 (the 3D flair round; DECISIONS 85).
- **Deferred by the founder** to a later deliverables pass: J1's further fixes, J4 and J7 (the README and deck screenshots, the deck PDF, the video and the leave-behind still show the old light look; the HARD line is not yet in the README or the deck).
- The look's three choices are on a private board: https://claude.ai/artifact/LQCCrNJ1pEJ5HD8gGBM7aU.
- **Team facts in** (DECISIONS 94): Team Leader Hrishikesh Hundekari, team Indore Saathi; the deliverables pass rebuilds the deck, leave-behind and video with them.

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
