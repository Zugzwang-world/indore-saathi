# Carry-in v2: Build 2036 (Indore), the decided idea

From the thinking partner (the "innodata hack" Claude Project), 26 Nov 2026. This file **supersedes `build2036-carry-in.md` (v1)**: use this one and ignore v1. The core idea below was decided with the founder; the open questions are in section 9.

## 1. The idea (decided)

**Mr. Indore** (working name; see open question 1): every citizen of Indore gets one AI assistant on WhatsApp.

- People talk to it by voice or text, in Hindi, English or Hinglish.
- Whatever they tell it appears live on a map of Indore, sorted by kind and placed on the right spot. Citizens and the city government see the same map.
- Officials have their own side of the same assistant, which they use to act and to reply to citizens.
- **The final hook: the city remembers.** Every conversation adds to a memory of the city that helps the government make better decisions over time. Indore can set the example for India.

**Problem, in one sentence.** Indian cities are putting complaint bots on WhatsApp, and Indore announced its own in July 2026. But each report goes into a private one-to-one channel: citizens cannot see what others reported or whether it was fixed, and officials get a pile of messages instead of a picture of the city. Nothing is learned from one event to the next.

**Our answer.** The city's WhatsApp conversations become shared, organised, visible and remembered.

## 2. Must: the product

1. **Citizens' assistant on WhatsApp.** It takes voice notes, text, photos and location pins, in Hindi, English and Hinglish. It understands the message, sorts it (garbage, dark spot or safety, event, place, other), places it on the map, and answers by voice or text.
2. **The live map.** Each message becomes a pin in real time, and reports about the same thing merge into one pin with a count ("5 people reported this"). Kinds of report work as filters, and citizens and officials see the same map.
3. **Officials' side.** The same assistant serves officials on WhatsApp and on a dashboard. An official can:
   - ask questions, such as "what is urgent near the venue?"
   - assign the work
   - close a report with a photo.

   The people who reported are notified ("fixed", or "a patrol is on the way").
4. **City memory.** Every report becomes anonymous knowledge with a place and a time, and the assistant uses it to recommend decisions. For example: "the last event here had 23 garbage reports after 10 pm near the food court, so plan four extra sweepers." The demo shows two events: at the first the city reacts, the second is planned ahead.
5. **The same assistant in the browser.** A phone on screen talks to the same assistant, so judges can try it without WhatsApp. It also keeps the demo safe if WhatsApp misbehaves.
6. **Voice guide.** At Rajwada, the assistant tells the monument's story by voice.

## 3. Should: the 3D layer (the hook, secondary to the product)

- **Two 3D places:**
  - **Rajwada:** the heritage stop, with the voice guide. Sarafa Bazaar, the night food street, is within walking distance and can appear in the background.
  - **Brilliant Convention Centre** (Vijay Nagar): the venue, with the TiE Global Summit as the example event. It is where people gather and post; the safety and garbage examples happen here.
- **A light explore mode:**
  - walking only
  - hail an auto and steer it for a short stretch, following a route on a mini-map
  - fast-travel for the long leg (Rajwada to the venue is roughly 8 to 10 km)
  - press Space to open the phone and talk.
- **The rest of the city** is the 2D map.
- **The hero character** is made with fal (image, then 3D model, then automatic rigging). Background people come from free CC0 character packs.
- **Crowds from reports:** the more people report a place, the more figures stand there.

## 4. Could: decide when building

- A top bar: weather, estimated air quality, headlines and a live report count.
- Crowd conversations routed through the assistant: opt-in only, no phone numbers shared, and the AI's first message is confirmed by the sender.
- A venue template that works for any event.
- More places.

## 5. Out

- Government APIs and data.
- Missions, money, weapons and jumping.
- Payments and bookings.
- A full 3D city or a free-roaming open world.
- Phone controls for the 3D game; phones get the map and the assistant.

## 6. Design rules (agreed)

- **The government acts first:** proactive recommendations, not only replies.
- **Wording:** say "the city learns from what people report", never "trained on people's chats". Memory is anonymous and aggregated, with no names or numbers on the map.
- **No direct WhatsApp between strangers:** everything goes through the assistant.
- **An AI check runs before anything goes public:** it blocks spam, abuse, faces and personal details.
- **The phone on screen has its own chat design,** not a copy of WhatsApp's screen. Real WhatsApp appears on a real phone in the video.
- **Demo data:** live messages from the founder and people he invites, plus seeded background reports labelled as simulated.
- **Build order:** Must first. The demo has to work even if Should and Could slip.

