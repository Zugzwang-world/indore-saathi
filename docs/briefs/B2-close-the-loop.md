# B2: Phase 2, close the loop (officials, memory, WhatsApp)

From the thinking partner, 26 Nov 2026, written against main at `ff12618` (contract/README.md, web/shared/types.ts, DEMO.md, DECISIONS 1 to 48). Build from this brief and say so in the hand-back. Items marked **contract** need the Coordinator to amend the contract on main first.

**Night run (N0):** all of this brief runs tonight, unattended. Item 3 is built and tested in dry-run mode without Meta; the live check waits for the founder in the morning.

## Goal

The loop closes on the live URL:
- An official sees the merged pin, assigns it and closes it with a photo, and every reporter is told.
- The city remembers the last event and proposes the plan for the next one, with every number counted in code.
- A voice note from the founder's real WhatsApp lands on the same map.

Criteria: W (working proof), A (the split between code and AI is visible), F (city governance), D (Demo Day).

## Start and order

- Item 0 and the UI work start now. The server items start once gate 1 passes (PLAN 17).
- Item 3 starts tonight in dry-run mode, whether or not PLAN 16 is done. Nothing else waits on it.

| Lane | Agent | Items | Files |
| --- | --- | --- | --- |
| API-1 | builder | 0; server side of 1 and 2 | `web/server/seed.ts`, `web/server/officials/`, `web/server/memory/`, `web/api/official/`, `web/api/memory*` |
| API-2 | builder | 3 | `web/api/whatsapp.ts`, `web/server/whatsapp/` |
| UI | builder | UI of 1 and 2 | `web/src/pages/OfficialPage.tsx`, `web/src/pages/MemoryPage.tsx`, shared components |
| Data | builder-fast | the extras at the end | `web/public/samples/`, `web/content/` |

## Item 0: seed dates on Demo Day (S, API-1) **contract**

Found in review: `web/server/seed.ts` shifts every seed date by (today in Asia/Kolkata minus `seed_today`).
- On 14 Dec, a reset of `demo` moves the next event, "TiE Global Summit 2026 Demo Day", from 14 Dec to 1 Jan 2027, and the past event from 22 Oct to 9 Nov.
- During judging (30 Nov to 4 Dec) the next event drifts to 18 to 22 Dec.

Fix: shift only the background reports in `city.json`, so they stay recent. `last-event.json` keeps its real dates: past event 22 Oct 2026, next event 14 Dec 2026. Amend "Seeds and reset" in the contract.

Done when: after `POST /api/reset?room=demo`, `/api/map?room=demo` shows the next event on 14 Dec 2026 and the past one on 22 Oct 2026, and city pins still carry recent dates.

## Item 1: officials (L, API-1 + UI; PLAN 18)

### Server

**`GET /api/official/queue?room=`**
- Order: open and assigned pins first, then pins closed in the last 24 hours. Within that: urgency high first, then count, then `last_at`.
- Each pin carries its reports: text in the original language, lang, channel, time, `has_photo`. Simulated pins are included and marked.

**`POST /api/official/action`, assign**
- `team` comes from a fixed list in code: Sanitation, Streetlights, Police patrol, Water, Roads, Event operations.
- Default team by kind: garbage → Sanitation; safety → Police patrol; water → Water; road → Roads; crowd, event, place and other → Event operations.
- Every reporter gets a notice in their own language. Safety: "A patrol is on the way." Other kinds: "<Team> has been assigned to your report."
- The wording lives in `web/content/notices.json`, English and Hindi; the Data lane writes the Hindi.

**`POST /api/official/action`, close**
- A photo is required: a data URL, resized in the browser to 1280 px, at most 1.5 MB. A note is optional.
- The notice says "Fixed", plus the note.
- **contract:** the reporter's thread also shows the official's close photo, as proof it was fixed. This counters premature closure, which is CCRS 2.0's selling point in problem.md. Add `image_url?: string` to `ChatMessage`, for the officials' close photo only. Citizens' photos still never leave the officials' view, and no photo is ever on `/api/map`.
- Notices go to every reporter of the pin: chat users through `thread:<user>`, WhatsApp users through item 3's sender when inside the 24-hour window. `notified` counts the deliveries.

**Writes on room `city`**
- Refused unless the request carries `x-reset-key`. Any visitor could otherwise close the public map's pins between 30 Nov and 14 Dec.
- The UI shows `city` read-only, with "Use the demo room to act". `demo`, `t-*` and `bench-*` stay open.

