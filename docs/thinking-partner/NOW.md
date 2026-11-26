# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 26 Nov 2026, 19:44 IST, phase 1: Media, Data and UI merged, API running

## Stage

Build, phase 1 (the loop). /kit:scope is done: mode selective expand, PLAN.md has 23 items in four phases, the contract is on main (`contract/README.md`, `web/shared/types.ts`), DEMO.md is the six tour chapters plus gate 1. Submissions close Mon 30 Nov 2026, 11:59 PM IST; plan as if nothing is built after 30 Nov (DECISIONS 23).

## Lanes (each in its own worktree and branch, locked to its folders)

- **API** (builder, Opus, still running): store by prefix, seeds and `/api/reset`, the turn pipeline (`/api/turn` NDJSON: transcribe, understand, scrub, place, merge, store, reply, voice, with a trace), spend caps with the at-cap fallback, `/api/map`, `/api/thread`, `/api/health`. PLAN 2 to 5.
- **UI: merged.** `/` the live map (kinds, merged counts, simulated pins hollow, raised buildings, the 22-second fly-over from Rajwada to the venue, QR to the chat), `/chat` the Saathi chat (hold to talk, text, share location, fillers, spoken reply, the NDJSON stream rendered as it arrives), `/how` under the hood, `/presenter` (one-tap reset of `demo`, the WhatsApp room switch, QR). Until the API lands, production shows sample data, labelled. DECISIONS 40, 41.
- **Data: merged.** 52 Indore places with OSM points (BCC at 22.7628, 75.8822); the voice (premade Sarah) and 8 fillers; the city seed (58 reports) and the past event (70 reports: 23 garbage at the food court from 22:00, 6 dark parking road, 10 crowd at Gate 2) with the next event on 14 Dec; the at-cap keywords; 30 test notes with audio; the benchmark (`uv run scripts/bench/run.py`, live only writes `numbers.json`; the dry run writes `out/bench/`). `uv run scripts/seed/check.py` passes. DECISIONS 34 to 39.
- **Media: merged.** README and the form are generated from templates (`uv run scripts/deck/fill.py`); the form check passes (Prototype Brief 1,003, Tech stack 920 of 1,024, with placeholders); the deck builds 14 slides on the organisers' template (about 1.2 MB PDF); the video plan runs about 2:28. Every measured number is still a `{{KEY}}` until the benchmark runs. DECISIONS 32, 33.
- **Coordinator**: Meta WhatsApp setup in the founder's Chrome (PLAN 16), then merges.

## What exists on main

- Office hours and scope decisions: BRIEF, DECISIONS 13 to 31, PLAN, DEMO, CHECKLIST 12 to 18 (the founder's hard-stop items).
- The live map store (`shared_state` in tutor-grandma, key server-side, `/api/state`, daily keep-alive) and keys on Vercel: SUPABASE_URL, SUPABASE_ANON_KEY, ANTHROPIC_API_KEY, ELEVENLABS_API_KEY, CITY_RESET_KEY.
- Production https://indore-saathi.vercel.app is still the starter page.

## Next

1. Merge API and UI together, check the loop on the live URL, then gate 1: the verifier confirms a voice note in the Saathi chat becomes a merged pin there.
2. Reseed `city` (`uv run scripts/seed/seed_city.py`) and run the benchmark on production once the API lane is live.
3. Phase 2 from the thinking partner's brief in `docs/briefs/`: officials, memory, WhatsApp webhook.

## Blockers

None.

## Founder asks

- Log in to Meta for developers in Chrome when asked, type your phone number and the codes Meta sends. Nothing else is needed from you for phase 1.
- Still open: a screenshot of The Rise of New India's challenge text into `inbox/` (OPEN 12).
- When convenient: listen once to Saathi's voice (`web/public/audio/fillers/hi-1.mp3`), and glance at the ElevenLabs dashboard for the plan and credits left, so the voice caps are sized right (DECISIONS 39).