## 7. Demo sketch (refine at scope; the story serves the product)

1. Open on the map of Indore with live pins, and the 3D tour as the hook: an auto ride and the voice guide at Rajwada.
2. At the venue during the event:
   - A voice note in Hindi about overflowing bins becomes a pin, and three others merge with it.
   - "The road to the parking is dark and I'm leaving alone" becomes a safety pin.
3. The officials' side: the assistant alerts them, they assign the work and close it with a photo, and the people who reported are notified.
4. The final hook: a new event is posted at the venue, and the assistant recommends staffing before it starts, based on what it remembers.

## 8. Event rules (read 26 Nov 2026; dashboard needs a login)

- **Event:** Build 2036 on Hack2skill, the official hackathon of the 11th TiE Global Summit 2026, Indore. Solo, hybrid and free; participants keep ownership. Team name: Indore 2036.
- **Dates (IST):**

| What | When |
| --- | --- |
| Submissions | Close Mon 30 Nov 2026, 11:59 PM |
| Evaluation | 30 Nov to 4 Dec |
| Top 10 announced | Sat 5 Dec |
| Induction | Mon 7 Dec |
| Demo Day, in person | Mon 14 Dec, Brilliant Convention Centre |
| Finale | Tue 15 Dec |

- **Submission form:**

| Field | Required | Limit |
| --- | --- | --- |
| Challenge | yes | One of six |
| Prototype Brief | yes | 1,024 characters |
| Tech stack | yes | 1,024 characters |
| GitHub repository link | yes | Must be public |
| Demo video link | yes | Length not stated |
| Deployed link | no | |
| Deck | yes | PDF up to 5 MB, on the organizers' template |

- **Template:** `Build 2036 _ Prototype Submission Deck Template.pptx`, in `~/Downloads`.
- **Scoring:** the form shows an "AI Evaluation Score", so scoring is likely AI-assisted. Write the problem, the fit with the challenge, the architecture and the working proof in explicit words. No judging criteria are published.
- **Challenge to file under (recommended):** The Rise of New India: practical innovation for fast-growing regional hubs, starting with Indore and MP, across civic governance and clean urban infrastructure (paraphrased). The work also speaks to Applied AI & Agentic Intelligence.

## 9. Open questions (for OPEN.md)

| # | Question | Options | Recommendation |
| --- | --- | --- | --- |
| 1 | Assistant name | Mr. Indore, a gender-neutral name (for example Indore Saathi or Apna Indore) | Gender-neutral, because a woman reporting an unsafe road is a core story. The founder decides |
| 2 | WhatsApp route | Meta Cloud API test number, Twilio sandbox, either one plus the browser phone | Verify current limits at office hours; build the browser phone in every case |
| 3 | Officials' channel | WhatsApp and dashboard, dashboard only | Both |
| 4 | Where the 3D tour starts | Railway station, near Rajwada | A short drive from Rajwada, then fast-travel to the venue |
| 5 | Tempo | Sprint, marathon | Sprint: Innodata's final phase runs in the same days |
| 6 | Repo visibility | Public now, private then public before submission | Private now, public before submission (add a CHECKLIST row) |
| 7 | Challenge | Rise of New India, Applied AI, Climate | The Rise of New India |

## 10. Prior art (for problem.md; verified 26 Nov 2026 unless marked)

| Thing | What it does | What it lacks that we show | Source |
| --- | --- | --- | --- |
| Indore Municipal Corporation WhatsApp chatbot (announced Jul 2026) | Complaints by WhatsApp | No shared map, no memory, no crowd view | patrika.com, 27 Jul 2026 |
| Mana Mitra, Andhra Pradesh | 1,126 services on WhatsApp across 35 departments, moving to conversational agentic AI | It delivers services; it has no shared city picture and no learning across events | deccanchronicle.com; letsdatascience.com |
| CCRS 2.0, Ahmedabad (Mar 2026) | AI voice agent for complaints, groups duplicates, analyses photos, curbs premature closures | A back-office complaint system, with no public map and no proactive planning | english.gujaratsamachar.com |
| Hello A Ward, Mumbai (Oct 2026) | AI WhatsApp assistant for civic complaints | Same as above | freepressjournal.in |
| Boti, Buenos Aires | City WhatsApp assistant since 2019, generative AI since 2024 | No shared map or memory | buenosaires.gob.ar; aws.amazon.com |
| Diia.AI (Ukraine), TAMM (Abu Dhabi) | National AI agents that deliver services proactively | They serve individuals; they don't turn the crowd into intelligence | oecd.ai; mediaoffice.abudhabi |
| Talk to the City | Open-source tool that clusters many citizens' views | Not live, not placed on a map, not on WhatsApp | ai.objectives.institute; moda.gov.tw |
| FixMyStreet, Ushahidi | Public maps of citizen reports | Not AI-native: no voice, no WhatsApp, no memory | github.com |
| Namma Benglooru | Open-world game set in Bengaluru, streets from OpenStreetMap | A game with no civic purpose | benglooru.com; theweek.in |