**`POST /api/official/ask`**
- Sonnet 5.5 at effort `high`, with strict tools and `tool_choice` auto (per the contract):
  - `list_pins { kind?, status?, near_place_id?, radius_m?, since_hours? }`
  - `count_reports { kind?, place_id?, near_place_id?, radius_m?, after_hour_ist?, event_id? }`
  - `get_pin { id }`
- The tools run in code over the room.
- The answer's numbers are checked the same way as the memory's (item 2): every number must appear in a tool result. Otherwise retry once, then return the tool results as a plain list.
- Returns the trace and `tool_calls`.
- Must handle: "What is urgent near the venue?", "How many garbage reports came from the food court after 10 pm at the last event?", and one Hindi question.

### UI: `/official?room=`

- **Layout:** the queue on the left; the room's map on the right, with the selected pin highlighted. Usable stacked at 390x844.
- **Pin cards:** kind colour, place, count, status, age, and a "simulated" tag.
- **Pin detail:**
  - reports in their original language, each with channel and time
  - citizen photo thumbnails from `/api/official/photo`
  - Assign: the team select, prefilled
  - Close: upload or "Use sample photo", plus a note
- **Ask box:** three suggested questions; the answer with tool-call chips (name, input, result summary).
- **The plan card** from item 2 sits at the top of the queue, unasked, whenever the room has a next event.

### Done when

- DEMO.md lines 5, 6 and 7 pass on the live URL in room `demo`.
- A typed report from `/chat`, closed on `/official`, shows "Fixed" with the close photo in that chat thread within one poll.
- `/api/map` never carries photos, reporters or raw text.

## Item 2: memory (L, API-1 + UI; PLAN 19)

### Server: `web/server/memory/`

**Hours are counted in Asia/Kolkata.** The seed times are UTC, and 22:00 IST is 16:30 UTC; a UTC hour here would say "16:00" on stage.

**Rules:** one file, `rules.ts`. Each item's `basis` quotes its rule word for word. Signals below 3 reports are ignored.

| Signal (past event, one place) | Counted | Rule | Item, with the seed's expected result |
| --- | --- | --- | --- |
| garbage | reports, and the start hour of the busiest 2-hour window | 1 sweeper per 6 reports, rounded up | "N extra sweepers at <place> from HH:00" (23 → 4, from 22:00) |
| safety | reports | 3 or more → lights checked before the start, plus 1 patrol from the first report's hour | "Lights checked on <place> before the event; 1 patrol from HH:00" (6 on the parking road) |
| crowd | reports, and the peak hour | 1 volunteer per 5 reports, rounded up | "N volunteers at <place> from HH:00" (10 → 2 at Gate 2) |

**Wording**
- Sonnet 5.5 at effort `high`. The input is only `{ past, next, counts, items }`. The output is English wording, Hindi optional, numerals only.
- The check runs in code:
  - Every digit run in the wording must appear in the counts, the items, or the event dates and times. Devanagari digits are normalised first.
  - Number words fail the check: English one to twenty, and Hindi एक to बीस.
  - On a fail, retry once, then use the plain template: "Plan for <next>: <items>. Based on <counts>."
- Trace step `plan`.

**`GET /api/memory?room=`**
- Returns past, next, and the replay: the past event's reports in time order, each with `count_after`.
- Returns the plan: computed on the first request after a reset and stored as `plan:<id>`; a reset recomputes it.

**`POST /api/memory/accept`**
- Sets `accepted_at`. The officials' plan card then shows each item as "accepted".

**"Unasked":** the plan card appears as soon as `/official` or `/memory` opens on a room with a next event. Nobody types a question.

### UI: `/memory?room=`, reused in the tour's chapter 5

- **Replay:**
  - The map frames the venue and a clock runs through the past event, about 20 seconds on screen for the evening.
  - Pins drop in time order in their kind colours, and counts tick up. The food-court garbage bunches after 22:00.
  - A caption names the past event and says "simulated".
- **Then the plan card:** each item's number with its basis, then the wording. Accept → "Accepted" with the time.

### Done when

- DEMO.md lines 8 and 9 pass.
- The plan's numbers match a hand count of `last-event.json`: 23 garbage → 4 sweepers from 22:00; 6 safety → lights plus 1 patrol; 10 crowd → 2 volunteers.
- A wording forced to carry an extra number fails the check, and the template shows.

## Item 3: the WhatsApp adapter (M, API-2; PLAN 20)

### Needs

On Vercel: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `WHATSAPP_VERIFY_TOKEN`. The verify token is a random string the Coordinator makes and stores through key-add tonight; it is ours, not Meta's. The token and the phone number id arrive with the founder's Meta login in the morning.

