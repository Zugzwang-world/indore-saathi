# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 27 Nov 2026, 03:23 IST, night run: gate 3 PASSED; small fixes and wave 3 running

## Morning summary (kept current through the night)

- **Merged tonight:** phase 1 finished (gate 1 passed 16 of 16) and the speed branch (first audio median 4.3 s); B2: seed dates, officials (`/official`: queue, assign, close with a photo, notices with the photo in the reporter's chat, the ask box with tools), memory (`/memory`: the replay and the plan counted in code: 4 sweepers from 22:00, lights and 1 patrol, 2 volunteers; Accept); B3: the judges' tour `/tour` with all six chapters, the voice guide (Rajwada and Sarafa stories from sourced text, "Hear its story" on the map), the caps proven, `/presenter` as the Demo Day run-sheet with health lights; B4 part A items 2 and 7: the honest words in README, form and deck, and `docs/DEMO-DAY.md`; Data: sample close photos, Hindi notices, stories. Every merge was reviewed (L work) and logged (DECISIONS 52 to 69).
- **Gates:** gate 1 PASS (docs/verify/gate1-20261126-1524-desktop-recheck.json). Gate 2 (docs/verify/gate2-20261126-2223.md): every line passed typed at both sizes except line 6, now fixed (the Hindi close notice leads with "Fixed"; the phone confirmation fix is merged, 33c04b9). **Gate 3 PASS** (docs/verify/gate3-20261127-0320.md): all 17 demo lines at both sizes, with voice (DECISIONS 75).
- **API-2 merged** (00:04 IST) and checked on production: every WhatsApp fixture becomes a pin or the right reply, an Ogg Opus voice reply is made in the function, duplicates are skipped, and a close sends "Fixed" with the photo to the outbox (dry-run, DECISIONS 71). History scan: clean (DECISIONS 70).
- **Main frozen** at tag `gate3-freeze` (02:37 IST); only fixes merge now. **Running:** four small post-gate fixes (the tour's chapter 4 on phones, story landmark targets, the reply audio on a new turn, /presenter at 390 px, the ask answer's "Nothing urgent" opening), and the Media lane's wave 3 (cost figure, narration, screenshots, the deck PDF and the video, copied to the Desktop).
- **Spend** (shared with production): Anthropic 2.81 of 3 USD on 26 Nov (1.27 of it tonight), ElevenLabs 1.00 of 1 (capped since 21:20 IST). No cap was raised.
- **B5** arrived (02:35 IST) and is on main at `docs/briefs/B5-3d-layer.md`; the 3D session builds on `lane-3d`, merged only under B5's rule.
- **Deployments are fine** (founder's question, DECISIONS 73): every push deployed, production serves the newest build, nothing refused; the team is on Vercel Pro, so the Hobby limit of 100 a day does not apply; no build setting changed, nothing paid. The Mac's shutdown left nothing hung.
- **Final benchmark** (27 Nov, frozen production): pin median 2.6 s (p90 3.1), first audio median 4.1 s (p90 4.8), sort 96 percent, place, merge and publish 100 percent, 0.0132 USD a report (DECISIONS 72). README and form refilled.

## Next

1. Merge the four post-gate fixes and re-check the lines they touch.
2. Wave 3: the final numbers into README, form and deck; screenshots, the deck PDF, the video with the WhatsApp slot (copied to the Desktop); the history scan rerun.
3. The morning summary, final.

## Founder asks (morning)

- The Meta login, then the webhook's live check (stopped for tonight). Also add `WHATSAPP_APP_SECRET` (key-ask) so the webhook checks Meta's signature; until then anyone with the URL could post fake WhatsApp payloads (DECISIONS 71).
- The challenge screenshot from the Hack2skill dashboard into `inbox/` (OPEN 12).
- The ElevenLabs balance from its dashboard, so the voice caps are sized right.
- One native read of the Hindi notices and the Rajwada and Sarafa stories (`web/content/notices.json`, `places.json`).
- The real-phone mic test: scan the QR and send one hold-to-talk voice note.
- Optional: six real Hindi and Hinglish voice notes for the `REAL_*` benchmark set.
- The WhatsApp phone recording for the video's slot.
- The video upload (unlisted), making the repo public, and the form and the submit (B4 part B).
