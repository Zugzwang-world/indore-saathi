<!-- README.md is written from this file: edit this, then run `uv run scripts/deck/fill.py`. Numbers are double-brace keys filled from
web/content/numbers.json (the benchmark writes it) and docs/deck/facts.json; never type a measured number here. These comments are
stripped from the generated README.md. Seeded data is called simulated wherever it is mentioned. -->
# Indore Saathi

**One voice assistant for every citizen of Indore.** That is the vision; today any citizen of Indore can talk to it, in Hindi, English or Hinglish, by voice or text, and what people report becomes a live map that citizens and officials share. Officials close the loop on the map, and the city remembers what happened so it can plan the next event before it starts. Built for Build 2036 (Hack2skill, the 11th TiE Global Summit 2026, Indore), challenge The Rise of New India, team Indore 2036, solo.

- **Problem.** Cities are putting complaint bots on WhatsApp (Indore's city corporation announced one in July 2026), and every report goes into a private one-to-one chat. Citizens cannot see what others reported or whether it was fixed, officials get a pile of messages instead of a picture, and nothing carries over to the next event.
- **Fit with The Rise of New India.** Our fit is a fast-growing regional hub, starting with Indore and Madhya Pradesh. Indore Saathi is built for Indore itself: a report becomes a pin that an official assigns and closes, every reporter is told, and the memory plans the next event from stored reports. A rollout plan for one ward, then the city and other Madhya Pradesh cities, is [below](#rollout-a-plan-not-built).
- **Architecture.** One assistant core handles every turn, voice or text. Claude Sonnet 5.5 and ElevenLabs do the AI steps (hear, sort, word the reply, speak); plain code does everything that must be exact (scrub, place, merge, count). The browser chat and WhatsApp are thin adapters in front, one Supabase table sits behind, and Vercel Functions in Mumbai run it (the full diagram is below).
- **Working proof.** It is live and needs no login: the guided judges' tour walks the whole loop in your own sandbox, and the live map and the Saathi chat are the product itself. On {{BENCH_DATE}} we ran {{BENCH_N}} labelled test notes in Hindi, English and Hinglish against the live site (the audio is synthetic, so these numbers are a best case, see [the benchmark](#the-benchmark)): {{SORT_RIGHT_N}} of {{SORT_N}} reports were sorted into the right kind ({{SORT_ACCURACY_PCT}} percent), the pin appeared a median {{TIME_TO_PIN_MEDIAN_S}} s after the note arrived, and the spoken reply started a median {{TIME_TO_FIRST_AUDIO_MEDIAN_S}} s after it, at {{COST_PER_REPORT_USD}} USD a report.

**Try it, no login:**

- The judges' tour, six guided steps: https://indore-saathi.vercel.app/tour
- The live shared map: https://indore-saathi.vercel.app/
- Talk to Saathi (hold to talk, or type): https://indore-saathi.vercel.app/chat
{{#VIDEO_URL}}
- The demo video: {{VIDEO_URL}}
{{/VIDEO_URL}}

## The problem

Indian cities are putting complaint bots on WhatsApp, and Indore's city corporation announced one in July 2026. Each report goes into a private one-to-one chat. Three things follow:

1. **Citizens cannot see the city.** They do not know what others reported near them, or whether it was fixed.
2. **Officials get a pile of messages, not a picture.** Ten people reporting the same overflowing bin can look like ten tickets.
3. **Nothing carries over.** What went wrong at the last event is not in front of the people planning the next one.

A complaint bot alone is a commodity. The public sources we checked on 26 November 2026 show assistants that take complaints or deliver services in private chats, and public maps of reports with no AI. We found none that combines voice reports, a shared live map, a loop that tells the reporter and a memory across events:

| What exists | What it does | What it lacks that Saathi shows | Source |
| --- | --- | --- | --- |
| Indore Municipal Corporation WhatsApp chatbot, announced July 2026 | Complaints by WhatsApp | No shared map, no memory, no crowd view | patrika.com, 27 Jul 2026 |
| Mana Mitra, Andhra Pradesh | 1,126 services on WhatsApp across 35 departments | Delivers services; no shared city picture, no learning across events | deccanchronicle.com; letsdatascience.com |
| CCRS 2.0, Ahmedabad, March 2026 | AI voice agent for complaints; groups duplicates, checks photos | A back-office system: no public map, no proactive planning | english.gujaratsamachar.com |
| Hello A Ward, Mumbai, October 2026 | AI WhatsApp assistant for civic complaints | Same | freepressjournal.in |
| Boti, Buenos Aires | City WhatsApp assistant since 2019, generative AI since 2024 | No shared map or memory | buenosaires.gob.ar; aws.amazon.com |
| FixMyStreet, Ushahidi | Public maps of citizen reports | Not AI-native: no voice, no WhatsApp, no memory | github.com |
| Talk to the City | Open-source tool that clusters many citizens' views | Not live, not on a map, not on WhatsApp | ai.objectives.institute |

A GitHub search on 26 November 2026 also found about 4,800 repositories updated since June 2025 that match "civic issue reporting", and Smart India Hackathon 2025 set the problem SIH25031. So the idea of a complaint bot is not new. What Saathi adds is the layer on top: the shared picture, the closed loop with officials, and the memory.

## Fit with The Rise of New India

The Rise of New India is the challenge we chose, and our fit, in our own words, is a fast-growing regional hub: Indore first, then Madhya Pradesh. The table reads it row by row.
{{^CHALLENGE_TEXT_IS_PARAPHRASE}}
The challenge's own text, as the organisers give it: {{CHALLENGE_TEXT}}
{{/CHALLENGE_TEXT_IS_PARAPHRASE}}

| What we take the challenge to ask for | What Indore Saathi does | Where to see it |
| --- | --- | --- |
| A fast-growing regional hub, starting with Indore and Madhya Pradesh | Everything is Indore: our list of {{PLACES_N}} Indore places (Rajwada, Sarafa, the Brilliant Convention Centre and others), reports placed on Indore's streets, a past and a next event at the summit venue. Madhya Pradesh comes after Indore, in the rollout plan below | `/` the live map |
| Civic governance | The loop between citizen and official: a report becomes a pin, an official assigns and closes it with a photo, and every person who reported it is told | `/official`, and the citizen's thread in `/chat` |
| Urban infrastructure | Reports are sorted into garbage, safety (dark spots, unsafe roads), water, road, crowd, event, place or other, and merged so the same problem is one pin with a count | `/` with the kind filters |
| Practical | It runs in a browser from a voice note, with no app to install, on free or low-cost services. It uses the same channel cities already use: WhatsApp is an adapter on the same assistant core. Meta's pricing page (read 26 Nov 2026) gives every business number 1,000 free service messages a month and keeps service messages free beyond that for eligible government and non-profit accounts until 31 December 2027 | the cost per report in Working proof below |
| Innovation | The memory. The assistant replays the last event from stored reports and posts a plan for the next one, every number counted in code | `/memory` |

### Rollout (a plan, not built)

This is a plan, not something we have built or tested. It says how Saathi would grow from the demo to a city, one step at a time, so that each step can be checked before the next.

1. **One event.** Run it at one event at the Brilliant Convention Centre, the venue the demo is built around.
2. **One ward.** Feed it from the city corporation's WhatsApp bot, which keeps taking complaints as it does today: Saathi sits on top of it, turns one ward's reports into pins on the shared map, and sends each closed pin back to the city's grievance system so the original complaint is closed there too.
3. **The whole city, then Madhya Pradesh.** Widen from one ward to the whole city, then to other Madhya Pradesh cities.

What the prototype lacks for this, and says so in the honest notes below: official logins (today anyone can assign or close a pin in the demo), a Supabase project of its own instead of a table in an existing one, and WhatsApp on a production number.

## How it works (the architecture)

One assistant core takes a turn (a voice note or text, optionally a location pin or a photo) and does all the work. The Saathi chat in the browser and WhatsApp are thin adapters over that core, so the whole demo works with WhatsApp switched off.

```mermaid
flowchart LR
    subgraph CH["Channels"]
        A["Saathi chat in the browser<br/>voice and text"]
        W["WhatsApp, Meta Cloud API<br/>optional adapter"]
    end
    CORE["One assistant core<br/>web/server/assistant"]
    DB[("Store<br/>one Supabase table<br/>key stays on the server")]
    MAP["Live map<br/>MapLibre, OpenFreeMap tiles<br/>polls our /api"]
    OFF["Officials' dashboard<br/>queue, assign, close with a photo, ask"]
    MEM["Memory<br/>counts in code, wording by Claude,<br/>wording checked in code"]
    A --> CORE
    W --> CORE
    CORE --> DB
    DB --> MAP
    DB --> OFF
    OFF -->|"notice in every reporter's thread"| CORE
    DB --> MEM
    MEM -->|"plan, accepted in one tap"| OFF
    classDef data fill:#e7eef8,stroke:#4a6fa5
    classDef ai fill:#fdecec,stroke:#d90000
    class DB data
    class MEM ai
```

### One turn, step by step

Red steps are AI, grey steps are plain code. Each step also writes its name, model, effort and milliseconds into the report's trace, which the under-the-hood page (`/how`) shows.

```mermaid
flowchart LR
    T["Transcribe<br/>ElevenLabs Scribe v3"] --> U["Understand<br/>Claude Sonnet 5.5, medium<br/>kind, place words, summary"]
    U --> S["Scrub<br/>phone numbers, emails,<br/>long digit runs removed"]
    S --> P["Place<br/>our list, shared pin,<br/>cached Nominatim"]
    P --> M["Merge<br/>same kind, near, recent"]
    M --> ST["Store"]
    U -. "one sentence, two variants,<br/>written ahead" .-> R
    ST --> R["Reply, one sentence<br/>Claude Sonnet 5.5, low"]
    R --> V["Voice<br/>ElevenLabs Eleven v4 Turbo"]
    classDef ai fill:#fdecec,stroke:#d90000
    classDef code fill:#ededed,stroke:#8c8c8c
    class T,U,R,V ai
    class S,P,M,ST code
```

The pin appears on the map as soon as the store step finishes; the spoken reply follows. The reply is one short sentence, written ahead in two variants (a new pin, or merged with a count) while the report is being understood: code picks the right one and fills in the count it counted, so the voice can start the moment the pin is stored. A message that is not a report (a question, a greeting) skips place, merge and store and gets a reply. A report that is not publishable (abuse, spam, personal details that cannot be scrubbed) is not stored, and the reply says why.

### Models and effort

| Step | Model | Effort or setting | Why |
| --- | --- | --- | --- |
| Transcribe | ElevenLabs `scribe_v3` | language detected | Hindi is supported; takes WhatsApp and browser audio as they are |
| Understand: sort, place words, summary, publishable check | `claude-sonnet-5-5` | medium, structured output | The pin appearing fast is the opening moment |
| Reply, spoken | `claude-sonnet-5-5` | low; one short sentence, two variants written ahead beside Understand, code picks one and fills in the count | Time to first audio |
| Voice, live | ElevenLabs `eleven_v4_turbo` | one library voice | The low-latency model of the v4 family |
| Fillers and other pre-made lines | ElevenLabs `eleven_v4` | same voice | Made once, played while the reply is prepared |
| The memory's plan wording, an official's question | `claude-sonnet-5-5` | high | Depth matters more than speed |

The functions run in Mumbai (`bom1`), in the same region as the Supabase project (`ap-south-1`), so the functions and the store sit together and each round trip stays short. Claude is called through the Anthropic SDK with server-side refusal fallbacks on, and the code checks `stop_reason` before reading an answer. An official's question is answered by Claude calling tools over the stored reports, and the dashboard shows every tool call. Spend is capped per provider per day and in total; at a cap a typed report still makes a pin through a keyword sorter, and the reply says that today's demo budget is used.

### What is code and what is AI

The AI sorts a report, pulls out the place words, writes the one-line summary, words the reply, words the memory's plan and answers an official's question. The code decides everything that must be exact. These rules are written down in [contract/README.md](contract/README.md):

1. **Merging is code, not AI.** A report joins an existing pin when it has the same kind, falls within that kind's distance and time window, the pin is open or assigned, and it is in the same room (each judge's sandbox is its own room, and so are the public map, `city`, and the presenting room, `demo`). The pin's count goes up by one.
2. **Every number the memory shows is counted in code** from stored reports. The AI only words the counts and items it is handed. The wording is checked: a number in it that is not in the counts is a failed step, retried once, then replaced by a plain template.
3. **Places resolve in a fixed order:** our list of Indore places, then a shared location pin, then a cached Nominatim geocoder bounded to Indore. If none matches, the assistant asks for a pin and keeps the report waiting.
4. **Seeded reports are labelled simulated** in the data and on the map (drawn hollow, with the word).
5. **The Supabase key stays on the server.** The browser talks only to our own `/api`.
6. **A citizen's photo goes to officials only**, never to the public map.
7. **Every report keeps a trace** of each step's name, model, effort and milliseconds.

| Kind | Merge distance | Merge window |
| --- | --- | --- |
| garbage | 120 m | 12 hours |
| safety (dark spots, unsafe roads) | 200 m | 12 hours |
| water | 150 m | 48 hours |
| road (potholes, blocked roads) | 100 m | 7 days |
| crowd | 200 m | 3 hours |
| event, place, other | no merge (a place report merges only on the same place) | |

### The city's memory

Every report is anonymous knowledge with a place and a time. The memory page replays the last event's reports on the map in time order, then shows a plan for the next event that the assistant posts without being asked. Each line of the plan gives a number and the count it rests on, for example extra sweepers at the food court from 22:00 because {{FOOD_COURT_GARBAGE_AFTER_22_N}} garbage reports came after 22:00 last time. The count and the sweeper number come from code; the AI only words them. The staffing rules are our own example rules, kept in one file (`web/server/memory/rules.ts`) and quoted in each plan line ("1 sweeper per 6 reports, rounded up"); a city's team would set its own. An official accepts the plan in one tap. The past event and its reports are simulated seed data, so the demo shows how the plan is made, not that it beats what an official would do.

## Working proof

### What a judge can try

Everything below is on the live site and needs no login. Every page takes `?room=`: `city` is the public map, `demo` is the presenting room, and `t-` plus six characters is a judge's own sandbox in the tour.

| Page | Do this | You should see |
| --- | --- | --- |
| [`/tour`](https://indore-saathi.vercel.app/tour) | Follow the six chapters: the problem, report by voice or text, watch the map merge, act as an official, the city remembers, under the hood | Each step alternates between watching and doing it yourself, in your own sandbox |
| `/chat` | Hold the talk button and say, in Hindi, that the bins near the food court at the Brilliant Convention Centre are full (or type it, or send a test note) | A short filler plays at once, then a spoken reply; the chat shows how many people reported it |
| `/` | Open it in a second tab while you report | The pin appears and its count goes up, without reloading |
| `/how` | Open it after a report | Every step of that turn with its model, effort and milliseconds |
| `/official` | Assign the merged pin, then close it with the sample photo | The pin turns assigned, then closed; the citizen's thread shows the official's note; the photo is on the dashboard only |
| `/official` | Ask "What is urgent near the venue?" | An answer with open pins and counts, and the tool calls shown |
| `/memory` | Press Replay, then Accept | The past event's reports appear in time order; the plan's lines carry their counts; the plan shows accepted |

The full path, 14 lines each saying what must be visible, is in [docs/thinking-partner/DEMO.md](docs/thinking-partner/DEMO.md).

### The benchmark

`uv run scripts/bench/run.py` posts a fixed set of {{BENCH_N}} labelled test notes (of which {{HINDI_NOTES_N}} are in Hindi, the rest English and Hinglish, each with spoken audio) to the live site and writes the results to `web/content/numbers.json`, the one source of every number in this README, the deck, the form and the video. Last run: {{BENCH_DATE}}.

**The test voices are synthetic.** The audio of the {{BENCH_N}} test notes is made with ElevenLabs voices, and the speech-to-text step that transcribes it is ElevenLabs Scribe: the same vendor on both sides. Speech made by a voice model, with no street noise, is easier for a transcription model than a real person on a noisy street, so the transcription and every number that depends on it are a best case, not a forecast for a city. The timings are real: each note goes through the live site, the real models and the real network.

| Measure | Result |
| --- | --- |
| Time to pin (from the request's arrival to the pin event), median | {{TIME_TO_PIN_MEDIAN_S}} s |
| Time to pin, 90th percentile | {{TIME_TO_PIN_P90_S}} s |
| Time to first audio, median | {{TIME_TO_FIRST_AUDIO_MEDIAN_S}} s |
| Time to first audio, 90th percentile | {{TIME_TO_FIRST_AUDIO_P90_S}} s |
| Reports sorted into the right kind | {{SORT_RIGHT_N}} of {{SORT_N}} reports, {{SORT_ACCURACY_PCT}} percent (the {{BENCH_N}} notes include a question and an abusive line, which are not reports) |
| Reports placed at the right place | {{PLACE_RIGHT_N}} of {{PLACE_N}} reports, {{PLACE_ACCURACY_PCT}} percent (or, when the place is unknown, the assistant asks for a location pin) |
| Reports merged with the right pin | {{MERGE_RIGHT_N}} of {{MERGE_N}} notes in the groups that should merge, {{MERGE_ACCURACY_PCT}} percent (each group ended in one pin with the right count) |
| Right decision to publish or hold | {{PUBLISH_RIGHT_N}} of {{PUBLISH_N}} notes, {{PUBLISH_CHECK_PCT}} percent (a pin exactly when one should exist) |
| Cost per report (transcription, Claude and voice) | {{COST_PER_REPORT_USD}} USD |

What the clock measures: time to pin starts when the request reaches the server, so the upload from a phone on a mobile network is not in it; the notes are posted straight to the app's own turn route, so the WhatsApp path is not measured. The results are not split by language: {{HINDI_NOTES_N}} Hindi notes are too few to give a rate of their own.

**Estimated implementation cost.** The cost per report is measured: the change in the app's own spend ledger over the run, divided by the notes. For a month we **assume** {{COST_VOLUME_REPORTS_PER_MONTH}} reports for a city of Indore's size; that volume is an assumption, not a measurement. At that volume the figure is about {{COST_MONTHLY_USD}} USD a month, or about {{COST_MONTHLY_INR}} INR at {{COST_USD_INR_RATE}} INR to the dollar (the RBI reference rate of {{COST_USD_INR_RATE_DATE}}, from the Mumbai Stock Exchange's archive, read 27 Nov 2026). It **includes** transcription (ElevenLabs Scribe), Claude Sonnet 5.5 and the spoken voice (ElevenLabs). It **leaves out** hosting and the store, which run on free plans, WhatsApp messages beyond Meta's free tier, and the people who run it. `uv run scripts/deck/cost.py` works these figures out of `numbers.json`, so nothing is calculated by hand.

{{#REAL_N}}
**Real voices, run apart.** The builder also recorded {{REAL_N}} voice notes on a phone and ran them as a separate set, never pooled with the synthetic ones above. Result: {{REAL_SORT_ACCURACY_PCT}} percent sorted into the right kind{{#REAL_PLACE_ACCURACY_PCT}}, {{REAL_PLACE_ACCURACY_PCT}} percent placed at the right place{{/REAL_PLACE_ACCURACY_PCT}}{{#REAL_TIME_TO_PIN_MEDIAN_S}}, a median {{REAL_TIME_TO_PIN_MEDIAN_S}} s to the pin{{/REAL_TIME_TO_PIN_MEDIAN_S}}{{#REAL_TIME_TO_FIRST_AUDIO_MEDIAN_S}}, a median {{REAL_TIME_TO_FIRST_AUDIO_MEDIAN_S}} s to the first audio{{/REAL_TIME_TO_FIRST_AUDIO_MEDIAN_S}}. A set this small shows the direction, not a rate.
{{/REAL_N}}

The seed data behind the demo, all simulated: {{PLACES_N}} Indore places, {{CITY_SEED_REPORTS_N}} background reports across the city (the public map and the demo room start from them), and {{LAST_EVENT_REPORTS_N}} reports from the past event ({{SEED_REPORTS_N}} in all), of which {{FOOD_COURT_GARBAGE_AFTER_22_N}} are garbage reports at the food court after 22:00. That last count is what the memory's plan rests on.

## Snapshots

Screenshots of the live production site, taken on 27 November 2026 by `uv run scripts/video/capture.py shots` in the demo room right after a reset: a Hindi voice note, three typed notes from three more people, then the officials' steps. Pins drawn hollow are simulated. The deck's snapshot slide is made from the same files.

**The live map: one pin per problem.** After four people reported the bins at the food court, the map shows one pin with the count 4. This is the demo room: the panel counts its {{CITY_SEED_REPORTS_N}} simulated city reports plus the four just made, and the past event's reports stay hidden until "Show last event" is ticked.

![The live map, flown to the merged pin at the food court](docs/deck/shots/snap-map.jpg)

**The Saathi chat: a Hindi voice note.** It is transcribed, sorted, placed and answered in Hindi, with a spoken reply and a card for the pin.

![The Saathi chat after a Hindi voice note: the pin card and the Hindi reply](docs/deck/shots/snap-chat.jpg)

**The merge, in the judges' tour (chapter 3).** Three more notes in Hindi, English and Hinglish join the same pin: the count goes 1, 2, 3, 4.

![The tour's chapter 3: four reports, one pin](docs/deck/shots/snap-merge-tour.jpg)

**Officials: assign, and ask.** "What is urgent near the venue?" is answered from tools over the stored reports, with the tool call shown.

![The officials' dashboard with the merged pin assigned and the answer to what is urgent](docs/deck/shots/snap-official.jpg)

**Officials: closed as fixed, with a photo.** Every reporter is told; the photo goes to officials only, never to the public map. The photo here is a sample made with AI for the demo, and the page says so.

![The officials' dashboard after the pin is closed as fixed](docs/deck/shots/snap-official-fixed.jpg)

**The reporter's chat shows Fixed.** The notice comes in the reporter's own language, with the official's photo.

![The reporter's chat with the notice Fixed and the photo](docs/deck/shots/snap-chat-fixed.jpg)

**The city remembers: the replay, then the plan.** The last event's simulated reports replay in time order; the plan for the next event appears unasked, each line with the count it rests on.

![The memory page during the replay](docs/deck/shots/snap-memory-replay.jpg)

![The memory page with the plan](docs/deck/shots/snap-memory.jpg)

**Under the hood.** Every step of the last turn with its model, effort and milliseconds.

![The under-the-hood page with the trace of a Hindi voice note](docs/deck/shots/snap-how.jpg)

**The judges' tour.** Chapter 1 states the problem; chapter 6 shows the trace and the measured numbers.

![The tour's first chapter](docs/deck/shots/snap-tour-1.jpg)

![The tour's last chapter, under the hood](docs/deck/shots/snap-tour-6.jpg)

## Honest notes

- **The background data is simulated.** Seeded reports carry `simulated: true`, are drawn hollow on the map and are labelled so. Live reports come from the builder and people invited to try it. Nothing personal is on the map: no names, no phone numbers, and a citizen's photo is shown to officials only.
- **The test voices are synthetic, so the transcription numbers are a best case.** The audio of the {{BENCH_N}} test notes is made with ElevenLabs voices and transcribed by ElevenLabs Scribe, the same vendor. A real person on a real street will be harder to transcribe.
{{#REAL_N}}
- **A real-voice set is reported separately.** {{REAL_N}} notes recorded by the builder on a phone, run apart and never pooled with the synthetic ones; see the benchmark above. It is small, so it shows the direction, not a rate.
{{/REAL_N}}
- **The benchmark is small and written by the builder.** The test notes are our own, in three languages. The numbers show how the system does on them, not how it would do across a city.
- **The store is one table in an existing project.** To stay on the free plan, the live data sits in one table (`shared_state`) of an existing Supabase project, with the key on the server and a daily keep-alive. A city rollout would get its own project.
- **WhatsApp runs on Meta's test number.** It works for numbers added by hand, so judges use the Saathi chat in the browser, which is our own design and talks to the same assistant core. {{#WHATSAPP_CLIP}}In the demo video, WhatsApp runs on the builder's phone.{{/WHATSAPP_CLIP}}{{^WHATSAPP_CLIP}}A slot in the demo video is reserved for a real phone recording of WhatsApp.{{/WHATSAPP_CLIP}}
- **Places come from a short list.** A place outside our list of Indore places or a casual name the geocoder cannot find makes the assistant ask for a location pin.
- **Spend is capped.** Past the daily cap a typed report still becomes a pin, but the reply is a short notice and there is no voice.
- **Some pictures are AI-generated.** The deck cover and the demo video's title cards use pictures made with FLUX.3 (through fal) from prompts we wrote, with no real people and no logos in them; they are labelled "AI-generated image" wherever they appear (`docs/deck/art/art.json` has the model, the prompts and the price). The sample photos used to close a pin in the demo are AI-generated too, and the dashboard says so. Every other picture, the screenshots and the screen recordings, is of the live site.
- **It is a prototype.** There are no logins: anyone can assign or close a pin in the demo, and nothing records who did, so closing is open only for the demo. There is no production hardening and no unit-test suite. The checks are the benchmark and the walk through DEMO.md on the live site.

## Run it

You need Node.js with npm and, for the scripts, [uv](https://docs.astral.sh/uv/).

```sh
cd web
npm ci
npm run dev        # Vite only: the pages, with fixtures; /api does not run here
npx vercel dev     # the pages and /api together; needs the keys below
npm run build      # tsc, then vite build
```

The keys are read from `.env` (never committed; `.env.example` lists the names): `ANTHROPIC_API_KEY`, `ELEVENLABS_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY` (the project's publishable key) and `CITY_RESET_KEY` (for reseeding the public city room). The Supabase table is created by `supabase/schema.sql`.

```sh
uv run scripts/seed/seed_city.py       # reseed the public city room from web/content/seed/ (needs CITY_RESET_KEY)
uv run scripts/bench/run.py            # run the benchmark, write web/content/numbers.json
uv run scripts/deck/cost.py            # derive the monthly cost keys in numbers.json (rerun after every benchmark)
uv run scripts/deck/fill.py            # write README.md and docs/submission.md from their templates
uv run scripts/deck/check_form.py --crlf   # check the form fields against their limits (--final: also fail while a placeholder is left)
uv run scripts/deck/build_deck.py --template docs/deck/template.pptx --content docs/deck/deck.yaml --out out/deck/deck.pptx
uv run scripts/video/make_vo.py            # the demo video's narration, through the spend ledger
uv run scripts/video/capture.py shots      # screenshots of production in room demo (resets it first and last)
uv run scripts/video/capture.py segments   # the video's screen segments, from a fresh tour sandbox on production
scripts/video/make_video.sh                # out/video/demo.mp4, with captions and the slot for the phone clip
```

## Repo map

| Path | What is in it |
| --- | --- |
| `web/src/` | The React app: the live map, the Saathi chat, the dashboard, the memory, the tour, the under-the-hood page |
| `web/api/` | Vercel Functions, one file per route |
| `web/server/` | Server-only code: the assistant core, the store, merging, places, spend caps, the Claude and ElevenLabs clients |
| `web/shared/` | The types the app and the server share |
| `web/content/` | Our Indore places, the voice and filler lines, the keyword sorter, the seeds, the test notes, `numbers.json` |
| `supabase/` | The schema of the one borrowed table |
| `scripts/` | The benchmark and seed scripts, the deck and video builders, the voice tool |
| `contract/` | The architecture rules and the routes, in words |
| `docs/deck/` | The deck on the organisers' template, and the sources of this README and the form (`readme.md.tpl`, `form.md.tpl`: generated from them, every number read from `web/content/numbers.json`) |
| `docs/video/` | The edit list of the demo video |
| `docs/DEMO-DAY.md` | The runbook for the in-person Demo Day: the presenter's steps, the spoken script, and what to do when the network, WhatsApp or the spend cap fails |
| `docs/thinking-partner/` | The brief, the plan, the decisions log, the demo path and the research behind them |

## Built with Claude Code

Indore Saathi was built in four days by one person with Claude Code. A coordinator session (Claude Opus 5.5) planned the work, wrote the contract and merged; builder agents (Opus 5.5 and Sonnet 5.5) each worked on one lane in their own git worktree and branch (API, UI, data, words and media); a reviewer and a verifier agent checked the work before it merged and walked the demo path on the live site. Every decision, with its date and source, is in [docs/thinking-partner/DECISIONS.md](docs/thinking-partner/DECISIONS.md). Claude Sonnet 5.5 also runs inside the product, as described above.

Map data and tiles: &copy; OpenStreetMap contributors, served by OpenFreeMap.
