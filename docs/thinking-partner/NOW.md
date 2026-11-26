# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 26 Nov 2026, 19:32 IST, phase 1: Media merged, three lanes running

## Stage

Build, phase 1 (the loop). /kit:scope is done: mode selective expand, PLAN.md has 23 items in four phases, the contract is on main (`contract/README.md`, `web/shared/types.ts`), DEMO.md is the six tour chapters plus gate 1. Submissions close Mon 30 Nov 2026, 11:59 PM IST; plan as if nothing is built after 30 Nov (DECISIONS 23).

## Lanes (each in its own worktree and branch, locked to its folders)

- **API** (builder, Opus): store by prefix, seeds and `/api/reset`, the turn pipeline (`/api/turn` NDJSON: transcribe, understand, scrub, place, merge, store, reply, voice, with a trace), spend caps with the at-cap fallback, `/api/map`, `/api/thread`, `/api/health`. PLAN 2 to 5.
- **UI** (builder, Opus): the live map with merged pins, simulated pins hollow, raised buildings and the fly-over; the Saathi chat (hold to talk, text, location, fillers, spoken reply); under the hood (`/how`); QR code; `/presenter` with the one-tap demo reset. PLAN 6 to 9.
- **Data** (builder-fast, Sonnet): 40 to 60 verified Indore places, the voice and fillers, the city seed and the past event at the venue (about 23 garbage reports at the food court after 22:00), the at-cap keywords, 30 test notes with audio, the benchmark writing `web/content/numbers.json`. PLAN 10 to 14.
- **Media: merged.** README and the form are generated from templates (`uv run scripts/deck/fill.py`); the form check passes (Prototype Brief 1,003, Tech stack 920 of 1,024, with placeholders); the deck builds 14 slides on the organisers' template (about 1.2 MB PDF); the video plan runs about 2:28. Every measured number is still a `{{KEY}}` until the benchmark runs. DECISIONS 32, 33.
- **Coordinator**: Meta WhatsApp setup in the founder's Chrome (PLAN 16), then merges.

## What exists on main

- Office hours and scope decisions: BRIEF, DECISIONS 13 to 31, PLAN, DEMO, CHECKLIST 12 to 18 (the founder's hard-stop items).
- The live map store (`shared_state` in tutor-grandma, key server-side, `/api/state`, daily keep-alive) and keys on Vercel: SUPABASE_URL, SUPABASE_ANON_KEY, ANTHROPIC_API_KEY, ELEVENLABS_API_KEY, CITY_RESET_KEY.
- Production https://indore-saathi.vercel.app is still the starter page.

## Next

1. Merge API and UI together, check the loop on the live URL, then gate 1: the verifier confirms a voice note in the Saathi chat becomes a merged pin there.
2. Merge Data (places, seeds, voice, notes) and reseed `city`; run the benchmark on production.
3. Phase 2 from the thinking partner's brief in `docs/briefs/`: officials, memory, WhatsApp webhook.

## Blockers

None.

## Founder asks

- Log in to Meta for developers in Chrome when asked, type your phone number and the codes Meta sends. Nothing else is needed from you for phase 1.
- Still open: a screenshot of The Rise of New India's challenge text into `inbox/` (OPEN 12).