Crowding evidence: about 4,800 GitHub repos updated since June 2025 match "civic issue reporting", and Smart India Hackathon 2025 set the problem SIH25031. A complaint bot alone is a commodity; the shared map, the officials' loop and the city memory are not.

## 11. Feasibility notes (for problem.md; verify where marked)

| Piece | Option | Note |
| --- | --- | --- |
| WhatsApp | Meta Cloud API test number or Twilio sandbox | Limits on test recipients and on messages sent outside the 24-hour reply window: verify |
| Voice | ElevenLabs speech-to-text and text-to-speech (key already in the kit) | Hindi accuracy: verify |
| Live map | Supabase realtime with MapLibre or deck.gl | The supabase module smoke test runs at kickoff |
| 3D | three.js in the browser; Blender for the two places with baked lighting; fal image-to-3D | Google's photorealistic 3D tiles do not cover India |
| Hero character | fal Meshy rigging | Auto-rigs any humanoid GLB; $0.20 a request; basic walk and run included |
| Background people | Quaternius Universal Animation Library | CC0, 120+ animations |
| Air quality (Could) | Open-Meteo | Free, no key; modelled (CAMS), so label it estimated |
| Distance | Rajwada to the venue | About 8 to 10 km by listings, so fast-travel the long leg |

## 12. Risks

| Risk | Why it could bite | Cheap way to handle it |
| --- | --- | --- |
| WhatsApp setup or limits | The live demo depends on it | The browser phone talks to the same assistant |
| Hindi voice accuracy | The core use is voice | Test early on real voice notes; let users correct the transcript in chat |
| Moderation | A public map attracts abuse | An AI check before publishing; invited users for the demo |
| Scope | The 3D layer can eat the build | Must first; the 3D stays secondary |
| Two hackathons at once | The founder's time is shared with Innodata | Sprint tempo; reduce mode in `/kit:scope` |
| Submission limits | PDF of at most 5 MB; fields of 1,024 characters | KIT-02's submission helpers, or the same checks in the repo |

## 13. Kit notes for kickoff

- **Idea name and repo:** per open question 1, for example `mr-indore`.
- **One-line concept:** one WhatsApp assistant for every citizen of Indore that turns what people say into a live, shared city map, and a memory that helps the government decide better.
- **Tempo:** sprint.
- **Modules:**
  - web-vercel
  - supabase, for the live shared map
  - elevenlabs, for voice
  - fal, for the 3D models and rigging
  - blender, for the two places
  - video
  - deck-template, because the organizers' template is mandated
- **Visibility:** private now, public before submission.
- **Expert's domain:** conversational voice agents on WhatsApp feeding a real-time civic map.
- **Keys** already in the keys file: ANTHROPIC_API_KEY, HF_TOKEN, FAL_KEY and ElevenLabs.
- **Innodata** stays untouched and runs in parallel (submission 6 Dec).

## 14. Swachh Survekshan 2025-26 and the closing's source line (B13, C22; read 9 Dec 2026)

A scout (Opus 5.5 xhigh) read for brief B13 on 9 Dec 2026. pib.gov.in returned 403 to every automated fetch (eight URL forms), so the two PIB releases were read through the search index's excerpts and two pages that cite them; PIB's own 2024-25 list was read directly.

