<!-- README.md is written from this file: edit this, then run `uv run scripts/deck/fill.py`. Numbers are double-brace keys filled from
web/content/numbers.json (the benchmark and the model write it) and docs/deck/facts.json; never type a measured number here. These
comments are stripped from the generated README.md. Seeded data is called simulated wherever it is mentioned. B10 (30 Nov 2026) rewrote
this file for the final product: the story at `/`, the app pages, the learning model. The lead fills the facts GATE_C_RESULT,
GATE_C_PREVIEW, GATE_C_PROD (paths of the gate reports) and CI_BADGE (only if CI is kept) in docs/deck/facts.json; until then those lines
are not in the output. Run-it steps marked "to be confirmed" in docs/b10/lanes/docs.md wait for the lead's clean clone. -->
# Indore Saathi

**Indore's AI companion for visitors, citizens and the city.** Built for Build 2036 (Hack2skill, the 11th TiE Global Summit 2026, Indore), challenge The Rise of New India, team Indore Saathi, solo. Any citizen of Indore can talk to it in Hindi, English or Hinglish, by voice or text; an AI, self-learning city: it talks with citizens in their own language, what people report becomes a live, shared city map, AI agents handle each report, officials approve, and the city gets better with use.

**Live, no login: https://indore-saathi.vercel.app** (the six-chapter story opens at `/`)
{{#CI_BADGE}}

{{CI_BADGE}}
{{/CI_BADGE}}

- **The problem.** Indore's city website is a page to read and its helpline bot is a fixed menu: it takes a complaint and never learns from it. A complaint goes into a private chat. Citizens cannot see what others reported or whether it was fixed, officials get a pile of messages instead of a picture, and nothing carries over to the next event.
- **Fit with The Rise of New India.** Our fit is civic governance and clean urban infrastructure for a fast-rising regional hub, starting with Indore and Madhya Pradesh. Indore Saathi is built for Indore itself: a report becomes a pin on a shared map, eight department agents with their simulated crews act on it, a photo check closes it, every reporter is told, and the city's model learns from each report and fix. What comes next, a city that learns from its own data, is [below](#whats-next-a-plan-not-built).
- **Architecture.** One assistant core handles every turn, voice or text. Claude Sonnet 5.5 and ElevenLabs do the AI steps (hear, understand, word, speak, check a photo); plain code does everything that must be exact (scrub, place, merge, count, route, check the AI's numbers). A chief agent and eight department agents with simulated crews run the city's side, and a gradient-boosted model (LightGBM, trained in Python, run by a TypeScript evaluator) forecasts where reports will come. The web app, one Supabase table and Vercel Functions in Mumbai sit around that core (the diagram is [below](#architecture)).
- **Working proof.** It is live and works end to end in your browser. Gate F, our walk of the whole path at 1440x900 and 390x844 with voice, passed {{GATE_F_PASS_N}} of {{GATE_F_LINES_N}} lines on the preview and on production ([details](#working-proof)). On {{BENCH_N}} labelled test notes in Hindi, English and Hinglish (synthetic voices, so a best case), {{SORT_RIGHT_N}} of {{SORT_N}} reports were sorted into the right kind, the pin appeared a median {{TIME_TO_PIN_MEDIAN_S}} s after the note arrived and the spoken reply a median {{TIME_TO_FIRST_AUDIO_MEDIAN_S}} s, at {{COST_PER_REPORT_USD}} USD a report; the learning model, trained and validated for real on simulated history, hits {{MODEL_DAY90_HITS_N}} of {{MODEL_DAY90_HITS_M}} top-{{MODEL_TOP_K}} hotspot cells at day 90 against the best baseline's {{MODEL_DAY90_BASELINE_HITS_N}} ([the learning model](#the-learning-model)).

![The landing: Indore Saathi, the line under it, the one-minute pitch and the QR code that opens the site on a phone](docs/readme/1-landing.jpg)

## Try it

Open **https://indore-saathi.vercel.app**. `/` is the story, six chapters, each one a step you can watch and then do yourself in your own sandbox room. The working pages under it are the same product, one page for each job:

| Page | What it is |
| --- | --- |
| [`/`](https://indore-saathi.vercel.app/) | The story, six chapters: land, explore Rajwada in 3D, report by voice, together, the city acts, the city learns. Press "Do it for me" on a chapter to watch it run |
| [`/map`](https://indore-saathi.vercel.app/map) | The live shared city map: one pin per problem, with its count; seeded pins are drawn hollow and labelled simulated |
| [`/chat`](https://indore-saathi.vercel.app/chat) | Talk to Saathi: hold to talk, or type, in Hindi, English or Hinglish; the card for each pin; the notice when an official closes it |
| [`/ops`](https://indore-saathi.vercel.app/ops) | City Ops, the officials' side as a chat: the chief agent and the eight department agents, the plan to approve, the tasks |
| [`/crew`](https://indore-saathi.vercel.app/crew?team=sanitation) | A field crew's chat with its agent (simulated crews): send "Done" with a photo, and the photo check decides |
| [`/official`](https://indore-saathi.vercel.app/official) | The desktop control room: the queue, assign, close with a photo, ask "What is urgent near the venue?" |
| [`/memory`](https://indore-saathi.vercel.app/memory) | The city remembers: replay the last event's reports in time order, the counted plan for the next one, and the model's view |
| [`/how`](https://indore-saathi.vercel.app/how) | Under the hood: every step of the last turn with its model, effort and milliseconds, and the architecture |
| [`/explore`](https://indore-saathi.vercel.app/explore) | Rajwada and the Brilliant Convention Centre in 3D, walkable on a laptop (stylised, not to scale) |
| [`/presenter`](https://indore-saathi.vercel.app/presenter) | The presenter's page: reset the demo room, the run sheet, the QR code |
{{#VIDEO_URL}}

The demo video: {{VIDEO_URL}}
{{/VIDEO_URL}}

Every page takes `?room=`: `city` is the public map (read-only for actions), `demo` is the presenting room, and `t-` plus six characters is your own sandbox. The step-by-step path, each line saying what must be visible, is [docs/thinking-partner/DEMO.md](docs/thinking-partner/DEMO.md).

## What it does

The story at `/` has six chapters. The snapshots are of the live site, taken by `scripts/reel/shots.mjs --readme`.

**1. Land.** The header, the line "Indore's AI companion for visitors, citizens and the city", a QR code that opens the site on a phone, and a one-minute pitch that plays on its own: how a city's portal and complaint bot work today (redrawn in our own words, no logo), then a reel of the chapters that follow. One tap turns on the narration, which is a synthetic voice and says so.

**2. Explore.** Rajwada at night in 3D, with Saathi as a tour guide: ask the place anything by voice or text and it answers from a fact sheet, or says "I don't know". A stall shows a plain offer, labelled simulated. The yellow mission marker carries your place into chapter 3.

![Chapter 2: Rajwada at night in 3D, stylised and not to scale](docs/readme/2-explore.jpg)

**3. Report.** Say it once, in your voice: a phone and, beside it, the live map mirroring it. You name the place, record a voice note and take a photo; Saathi understands it (kind, place, urgency), checks the photo, places and merges it, and the pin appears on the map. Every step shows as it happens, with the two measured times.

![Chapter 3: the phone and the live map mirroring it, the pin with its photo](docs/readme/3-report.jpg)

**4. Together.** Others report the same bin and the count rises on your pin (merging is code). A dark-lane report is sorted into two tags, Streetlights and Women safety; the parameter card shows the fields the model learns from; the report flows to its agents, whose priority list orders urgency, then the count of people, then age.

![Chapter 4: reports merging into one pin, the parameter card and the agents' priority list](docs/readme/4-together.jpg)

**5. The city acts.** A family tree of the chief, eight department agents and their simulated crews blinks as each one acts. Four full flows reach an honest close: Sanitation (a photo check rejects an overflowing bin and verifies a cleared one), Women safety with Streetlights, Traffic, and Emergency, which gives the fixed call-112 reply and is tracked, never "fixed"; four more run with one tap. "Fixed" arrives in your chat, in your language.

![Chapter 5: the chief, the agents and their crews acting on one pin](docs/readme/5-city-acts.jpg)

**6. The city learns.** Read from the learning model's own files: the configuration, the learning curve against the baselines from day 1 to day 90, each agent's scorecard, the chief's two stored answers to "What should we prepare for Rang Panchami at Rajwada?", the replay against first come, first served, and "Updated from your issue", which changes the forecast after your report and your fix. Every chapter-6 screen says "Simulated history, a real model".

![Chapter 6: your issue updates tonight's forecast, shown with the features that changed](docs/readme/6-city-learns.jpg)

## The problem

Indore's city website is a page to read, and its helpline bot is a fixed menu: it takes your complaint and never learns from it. Across India, citizen assistants take complaints in private one-to-one chats. Each report goes into a private chat. Three things follow:

1. **Citizens cannot see the city.** They do not know what others reported near them, or whether it was fixed.
2. **Officials get a pile of messages, not a picture.** Ten people reporting the same overflowing bin can look like ten tickets.
3. **Nothing carries over.** What went wrong at the last event is not in front of the people planning the next one, and nothing learns from what happened.

A complaint bot alone is a commodity. The public sources we checked on 26 November 2026 show assistants that take complaints or deliver services in private chats, and public maps of reports with no AI. We found none that combines voice reports, a shared live map, a loop that tells the reporter, agents that act, and a model that learns:

| What exists | What it does | What it lacks that Saathi shows | Source |
| --- | --- | --- | --- |
| Indore Municipal Corporation's helpline bot (a complaints bot was announced July 2026) | A fixed menu that takes the complaint | No shared map, no memory, no learning | patrika.com, 27 Jul 2026 |
| Mana Mitra, Andhra Pradesh | 1,126 services on a messaging app across 35 departments | Delivers services; no shared city picture, no learning across events | deccanchronicle.com; letsdatascience.com |
| CCRS 2.0, Ahmedabad, March 2026 | AI voice agent for complaints; groups duplicates, checks photos | A back-office system: no public map, no proactive planning | english.gujaratsamachar.com |
| Hello A Ward, Mumbai, October 2026 | AI assistant on a messaging app for civic complaints | Same | freepressjournal.in |
| Boti, Buenos Aires | City assistant on a messaging app since 2019, generative AI since 2024 | No shared map or memory | buenosaires.gob.ar; aws.amazon.com |
| FixMyStreet, Ushahidi | Public maps of citizen reports | Not AI-native: no voice, no memory | github.com |
| Talk to the City | Open-source tool that clusters many citizens' views | Not live, not on a map | ai.objectives.institute |

A GitHub search on 26 November 2026 also found about 4,800 repositories updated since June 2025 that match "civic issue reporting", and Smart India Hackathon 2025 set the problem SIH25031. So the idea of a complaint bot is not new. What Saathi adds is the layer on top: the shared picture, the closed loop with officials and agents, and a city that learns.

## Fit with The Rise of New India

The Rise of New India is the challenge we chose, and our fit, in our own words, is a fast-rising regional hub: Indore first, then Madhya Pradesh. The table reads it row by row.
{{^CHALLENGE_TEXT_IS_PARAPHRASE}}
The challenge's own text, as the organisers give it: {{CHALLENGE_TEXT}}
{{/CHALLENGE_TEXT_IS_PARAPHRASE}}

| What we take the challenge to ask for | What Indore Saathi does | Where to see it |
| --- | --- | --- |
| A fast-rising regional hub, starting with Indore and Madhya Pradesh | Everything is Indore: our list of {{MODEL_PLACES_N}} Indore places (Rajwada, Sarafa, the Brilliant Convention Centre and others), reports placed on Indore's streets, a past and a next event at the summit venue, a simulated half year of Indore's festivals and monsoon for the model. Madhya Pradesh comes after Indore, in the plan below | `/map`, `/explore`, `/memory` |
| Civic governance | The loop between citizen and official: a report becomes a pin, the right agent takes it, a crew's photo is checked by AI before the pin closes, and every person who reported it is told | `/ops`, `/official`, the thread in `/chat` |
| Urban infrastructure | Reports are sorted into garbage, safety (dark spots, unsafe roads), water, road, crowd, event, place, emergency or other, merged so the same problem is one pin with a count, and routed to eight department agents (Sanitation, Women safety, Traffic, Emergency, Roads, Water, Streetlights, Event operations) | `/map` with the kind filters, `/ops` |
| Practical | It runs in a browser from a voice note, with no app to install, on free or low-cost services at {{COST_PER_REPORT_USD}} USD a report (measured, see Working proof). Nothing to install | the cost per report in Working proof below |
| Innovation | The city learns: a real gradient-boosted model, trained and validated on a simulated half year, forecasts where reports will come, ranks where the chief places crews, and updates from every report and fix; the memory replays the last event and posts a counted plan for the next | chapter 6 at `/`, `/memory` |

### What's next (a plan, not built)

This is a plan, not something we have built or tested. It leads with the self-learning city, and says how Saathi would grow from the demo to a city, one step at a time, so that each step can be checked before the next.

1. **A city that learns from its own data.** Real reports from one ward replace the simulated history. The model's hit rate and deviance are re-checked on them, against the same baselines, before anyone relies on it; until then it proves the method, not the city's numbers.
2. **One event, then one ward.** Run it at one event at the Brilliant Convention Centre, the venue the demo is built around, then in one ward, with the department agents connected to real crews and each closed pin sent back to the city's own grievance system so the original complaint is closed there too.
3. **The whole city, then Madhya Pradesh.** Widen from one ward to the whole city, then to other Madhya Pradesh cities.

What the prototype lacks for this, and says so in the honest notes below: official logins (today anyone can assign or close a pin in the demo), a Supabase project of its own instead of a table in an existing one, real crews, and real data for the model (it learns from simulated history only).

## Architecture

One assistant core takes a turn (a voice note or text, optionally a location pin or a photo) and does all the work. The web app is a thin client over it. Red boxes are AI, grey boxes are plain code.

```mermaid
flowchart TB
    subgraph WEB["Web app: React, Vite, MapLibre, Three.js"]
        direction LR
        STORY["The story at /<br/>six chapters"]
        PAGES["/map /chat /ops /crew /official<br/>/memory /how /explore /presenter"]
    end
    subgraph CORE["Assistant core: web/server/assistant, one turn"]
        direction LR
        T["Transcribe<br/>ElevenLabs Scribe v3"] --> U["Understand<br/>Claude Sonnet 5.5, medium"]
        U --> C["Scrub, place, merge, count<br/>plain code"]
        C --> R["Reply, one sentence<br/>Claude Sonnet 5.5, low"]
        R --> V["Voice<br/>ElevenLabs Eleven v4 Turbo"]
    end
    DB[("Store: one Supabase table, shared_state<br/>key on the server; the web app<br/>polls it through our own /api")]
    subgraph OPS["City Ops: web/server/ops"]
        direction LR
        ROUTE["Routing by kind and signals<br/>plain code"] --> AGENTS["Eight department agents<br/>fixed lines, simulated crews"]
        CHIEF["The chief agent<br/>Claude Sonnet 5.5, tools count in code"] <--> AGENTS
        AGENTS --> PHOTO["Photo check<br/>Claude Sonnet 5.5, vision, medium"]
    end
    subgraph LEARN["The learning model: simulated history, a real model"]
        direction LR
        SIM["model/: {{MODEL_HISTORY_DAYS}} simulated days<br/>LightGBM per agent, Python"] --> TREES["Exported trees<br/>web/content/model/"]
        TREES --> EVAL["TypeScript evaluator<br/>web/server/model/gbm.ts<br/>reruns on every report and fix"]
    end
    DEC["Stored decisions<br/>written once by Claude Opus 5.5,<br/>numbers checked in code"]
    WEB -->|"voice, text, photo, place"| CORE
    CORE --> DB
    WEB -->|"chapter 6 and /memory read<br/>the forecast and the decisions"| LEARN
    LEARN --> DEC
    LEARN -->|"forecast, ranking, risk cards"| OPS
    DB <-->|"a report becomes a pin and an issue;<br/>a verified photo closes it, reporters get Fixed"| OPS
    classDef ai fill:#fdecec,stroke:#d90000
    classDef code fill:#ededed,stroke:#8c8c8c
    classDef data fill:#e7eef8,stroke:#4a6fa5
    class T,U,R,V,CHIEF,PHOTO,DEC ai
    class C,ROUTE,AGENTS,SIM,EVAL,TREES code
    class DB data
```

The browser talks only to our own `/api`; the Supabase key never leaves the server.

### One turn, step by step

Each step also writes its name, model, effort and milliseconds into the report's trace, which `/how` shows.

1. **Transcribe** (AI): ElevenLabs Scribe turns the voice note into text, detecting Hindi, English or Hinglish.
2. **Understand** (AI): Claude sorts the report into a kind, pulls out the place words and the signals (for example women's safety), writes the one-line summary and judges whether it can be published.
3. **Scrub** (code): phone numbers, emails and long digit runs are removed.
4. **Place** (code): our list of Indore places, then a shared location pin, then a cached Nominatim geocoder bounded to Indore; if none matches, the assistant asks for a pin and keeps the report waiting.
5. **Merge** (code): the same kind, near, recent and still open joins an existing pin and the count goes up by one.
6. **Store** (code): the pin appears on the map as soon as this step finishes.
7. **Reply and voice** (AI): one short sentence, written ahead in two variants while the report is being understood; code picks the right one and fills in the count it counted, so the voice can start the moment the pin is stored. A message that is not a report (a question, a greeting) skips place, merge and store and gets a reply. A report that is not publishable (abuse, spam, personal details that cannot be scrubbed) is not stored, and the reply says why.

### What is code and what is AI

| Job | Code or AI | Which |
| --- | --- | --- |
| Hearing a voice note | AI | ElevenLabs Scribe v3 |
| Sorting a report, place words, signals, summary | AI | Claude Sonnet 5.5, medium effort, structured output |
| Scrubbing personal details, placing, merging, counting | Code | `web/server/report/`, `merge.ts`, `places.ts` |
| Routing a pin to its agents | Code | `web/server/ops/route.ts`, from the pin's kind and signals |
| The spoken reply | AI wording, code picks | Claude Sonnet 5.5, low effort; code fills in the counted number |
| The chief agent's conversation, edits and approvals | AI with code tools | Claude Sonnet 5.5; code picks `medium` or `high`; every number it says must come from a tool or the official's words |
| An official's question, the memory's plan wording | AI wording over counted numbers | Claude Sonnet 5.5, high effort; the wording is checked in code |
| The brief, the lessons, the plan's counts, the department agents' lines | Code | counted from stored reports, fixed templates, no AI |
| The photo check (a crew's "Done", a citizen's live photo) | AI | Claude Sonnet 5.5 with vision, medium effort |
| The guide at Rajwada | AI over a fact sheet | Claude Sonnet 5.5, low effort; it answers only from the sheet, the stall and the events |
| The forecast, the chief's ranking, the risk cards | Code running a trained model | LightGBM trees exported to JSON, run by `web/server/model/gbm.ts` |
| The playbooks and the chief's Rang Panchami answers | AI, once, offline, then checked | Claude Opus 5.5 (`model/write_decisions.py`); every number checked in code against the model's numbers |
| Emergency replies | Code | a fixed "Call 112 now" text with a call button; never an AI emergency line |
| The voice | AI | ElevenLabs Eleven v4 Turbo live; Eleven v4 for lines made ahead |

### Models and effort

Every model name below is the string in the code.

| Step | Model | Effort or setting | Where |
| --- | --- | --- | --- |
| Transcribe | ElevenLabs `scribe_v3` | language detected | `web/server/eleven.ts` |
| Understand | `claude-sonnet-5-5` | medium, structured output | `web/server/claude.ts` |
| Reply, spoken | `claude-sonnet-5-5` | low; two variants written ahead beside Understand | `web/server/claude.ts` |
| Voice, live | ElevenLabs `eleven_v4_turbo` | one library voice | `web/content/voice.json` |
| Lines made ahead (fillers, narration) | ElevenLabs `eleven_v4` | same voice | `web/content/voice.json`, `scripts/tts.py` |
| The chief agent | `claude-sonnet-5-5` | medium; high when the turn edits the plan or asks a question | `web/server/ops/chief.ts` |
| An official's question, the memory's plan wording | `claude-sonnet-5-5` | high | `web/server/memory/claudeHigh.ts`, `web/server/officials/ask.ts` |
| Photo checks (crew, citizen) | `claude-sonnet-5-5` | medium, vision | `web/server/crew/check.ts`, `web/server/report/check.ts` |
| The guide | `claude-sonnet-5-5` | low | `web/server/guide/guide.ts` |
| The model's decisions, once, offline | `claude-opus-5-5` | `max` for the chief's two answers, `xhigh` for the playbooks | `model/write_decisions.py` |
| The learning model | LightGBM 4.7.0, no AI service | trained on simulated history | `model/`, run in `web/server/model/gbm.ts` |

The functions run in Mumbai (`bom1`), in the same region as the Supabase project (`ap-south-1`). Claude is called through the Anthropic SDK with server-side refusal fallbacks on, and the code checks `stop_reason` before reading an answer. Spend is capped per provider; at a cap a typed report still makes a pin through a keyword sorter, and the reply says that today's demo budget is used.

### The rules in code

These rules are written down in [contract/README.md](contract/README.md):

1. **Merging is code, not AI.** A report joins an existing pin when it has the same kind, falls within that kind's distance and time window, the pin is open or assigned, and it is in the same room (each visitor's sandbox is its own room, and so are the public map, `city`, and the presenting room, `demo`).
2. **Every number the memory and the chief show is counted in code** from stored reports. The AI only words the counts it is handed. A number in the wording that is not in the counts is a failed step, retried once, then replaced by a plain template.
3. **Seeded reports are labelled simulated** in the data and on the map (drawn hollow, with the word).
4. **The Supabase key stays on the server.** The browser talks only to our own `/api`.
5. **A citizen's photo goes to officials only**, never to the public map. Emergencies are officials-only too.
6. **Every report keeps a trace** of each step's name, model, effort and milliseconds.

| Kind | Merge distance | Merge window |
| --- | --- | --- |
| garbage | 120 m | 12 hours |
| safety (dark spots, unsafe roads) | 200 m | 12 hours |
| water | 150 m | 48 hours |
| road (potholes, blocked roads) | 100 m | 7 days |
| crowd | 200 m | 3 hours |
| emergency | 150 m | 2 hours |
| event, place, other | no merge (a place report merges only on the same place) | |

### The city's memory

Every report is anonymous knowledge with a place and a time. `/memory` replays the last event's reports on the map in time order, then shows a plan for the next event that the assistant posts without being asked. Each line of the plan gives a number and the count it rests on, for example extra sweepers at the food court from 22:00 because {{FOOD_COURT_GARBAGE_AFTER_22_N}} garbage reports came after 22:00 last time. The count and the sweeper number come from code; the AI only words them. The staffing rules are our own example rules, kept in one file (`web/server/memory/rules.ts`); a city's team would set its own. An official accepts the plan in one tap and it goes to City Ops. The past event and its reports are simulated seed data, so the demo shows how the plan is made, not that it beats what an official would do.

## The learning model

**Simulated history, a real model: trained and validated for real on {{MODEL_HISTORY_DAYS}} simulated days of Indore. It proves the method, not the city's numbers.** The model is real: LightGBM trees, trained and validated for real. The history is simulated: no citizen's data is in it.

| | Simulated | Real |
| --- | --- | --- |
| The data | {{MODEL_HISTORY_DAYS}} days of Indore, 3 Jun to 29 Nov 2026, from `model/sim.py` with one fixed seed ({{MODEL_SEED}}): {{MODEL_REPORTS_N}} reports at {{MODEL_PLACES_N}} places, festivals on their real dates, monsoon, events, crews with their shifts. The effects the model should find are planted in the simulation and listed in `model/NOTES.md` | The places, the department agents' routing and the merge rules are the product's own |
| The model | | One LightGBM demand model and one time-to-fix model for each of the {{MODEL_AGENTS_N}} department agents, and a doubt model for single unverified reports; trained and validated with no look-ahead; exported as trees; the TypeScript evaluator is checked against Python's predictions |
| The crews and the replay | The issues, the crews and the dispatcher of the replay are simulated | The chief's ranking, and the comparison with first come, first served on the same issues |
| The decisions | | Written once by Claude Opus 5.5 from the model's own numbers, checked in code, stored |

### The headline: hotspot hits and deviance skill

The test window is the last {{MODEL_TEST_DAYS}} simulated days (2 to 29 Nov 2026, Diwali is in it), which the curve's models never train on. Saathi "launched" some days before it, and the model sees only reports since launch. Each night the model ranks every agent, place and time-slot cell; the **hit rate** counts how many of its top {{MODEL_TOP_K}} cells had a report that night (N is {{MODEL_TOP_K}} cells times {{MODEL_TEST_DAYS}} nights, so M = {{MODEL_DAY90_HITS_M}}). The **deviance skill** is the Poisson deviance (the proper score for counts this sparse) against the best baseline's: above zero is better. The best baseline is the {{MODEL_BASELINE_HITS_NAME}} of that slot since launch.

| Days of history | Model: top-{{MODEL_TOP_K}} hits | Best baseline's hits | Deviance skill |
| --- | --- | --- | --- |
| 1 | {{MODEL_DAY1_HITS_N}} of {{MODEL_DAY1_HITS_M}} | {{MODEL_DAY1_BASELINE_HITS_N}} | {{MODEL_DAY1_SKILL_DEV_PCT}} percent |
| 7 | {{MODEL_DAY7_HITS_N}} of {{MODEL_DAY7_HITS_M}} | {{MODEL_DAY7_BASELINE_HITS_N}} | {{MODEL_DAY7_SKILL_DEV_PCT}} percent |
| 30 | {{MODEL_DAY30_HITS_N}} of {{MODEL_DAY30_HITS_M}} | {{MODEL_DAY30_BASELINE_HITS_N}} | {{MODEL_DAY30_SKILL_DEV_PCT}} percent |
| 60 | {{MODEL_DAY60_HITS_N}} of {{MODEL_DAY60_HITS_M}} | {{MODEL_DAY60_BASELINE_HITS_N}} | {{MODEL_DAY60_SKILL_DEV_PCT}} percent |
| 90 | {{MODEL_DAY90_HITS_N}} of {{MODEL_DAY90_HITS_M}} | {{MODEL_DAY90_BASELINE_HITS_N}} | {{MODEL_DAY90_SKILL_DEV_PCT}} percent |

Read it plainly: with one or seven days of history the model is worse than a running average, it crosses between 7 and 30 days, and at day 90 it has {{MODEL_DAY90_HITS_GAIN_PCT}} percent more top-{{MODEL_TOP_K}} hits than the best baseline and a deviance {{MODEL_DAY90_SKILL_DEV_PCT}} percent lower. A rolling backtest of the live configuration (origins in the history, each scoring the next {{MODEL_BACKTEST_DAYS_EACH}} days) gives {{MODEL_BACKTEST_HITS_N}} hits of {{MODEL_BACKTEST_HITS_M}} possible against the best baseline's {{MODEL_BACKTEST_BASELINE_HITS_N}}. We do not headline mean absolute error: most cells have no report at all, so a forecast of zero everywhere scores as well on it as the day-1 model, and the hit rate and the deviance are the honest measures.

**Is it luck?** The released history is one seed. On {{MODEL_WORLDS_OTHER_N}} other simulated worlds (`uv run model/run.py seeds`), the day-90 model beats the best baseline's deviance in every world, and **across all {{MODEL_WORLDS_N}} worlds it gets +{{MODEL_WORLDS_GAIN_LOW_PCT}} to +{{MODEL_WORLDS_GAIN_HIGH_PCT}} percent more top-{{MODEL_TOP_K}} hits than the best baseline; the released seed is the highest of the {{MODEL_WORLDS_N}}.** The deviance is {{MODEL_WORLDS_DEV_LOW_PCT}} to {{MODEL_WORLDS_DEV_HIGH_PCT}} percent better in all of them.

### The chief's replay: the honest split

Over the same {{REPLAY_TEST_DAYS}} test days the replay runs the simulated issues ({{MODEL_TTF_TEST_N}} of them, {{REPLAY_CREWS_N}} crews) twice with the same crews: **first come, first served** (crews wait at the depot and take the oldest issue) against **the chief**, who places each agent's free crews at the places its model ranks highest.

| Policy | Average time to fix | Hotspots missed (of {{REPLAY_HOTSPOTS_N}}) |
| --- | --- | --- |
| First come, first served | {{REPLAY_DAY90_FCFS_TTF_H}} h | {{REPLAY_DAY90_MISSED_FCFS}} |
| The chief, with the day-1 models | {{REPLAY_DAY1_CHIEF_TTF_H}} h | {{REPLAY_DAY1_MISSED_CHIEF}} |
| The chief, with the day-90 models | {{REPLAY_DAY90_CHIEF_TTF_H}} h | {{REPLAY_DAY90_MISSED_CHIEF}} |

**Most of the gain is the policy, not the model.** Placing crews ahead on the chief's ranking already saves {{REPLAY_PLACING_GAIN_H}} h (the day-1 model, which knows almost nothing); what the model learned over 90 days adds {{REPLAY_LEARNED_GAIN_H}} h; together {{REPLAY_TOTAL_GAIN_H}} h, {{REPLAY_TOTAL_GAIN_PCT}} percent. The time to fix is the replay's result. "Hotspots missed" is a weaker one: it falls on this world but is lower in only {{MODEL_WORLDS_MISSED_LOWER_N}} of the {{MODEL_WORLDS_OTHER_N}} other worlds.

### What was decided after seeing results

Stated plainly in [`model/NOTES.md`](model/NOTES.md#read-this-first-what-was-decided-after-seeing-results-the-b9-lead-after-the-reviewers-pass-30-nov-2026): the simulated world was reshaped after the first run, to hold more learnable structure (on that first run the model only matched a running average); the L2 penalty on the demand leaves was prompted by the rolling backtest; the live cards' training window includes November, while the learning curve's models never see it. The seed was never changed. **It proves the method, not the city's numbers.**

### Reproduce it

No keys, no spend; about 40 seconds once `uv` has fetched its pinned packages (LightGBM 4.7.0 and others, declared at the top of `model/run.py`). `check` also runs the TypeScript files under Node.

```sh
uv run model/run.py all       # simulate, train, evaluate, replay, export web/content/model/*.json and the MODEL_* and REPLAY_* numbers
git status                    # nothing changes: the files are byte-identical
uv run model/run.py check     # the number check against the real check.ts, tree parity with the TypeScript evaluator, the monotone check
uv run model/run.py seeds     # the same validation on six other simulated worlds
```

`uv run model/run.py decisions` rewrites the playbooks with Claude Opus 5.5 on its own spend ledger; it is not needed to reproduce the numbers. More: [model/NOTES.md](model/NOTES.md) (what the model found and missed, the festival dates with their sources) and [docs/story/MODEL-SPEC.md](docs/story/MODEL-SPEC.md) (the specification it was built to).

## Working proof

**The live site** is https://indore-saathi.vercel.app, public, no login. Everything below was walked on it.

**Gate F, the final build's walk:** {{GATE_F_PASS_N}} of {{GATE_F_LINES_N}} lines (the six chapters, the app pages, voice reports, the officials' and the crews' flows) at 1440x900 and at 390x844, with voice, {{GATE_F_DATE}}. On the preview: [docs/verify/gateF-A-20261130-1345.md](docs/verify/gateF-A-20261130-1345.md) (two small failures found, fixed and rechecked in the same report). On production: [docs/verify/gateF-prod-20261130-1510.md](docs/verify/gateF-prod-20261130-1510.md) (one first-paint line rechecked back to back in [gateF-prod-F8-recheck-20261130.md](docs/verify/gateF-prod-F8-recheck-20261130.md)). The lines are in [docs/thinking-partner/DEMO.md](docs/thinking-partner/DEMO.md).
{{#GATE_C_RESULT}}

**This run's gate (the core freeze).** {{GATE_C_RESULT}}{{#GATE_C_PREVIEW}} Preview: [{{GATE_C_PREVIEW}}]({{GATE_C_PREVIEW}}).{{/GATE_C_PREVIEW}}{{#GATE_C_PROD}} Production: [{{GATE_C_PROD}}]({{GATE_C_PROD}}).{{/GATE_C_PROD}} Its lines are in [docs/b10/DEMO-C.md](docs/b10/DEMO-C.md).
{{/GATE_C_RESULT}}

**The secrets scan:** gitleaks over every branch, tag and commit of the repository found no leak: [docs/verify/b10-secrets-scan.md](docs/verify/b10-secrets-scan.md).

**The hard cases:** {{HARD_N}} tricky inputs ({{HARD_VOICE_N}} spoken, some with added noise): Hinglish, Hindi numerals, misspelled and unlisted places, two issues in one message, off-topic, abuse, personal details, near-duplicates, no place. On {{HARD_DATE}} {{HARD_PASS_N}} of {{HARD_N}} passed, up from {{HARD_BEFORE_PASS_N}} before the fixes. This is a regression check on a set the fixes were written for, not an accuracy claim; the cases are in `web/content/test-notes/hard/`.
{{#CI_BADGE}}

**CI:** {{CI_BADGE}}
{{/CI_BADGE}}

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

What the clock measures: time to pin starts when the request reaches the server, so the upload from a phone on a mobile network is not in it; the notes are posted straight to the app's own turn route. The results are not split by language: {{HINDI_NOTES_N}} Hindi notes are too few to give a rate of their own.

**Estimated implementation cost.** The cost per report is measured: the change in the app's own spend ledger over the run, divided by the notes. For a month we **assume** {{COST_VOLUME_REPORTS_PER_MONTH}} reports for a city of Indore's size; that volume is an assumption, not a measurement. At that volume the figure is about {{COST_MONTHLY_USD}} USD a month, or about {{COST_MONTHLY_INR}} INR at {{COST_USD_INR_RATE}} INR to the dollar (the RBI reference rate of {{COST_USD_INR_RATE_DATE}}, from the Mumbai Stock Exchange's archive, read 27 Nov 2026). It **includes** transcription (ElevenLabs Scribe), Claude Sonnet 5.5 and the spoken voice (ElevenLabs). It **leaves out** hosting and the store, which run on free plans, and the people who run it. `uv run scripts/deck/cost.py` works these figures out of `numbers.json`, so nothing is calculated by hand.

{{#REAL_N}}
**Real voices, run apart.** The builder also recorded {{REAL_N}} voice notes on a phone and ran them as a separate set, never pooled with the synthetic ones above. Result: {{REAL_SORT_ACCURACY_PCT}} percent sorted into the right kind{{#REAL_PLACE_ACCURACY_PCT}}, {{REAL_PLACE_ACCURACY_PCT}} percent placed at the right place{{/REAL_PLACE_ACCURACY_PCT}}{{#REAL_TIME_TO_PIN_MEDIAN_S}}, a median {{REAL_TIME_TO_PIN_MEDIAN_S}} s to the pin{{/REAL_TIME_TO_PIN_MEDIAN_S}}{{#REAL_TIME_TO_FIRST_AUDIO_MEDIAN_S}}, a median {{REAL_TIME_TO_FIRST_AUDIO_MEDIAN_S}} s to the first audio{{/REAL_TIME_TO_FIRST_AUDIO_MEDIAN_S}}. A set this small shows the direction, not a rate.
{{/REAL_N}}

The seed data behind the demo, all simulated: {{MODEL_PLACES_N}} Indore places, {{CITY_SEED_REPORTS_N}} background reports across the city (the public map and the demo room start from them), and {{LAST_EVENT_REPORTS_N}} reports from the past event ({{SEED_REPORTS_N}} in all), of which {{FOOD_COURT_GARBAGE_AFTER_22_N}} are garbage reports at the food court after 22:00. That last count is what the memory's plan rests on.

## Honest notes

- **The repo holds one parked adapter.** `web/server/whatsapp/` and `web/api/whatsapp.ts` are code from an earlier plan for a messaging-app adapter. It is not live, not part of the story and not the next step; nothing on the site depends on it, and the browser chat talks to the same assistant core without it.
- **The background data is simulated.** Seeded reports carry `simulated: true`, are drawn hollow on the map and are labelled so. The learning model's history, the crews, the department agents' crews and the past event are simulated too, and every chapter-6 screen says so. Live reports come from the builder and people invited to try it. Nothing personal is on the map: no names, no phone numbers, and a citizen's photo is shown to officials only.
- **The model proves the method, not the city's numbers.** It is trained on simulated history and was never trained on any citizen's data. The simulated world was reshaped once after the first run, and most of the replay's gain is the policy, not the model; both are stated in the learning model above and in `model/NOTES.md`.
- **The test voices are synthetic, so the transcription numbers are a best case.** The audio of the {{BENCH_N}} test notes is made with ElevenLabs voices and transcribed by ElevenLabs Scribe, the same vendor. A real person on a real street will be harder to transcribe. The voice path has been walked with recorded audio fed to the browser's microphone, not yet from a stranger's phone in the street.
{{#REAL_N}}
- **A real-voice set is reported separately.** {{REAL_N}} notes recorded by the builder on a phone, run apart and never pooled with the synthetic ones; see the benchmark above. It is small, so it shows the direction, not a rate.
{{/REAL_N}}
- **The benchmark is small and written by the builder.** The test notes are our own, in three languages. The hard cases are a regression check on a set the fixes were written for. The numbers show how the system does on them, not how it would do across a city.
- **The 3D models, their textures and the sample photos are AI-generated.** The 3D scenes of Rajwada and the Brilliant Convention Centre, the hero and the citizens' figures are built in Blender, partly from OpenStreetMap footprints, with textures and meshes made by AI models through fal; the site labels them only "Stylised 3D, not to scale". The sample photos used to close a pin and for the crews' "Done" are AI-generated too, and the pages label them only "Sample photo". The deck cover and the video's title cards are AI-generated and labelled (`docs/deck/art/art.json` has the model and prompts). The narration and the voices of the sample reporters are synthetic and labelled. Every other picture, the screenshots and the screen recordings, is of the live site.
- **The store is one table in an existing project.** To stay on the free plan, the live data sits in one table (`shared_state`) of an existing Supabase project, with the key on the server and a daily keep-alive. A city rollout would get its own project.
- **Places come from a short list.** A place outside our list of Indore places or a casual name the geocoder cannot find makes the assistant ask for a location pin.
- **Spend is capped.** Each provider has a total cap; past it a typed report still becomes a pin, but the reply is a short notice and there is no voice.
- **Hindi has had no native review yet.** Hindi and Hinglish lines were written and checked by us and the model, not read by a native speaker.
- **It is a prototype.** There are no logins: anyone can assign or close a pin in the demo, and nothing records who did, so closing is open only for the demo. There is no production hardening and no unit-test suite. The checks are the benchmark, the model's own checks and the walks of the demo path on the live site.

## Run it

You need Node.js v24.21.0 with npm, and, for the scripts and the model, [uv](https://docs.astral.sh/uv/) 0.13.1. Those are the versions it was built and run with.

```sh
git clone https://github.com/Zugzwang-world/indore-saathi.git
cd indore-saathi/web
npm ci
npm run dev        # Vite only: the story and the pages in your browser, on fixtures, no keys
npm run build      # the type-check (tsc), then the production build
npx tsc --noEmit -p api   # the type-check of the server code
```

**With no keys,** `npm run dev` shows the story and the pages on fixtures: sample pins, sample answers and the model's stored files. `/api` does not run under plain Vite, so anything that needs a live route (speaking a report to the real models, the chief's replies, the photo check, the live forecast from your own reports) shows sample data or waits for `/api`. `?mock=1` forces the fixtures on a deployed site. `npx vercel dev` serves the pages and `/api` together and needs the keys below.

**The keys** go in `.env` at the repo root (never committed; [`.env.example`](.env.example) lists every name with one line on what it is for): `ANTHROPIC_API_KEY` and `ELEVENLABS_API_KEY` for the AI steps, `SUPABASE_URL` and `SUPABASE_ANON_KEY` for the store (the table is created by `supabase/schema.sql`), `CITY_RESET_KEY` for reseeding the public city room. The `SAATHI_*` names are optional settings (spend caps for a preview); the `WHATSAPP_*` names belong to the parked adapter and are not needed.

**The model needs no keys:**

```sh
uv run model/run.py all
uv run model/run.py check
```

Other scripts, none needed to run the site or the model:

```sh
uv run scripts/seed/seed_city.py        # reseed the public city room (needs CITY_RESET_KEY)
uv run scripts/bench/run.py             # the benchmark against a live site, writes web/content/numbers.json (spends on that site's ledger)
uv run scripts/deck/fill.py             # write README.md and docs/submission.md from their templates
uv run scripts/deck/cost.py             # derive the monthly cost keys in numbers.json
```

The scripts that film or take screenshots (`scripts/reel/`, `scripts/video/`, the walks in `docs/verify/`) and the Blender scripts need the builder's private tooling and keys (a kit that is not in this repository); nothing needs them to run the site or the model.

## Repo map

| Path | What is in it |
| --- | --- |
| `web/src/` | The React app: `pages/` (the story, `/map`, `/chat`, `/ops`, `/crew`, `/official`, `/memory`, `/how`, `/presenter`, `/privacy`), `components/` (the story's panels in `story/`, plus cards, issue pages, officials, ops, model views), `explore/` (the 3D scene), `lib/` (the API client with its fixture fallback, the router, audio) |
| `web/api/` | Vercel Functions, one file per route (turn, map, thread, official, ops, crew, memory, model, issue, guide, health) |
| `web/server/` | Server-only code: `assistant/` (the turn), `ops/` (the chief, the agents, flows), `crew/`, `model/` (the TypeScript evaluator of the trees, the live forecast), `memory/`, `officials/`, `report/`, `guide/`, `whatsapp/` (the parked adapter), the store, merging, places, spend caps, the Claude and ElevenLabs clients |
| `web/shared/` | The types the app and the server share, and the fixtures |
| `web/content/` | Our Indore places, the agents, the voice and filler lines, the keyword sorter, the story's content, the seeds, the test notes, the model's exported files in `model/`, and `numbers.json` |
| `web/public/` | The 3D assets (`3d/`), the reel, the filler and narration audio, the AI-generated sample photos |
| `model/` | The learning model in Python: the simulated history, features, LightGBM training, evaluation, the replay, the export; start at [`model/NOTES.md`](model/NOTES.md) |
| `blender/` | The scripts that build the 3D scenes and the route from OpenStreetMap data, and their notes ([`blender/NOTES.md`](blender/NOTES.md)) |
| `design/` | The look: tokens (`look.json`), a reference page, the options the founder chose between |
| `supabase/` | The schema of the one borrowed table |
| `scripts/` | The benchmark and seed scripts, the deck and video builders, the reel and screenshot scripts, the voice and fal tools (some need the builder's private kit) |
| `contract/` | The architecture rules and the routes, in words ([contract/README.md](contract/README.md)) |
| `docs/` | The documents, indexed in [docs/README.md](docs/README.md): `thinking-partner/` (the brief, decisions, the demo path), `briefs/`, `story/` (the story site's and the model's specification and log), `ops/`, `b10/`, `verify/` (the walks, [docs/verify/README.md](docs/verify/README.md)), `deck/` (the deck and the sources of this README and the form), `readme/` (this README's snapshots), `video/` |
| `project/` | The instructions and setup steps for the claude.ai project used as the thinking partner during the build |
| `.claude/` | The Claude Code setup for the build: the domain expert's agent (`agents/expert.md`); the builder's private kit is linked in here on the builder's machine and is not part of the repository |
| `CLAUDE.md` | The working rules of the build: roles, lanes, shipping, commands |

## How it was built

Indore Saathi was built from 26 to 30 November 2026 by one person with Claude Code. A coordinator session (Claude Opus 5.5) planned the work, wrote the contract and merged; builder agents (Opus 5.5 and Sonnet 5.5) each worked on one lane in their own git worktree and branch (API, UI, data, the 3D scenes, the model, words and media); a reviewer and a verifier agent checked the work before it merged and walked the demo path on the live site, and a scout looked up every external fact with its date and source. Every decision, with its date and source, is in [docs/thinking-partner/DECISIONS.md](docs/thinking-partner/DECISIONS.md); each run's brief is in [docs/briefs/](docs/briefs/). Claude Sonnet 5.5 also runs inside the product, as described above, and Claude Opus 5.5 wrote the model's stored decisions.

## Credits

- **Licence:** there is no open-source licence. All rights are reserved by the author; under the Build 2036 rules, participants keep ownership of their work.

- Map data and tiles: &copy; [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, under the ODbL, served by [OpenFreeMap](https://openfreemap.org/) and drawn with MapLibre.
- Files derived from OpenStreetMap data: `blender/data/osm_rajwada.json`, `blender/data/osm_bcc.json`, `blender/data/osm_corridor.json` and the outlines `blender/data/outline_rajwada.json`, `blender/data/outline_bcc.json` (extracts of building footprints and roads); `web/public/3d/rajwada.json`, `web/public/3d/bcc.json` and `web/public/3d/route.json` (the footprints and the 7.1 km route between the two places, from them); the 3D scenes built from them (`web/public/3d/rajwada.glb`, `bcc.glb`, `rajwada_circle.glb`); and many coordinates in `web/content/places.json`, which were looked up in OpenStreetMap through Nominatim. The place names and the places' radii are ours.
- Geocoding at run time: Nominatim, bounded to Indore, cached, within OpenStreetMap's usage policy.
- The AI models named above: Anthropic (Claude), ElevenLabs, LightGBM (MIT), and fal's image and 3D models for the AI-generated pictures and assets.
