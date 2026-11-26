# Contract: Indore Saathi

Owned by the Coordinator (CLAUDE.md, Lanes). A lane that needs a change here, in `web/shared/`, in a file format or in a route's shape stops and asks; the Coordinator changes it on main first. Types: [`web/shared/types.ts`](../web/shared/types.ts). Decisions behind it: DECISIONS 13 to 30.

## Architecture rules (the founder's, 26 Nov 2026)

1. **One assistant core behind channel adapters.** `web/server/assistant/` takes a turn (text or audio, optional location pin, optional photo) and emits `TurnEvent`s. The Saathi chat (`POST /api/turn`) and WhatsApp (`/api/whatsapp`, later) are thin adapters. The whole demo works with WhatsApp off.
2. **Merging is code, not AI.** Same kind, within the kind's distance and time window, status open or assigned, same room: the report joins that pin (count + 1). The AI only sorts the report, pulls out the place words and writes the one-line summary.
3. **Every number the memory shows is counted in code.** The AI only words counts and items it is handed, and the wording is checked in code: a number in the wording that is not in the counts or items is a failed step (retry once, then show the plain template).
4. **Places resolve in this order:** our list (`web/content/places.json`), then the shared location pin, then a cached geocoder (Nominatim, bounded to Indore). If none matches, the assistant asks for a pin and keeps the report pending.
5. **Each report keeps a trace**: every step's name, model, effort and milliseconds (`TraceStep[]`), for the under-the-hood panel and the benchmark.
6. **Seeded reports are labelled simulated** in the data (`simulated: true`) and on the map (drawn hollow, with the word "simulated").
7. **The Supabase key stays server-side.** Only `web/server/` talks to Supabase; the browser polls `/api`.
8. **Citizens' photos go only to officials**, never to the public map or `/api/map`.

## Models and effort (DECISIONS 22)

| Step | Model | Effort / setting | Why |
| --- | --- | --- | --- |
| transcribe | ElevenLabs `scribe_v3` (batch) | language auto | Hindi supported; takes WhatsApp OGG and browser WebM as they are |
| understand (sort, place words, summary, publishable check) | `claude-sonnet-5-5` | `medium`, structured output (`output_config.format`) | The pin appearing fast is the opening moment |
| reply (spoken) | `claude-sonnet-5-5` | `low` | Time to first audio |
| voice (live) | ElevenLabs `eleven_v4_turbo` | `voice_id` from `web/content/voice.json` | v4 family, the low-latency model |
| fillers, pre-made lines | ElevenLabs `eleven_v4` | same voice | Made once by the Data lane |
| memory plan wording, officials' questions | `claude-sonnet-5-5` | `high` | Depth matters more than speed |

Claude calls use `@anthropic-ai/sdk` with server-side refusal fallbacks on (`fallbacks: "default"`, beta `server-side-fallback-2026-07-01`) and check `stop_reason` before reading content. Forced `tool_choice` is not allowed on Sonnet 5.5: use structured outputs, or `auto` with `strict: true`. Builders load the `claude-api` skill before writing Claude code.

## Folders (who owns what)

| Folder | Lane | What |
| --- | --- | --- |
| `web/api/` | API | Vercel Functions, one file per route |
| `web/server/` | API | Server-only code: the assistant core, store, merge, places, spend, Claude and ElevenLabs clients |
| `supabase/` | API | `schema.sql` (one borrowed table, `shared_state`; no new tables) |
| `web/src/` | UI | The React app: pages, components, the API client with a fixture fallback |
| `web/index.html` | UI | |
| `web/content/` | Data | `places.json`, `voice.json`, `fillers.json`, `rules.json`, `seed/`, `test-notes/`, `numbers.json` |
| `web/public/` | Data | `audio/fillers/*.mp3` and other static files |
| `scripts/bench/`, `scripts/seed/` | Data | The benchmark (writes `web/content/numbers.json`), seed checks |
| `README.md`, `docs/submission.md`, `docs/deck/`, `docs/video/`, `scripts/deck/`, `scripts/video/`, `scripts/tts.py` | Media | Words and the submission files; numbers only from `web/content/numbers.json` |
| `web/shared/`, `contract/`, `design/`, `docs/` (rest), `CLAUDE.md`, `web/package.json`, `web/package-lock.json`, `web/vercel.json`, `web/vite.config.ts`, `web/tsconfig.json`, `web/api/tsconfig.json` | Coordinator | The contract and shared config |

Dependencies are in `web/package.json` already (`@anthropic-ai/sdk`, `maplibre-gl`, `qrcode`, `zod`, `@vercel/schedules`). A lane that needs another package asks the Coordinator. Lane worktrees link `web/node_modules` to the main checkout's (`ln -s`).

## Routes