- **PIB PRID 2336057** ("Swachh Survekshan 2025-26 Results Announcement"; the 13 Nov 2026 date is unverified on the page): the top three Swachh Shehar Jodi pairs are Ahmedabad and Sanand, Indore and Depalpur (second; "Swachh Shehar Jodi Rank 2: Indore (Million Plus Population Category) and Depalpur", excerpt), Tirupati and Kuppam. Pairs are scored on the mentor city (an SS 2024-25 awardee) and its mentee together. Corroborated by DD India (12 Nov 2026, credited to PIB) and Drishti IAS ("Indore (Mentor)–Depalpur (Mentee)").
- **PIB PRID 2335207** (the 2025-26 awards, Vigyan Bhawan, 11 Nov 2026; the date unverified on the page): GVMC Visakhapatnam, Jabalpur and Lucknow are the top three Swachh Shehar in the million-plus category; Navi Mumbai first in the Super Swachh League, ahead of Surat and Vijayawada (per Drishti). No excerpt gives Indore a 2025-26 rank other than the pair with Depalpur, or mentions its earlier years at the top.
- **PIB's 2024-25 list** (static.pib.gov.in, "Final Sequence of Awards", read directly): Indore is entry 1 under the Super Swachh League, more than 10 lakh. "India's cleanest city eight years in a row" is the press's wording; PIB's text read here does not say it.
- **Call (the B13 lead):** the closing's source line reads "Swachh Survekshan 2024-25: Indore in the Super Swachh League. 2025-26: a mentor city, with Depalpur (Swachh Shehar Jodi). Source: MoHUA, PIB." The hook ("Indore showed India how to be clean. Now it can show India's cities how to listen.") claims no rank and stays. One look at both PIB pages in a browser would close the unverified dates. Sources: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2336057, https://www.pib.gov.in/PressReleasePage.aspx?PRID=2335207, https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/jul/doc2025717588801.pdf, https://ddindia.co.in/2026/11/president-droupadi-murmu-honours-indias-cleanest-cities-at-swachh-survekshan-awards-2025-26/, https://www.drishtiias.com/daily-updates/daily-news-analysis/swachh-survekshan-awards-2025-26-1.

## 15. B14, the loop round 2: tools and facts checked (9 to 10 Dec 2026)

- **gsap 3.15.1 and @gsap/react 2.1.2** (npm, read 9 Dec 2026 at 23:12 IST): the versions the brief names; gsap's licence on npm reads "Standard 'no charge' license" (every plugin, MorphSVG, DrawSVG and MotionPath included, ships in the public package). KIT's bridge drives a paused gsap timeline from the stage's `t`; filmed at 20 times in four orders it was byte-equal, on two conditions: a backward seek replays forwards from 0, and Chromium runs with `--disable-partial-raster` (without it up to about 100 edge pixels differ between identical DOMs).
- **IMC's "Our Achievements" page** (read on the rendered page with Playwright, 9 Dec 2026; plain curl gets an empty shell) says "It has been Ranked as India's Cleanest City SEVEN Years in a row." C41's fact `cleanest` in web/content/story/facts.json now reads "Ranked India's cleanest city seven years in a row", with that page as its source (DECISIONS 254's note is closed).
- **fal's ledger** (`scripts/fal_call.py ledger`, 9 Dec 2026 at 23:17): 13.835 USD spent against a cap of 13.84. B14 allowed 5 USD in all with earlier spend counted, so it ran with no fal: every picture is drawn in code.
- **Headless Chromium draws on the CPU by default.** Playwright's headless Chromium on the M4 reports "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device ...))": software raster and compositing. Frame-cost numbers from it are not the browser's on the Mac. `capture.mjs perf --gpu` (ENGINE, 00:55 on 10 Dec) adds `--use-angle=metal --enable-gpu-rasterization --ignore-gpu-blocklist` and composites on Metal. A correction inside the run: lists 3 and 4's "GPU" numbers had been software (the flag's patch never ran); on Metal the speck grain costs the moving steps nothing measurable (1.1: frames over 33 ms 15 against 17, and 36 against 16; 6.1: 5 against 5, and 17 against 15), so the grain is back on every screen.
- **A full-page screenshot drops layered tiles far down the page.** Filming the 6638 px storyboard in one full-page shot, Chromium left out some of the about 88 composited layers (the grain and edge on their own layers in each of 44 tiles), so two tiles showed blank or without their band. The board's tiles now paint the grain and edge flat. Any long contact page filmed in one shot should avoid per-tile composited layers.
- **React's development build is two to three times slower per frame than the production build** (KIT, 03:22 on 10 Dec). The dev page runs under `vite dev` inside `<StrictMode>`. On 6.1, about 10 of 21 ms per frame was React's dev-only code, and the loop's own files took about 1 ms. Measured back to back on the same page: 6.1 went from 17.5 ms median and 82 ms worst on the dev build to 5.9 ms and 12.7 ms on the production build. M8's frame budget was moved to a production build of the dev page (`vite build` plus `vite preview`), since that is what ships. On a busy Mac (load 9 to 14), the same build measured a minute apart differed by up to 40%, so only back-to-back runs were compared.
- **SVG filters, not blend modes or bloom, set the frame cost in crowds.** Removing one thing at a time (KIT's `ablate.mjs`), turning filters off took 6.3 from 22 of 600 frames over 33 ms to 0. Turning the bloom off left the worst frame unchanged. One rim filter per person is the cost, so people under about 100 px get no rim (S4: 6.3 then measured 0 of 600). Setting `opacity` on a filtered group moved its filtered edges by up to 59 levels; `fill-opacity` does not.
- **Two lessons about stale inputs.** A glob that picked the newest-looking sheet once fed a 01:07 sheet to round 4's beat 6 critics; their scores were thrown out. A gate dry run on a Vercel preview older than the latest merges reported fails that had already been fixed. Every sitting and dry run since names its film times and its commit.
- **The three festivals' own days** (checked on the web 10 Dec 2026 at about 04:05 IST: news24online, ibtimes and goodreturns for Diwali; model/NOTES.md's table agrees). The days are Ganesh Chaturthi 14 Sep 2026, Navratri 11 Oct 2026 and Diwali 8 Nov 2026. 3.1 had labelled Diwali "2 Nov", which is the first day of the simulator's festival window (the shopping nights). figs.py now writes each festival's own `day` next to its window, and it stops if a day falls outside its window.

