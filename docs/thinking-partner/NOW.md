# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 26 Nov 2026, 20:55 IST, phase 1 done: gate 1 passed on production

## Stage

Build, phase 1 (the loop). /kit:scope is done: mode selective expand, PLAN.md has 23 items in four phases, the contract is on main (`contract/README.md`, `web/shared/types.ts`), DEMO.md is the six tour chapters plus gate 1. Submissions close Mon 30 Nov 2026, 11:59 PM IST; plan as if nothing is built after 30 Nov (DECISIONS 23).

## Phase 1 status

- **All four lanes are merged** (API, UI, Data, Media). The loop runs on production in Mumbai (bom1): a Hindi voice note in `/chat?room=demo` is heard, sorted, placed at BCC Food Court, merged and spoken back.
- **First live benchmark** (30 notes): sort 96 percent, place 100, merge 100, publish check 100; time to pin median 2.8 s, first audio median 5.1 s; 0.0099 USD a report (DECISIONS 48). The README and the form are filled from it.
- **Gate 1 passed** on production, 16 of 16 checks: a voice note in the Saathi chat becomes a merged pin, the map's live pin is the top marker and goes 1 to 2 without a reload, `/how` lists every step with model and time (docs/verify/gate1-20261126-1524-desktop-recheck.json; the first walk's G2 failure is fixed, DECISIONS 50, 51).
- **Speed**: the API lane is shortening the spoken reply and starting the voice on the first sentence, to bring first audio under 4.3 s.
- `city` is reseeded (52 simulated pins, 2 events).

## What exists on main

- Office hours and scope decisions: BRIEF, DECISIONS 13 to 31, PLAN, DEMO, CHECKLIST 12 to 18 (the founder's hard-stop items).
- The live map store (`shared_state` in tutor-grandma, key server-side, `/api/state`, daily keep-alive) and keys on Vercel: SUPABASE_URL, SUPABASE_ANON_KEY, ANTHROPIC_API_KEY, ELEVENLABS_API_KEY, CITY_RESET_KEY.
- Production https://indore-saathi.vercel.app: `/` map, `/chat`, `/how`, `/presenter`, and the API (`/api/turn`, `/api/map`, `/api/thread`, `/api/reset`, `/api/health`).

## Next

1. Merge the API speed fix (shorter spoken reply, voice on the first sentence) and re-run the live benchmark.
2. Phase 2 from the thinking partner's brief in `docs/briefs/`: officials, memory, WhatsApp webhook.

## Blockers

None.

## Founder asks

- Log in to Meta for developers in Chrome when asked, type your phone number and the codes Meta sends. Nothing else is needed from you for phase 1.
- Still open: a screenshot of The Rise of New India's challenge text into `inbox/` (OPEN 12).
- When convenient: listen once to Saathi's voice (`web/public/audio/fillers/hi-1.mp3`), and glance at the ElevenLabs dashboard for the plan and credits left, so the voice caps are sized right (DECISIONS 39).
