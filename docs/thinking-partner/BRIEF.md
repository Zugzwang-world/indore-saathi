# BRIEF

<!-- The agreed concept. Changes here are decisions: log them in DECISIONS.md too. -->

## Concept

**Decided at office hours, 26 Nov 2026.**

Indore Saathi: one voice assistant for every citizen of Indore that turns what people say into a live, shared city map, closes the loop with the officials who act on it, and remembers, so the city plans the next event before it starts.

- Citizens talk to it by voice or text, in Hindi, English or Hinglish. Each report is understood, sorted (garbage, dark spot or safety, event, place, other), placed on the right spot and merged with reports about the same thing ("4 people reported this"), live on a map that citizens and officials share.
- Officials work from a dashboard: they ask ("what is urgent near the venue?"), assign and close a report with a photo, and everyone who reported it is told.
- The city remembers. Every report becomes anonymous knowledge with a place and a time. The memory replays the last event and posts, unasked, a plan for the next one, with every number counted from stored reports.
- A complaint bot is a commodity (Indore's city corporation launched one in July 2026). Saathi is the layer on top: the shared picture, the closed loop and the memory.

**By 30 Nov the whole product is live in the web app and judges can use it end to end**, through a guided judges' tour in the pattern of Tutor Nani's `/tour`: chapters that alternate between watching a step and doing it live, one sandbox per judge, and a card that shows how the AI works underneath. The citizen side is the Saathi chat, our own chat design with a familiar feel, which works the same way as WhatsApp. Real WhatsApp joins on Demo Day for a judge whose number is added by hand.

## Premises (agreed 26 Nov 2026)

1. A complaint bot alone is a commodity. We win on what happens after the message: the shared live map with merged pins, the officials' loop that tells the reporter, and the memory.
2. Judges try it in the browser; real WhatsApp appears in the video on the founder's phone. The whole demo works with WhatsApp switched off. On Demo Day a QR code opens the Saathi chat on judges' own phones.
3. The opening is a Hindi voice note becoming a pin that merges with others, live. The fly-over from Rajwada to the venue is a map camera move; raised 3D buildings are in, since Indore's tiles carry about 10,000 building outlines per tile (problem.md).
4. "The city remembers" is shown, not claimed: the replay is the last event's pins appearing in time order, then a plan for the next event that the assistant posts unasked and the official accepts in one tap. Every number in the plan is counted from stored reports in code; the AI only words it.
5. The AI scoring reads words: the brief, the deck and a README.md at the repo root state the problem, the fit with The Rise of New India, the architecture and the working proof in plain words (CHECKLIST 12), and the live link opens without a login.
6. Demo data is honest: live reports from the founder and invited people, seeded background reports labelled simulated, nothing personal on the map. Citizens' photos go only to officials, never to the public map.

## Approach (chosen 26 Nov 2026)

**C, with the founder's refinement: the whole loop, judge-operable on the live URL by 30 Nov; the Demo Day layer only if we reach the top 10.**

- By 30 Nov: the Saathi chat (voice and text), the assistant, the live shared map with merging, the officials' dashboard with assign and close-with-photo and the reporter told, the memory's replay and counted plan, and the judges' tour with its under-the-hood card. All AI parts complete and usable by judges.
- If time allows before 30 Nov: real WhatsApp on the founder's phone (Meta Cloud API test number) for the video.
- 5 to 14 Dec, only if top 10: WhatsApp for a judge (number added by hand), the QR code in the room, officials on WhatsApp, the 3D scenes of Rajwada and the venue if there is time.
- Why: the 30 Nov score reads the problem, the fit, the architecture and the working proof, and a judge-operable product proves all four for the least risk; the in-person wow is built only when it is needed.
- Not chosen: A (no judges' tour, no Demo Day plan) and B (the full 3D carry-in by 30 Nov: too much for four days shared with Innodata).

## Stack choices (office hours; versions and limits checked at /kit:scope)

- **AI:** Claude Sonnet 5.5 (`claude-sonnet-5-5`) for the whole assistant, the live voice loop included (founder, 26 Nov). Speech: ElevenLabs Scribe v3 to text, Eleven v4 for the voice. fal when an image or a model is needed.
- **Voice loop:** reuse Tutor Nani's (Scribe, Claude, ElevenLabs voice, filler phrases that cover the waits) for the Saathi chat. On WhatsApp, one short "got it, placing it on the map" message instead of fillers.
- **Map:** MapLibre on OpenFreeMap tiles (no key).
- **Store:** one table borrowed in the founder's existing tutor-grandma Supabase project; the key stays server-side, the browser polls our own `/api` every couple of seconds and never talks to Supabase; a daily keep-alive reads the table so the project is never idle for a week before 14 Dec.
- **Hosting:** Vercel Hobby (functions up to 300 s; 1M invocations a month).

## Event and rules

- **Event:** Build 2036 on Hack2skill, the official hackathon of the 11th TiE Global Summit 2026, Indore. Solo, hybrid and free; participants keep ownership. Team name: Indore 2036.
- **Challenge:** The Rise of New India (decided 26 Nov 2026): practical innovation for fast-growing regional hubs, starting with Indore and MP, across civic governance and clean urban infrastructure (paraphrased from the carry-in; the exact text waits on the founder's screenshot, since the page needs a login). It also speaks to Applied AI & Agentic Intelligence.
- **Deadline:** submissions close Mon 30 Nov 2026, 11:59 PM IST. Evaluation 30 Nov to 4 Dec; top 10 announced Sat 5 Dec; induction Mon 7 Dec; Demo Day in person Mon 14 Dec at the Brilliant Convention Centre; finale Tue 15 Dec.
- **Where and how:** the Hack2skill submission form (the dashboard needs a login). Fields: Challenge, Prototype Brief (1,024 characters), Tech stack (1,024 characters), GitHub repository link (must be public), Demo video link (length not stated), Deployed link (optional), Deck (PDF up to 5 MB, on the organizers' template).
- **Mandated template:** `Build 2036 _ Prototype Submission Deck Template.pptx`, now at `docs/deck/template.pptx`.
- Source: the carry-in's event rules (read 26 Nov 2026), RESEARCH.md section 8; the original stays in `inbox/`.

## Judging lens

No judging criteria are published. The form shows an "AI Evaluation Score", so scoring is likely AI-assisted: state the problem, the fit with the challenge, the architecture and the working proof in explicit words, in the brief, the tech stack field, the deck and the README. The top 10 then demo in person on 14 Dec.

## Hard constraints

- **Public repo:** the GitHub repository link must be public at submission (private until then: Decided 3, CHECKLIST 5).
- **Deck:** on the organizers' template, as a PDF of at most 5 MB.
- **Form fields:** Prototype Brief and Tech stack at most 1,024 characters each.
- **Team:** solo.
- **Originality, allowed tools and models, data rules:** none stated by the organizers. The idea's own rules (no personal data on the map, seeded reports labelled simulated) are design rules in RESEARCH.md section 6.

## Decided

| # | Date | Decision | Why | Source |
| --- | --- | --- | --- | --- |
| 1 | 26 Nov 2026 | Tempo: marathon (the Coordinator merges lane branches) | The founder chose it at kickoff, overriding the carry-in's sprint; four days to the deadline, Demo Day on 14 Dec | Founder, kickoff |
| 2 | 26 Nov 2026 | Modules: web-vercel, supabase, elevenlabs, fal, blender, video, deck-template | The live shared map needs Supabase, voice needs ElevenLabs, the 3D places need fal and Blender, the mandated template needs deck-template | Founder, kickoff; carry-in kit notes |
| 3 | 26 Nov 2026 | Repo private now, public before submission | The form requires a public repo; private until the work is ready | Founder, kickoff; CHECKLIST 5 |
| 4 | 26 Nov 2026 | Concept decided as above; premises 1 to 6 agreed | Office hours; the founder agreed all six with the thinking partner's additions | Founder, office hours |
| 5 | 26 Nov 2026 | Challenge: The Rise of New India | Indore, a fast-growing regional hub, civic governance | Founder, office hours |
| 6 | 26 Nov 2026 | Approach C refined: the whole loop live and judge-operable on the live URL by 30 Nov, with a guided judges' tour; the Demo Day layer only if top 10 | The AI score reads problem, fit, architecture and proof; the founder wants judges to use it end to end | Founder, office hours |
| 7 | 26 Nov 2026 | The judges' path is the Saathi chat in the browser, our own chat design with a familiar feel (no WhatsApp name or logo); real WhatsApp on Demo Day for a judge added by hand | Meta's free test number only reaches numbers added by hand; the Twilio sandbox bills and expires every three days | problem.md sources 1 to 4 |
| 8 | 26 Nov 2026 | Claude Sonnet 5.5 for the whole assistant; ElevenLabs Scribe v3 and Eleven v4; fal if needed | The founder's choice; voice is cheap | Founder, office hours |
| 9 | 26 Nov 2026 | The live map's store is one table in the tutor-grandma Supabase project, server-side key, the browser polls `/api`, a daily keep-alive | No new free Supabase project; nothing paused, deleted or paid | Founder and thinking partner, office hours |
| 10 | 26 Nov 2026 | Officials use a dashboard for 30 Nov; officials on WhatsApp move to the Demo Day layer | Everything judge-operable in the web app | Founder, office hours |
| 11 | 26 Nov 2026 | Scope mode: selective expand; 23 plan items in four phases; the 3D lane out until the Demo Day layer | Multi-day greenfield; everything judges need by 30 Nov | /kit:scope, founder |
| 12 | 26 Nov 2026 | Effort: low for the spoken reply, medium for understanding and placing, high for the memory's plan and officials' questions; `eleven_v4_turbo` live | Time to pin and time to first audio are the opening moment | Founder; DECISIONS 22 |
| 13 | 26 Nov 2026 | The architecture rules and the routes are the contract (`contract/README.md`, `web/shared/types.ts`) | Lanes build in parallel against one shape | Founder; DECISIONS 24 |
| 14 | 26 Nov 2026 | Plan as if nothing is built after 30 Nov | The Demo Day layer only if top 10 | Founder; DECISIONS 23 |
| 15 | 27 Nov 2026 | Look: A "Dusk over Indore" (tokens in design/look.json, reference design/look.html): the 3D opening's dusk carried into the app, amber only on live pins and the one primary action | The product and the opening shot feel like one thing; the live pin is the one bright object; warm white on violet passes projector contrast. The founder picked A on 27 Nov (13:10 IST) | /kit:shotgun, B6 J2 |
| 16 | 28 Nov 2026 | City Ops: the officials' side as agents in a chat. A chief agent posts the brief, the counted plan and lessons unasked; the official approves or edits by voice; department agents dispatch to field crews, whose Done-with-a-photo is checked by AI before a pin closes and the citizens get "Fixed". `/official` stays as the desktop control room; tour chapter 4 is City Ops; emergencies are officials-only with a fixed call-112 reply | "AI agents coordinate, people act, and the city's memory makes each decision better"; the officials' side becomes as conversational as the citizens' | Founder, refinement 1; docs/briefs/B7-city-ops-agents.md; DECISIONS 95 to 129 |
| 17 | 30 Nov 2026 | **WhatsApp is a future integration, and nothing about it shows on the website.** The one honest line, for the README and the deck: WhatsApp is the next channel; the adapter is built and a real message has reached the map; replies go live once Meta verifies the business. The adapter's code stays, the keys stay on Vercel, the webhook keeps delivering into `demo` | At 16:35 IST a real message reached Saathi and became a pin, but every reply failed with Meta's error 131031, "Business Account locked", because the business isn't verified (DECISIONS 202); a different phone number wouldn't help, the lock is on the account | Founder, 30 Nov 2026; docs/briefs/B10-core-freeze.md |