## B18, the final polish (13 to 14 Dec 2026)

- **The rate** (C107; read 13 Dec 2026 by the brief and FIGS): MSEI's archive of RBI reference rates shows 11 Dec 2026 at 92.7024 (10 Dec 92.7148; none on 12 or 13 Dec, a weekend). The stage's figure is 92.70 "(13 Dec)", the rate in force that day; the source is in `docs/deck/cost_inputs.json`, never on screen. Other readings the same day: 92.31 (a mid-market converter), 92.45 (Friday's interbank close, provisional).
- **The balances** (COST, 13 Dec 22:44 IST): fal's account billing API (`GET https://api.fal.ai/v1/account/billing?expand=credits`) answers 403 to the repo's key (it needs an admin-scoped key); Anthropic has no balance endpoint for an API key (the Admin API needs an admin key). Both are read by hand on the dashboards: Anthropic https://platform.claude.com/settings/billing (Billing page; Admin or Billing role) and fal https://fal.ai/dashboard/billing.
- **The keys** (COST, 13 Dec 22:42, `vercel env list`, CLI 66.6.0, names only): every key the brief names is set on Production and Preview.
- **Voice prices in the ledger** (`PRICES` in `web/server/spend.ts`, read 13 Dec): Scribe through fal 0.48 USD an hour (0.20 on 27 Nov) and Eleven v4 Turbo 0.04 USD per 1,000 characters. Measured on 30 notes: 0.014267 USD a voice query (₹1.32 at 92.7024), Claude 0.00975, hears 0.000707, speaks 0.00381; median voice note to pin 3,292 ms. The measured "speaks" is 0.00071 USD above the characters spoken: when the written-ahead reply is late, both reply lines race and both are voiced and charged (`turn.ts`).
- **The advisor** (code.claude.com/docs/en/advisor, read by the brief 13 Dec; checked in use 13 to 14 Dec): `/advisor fable` set Fable 5.2 as the lead session's advisor and it answered five times; agents inherit it (the reviewer reported two advisor timeouts during its max read and went on alone). It is experimental; no session or agent ran on Fable itself.
- **Vercel previews behind protection** (used all run): `vercel env run -e preview -- <command>` from a folder linked to the project (the main checkout's root holds `.vercel/project.json`; in `web/` the CLI says "not_linked") puts `VERCEL_OIDC_TOKEN` in the child's environment; sent as the `x-vercel-trusted-oidc-idp-token` header, it reaches `*.vercel.app` previews.
- **A cold function on the voice path** (13 Dec 23:59, STAGE's live walk on a fresh preview): the first voice note took about 18.7 s to its pin (later ones 4 to 6 s), enough to bring the 12 s stall line. The presenter's live check before going on warms it.
