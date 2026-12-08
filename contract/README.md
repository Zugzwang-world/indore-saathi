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

Dependencies are in `web/package.json` (among them `@anthropic-ai/sdk`, `@vercel/functions`, `@vercel/schedules`, `maplibre-gl`, `three`, `qrcode`, `zod`, and `opusscript` and `mpg123-decoder` for the parked WhatsApp voice path). A lane that needs another package asks the Coordinator. Lane worktrees link `web/node_modules` to the main checkout's (`ln -s`).

## Routes

Functions run in Mumbai (`bom1`, `web/vercel.json`), next to the Supabase project in ap-south-1. **Writes on room `city`** (official actions, memory accept) are refused unless the request carries `x-reset-key`; the UI shows `city` read-only with "Use the demo room to act" (B2 item 1). All JSON unless noted; every route validates `room` with `ROOM_RE` and answers CORS like `web/api/state.ts`. Public GETs carry `Cache-Control: public, max-age=0, s-maxage=2`.

| Route | Phase | In | Out |
| --- | --- | --- | --- |
| `POST /api/turn` | 1 | `multipart/form-data`: `room`, `user`, `text` or `audio` (File, at most 4 MB), optional `lat` and `lon` (a shared pin), optional `photo` (image, at most 1.5 MB), optional `voice=1` (speak the reply), optional `lang_hint` (`hi`, `en` or `hinglish`; B10) | `application/x-ndjson`: `TurnEvent` lines |
| `GET /api/map?room=` | 1 | | `MapResponse` (public pins only) |
| `GET /api/thread?room=&user=` | 1 | | `ThreadResponse` (the citizen's conversation, notices from officials included); `no-store` |
| `POST /api/reset?room=` | 1 | `demo`, `t-*` or `bench-*`; `city` only with the header `x-reset-key` equal to the server's `CITY_RESET_KEY` (sent by `scripts/seed/`, never by the browser); `&seed=none` clears a room without seeding it (bare benchmark rooms; B12: the story's room) | `ResetResponse` |
| `POST /api/story/join` | B12 | `{ room, pin_id }`: one simulated neighbour joins a person's pin through the merge code; `demo`, `t-*` or `bench-*` only, at most 12 joins a pin, no AI call (B12 section below) | `StoryJoinResponse` |
| `GET /api/health` | 1 | | `HealthResponse` (models, spend against caps) |
| `GET /api/turn` | 1 | | warms the function (the chat may call it when it opens); no paid calls |
| `GET /api/official/queue?room=` | 2 | | `QueueResponse` |
| `GET /api/official/photo?room=&id=` | 2 | a report id or `close:<pin id>` | the image: citizen photos for the officials' dashboard only; close photos also in the reporter's thread as proof |
| `POST /api/official/action` | 2 | `ActionRequest`: assign takes `team` (default `DEFAULT_TEAM[kind]`); close requires `photo` (a data URL resized in the browser to 1280 px, at most 1.5 MB) and takes an optional `note` | `ActionResponse`; every reporter of the pin gets a `notice` in their thread (and on WhatsApp inside the 24-hour window); `notified` counts deliveries |
| `POST /api/official/ask` | 2 | `{ room, question }` | `AskResponse` (Claude with tools over the room's reports; counts come from the tools) |
| `GET /api/memory?room=` | 2 | | `MemoryResponse`; 404 `{ error }` for a room with no past or no next event (a bare bench room) |
| `POST /api/memory/accept` | 2 | `{ room, plan_id }` | `{ plan }` |
| `GET, POST /api/whatsapp` | 2 | Meta webhook: GET is the verify handshake (`hub.mode`, `hub.verify_token` = `WHATSAPP_VERIFY_TOKEN`, `hub.challenge`); POST is messages | 200 at once; work continues after the reply (`waitUntil` from `@vercel/functions`) |
| `GET /api/wa-outbox?limit=20` | 2 | | `OutboxResponse`, newest first, for `/presenter` |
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

## Officials (B2 item 1)

- Queue order: open and assigned pins first, then pins closed in the last 24 hours; within that, urgency high first, then count, then `last_at`. Each pin carries its reports (original text and language, channel, time, `has_photo`); simulated pins are included and marked.
- Teams: `TEAMS` and `DEFAULT_TEAM` in `web/shared/types.ts`. Notices in the reporter's language from `web/content/notices.json` (Data lane: English and Hindi): safety assigned "A patrol is on the way."; other kinds "<Team> has been assigned to your report."; close "Fixed", plus the note, with the close photo as `image_url`.
- `POST /api/official/ask`: Sonnet 5.5 at `high`, strict tools, `tool_choice` auto: `list_pins { kind?, status?, near_place_id?, radius_m?, since_hours? }`, `count_reports { kind?, place_id?, near_place_id?, radius_m?, after_hour_ist?, event_id? }`, `get_pin { id }`, run in code over the room. Every number in the answer must appear in a tool result; otherwise retry once, then return the tool results as a plain list.

## Memory (B2 item 2)

Hours are counted in Asia/Kolkata. The rules live in one file, `web/server/memory/rules.ts`; each item's `basis` quotes its rule word for word; signals under 3 reports are ignored. garbage: 1 sweeper per 6 reports, rounded up, from the start hour of the busiest 2-hour window; safety: 3 or more reports, lights checked before the start plus 1 patrol from the first report's hour; crowd: 1 volunteer per 5 reports, rounded up, from the peak hour. The seed gives 4 sweepers at the food court from 22:00, lights and 1 patrol on the parking road, 2 volunteers at Gate 2. The wording (Sonnet 5.5, `high`, input only `{ past, next, counts, items }`, numerals only) is checked in code: every digit run must appear in the counts, the items or the event dates and times (Devanagari digits normalised), number words in English one to twenty and Hindi एक to बीस fail; on a fail retry once, then the plain template. Trace step `plan`. The plan is computed on the first request after a reset and stored as `plan:<id>`.

## WhatsApp (B2 item 3)

The adapter (`web/api/whatsapp.ts`, `web/server/whatsapp/`) maps a message to a turn and the turn's events to messages; no assistant logic lives in it. User id `wa-` + 10 hex of a salted hash of the number; `_wa/<user>` holds `{ phone, last_inbound_at }`; `_wa/seen:<message id>` dedupes deliveries; the room comes from `_config/whatsapp_room` (default `city`). Replies: at once "मिल गया! इसे मैप पर लगा रहे हैं। Got it, placing it on the map.", then the core's reply as text, then as an OGG Opus voice note when the inbound was audio. Notices go out only inside the 24-hour window, never as templates. Dry-run mode (no `WHATSAPP_TOKEN`, or `WHATSAPP_DRY_RUN=1`): every outbound call is recorded as `_wa/outbox:<id>` (`WaOutboxEntry`) instead of sent. Other modules send through `web/server/whatsapp/send.ts`.

## The voice guide (B3 item 2a)

"Rajwada ke baare mein batao" or "Tell me about Rajwada": understand returns not-a-report with intent `place_story` and the `place_id`; the reply speaks the place's `story_en` or `story_hi` from `places.json` as written (trace step `reply` with `detail.source: 'content'`). The AI never writes history.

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
| `_config` | `whatsapp_room`, `last_keepalive` | the room WhatsApp reports land in (default `city`; `/presenter` switches it to `demo`); the keep-alive's last run |
| `_wa` | `<user>`, `seen:<message id>`, `outbox:<id>` | `{ phone, last_inbound_at }` (server only); dedupe marks; recorded outbound calls (`WaOutboxEntry`) |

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

`POST /api/reset` clears the room, shifts the dates of `city.json` only by (today in Asia/Kolkata − `seed_today`) whole days, so the background stays recent, while `last-event.json` keeps its real dates (past event 22 Oct 2026, next event 14 Dec 2026; B2 item 0), and builds pins from the seed reports with the same merge code (no AI calls, so it is fast and free). Every seeded pin and report has `simulated: true`, `channel: 'seed'`. The city room is seeded by `scripts/seed/seed_city.py`, which calls `POST /api/reset?room=city` with `x-reset-key` read from `.env` (`CITY_RESET_KEY`, in the keys file and on Vercel).

## Content files (Data lane)

| File | Shape |
| --- | --- |
| `web/content/places.json` | `Place[]`, 40 to 60 Indore places, each with a dated source |
| `web/content/voice.json` | `{ "voice_id": "...", "voice_name": "...", "model_live": "eleven_v4_turbo", "model_premade": "eleven_v4", "output_format": "mp3_44100_64" }` |
| `web/content/fillers.json` | `[{ "id": "hi-1", "lang": "hi", "text": "...", "src": "/audio/fillers/hi-1.mp3" }]` |
| `web/content/rules.json` | `{ "<kind>": ["keyword", "कीवर्ड", ...] }`, the at-cap sorter |
| `web/content/test-notes/notes.json` | `[{ "id": "n01", "lang": "hi", "text": "...", "audio": "audio/n01.mp3", "expected": { "kind": "garbage", "place_id": "rajwada", "merge_group": "g1" } }]` |
| `web/content/notices.json` | `{ assigned_safety, assigned, closed, closed_with_note: { en, hi }, teams_hi: { <Team>: hindi } }`; `{team}` and `{note}` filled in code |
| `web/content/numbers.json` | flat `{ "KEY": "value" }`, every number the README, deck, video and form show; written only by `uv run scripts/bench/run.py` (and the counts it reads from the seeds) |

## UI pages (UI lane)

`/` the six-chapter story (B8, below); `/map` the live city map with a QR code that opens `/chat` on a phone; `/chat` the Saathi chat (phone-sized, inside a phone frame on a desktop); `/how` under the hood (the last turn's trace, the architecture); `/presenter` the founder's controls (one-tap reset of `demo`, the QR; the WhatsApp room switch and outbox only with `?wa=1`, B10); `/official` and `/memory` (phase 2); `/ops`, `/crew`, `/explore` and `/privacy`. The old `/tour` page is gone (B8); the address still opens the story. Every page takes `?room=`. The chat keeps an anonymous user id in `localStorage` (`u-` + 10 chars). The look comes from `design/look.json`. The chat is our own design with a familiar chat feel: no WhatsApp name, logo or screen copy.

## City Ops (B7, on branch `ops`; docs/briefs/B7-city-ops-agents.md)

The official talks to **Saathi in official mode**: a **chief agent** that coordinates **department agents** in a phone chat (`/ops`), and each department agent talks to its field crew (`/crew?team=<agent id>`). Types: the B7 block at the end of `web/shared/types.ts`. Builds next to what works: `/official` stays, every existing DEMO line keeps passing, WhatsApp stays citizen-only, and the whole run works with WhatsApp off.

### Agents (`web/content/agents.json`, `AgentsFile`)

- One engine (`web/server/ops/`) runs every agent; an agent is a config: id, names in English and Hindi, icon, colour, the team its pins are assigned to, what it handles (kinds plus signals), its crew (simulated names, labelled simulated wherever shown) and its fixed lines in English and Hindi. The chief's own fixed lines (the brief, the lessons, the flags) are in `chief.templates`.
- Featured in the demo: Sanitation (garbage), Women safety (safety with the `women_safety` signal), Traffic (crowd, congestion, blocked roads), Emergency (the `emergency` kind). Configured: Roads, Water, Streetlights (dark spots, second agent on safety pins), Event operations.
- **Routing is code first** (`web/server/ops/route.ts`): the pin's kind plus its signals pick the primary agent and any secondary ones by the `handles` rows. The chief's AI only resolves a pin code cannot place (none in the demo path); at the cap the fallback is the kind's first `primary` row.
- **Signals** (`Signal`): the understand step returns `signals` (new structured field), and code adds any whose `signal_words` appear in the text (seeds and the at-cap path get them from code only). A report or pin with `women_safety` is `urgency: 'high'` (code). The pin keeps the union of its reports' signals.
- Department agents' lines come from their templates: no AI, fast, in the official's language (`lang` of the request; Hindi when the official spoke Hindi).

### Emergency is never an AI emergency line

- New kind `emergency` (accident, fire, medical): merges within 150 m and 2 hours; **officials-only**: never on `/api/map`, never on the public map (like citizens' photos). `DEFAULT_TEAM.emergency` = 'Emergency response'.
- The citizen's reply to an emergency is a **fixed text, no AI**, first line "Call 112 now" in their language, with `actions: [{ label: 'Call 112', href: 'tel:112' }]` on the reply `ChatMessage` (the chat renders `actions` as buttons; only `tel:` links). The Emergency agent then only tracks and coordinates: it posts its `tracking` line in the group and opens a task that never claims help was sent.
- Helplines shown to citizens live in `agents.json` `helplines`, each with `source` and `checked` (date). 112 is confirmed by the scout; a women's helpline is shown only if the scout verifies it with a source and date, otherwise it is left out.

### Records (room keys)

| Key | Value |
| --- | --- |
| `task:<id>` (`t_` + 8) | `Task`; status `proposed → approved → dispatched → acknowledged → done → verified → closed`; a rejected photo sends it back to `dispatched` with the reason in `notes` and `verify` |
| `proposal:<id>` (`pr_` + 8) | `Proposal`: tasks approved together (the event plan, or the chief's own) |
| `ops:group` | `OpsMessage[]`, the City Ops group, last 100 (the brief's `ops:<room>:group`: the room is the row's room) |
| `ops:<agent id>` | `OpsMessage[]`, that agent's chat with its crew, last 100 |
| `ops:opened` | `{ at }`: the unasked brief was posted since the last reset |
| `photo:task:<task id>:<attempt>` | `{ data_url, at }`: a crew photo (officials and crew only; the verified one also becomes `photo:close:<pin id>`) |
| `_config` `auto_crew` | `{ on: boolean, at }`: the /presenter toggle |

Writes to all of these go through `casModify` (messages are appended by several routes at once). Audio is streamed, never stored. Plan items edited by the official get `edited_by_official`, `official_number` and `edited_at` on `plan:<id>` too; `number` stays the counted value and is shown next to the official's.

**Task to pin:** a plan item's task links (in code) to the room's open or assigned pin of the same kind within that kind's merge distance of the item's place, if there is one; otherwise it has no `pin_id` and the map shows it at the place. Dispatching a task with a pin runs the existing assign action with the agent's team (the reporters get the existing "assigned" notice); a verified task runs the existing close action with the crew's photo and the note "Verified by photo check", so citizens get "Fixed" with the photo exactly as now.

### Routes

All validate `room` with `ROOM_RE`; writes on `city` need `x-reset-key` (as for officials). JSON unless noted.

| Route | In | Out |
| --- | --- | --- |
| `GET /api/ops/state?room=` | | `OpsStateResponse`; `no-store` |
| `POST /api/ops/open` | `{ room, lang, voice? }` | NDJSON `OpsEvent`: posts, once per room since its reset, (1) the brief: the 3 most urgent active pins with counts and places, from the chief's templates; (2) the event plan (the existing counted plan, `plan:<id>`) as a proposal card with one task per item; (3) two lessons counted in code. Then `audio` for the brief when `voice`. Already opened: only `done`. |
| `POST /api/ops/turn` | multipart `room`, `text` or `audio` (at most 4 MB), `lang?`, `voice=1?` | NDJSON `OpsEvent`: `heard` (audio), the official's message, the chief's messages and the agents' lines as they post, `tasks`, `audio`, `done` |
| `POST /api/ops/act` | `OpsActRequest` | `OpsActResponse` (the tap path, code only) |
| `POST /api/crew/turn` | multipart, see `CrewTurnResponse` | `CrewTurnResponse` |
| `GET /api/crew/photo?room=&key=` | `photo:task:...` | the image |
| `GET /api/crew/auto` | | `{ auto_crew }`, the current value |
| `POST /api/crew/auto` | `{ on }` | `{ auto_crew }` (writes `_config`, which is global, so the presenter's toggle reaches every room) |

### The chief agent (`POST /api/ops/turn`, `web/server/ops/`)

- Sonnet 5.5 (`claude-sonnet-5-5`): conversation at `medium`; a turn that edits the plan or asks a question at `high` (code picks: a number, "approve", "edit", "pehle", "kitne", "how many", a question mark → `high`). Strict tools, `tool_choice` auto, server-side fallbacks on, `stop_reason` checked (Models and effort, above). Trace steps `chief`, `route`.
- Tools: the officials' `list_pins`, `count_reports`, `get_pin` (reused from `web/server/officials/tools.ts`), and `propose_tasks`, `approve`, `edit_item`, `dispatch`, `get_tasks`, `lessons` (computed in code). "Approve the plan, but make it 5 sweepers" → `edit_item`, then `approve`, then `dispatch`. "Pehle police bhejo" → `dispatch` with the police (Women safety) task first.
- **The numbers rule holds:** every number the chief says comes from a tool result or from the official's own words in this turn; the memory's check (`web/server/memory/check.ts`) is reused; on a fail, retry once, then the plain template from the tool results.
- The brief, the plan card's heading and the lessons are templates filled in code (no AI), so they are instant and their numbers are counted.

### Lessons (code, `lessons`)

Counted from the room's stored reports, never from training data or new simulated data. Two:
1. **Repeat hotspot:** the kind and place with reports on the most distinct days (IST) in the last 7 days, at least 2: "{kind} at {place}: reported on {days} of the last {of} days."
2. **Peak hour:** for the past event's largest safety group (else the largest group), the IST hour with the most reports: "{kind} reports {at} {place} peak at {hour}."
Learning from outcomes stays a roadmap line, never shown as done. Never say the agents were trained on citizens' data.

### The crew and the photo check (`POST /api/crew/turn`, `web/server/crew/`)

- `say` posts the crew's words (voice is transcribed with Scribe) into the agent's chat; on a `dispatched` task any reply also acknowledges it (`ack`): the agent posts `acknowledged` in the group.
- `done` needs a photo or a sample. **The AI photo check:** Sonnet 5.5 with vision, effort `medium`, structured output `{ result: 'fixed' | 'not_fixed' | 'unsure', reason_en, reason_hi }` from the task (kind, place, what) and the photo. Trace step `photo_check`.
  - `fixed`: the task goes `done → verified`, the pin closes through the existing close action (citizens get "Fixed" with this photo), then `closed`; the group gets the agent's `verified` line.
  - `not_fixed` or `unsure`: the task goes back to `dispatched` with the reason; the crew chat gets `rejected` or `unsure`; the chief posts `flag_rejected` in the group.
- Samples: `web/public/samples/crew-cleared.jpg` and `crew-overflowing.jpg` (Data lane, fal), labelled "sample photo" wherever shown; the server reads its own copies from `web/content/crew-samples.json` (`{ cleared, overflowing }` as data URLs) so it never fetches its own deployment.
- **Auto crew** (`_config.auto_crew`, the /presenter toggle, labelled simulated; it acts only in rooms `demo` and `bench-*`, never in `city` or a judge's `t-*` tour room, so a toggle left on never closes a judge's pin early): when a task is dispatched, the server (in `waitUntil`) acknowledges it after about 3 seconds and sends Done with the cleared sample after about 8 more; one auto attempt per task.

### Spend

The app's ledgers and caps stay as they are; every chief and photo-check call goes through `SpendLedger` (provider `anthropic`). At the cap the tap path still works (code only), the chief answers with the plain template from its tools, and the photo check answers `unsure` with "The photo check is paused for today's budget" (the official can still close from `/official`).

## Story (B8, on branch `story`; docs/briefs/B8-story-site.md)

One story website at `/` that follows **one example** (bins overflowing by the food stalls at Rajwada, at night) from landing in Indore to a city that learns. Types: the B8 blocks at the end of `web/shared/types.ts`; fixtures in `web/shared/storyFixtures.ts`; the client in `web/src/lib/api.ts` (`getIssue`, `getForecast`, `decide`, and `TurnInput.photo`, `photoSample`, `placeId`). Builds next to what works: every DEMO.md line keeps passing (G2 and line 12 now on `/map`), WhatsApp is untouched, and the whole run works with WhatsApp off.

### Routes and pages

| Path | What |
| --- | --- |
| `/` | The story (`StoryPage`). `?room=` (the stage `demo`, the verifier a `t-*` room), else this browser's sandbox (`sandboxRoom()` in lib/tour.ts). `?chapter=N` jumps to chapter N. |
| `/tour` | Lands on `/` with its query kept (App.tsx, before the first render). |
| `/map` | The full live map (the old `/` MapPage, room `city` by default), with the QR and "Talk to Saathi" as before. |
| `/explore` | The compact Rajwada scene full screen (`web/src/explore/RajwadaScene.tsx`). |
| `/chat`, `/ops`, `/crew`, `/official`, `/memory`, `/how`, `/presenter` | Unchanged, each with the small "Back to the story" link (App.tsx), not in the story's menu. |

### The place hand-off (3D → chat)

The mission marker's title card dispatches `MISSION_EVENT` (`'saathi:mission'`) on `window` with `MissionDetail { mission: 'register_complaint', place_id: 'rajwada-stalls', place_label: 'Rajwada food stalls' }`, and calls the scene's `onMission` prop with the same. The story moves to chapter 3 and opens the chat with `placeHint={{ place_id: 'rajwada-stalls', chip: STORY_CHIP }}`. While the chip shows, every turn carries `place_id`. On `/explore` (no `onMission`) the card links to `/?chapter=3`.

### `POST /api/turn` additions (REPORT lane)

- `place_id` (optional): a places.json id handed from the story. The place step uses it unless the text names a known place more than 500 m from it (then the text wins). Kept on the report as `place_hint`.
- `photo` (image, at most 1.5 MB, compressed in the browser) with `photo_sample=1` for the labelled sample. The server stamps `photo_at` with its own receive time (the "taken live, hh:mm" badge, IST). A turn with a photo and no text or audio joins the user's latest report in the room within 10 minutes; with none, the photo waits as `pending_photo:<user>` for 10 minutes and joins the next report.
- **The citizen photo check** runs after the `pin` event (never delaying the pin or the reply): Sonnet 5.5 vision, effort `medium`, structured output `{ matches: yes | no | unsure, people_or_plates: yes | no, reason }`, through the turn's `SpendLedger`, server-side fallbacks on, `stop_reason` checked. Any failure or the cap answers `unsure`. Trace step `photo_check` with `detail.who: 'citizen'`. It emits `TurnEvent` `photo` with the pin's new state.
- **Rule 8 changes:** a citizen's photo is public on the issue page only when `photoIsPublic(check)` (matches yes and no people or plates). Otherwise it stays officials-only, as before. Never on `/api/map`.
- Emergencies are never delayed or gated by photos or checks; voice-only and typed reports always work.

### Verified or unconfirmed (code)

A pin is **verified** when it has a report whose photo matches (`photo`), or 2 or more distinct reporters (`reporters`), or the crew's verified close photo (`crew`). Otherwise it is **unconfirmed**: shown with that label, sorted lower in the officials' queue (after urgency, before count), never deleted. `Pin.verified`, `verified_by`, `verified_at`, `reporters` (distinct users), `category` (`categoryOf(kind, signals)`: traffic is crowd or road with `congestion` or `blocked_road`) and `public_photos` are set in code and served on `/api/map` as part of `PublicPin`.

### Issue page (REPORT lane; B9: points removed)

| Route | In | Out |
| --- | --- | --- |
| `GET /api/issue/pin?room=&id=` | | `IssueResponse`: the public pin, `people`, public photos (citizens' by the rule; the crew's verified close photo last), the timeline `ISSUE_STAGES` from the pin, its tasks and close; `no-store`. Emergency pins 404. |
| `GET /api/issue/photo?room=&id=<report id>` | | The image, only when that report's photo is public; else 404. |
| `GET, POST /api/issue/chat` | drop order 6 | `{ room, pin_id, text, user }` through the existing abuse and personal-data filter; officials' status updates appear in it; locked once the pin closes. |

B9 removed points and coins entirely (see "B9: the final build", below): no awards, no `/api/issue/points`, no `points` event; the stall keeps a plain offer, labelled simulated.

**From City Ops:** a garbage pin that becomes verified gets a Sanitation proposal (one crew to the place, now; `taskForPin` and the proposal cards; `source: 'auto'`), once per pin, so chapter 5 needs one approve. "Approve, but send 3" edits the crew size, then approves and dispatches. The chief's brief lists the pin as before.

**Crew samples by place:** `web/content/crew-samples.json` gains `by_place: { "rajwada-stalls": { cleared, overflowing } }`; the crew turn's `sample` picks the task's place pair when there is one, else the existing pair.

### The model (MODEL lane; code, no AI spend)

- **History:** `scripts/model/` generates 90 days for central Indore from places.json with a fixed seed (kind, place, time, day type, event and venue size, confirmations, verified, time to fix, first crew photo rejected), with planted patterns (garbage by food stalls after 22:00 on weekends and event nights; dark-spot and women-safety reports in a few lanes 21:00 to 24:00; crowd and traffic around events; slower fixes in some areas). Shipped pre-aggregated under `web/content/model/`, never as rows in Supabase. Labelled simulated wherever shown.
- **Risk:** per place, hour band, kind and day type, a Gamma-Poisson rate with recency decay; the prior is the city-wide rate for that kind and hour. **Time to fix:** median and 80th percentile by area and kind. **Similar events:** match by venue, size and day type, extending the counted plan (its counts stay counted). **Decisions:** the top risks become proposed pre-emptive tasks with a "because" line from templates.
- **Learning live:** stateless. Each forecast request reads the room's own (non-seed) reports and closes and adds them to the base counters, so the forecast is recomputed at once; `learned` is the before (base only) and after (base plus the room).
- **Backtest:** `scripts/model/backtest` trains on days 1 to 76 and predicts 77 to 90 (top 10 slots a night with at least one report, against the same slot last week; time-to-fix error against a baseline), also at 30, 45, 60 and 76 days. It writes `web/content/model/backtest.json` and `MODEL_*` keys (each with N and M) into numbers.json, read, merged and written back so no other key changes. The label everywhere: "On simulated history: it proves the method, not the city's numbers".

| Route | In | Out |
| --- | --- | --- |
| `GET /api/model/forecast?room=` | | `ForecastResponse`; `no-store` |
| `POST /api/model/decide` | `DecideRequest` | `DecideResponse`: a proposal (`source: 'model'`) with the decision's task(s), approved and dispatched through the existing ops functions; writes on `city` need `x-reset-key` |

**In City Ops:** the chief's unasked posts gain a fourth, "Tonight's risk" (`part: 'risk'`, `decision_ids`), with the three decision cards; the chief gains a `forecast` tool (trace step `forecast`), and the numbers rule holds. `/memory` gains the model view.

### Content (DATA lane, `web/content/story/`)

`stall.json` (`StallContent`), `facts.json` (`StoryFact[]`), `watch.json` (`WatchNote[]`, three synthetic-voice notes about the same bins); audio in `web/public/audio/story/` (the owner's lines, the Watch notes, Rajwada's story in English and Hindi, made once through the TTS ledger); sample photos in `web/public/samples/` (`story-bins.jpg` the visitor's live-photo sample; `story-crew-overflowing.jpg` and `story-crew-cleared.jpg` the crew's pair, same spot and framing; no people, text or brands). places.json gains `rajwada-stalls` with a checked, dated point. The story sandbox seed is the city background, the past and next events at BCC as before, and nothing at the Rajwada stalls (the visitor's report is the first).

### Spend (B8 refinement C, the founder's decision)

Production has **no daily limit**; the totals stay the hard stop (Anthropic 30 USD, ElevenLabs 10 USD). Previews (ledger `_spend_test`) keep a daily fuse of 3 USD Anthropic and 1 USD ElevenLabs. Either can be set by environment (`SAATHI_DAILY_CAP_ANTHROPIC_USD`, `SAATHI_DAILY_CAP_ELEVENLABS_USD`: a number or `off`). `HealthResponse.spend[].daily_cap_usd` is null where there is no daily limit. At a cap the notice says Saathi "has used its demo budget". The per-sandbox turn limit (30 a day) stays. `/presenter`'s spend light reads the totals.

## B9: the final build (on branch `story`; docs/briefs/B9-final-build.md)

One website and one app, finished. Types: the B9 blocks at the end of `web/shared/types.ts`. The model: [docs/story/MODEL-SPEC.md](../docs/story/MODEL-SPEC.md). The gate: [docs/story/DEMO-F.md](../docs/story/DEMO-F.md). Builds next to what works: G1 to G3 and O1 to O6 keep passing, WhatsApp is untouched, the whole run works with WhatsApp off.

### Removed: points and coins (done by the lead, b7491a0)

The server awards, `/api/issue/points`, `web/server/report/points.ts` and `awards.ts`, the `points` turn event, `POINTS`, `OFFER_UNLOCK_POINTS`, `PointsResponse`, the room keys `points:<user>` (left unread), the cards, the toast and the offer unlock. The stall keeps a plain offer (`StallContent.offer` has no `points_needed`), labelled simulated. Nothing may bring them back.

### The parameter card (`ReportParams`, CITIZEN)

What a report becomes: kind, signals and categories (agents, primary first, from `route()`), place, hour and slot, day type, urgency, language, the count of people, photo verified, the time to fix once fixed, and who understood it (the understand step's model and effort, from the trace). Built in code by `web/server/report/params.ts`; emitted as the `params` turn event after `pin` (again after `photo`), and on `IssueResponse.params`. The model's runtime (LEARN) reads a room's live reports through the same builder, so chapter 4's card and chapter 6's features are one thing. `IssueResponse.owner` is the agent that owns the issue's conversation (the primary of `route()`); the conversation locks when the pin closes (B8's issue chat).

### The motion cards (CITIZEN owns; OPS and the standalone pages use them)

`web/src/components/cards/` (the components and their CSS) and `web/src/lib/cards.ts` (building `MotionCard`s from `TurnEvent`s, `OpsMessage`s and `Task`s). One system for the story's phones, `/chat`, `/ops` and `/crew`. The chat is not a plain chatbot: its moments are cards (the pin, the photo verified, the category, the parameter card, routed, merged, fixed). Built in the browser; no route changes. Until CITIZEN merges, OPS builds against the `MotionCard` type with its own stand-in and swaps in the shared components at merge (the lead merges CITIZEN first).

### The activity bus (the lead: `web/src/lib/activity.ts`)

`emitActivity(detail)` and `onActivity(fn)` on `window` (`ACTIVITY_EVENT`, `ActivityDetail`). Chapter 5's tree, its phone and its checklist all listen; whatever sees a change emits it (the ops poll's diff, a flow run's events, the story's own steps). Actors: the citizen, Saathi, the model, the chief, the 8 agents, and `crew:<agent>:<1|2|3>` (simulated).

### Chapter 5's flows (OPS; fixtures by DATA)

`web/content/flows.json` (`FlowFixture[]`, DATA) and `POST /api/ops/flow` (`FlowRequest` → NDJSON `OpsEvent`, OPS; writes on `city` need `x-reset-key`). The four full flows (`FULL_FLOWS`) and the four short ones (`SHORT_FLOWS`) run through the real ops engine: a report, routing, a task, the crew's lines, the photo check on sample photos (Sonnet 5.5 vision, through the ledger), the close. Closes are honest (`FlowClose`): Sanitation by the checked photo after one rejection (the visitor's own pin when the room has one); Women safety with Streetlights by the patrol's logged visit (never a photo of people) plus the lit lamp's photo; Traffic by the marshal's acknowledgement; Emergency tracked after the fixed 112 reply, never "fixed". The phone's agent row is City Ops plus the 8 agents, big, scrolling sideways; tapping one opens its whole chat (`OpsStateResponse.chats`). The City Ops / Sanitation toggle is removed.

### The guide (SCENE; content by DATA)

`POST /api/guide` (`GuideEvent` NDJSON) and `web/content/story/guide.json` (`GuideFile`: the checked Rajwada facts with source and date, the five tappable questions with grounded answers, tonight's simulated events). Tappable questions answer from their stored answer (no AI, instant, also at the cap). Free questions go to Sonnet 5.5 at `low` effort with the fact sheet, the stall and the events as the only material, structured output `{ known, text, fact_ids, from }`, through the turn's `SpendLedger`; anything not covered gets "I don't know". Replies in the asker's language; voice through the existing reply path (`web/server/eleven.ts`). Trace step `guide`.

### The model (MODEL builds; LEARN runs and shows)

Everything is in MODEL-SPEC.md. The files: `web/content/model/bundle.json`, `state.json`, `eval.json`, `cards.json`, `decisions.json`, `parity.json` (shapes in the B9 model block). The runtime evaluates the exported trees (`web/server/model/gbm.ts`), updates them live through real features, and keeps `computeForecast`, `riskLines`, `forecastSummary`, `forecastView` and `ForecastResponse`'s B8 fields working, adding `model` and `update` (`LiveUpdate`). The model pipeline's Opus 5.5 calls go through their own ledger, `out/spend/anthropic-model.jsonl`, hard stop 8 USD.

### Spend for the run (B9; docs/story/LOG.md, decision 3)

Previews: `SAATHI_DAILY_CAP_ANTHROPIC_USD=12`, `SAATHI_TOTAL_CAP_ANTHROPIC_USD=16.7`, `SAATHI_DAILY_CAP_ELEVENLABS_USD=5`, `SAATHI_TOTAL_CAP_ELEVENLABS_USD=6.2` (Vercel Preview only; `spend.ts` honours the totals only on a preview ledger). Local: `KIT_FAL_CAP_USD=24`, `KIT_ELEVENLABS_CAP_USD=5.77`, the model ledger 8 USD. Production is unchanged: no daily limit, 30 and 10 USD totals.

## B10: the core code freeze (on branch `b10`; docs/briefs/B10-core-freeze.md)

The last technical round: after it, changes are user flow, look and words only. The lead's log is `docs/b10/LOG.md`, gate C is `docs/b10/DEMO-C.md`.

### `lang_hint` on `POST /api/turn` (the lead; PHONE sends it, API honours it)

- Optional form field, `hi` | `en` | `hinglish` (`LangHint`, `LANG_HINTS`): the language of the sample line the visitor picked on the page before speaking. Any other value is ignored. The browser's `streamTurn` sends it from `TurnInput.langHint`.
- It settles one question only. A voice turn that would be classed Hindi or Hinglish is stored as Hinglish when the hint is `hinglish`, so its reply and notices ("Fixed" among them) come in Latin script; with `hi`, as Hindi, in Devanagari. It never turns English into Hindi or Hindi into English, and a turn without it behaves exactly as before.
- Kept on the report as `lang_hint` (`Report.lang_hint`), next to `place_hint`.

### Warm-ups (API adds the routes; PHONE calls them)

`GET /api/ops/turn` and `GET /api/ops/flow` warm their functions, as `GET /api/turn` and `GET /api/guide` already do: no paid call, no store write. The story calls `GET /api/turn` when chapter 3 comes into view and the two ops GETs when chapter 5 does.

### The spoken approve (API)

The first sound comes within 1.5 s of the tap: a short neutral filler in the chief's voice, one per language the chief speaks, made once through the TTS ledger and labelled synthetic like the rest, never saying the plan is approved before the chief has answered; none when the voice is off or at the cap. The chief's first sentence is spoken as soon as it exists, the rest after it. New shapes go in the B10 block at the end of `web/shared/types.ts`.

As built (API, merged 758ecff): the filler files are `web/public/audio/fillers/chief-en.mp3`, `chief-hi.mp3` and `chief-hinglish.mp3`, labelled in `chief.json`; the server sends one at once on a spoken turn as an `audio` event with `message_id` `OPS_FILLER_ID`. `GET /api/ops/turn` answers `{ ok, warm_ms, voice }`, where `voice` is true when the chief's voice is not at its cap; when a warm-up said so within the last two minutes, the browser starts the filler at the tap itself and drops the server's copy. The chief's reply is voiced as two clips: the first sentence under the reply's own `message_id`, then the rest as `<message_id>#2`, which `opsTurn` hands on only when the first has about finished. `GET /api/ops/flow` answers `{ ok, warm_ms }`.

### The messaging adapter, parked (API)

WhatsApp is the next channel, not live: nothing about it shows on the site (`/presenter`'s room switch and outbox only with `?wa=1`; `/privacy` speaks of "a messaging channel, when one is connected"). The adapter's code stays: a plain greeting gets the greeting alone (the quick "placing it on the map" line goes out only for a report or a voice note), and status webhooks are logged with their error code and title, the outbox record showing delivered or failed. Tested in dry-run and `bench-*` rooms only.

### Spend for the run (B10)

Previews: `SAATHI_TOTAL_CAP_ANTHROPIC_USD=14.13` (the preview ledger's 8.13 plus 6) and `SAATHI_TOTAL_CAP_ELEVENLABS_USD=4.91` (its 2.91 plus 2), the daily fuses unchanged at 12 and 5. Local: `KIT_ELEVENLABS_CAP_USD=3` (the TTS ledger at 0.85), `KIT_FAL_CAP_USD=13.84` (the fal ledger's total: no fal this run). Production is unchanged: no daily limit, 30 and 10 USD totals.


## B12: the stage cut (on branch `stage`; docs/briefs/B12-stage-round-1.md)

### The neighbours join (ROOM; the one server exception to the finals freeze, DECISIONS 242)

`POST /api/story/join { room, pin_id }` → `StoryJoinResponse { pin, joins, capped?, text?, lang? }` (`web/api/story/join.ts`, `web/server/story/join.ts`; types in the B12 block at the end of `web/shared/types.ts`).

- One simulated neighbour's report joins that pin through the merge code, as `web/server/ops/flowReport.ts` stores a flow's report: `joinPin`, `addReporter` and `casModify` on `pin:<id>`, then a `report:<id>` row. No AI call, no spend.
- Only in `t-*`, `demo` and `bench-*` rooms (`city` answers 403), only on a pin a person made (a seeded or flow sample pin, or an emergency, answers 409; a closed pin 409; a missing pin 404), at most 12 joins a pin. The 13th answers 200 with `capped: true` and the pin unchanged. The count of joins is the room key `story:joins:<pin id>` (`{ n }`); a reset clears it.
- The report is `simulated: true`, `channel: 'chat'`, from its own simulated reporter (`u-nb<n>x<pin id>`, so each join is one more distinct reporter and the second verifies the pin), with the pin's kind, place and signals. Its words are the next of nine lines for the pin's category in `web/content/story/neighbours.json` (Hindi, Hinglish and English, no place named).
- When the join makes the pin verified, the Sanitation card (`proposeForVerified`, garbage pins only) and the owning agent's first line (`ownerHello`) follow, as on a live turn. The pin's `count` (what the chief's brief shows) counts the neighbours. The forecast's live inputs do not: `liveReports` skips simulated reports, as it skips seeds.
- The browser: `joinNeighbour(room, pinId, pin?)` in `web/src/lib/storyRoom.ts` returns `{ pin, source }`. On `?mock=1`, or when the route is missing (404 or 405 without JSON, a network error), it counts in the browser: the pin's count + 1, at most 12 joins a pin, and on the story's fixture sandbox it bumps the sandbox's own pin so the map's poll agrees. `source: 'fixture'` says so.

### The story's room starts bare (ROOM, C2)

`resetSandbox` in `web/src/lib/tour.ts` resets the story's `t-*` room with `/api/reset?room=…&seed=none`: no background pins and no events. The fixture sandbox's reset is bare too. `BARE_ROOM` in the same file turns the seeded reset back on (the brief's fallback).