Functions run in Mumbai (`bom1`, `web/vercel.json`), next to the Supabase project in ap-south-1. All JSON unless noted; every route validates `room` with `ROOM_RE` and answers CORS like `web/api/state.ts`. Public GETs carry `Cache-Control: public, max-age=0, s-maxage=2`.

| Route | Phase | In | Out |
| --- | --- | --- | --- |
| `POST /api/turn` | 1 | `multipart/form-data`: `room`, `user`, `text` or `audio` (File, at most 4 MB), optional `lat` and `lon` (a shared pin), optional `photo` (image, at most 1.5 MB), optional `voice=1` (speak the reply) | `application/x-ndjson`: `TurnEvent` lines |
| `GET /api/map?room=` | 1 | | `MapResponse` (public pins only) |
| `GET /api/thread?room=&user=` | 1 | | `ThreadResponse` (the citizen's conversation, notices from officials included); `no-store` |
| `POST /api/reset?room=` | 1 | `demo`, `t-*` or `bench-*`; `city` only with the header `x-reset-key` equal to the server's `CITY_RESET_KEY` (sent by `scripts/seed/`, never by the browser); `&seed=none` clears a room without seeding it (bare benchmark rooms) | `ResetResponse` |
| `GET /api/health` | 1 | | `HealthResponse` (models, spend against caps) |
| `GET /api/turn` | 1 | | warms the function (the chat may call it when it opens); no paid calls |
| `GET /api/official/queue?room=` | 2 | | `QueueResponse` |
| `GET /api/official/photo?room=&id=` | 2 | a report id or `close:<pin id>` | the image (officials' dashboard only) |
| `POST /api/official/action` | 2 | `{ room, pin_id, action: 'assign' or 'close', team?, note?, photo? (data URL) }` | `ActionResponse`; every reporter of the pin gets a `notice` in their thread |
| `POST /api/official/ask` | 2 | `{ room, question }` | `AskResponse` (Claude with tools over the room's reports; counts come from the tools) |
| `GET /api/memory?room=` | 2 | | `MemoryResponse` |
| `POST /api/memory/accept` | 2 | `{ room, plan_id }` | `{ plan }` |
| `GET, POST /api/whatsapp` | 2 | Meta webhook (verify, then messages) | 200 at once; work continues after the reply |
| `GET /api/state`, `POST /api/state` | done | see the file | generic demo state |
| `api/keepalive` | done | private schedule, daily 09:00 IST | |

### The turn, step by step (`POST /api/turn`)

`transcribe` (audio only) → emit `heard` → `understand` → `scrub` (code: phone numbers, emails, long digit runs removed) → `place` → `merge` → `store` → emit `pin` → `reply` → emit `reply` → `voice` (when `voice=1`, or the turn was audio) → emit `audio` → emit `done`. Each step also emits `step` as it finishes. A message that is not a report (a question, a greeting) skips place, merge and store and gets a reply. A report that is not publishable (abuse, spam, personal details that cannot be scrubbed) is not stored; the reply says why, politely. Time to pin is measured from the request's arrival to the `pin` event; time to first audio to the `audio` event; both go on the report's `timings`.

### Merge rules (code, `web/server/merge.ts`)

| Kind | Distance | Window | Note |
| --- | --- | --- | --- |
| garbage | 120 m | 12 h | |
| safety | 200 m | 12 h | dark spots, unsafe roads |
| water | 150 m | 48 h | |
| road | 100 m | 7 days | potholes, blocked roads |
| crowd | 200 m | 3 h | |
| event, place, other | no merge | | `place` merges only on the same `place_id` |

Only pins with status open or assigned, in the same room. A report after a close starts a new pin. Distance is haversine from the pin's spot.

### Places (`web/server/places.ts`)

1. Our list: normalise (lower case, strip punctuation, Devanagari and Latin both) and match the report's place words and full text against `name_en`, `name_hi` and `aliases`: exact, then contains, then edit distance at most 2 for words of 6 letters or more. The report lands at the place's point plus a small fixed jitter inside `radius_m / 3` (seeded by the report id), so pins of different kinds at one place do not sit on top of each other.
2. The shared pin (`lat`, `lon` in the turn, or a WhatsApp location message).
3. Nominatim: `format=jsonv2`, `viewbox=75.70,22.85,76.00,22.60`, `bounded=1`, `countrycodes=in`, at most 1 request a second, a generic User-Agent (`IndoreSaathi/0.1 (hackathon prototype)`, no personal details), results cached in room `_cache` as `geo:<sha1 of the normalised words>`.
4. None: emit `ask_pin` ("Where is this? Share your location, or name a landmark nearby.") and keep the report as `pending:<user>` in the room; the user's next turn with a pin or a place completes it.

## Storage (`shared_state`: room, key, value)

| Room | Key | Value |
| --- | --- | --- |
| a room | `pin:<id>` | `Pin` |
| a room | `report:<id>` | `Report` |
| a room | `thread:<user>` | `ChatMessage[]` (last 50) |
| a room | `pending:<user>` | a report waiting for its place |
| a room | `event:<id>` | `CityEvent` |
| a room | `plan:<id>` | `Plan` |
| a room | `photo:<report id>`, `photo:close:<pin id>` | `{ data_url, at }` (officials only) |
| a room | `turns:<yyyy-mm-dd>` | a count, for the per-room daily limit |
| `_spend` | `<provider>:<yyyy-mm-dd>`, `<provider>:total` | USD spent (estimated from usage and the price table) |
| `_cache` | `geo:<sha1>` | a geocoder answer |
| `_config` | `whatsapp_room` | the room WhatsApp reports land in (default `city`; `/presenter` can switch it to `demo`) |
| `_wa` | `<user>` | `{ phone, last_inbound_at }` (server only, for replies and notices inside the 24-hour window) |

Ids: `p_` / `r_` / `m_` + 8 lowercase letters or digits. Times: ISO 8601 UTC. The server lists a room by key prefix (PostgREST `key=like.pin:*`).

## Spend caps (`web/server/spend.ts`; sized to last until 14 Dec)

| Provider | Daily cap | Total cap | Price table |
| --- | --- | --- | --- |
| Anthropic | 3 USD | 30 USD | Sonnet 5.5: 2 USD per million input tokens, 10 per million output |
| ElevenLabs | 1 USD | 10 USD | Scribe 0.20 USD an hour of audio; `eleven_v4_turbo` 0.04 USD per 1,000 characters, `eleven_v4` 0.08 |

Checked before every paid call; recorded after it from the response's usage. At a cap the turn still works without paid calls: the rules sorter (`web/content/rules.json`, keywords in Hindi and English) sorts the text, places and merging run as usual, no voice, and the reply is the clear notice: "Saathi has used today's demo budget, so this reply is short. Your report is on the map." A `t-*` room takes at most 30 turns a day.

## Seeds and reset

`web/content/seed/city.json` (the background across Indore) and `web/content/seed/last-event.json` (the past event, its reports through the evening, and the next event), both:

```json
{ "seed_today": "2026-11-26",
  "events": [ { "id": "e_past", "name": "...", "place_id": "bcc", "starts_at": "...", "ends_at": "...", "status": "past", "simulated": true } ],
  "reports": [ { "id": "r_s0001", "at": "...", "lang": "hi", "text": "...", "kind": "garbage", "place_id": "bcc-food-court", "urgency": "normal", "event_id": "e_past", "status": "closed" } ] }
```

`POST /api/reset` clears the room, shifts every seed date by (today in Asia/Kolkata − `seed_today`) whole days, and builds pins from the seed reports with the same merge code (no AI calls, so it is fast and free). Every seeded pin and report has `simulated: true`, `channel: 'seed'`. The city room is seeded by `scripts/seed/seed_city.py`, which calls `POST /api/reset?room=city` with `x-reset-key` read from `.env` (`CITY_RESET_KEY`, in the keys file and on Vercel).

## Content files (Data lane)

| File | Shape |
| --- | --- |
| `web/content/places.json` | `Place[]`, 40 to 60 Indore places, each with a dated source |
| `web/content/voice.json` | `{ "voice_id": "...", "voice_name": "...", "model_live": "eleven_v4_turbo", "model_premade": "eleven_v4", "output_format": "mp3_44100_64" }` |
| `web/content/fillers.json` | `[{ "id": "hi-1", "lang": "hi", "text": "...", "src": "/audio/fillers/hi-1.mp3" }]` |
| `web/content/rules.json` | `{ "<kind>": ["keyword", "कीवर्ड", ...] }`, the at-cap sorter |
| `web/content/test-notes/notes.json` | `[{ "id": "n01", "lang": "hi", "text": "...", "audio": "audio/n01.mp3", "expected": { "kind": "garbage", "place_id": "rajwada", "merge_group": "g1" } }]` |
| `web/content/numbers.json` | flat `{ "KEY": "value" }`, every number the README, deck, video and form show; written only by `uv run scripts/bench/run.py` (and the counts it reads from the seeds) |

## UI pages (UI lane)

`/` the live city map with a QR code that opens `/chat` on a phone; `/chat` the Saathi chat (phone-sized, inside a phone frame on a desktop); `/how` under the hood (the last turn's trace, the architecture); `/presenter` the founder's controls (one-tap reset of `demo`, WhatsApp room switch, QR); `/official` and `/memory` (phase 2); `/tour` (phase 3). Every page takes `?room=`. The chat keeps an anonymous user id in `localStorage` (`u-` + 10 chars). The look comes from `design/look.json`. The chat is our own design with a familiar chat feel: no WhatsApp name, logo or screen copy.
