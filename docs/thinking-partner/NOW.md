# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 26 Nov 2026, 21:44 IST, night run: API-1, UI-1, Data, Media merged; UI-2 fixing; wave 2 on branches

## Morning summary (kept current through the night)

- **Merged tonight so far:** phase 1 is done (gate 1 passed 16 of 16, DECISIONS 51); the speed branch (first audio median 4.3 s, p90 4.9; DECISIONS 55); the night's contract and stubs (DECISIONS 53, 56, 57); WhatsApp voice-note packages (DECISIONS 58); the Data lane: sample close photos, Hindi notices, sourced Rajwada and Sarafa stories, the seed trimmed so the plan has its three headline items (DECISIONS 59); the Media lane: honest words (synthetic test voices, the README's first screen, labelled form sentences, conditional real-voice lines) and `docs/DEMO-DAY.md` (DECISIONS 60). README and form refilled; the form check passes (1,006 and 972 of 1,024). API-1 and UI-1 (B2 items 0 to 2): `/official` (queue, assign, close with a sample photo, notices with the photo, the ask box with tools) and `/memory` (the replay, the plan counted in code: 4 sweepers from 22:00, lights and 1 patrol, 2 volunteers; Accept), after reviews and fixes (DECISIONS 62, 64, 65). `demo` reset and `city` reseeded.
- **Gates:** gate 1 PASS (docs/verify/gate1-20261126-1524-desktop-recheck.json). Gate 2 and gate 3 not yet run.
- **Spend at 21:43 IST** (shared with production): Anthropic 2.09 of 3 USD today, ElevenLabs 1.00 of 1 (capped until 00:00 IST, mostly the speed lane's four benchmark runs). Tonight's guard: at most 6 USD Anthropic and 2 USD ElevenLabs of testing.
- **Blocked:** B5 (the 3D layer) did not arrive with the other briefs and is not on disk, so it is not in docs/briefs/ and `lane-3d` is not merged until B5 and its rule land on main (DECISIONS 52).

## Lanes now

- **UI-2** (B3 item 1): `/tour` chapters 1, 2, 3, 6 reviewed; three small fixes before merge, then chapters 4 and 5 and "Hear its story" (wave 2).
- **API-2** (B2 item 3, dry-run): the WhatsApp adapter works on its preview; voice-note checks wait for 00:00 IST.
- **API, wave 2** (B3 items 2a, 2b, 2e server): the voice guide's server side, the caps proven with `SAATHI_FORCE_CAP`, health lights, the thread's compare-and-set.
- **UI, wave 2** (B3 item 2e): `/presenter` as the Demo Day run-sheet with lights and the WhatsApp outbox.
- Merged: Data, Media, API-1, UI-1.

## Next

1. Merge UI-2's fixes; gate 2 (DEMO.md G1 to G3 and 1 to 9; typed turns before 00:00 IST, the voice line after).
2. Wave 2: the tour's chapters 4 and 5, the voice guide, the caps proven, `/presenter` as the run-sheet, API-2's dry-run checks on the live URL.
3. Gate 3 (freeze, full verifier pass), then B4 part A items 1, 3, 4, 5 on frozen main.

## Founder asks (morning)

- The Meta login, then the webhook's live check (stopped for tonight).
- The challenge screenshot from the Hack2skill dashboard into `inbox/` (OPEN 12).
- The ElevenLabs balance from its dashboard, so the voice caps are sized right.
- One native read of the Hindi notices and the Rajwada and Sarafa stories (`web/content/notices.json`, `places.json`).
- The real-phone mic test: scan the QR and send one hold-to-talk voice note.
- Optional: six real Hindi and Hinglish voice notes for the `REAL_*` benchmark set.
- The WhatsApp phone recording for the video's slot.
- The video upload (unlisted), making the repo public, and the form and the submit (B4 part B).
- B5 (the 3D brief) did not arrive with the other four: please send it, or have the 3D session put it on main.
