# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 26 Nov 2026, 18:48 IST, after office hours and the live map store

## Stage

Office hours are done; the next step is `/kit:scope` (plan, lanes, contract). Tempo marathon. Submissions close Mon 30 Nov 2026, 11:59 PM IST.

## What exists

- **Decided at office hours** (BRIEF, DECISIONS 13 to 20): the concept; premises 1 to 6 with the thinking partner's additions; approach C refined, so the whole loop is live and judge-operable on the live URL by 30 Nov, with a guided judges' tour in the pattern of Tutor Nani's `/tour`, and the Demo Day layer only if top 10. Challenge: The Rise of New India. Models: Claude Sonnet 5.5 for the whole assistant, ElevenLabs Scribe v3 and Eleven v4, fal if needed. Officials use a dashboard. The judges' path is the Saathi chat in the browser; real WhatsApp on Demo Day for a judge added by hand.
- **problem.md** is checked by three scouts and a tile decode: WhatsApp limits, Hindi voice, the store options, OpenFreeMap tiles (Indore has about 10,000 building outlines per tile), Nominatim and Ola Maps, Neon, Vercel Hobby. The thinking partner's three demo risks top the risk list.
- **Live map store** (DECISIONS 14, 21): `shared_state` in the founder's tutor-grandma Supabase project, the key server-side only, the browser on `/api/state`, a daily private keep-alive schedule. Smoke test pass; round trip on production checked.
- Keys in `.env` (gitignored): ELEVENLABS_API_KEY, FAL_KEY, ANTHROPIC_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY. The two Supabase ones are also on Vercel.
- Repo https://github.com/Zugzwang-world/indore-saathi (private until just before submission); production https://indore-saathi.vercel.app (still the starter page, plus `/api/state`).
- Modules: web-vercel, supabase, elevenlabs, fal, blender, video, deck-template; their smoke tests pass. The kit loads in this folder (trusted, DECISIONS 12).
- CHECKLIST 12 is new: a README.md at the root that states the problem, the fit, the architecture and the working proof.

## Next

1. `/kit:scope`: PLAN.md items tied to the judging lens, the lanes, the contract (the report record, the API routes, the tour chapters), and DEMO.md's lines. Open for scope: OPEN 10 (effort level of the live reply), 11 (when to set up real WhatsApp), 14 (the tour's chapters).
2. Build the loop first: the Saathi chat (reusing Tutor Nani's voice loop), the assistant, the live map with merging, the officials' dashboard, the memory, the judges' tour.

## Blockers

None.

## Founder asks

- Screenshot the challenge text of The Rise of New India from the Hack2skill dashboard into `inbox/` (OPEN 12), so the deck and README quote it word for word.
- Say whether "Sonnet 5.5 xi" meant extra-high effort on the live voice reply (OPEN 10). Without an answer, the reply runs at low effort, so it answers in a couple of seconds, and the work behind it at high.
