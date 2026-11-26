# Plan, 26 Nov 2026, mode selective expand

<!-- Marathon only. Mark an item doing when you start it and done when it is merged. Add, split or drop items whenever it helps. -->

Mode: selective expand (a multi-day greenfield build; the core loop is fixed, the founder picked the additions). The hard stop: plan as if nothing is built after 30 Nov; the Demo Day layer happens only if we reach the top 10, and nothing judges or Demo Day need waits for it (DECISIONS 23).

Criteria (no weights are published; the portal shows an AI Evaluation Score): **P** the problem in plain words, **F** the fit with The Rise of New India, **A** the architecture and technical depth, **W** the working proof on the live URL, **D** the in-person demo on 14 Dec.

Phases: 1 the loop (now, four lanes in parallel; gate: a voice note in the Saathi chat becomes a merged pin on the live URL, confirmed by the verifier); 2 officials, memory, WhatsApp; 3 the judges' tour; 4 the submission. The thinking partner's briefs for phases 2, 3 and 4 land in `docs/briefs/` before each phase; the lanes build from them.

| # | Item | S/M/L | Criterion | Lane | Depends on | Done when | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Contract, shared types, content stubs, lanes table | M | all | Coordinator | | `contract/README.md` and `web/shared/types.ts` on main; main builds | done |
| 2 | Store by key prefix, rooms, seeds into pins with the merge code, `POST /api/reset` | M | W | API | 1 | `curl -X POST .../api/reset?room=demo` returns counts; `/api/map?room=demo` shows the seeded pins, all `simulated` | done (merged 26 Nov) |
| 3 | The turn pipeline: transcribe, understand, scrub, place, merge, store, reply, voice; NDJSON events; trace and timings on every report | L | A, W | API | 1, 2 | A Hindi test note posted to `/api/turn` on the live URL streams `heard`, `pin` (merged) and `audio`; the stored report has a full trace | done (merged 26 Nov) |
| 4 | Spend caps (daily and total, per provider), the at-cap rules sorter and notice, 30 turns a day per tour room, `GET /api/health` | M | W | API | 3 | `/api/health` shows spend against caps; with a forced cap a typed report still pins and the reply is the notice | done (merged 26 Nov) |
| 5 | `GET /api/map`, `GET /api/thread` | S | W | API | 2 | Both answer on the live URL; the map hides reporters and photos | done (merged 26 Nov) |
| 6 | Live map: MapLibre on OpenFreeMap, pins by kind with merged counts, simulated pins hollow and labelled, kind filters, raised buildings, the Rajwada-to-venue fly-over | M | W, D | UI | 1 | `/` on the live URL at 1440x900 and 390x844 shows the pins and runs the fly-over | done (gate 1 passed 26 Nov) |
| 7 | The Saathi chat: hold to talk, type, share location, fillers while waiting, the spoken reply, the ask-for-a-pin turn, notices in the thread | L | W, D | UI | 1 | On the live URL a voice note sent from `/chat` plays a reply and its pin appears on `/` within a few seconds | done (gate 1 passed 26 Nov) |
| 8 | Under the hood: the last turn's steps with model, effort and milliseconds (`/how`, and a drawer in the chat); the architecture card | M | A | UI | 1 | After a turn, `/how` lists every step with its model and time | done (gate 1 passed 26 Nov) |
| 9 | QR code on `/` to `/chat`; `/presenter` with one-tap reset of `demo` and the WhatsApp room switch | S | W, D | UI | 2 | Scanning the QR on a phone opens the chat; one tap on `/presenter` reseeds `demo` | done (gate 1 passed 26 Nov) |
| 10 | Our Indore places list: 40 to 60 places, each with a verified point and a dated source | M | W | Data | 1 | `web/content/places.json` validates against `Place`; every row has a source | done (merged 26 Nov) |
| 11 | The voice (a Hindi-capable library voice) and the filler lines, in Hindi and English | S | D | Data | 1 | `voice.json` has a voice id; `fillers.json` lists 8 lines with mp3s under `web/public/audio/fillers/` | done (merged 26 Nov) |
| 12 | Seeds: the city background and the past event at the venue, with its next event; every report simulated | M | A, W | Data | 10 | `scripts/seed/check.py` passes; the past event's reports make the memory's counts (for example garbage after 22:00 at the food court) | done (merged 26 Nov) |
| 13 | The at-cap rules sorter's keywords, Hindi and English | S | W | Data | 1 | `rules.json` sorts the test notes' text at least 70 percent right offline | done (merged 26 Nov) |
| 14 | 30 test notes (Hindi, English, Hinglish) with TTS audio and expected labels; `scripts/bench/run.py` writes `numbers.json` | M | A, W | Data | 10 | A dry run against fixtures writes every key; a live run waits for item 3 | done (merged 26 Nov) |
| 15 | Words on placeholders: README (problem, fit, architecture, working proof), the form's Prototype Brief and Tech stack (1,024 characters each, checked), `deck.yaml` one slide per template section, the video edit list | M | P, F, A | Media | 1 | `check` passes on both form fields; `build_deck.py` builds with `{{KEYS}}` from `numbers.json`; README has the four headings | done (merged 26 Nov) |
| 16 | Meta WhatsApp app, test number, the founder's number as a recipient, a System User token that never expires (`WHATSAPP_TOKEN` via key-ask) | M | W | Coordinator | | The token is in the keys file and on Vercel; a test message reaches the founder's phone | waits for the founder (morning, B4 part B) |
| 17 | Gate 1: the verifier confirms a voice note in the Saathi chat becomes a merged pin on the live URL | S | W | verifier | 3, 6, 7 | `docs/verify/` report says pass | done (26 Nov, 16 of 16) |
| 18 | Officials: queue, assign, close with a photo, notices to every reporter, questions with tools over the reports | L | A, W | API-1 + UI-1 | 3 | B2 item 1: DEMO.md 5 to 7 pass in `demo`; a typed report closed on `/official` shows "Fixed" with the photo in its thread | done (merged 26 Nov, night) |
| 19 | Memory: the replay in time order, the plan counted in code and worded by the AI, accept in one tap | L | A, F | API-1 + UI-1 | 12 | B2 item 2: DEMO.md 8 and 9 pass; 23 garbage → 4 sweepers from 22:00, lights and 1 patrol, 2 volunteers; a forced extra number fails the check | done (merged 26 Nov, night) |
| 20 | WhatsApp adapter: the webhook on the live URL, "got it, placing it on the map", the same core | M | W, D | API-2 | 3 | B2 item 3, dry-run tonight: fixture payloads become pins in `demo`; the outbox shows the quick text, the reply and an OGG Opus voice reply; a duplicate leaves the count; a close puts "Fixed" in the outbox. Live check in the morning with the founder | doing (night run, dry-run; voice checks after 00:00 IST) |
| 21 | The judges' tour: six chapters, watch and your-turn steps, one sandbox per judge | L | W, A, P | UI-2 | 18, 19 | B3 item 1: DEMO.md 1 to 11 pass at both sizes from a fresh browser; two tours at once never see each other | done (merged 26 Nov, night; all six chapters) |
| 22 | The benchmark on production; numbers into README, deck, form and video | S | A | Data | 3 | Phase 4 brief | todo |
| 23 | Deck PDF (at most 5 MB), the video (up to 3 minutes, a copy on the laptop as the fallback), README final, the form, the repo public | M | P, F, A, W | Media + Coordinator | 21, 22 | Phase 4 brief; CHECKLIST all done | todo |
| 24 | Seed dates: only the city background shifts; the past event stays 22 Oct and the next 14 Dec | S | W, D | API-1 | | B2 item 0: after a reset `/api/map?room=demo` shows the next event on 14 Dec 2026 | done (merged 26 Nov, night) |
| 25 | Data extras: close sample photos (fal), `notices.json` in English and Hindi, Rajwada and Sarafa stories with sources | S | W, D | Data | | B2 Data extras; scout-checked facts | done (merged 26 Nov, night) |
| 26 | The voice guide: "Tell me about Rajwada" speaks the sourced story; "Hear its story" on the map | M | D, F | API + UI | 25 | B3 item 2a | done (merged 26 Nov, night) |
| 27 | Spend caps proven with `SAATHI_FORCE_CAP` (DEMO.md 14) | S | W | API | 4 | B3 item 2b | done (merged 26 Nov, night) |
| 28 | Speed: shorter reply, voice on the first sentence; merged only if first-audio p90 drops | S | W | API | 3 | B3 item 2c | done (merged 26 Nov) |
| 29 | `/presenter` as the Demo Day run-sheet with health lights (spend, store, last keep-alive) | S | D | UI + API | 9 | B3 item 2e | done (merged 26 Nov, night) |
| 30 | Honest words (synthetic test voices, the README's first screen, labelled form sentences) and `docs/DEMO-DAY.md` | M | P, F, A | Media | | B4 part A items 2 and 7 | done (merged 26 Nov, night) |
| 31 | Gate 2 (DEMO.md G1 to G3 and 1 to 9) and gate 3 (freeze, DEMO.md G1 to G3 and 1 to 14) | S | W | verifier | 18, 19, 21 | `docs/verify/` reports pass | done (27 Nov: gate 2 and gate 3 PASS) |
| 32 | Final benchmark, screenshots, deck, video cut with the WhatsApp slot, history scan | M | A, P, W | Data + Media + Coordinator | 31 | B4 part A items 1, 3, 4, 5 | done (27 Nov, night) |

## Not in scope

| Item | Why | Where it went |
| --- | --- | --- |
| 3D scenes of Rajwada and the venue, the auto ride, the hero character, CC0 crowds | They move no 30 Nov criterion and the 3D can eat the loop | Demo Day layer, only if top 10 (DECISIONS 17) |
| Officials on WhatsApp | The dashboard covers the loop for judges | Demo Day layer |
| Top bar (weather, estimated air quality, live count) | Decoration | Out (founder, 26 Nov) |
| Citizen quotes in the deck | | Skipped (founder, OPEN 13) |
| A Hindi and English switch for the interface | The assistant already answers in the language spoken; the interface stays English with Hindi in the chat | Out (DECISIONS 27) |
| Crowd conversations between citizens | Not needed for the loop; a moderation risk | Out (carry-in Could) |
| Government APIs and data, accounts and logins, payments | Carry-in Out list | Out |