### Dry-run mode (tonight)

- **Outbound:** when `WHATSAPP_TOKEN` is absent, or `WHATSAPP_DRY_RUN=1`, every outbound call to Meta is recorded instead of sent, as `outbox:<id>` in room `_wa`: the endpoint, the body, and the audio's size and format. `/presenter` lists the last 20.
- **Inbound fixtures:** written from Meta's documented webhook examples. Text, audio, location, image, a status update, and a duplicate delivery of the audio. The builder posts them to the preview's `/api/whatsapp`.
- **Media download** is stubbed: an audio fixture returns test note `n01`'s audio.
- **Audio conversion:** the OGG Opus step runs for real in the function, and the outbox records the result's format and size.

### Behaviour

**`GET /api/whatsapp`:** Meta's verify handshake (`hub.mode`, `hub.verify_token`, `hub.challenge`).

**`POST /api/whatsapp`**
- Answer 200 at once and keep working after the response. Use Vercel's `waitUntil`; check its current form in the `@vercel/functions` docs and log it in DECISIONS.
- Ignore status updates (sent, delivered, read) with a 200.

**Dedupe:** Meta can deliver the same message more than once. Store `seen:<message id>` in room `_wa` and skip repeats; otherwise one voice note counts twice on the map.

**Inbound types**

| Type | What happens |
| --- | --- |
| text | a turn |
| audio (voice note) | fetch the media URL by id, download it with the token, pass the bytes to the core as audio (Scribe takes OGG as it is, per the contract) |
| location | completes a pending report, like the chat's "Shared my location" |
| image | a citizen photo, for officials only |
| anything else | a short polite text reply |

**User and room**
- User id: `wa-` plus 10 hex characters of a salted hash of the number (contract).
- `_wa/<user>` keeps `{ phone, last_inbound_at }` for replies and notices.
- Room: `_config/whatsapp_room`, default `city`; `/presenter` switches it to `demo`.

**Replies**
1. At once, a short text: "मिल गया! इसे मैप पर लगा रहे हैं। Got it, placing it on the map."
2. The core's reply, as text.
3. The core's reply as a voice note, when the inbound was audio. WhatsApp voice notes need OGG Opus. Try in this order:
   - an Opus output format from ElevenLabs, if it offers one (no conversion needed)
   - otherwise, convert with an ffmpeg binary bundled into the function
   - if neither works in the function, send text only and log it

   Upload the audio to Meta's media endpoint, then send it as an audio message.

Check every Meta endpoint and field against Meta's Cloud API docs and log the date in DECISIONS. They are unverified in this brief.

**Notices from item 1:** sent only when `last_inbound_at` is within 24 hours. Otherwise the trace records "outside the 24-hour window". No templates: they cost money and need approval.

**The core stays unchanged.** The adapter maps a WhatsApp message to a turn, and the turn's events to WhatsApp messages. No assistant logic lives in the adapter.

### Done when, tonight (dry-run)

- On the live URL, the fixture payloads become pins in `demo`.
- The outbox shows the quick text, the reply, and an OGG Opus voice reply.
- The duplicate delivery leaves the count unchanged.
- A close on `/official?room=demo` puts a "Fixed" notice in the outbox for the fixture user.

### Done when, in the morning (with the founder's Meta login)

- The webhook is verified in the Meta app.
- With `/presenter` set to `demo`, a Hindi voice note from the founder's phone becomes a pin on `/?room=demo`. He gets the quick text, the reply and a voice reply.
- Posting the same webhook payload twice leaves the count unchanged.
- A close on `/official?room=demo` reaches his WhatsApp as "Fixed", with the photo.

## Data lane extras (builder-fast, alongside)

- `web/public/samples/close-1.jpg` and up: two or three close photos (a cleared bin area, a lit road), generated with fal through its ledger. The dashboard labels each "sample photo".
- `web/content/notices.json`: the officials' notices in English and Hindi.
- For B3's voice guide: `story_en`, `story_hi` and a dated `story_source` on the Rajwada and Sarafa places, four short factual lines each, from a page with a source. The scout checks the facts.

## Gate 2

The verifier walks DEMO.md lines G1 to G3 and 1 to 9 on the live URL at 1440x900 and 390x844, using the pages named in brackets until `/tour` exists. The report goes in `docs/verify/`. Then B3.

## Not in this brief

The tour, the readiness items and speed work are in B3; the judging pack is in B4. Officials on WhatsApp and message templates are out.
