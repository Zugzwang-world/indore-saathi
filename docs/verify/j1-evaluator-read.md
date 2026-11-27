# J1: the AI evaluator's read

Built from brief B6 (`docs/briefs/B6-polish-round.md`), job J1, the read. Read on 27 Nov 2026 at main `6399ac8`.

What was read, and only this, as a judge or an automated scorer gets it:

- `README.md` (raw Markdown, including its HTML comments, since an automated reader sees them)
- `docs/submission.md`: the Prototype Brief (1,002 of 1,024 characters) and the Tech stack (969 of 1,024)
- `out/deck/deck.pdf` (built 27 Nov 03:43, 14 slides, 3.8 MB): the text, and every slide as an image
- `docs/video/script.md` and `docs/video/captions.srt`

Not opened: `web/`, `scripts/`, `docs/thinking-partner/`. Numbers were not checked against `numbers.json`; a number is flagged only where it is inconsistent or unexplained.

## The rubric

Each criterion is scored 1 to 10 per artefact:

- **9 to 10:** said in plain words near the top, specific, with evidence a judge can check. Nothing to infer.
- **7 to 8:** said clearly, with a small gap, or said but buried.
- **5 to 6:** present but vague, hedged, or the reader has to piece it together.
- **3 to 4:** only implied.
- **1 to 2:** absent.

**Part A: the four things the organisers' score must find in plain words.**

- A1, the problem.
- A2, the fit with The Rise of New India.
- A3, the architecture.
- A4, the working proof: live link, numbers, and what a judge can try.

**Part B: the usual hackathon criteria.**

- B1, impact.
- B2, innovation.
- B3, feasibility and scale (cost, rollout).
- B4, technical depth.
- B5, user experience.
- B6, Indore and Indian relevance.

## Scores

| Criterion | README | Form | Deck | Video |
| --- | --- | --- | --- | --- |
| A1 Problem | 8 | 8 | 6 | 6 |
| A2 Fit with The Rise of New India | 7 | 7 | 3 | 3 |
| A3 Architecture | 9 | 8 | 8 | 6 |
| A4 Working proof | 9 | 6 | 6 | 7 |
| B1 Impact | 6 | 5 | 5 | 5 |
| B2 Innovation | 7 | 6 | 7 | 7 |
| B3 Feasibility and scale | 7 | 4 | 7 | 3 |
| B4 Technical depth | 9 | 8 | 8 | 6 |
| B5 User experience | 7 | 6 | 6 | 8 |
| B6 Indore and Indian relevance | 8 | 7 | 6 | 5 |
| **Mean** | **7.7** | **6.5** | **6.2** | **5.6** |

### Why each artefact scored as it did

**README (7.7).** This is the strongest artefact. The problem is stated in the first bullets, with Indore's July 2026 WhatsApp bot sourced and a dated competitor table. The architecture has a sentence, two diagrams, a model table, the seven code-versus-AI rules and the merge table. The working proof has live links, a "what a judge can try" table, a benchmark with an honest caveat, a cost derivation with its assumption marked, and screenshots of production.

It loses points in five places:

- The challenge wording is hedged three times ("in our paraphrase ... still to confirm").
- The impact is qualitative: nothing sizes the problem in Indore.
- No rollout or integration path is given.
- The percentages have no denominators.
- A leftover HTML comment says the README was "written ahead of the build".

**Form (6.5).** The Prototype Brief carries the problem and the fit cleanly, and the Tech stack is a tight, accurate architecture. The weak part is the working proof: it says "live at /tour" with no host, so a reader of the brief alone cannot open it. Neither field has the cost or any rollout, so feasibility scores low. The Demo video field is still `{{VIDEO_URL}}`.

**Deck (6.2).** The process flow, architecture, cost and benchmark slides are good, and the screenshots are real.

The deck loses points in four places:

- No slide names The Rise of New India or Madhya Pradesh, so an evaluator reading the deck alone finds no fit at all (A2 = 3).
- The "Brief about the Prototype" slide opens with the solution and never states the problem; the problem is only the cover's one line and a bullet inside Opportunity.
- Two unfilled placeholders are on the slides: `{{TEAM_LEADER}}` on the cover and `{{VIDEO_URL}}` on slide 13.
- The future slide is about Demo Day logistics, not a rollout.

**Video (5.6).** It shows the loop well (B5 = 8): a Hindi voice note, the merge, the official closing the pin, Fixed in the chat, and the memory. But the narration never says "Indore" except in the product name. It never names the challenge, and its problem line is about "Indian cities" in general. It also says nothing on cost or rollout. One line contradicts the core idea ("Each pin on this map is a report"). The WhatsApp camera shot is still marked PENDING.

## The ten weakest sentences or slides, with a fix for each

Ranked by how much each costs the score.

**1. Deck, slide 1 and slide 13; `docs/submission.md` line 36: unfilled placeholders.**
> "Team Leader Name : {{TEAM_LEADER}}" (slide 1) and "Demo video {{VIDEO_URL}}" (slide 13)

An automated reader sees an unfinished template on the cover.

- Fix: put the founder's name into `facts.json` as TEAM_LEADER now.
- Until the video is uploaded, keep the deck PDF from shipping with braces: `build_deck.py` or `check_form.py` should fail while any `{{` remains in the deck text or the form.
- Until the upload, slide 13 can read "Demo video: link in the submission form", and the final export carries the real link.

**2. Deck, slide 2 (Brief about the Prototype), first sentence.**
> "Indore Saathi is one voice assistant for every citizen of Indore."

The slide never says the problem or the challenge, and the deck has no other place that does.

- Rewrite: open slide 2 with two short lines before the existing text.
  - "Problem: Indore's city corporation announced a WhatsApp complaints bot in July 2026, but every report sits in a private chat. Citizens cannot see the city, officials get a pile of messages, and nothing carries over to the next event."
  - "Challenge: The Rise of New India: practical innovation for fast-growing regional hubs, starting with Indore and Madhya Pradesh. Indore Saathi turns those reports into one live map that officials act on and the city learns from."
- Then keep "Indore Saathi is a voice assistant for Indore...".

**3. README, lines 10 and 44 (and the honest note on line 240).**
> "The challenge, in our paraphrase of the organisers' text (the exact wording is still to confirm), is: Practical innovation for fast-growing regional hubs, starting with Indore and Madhya Pradesh, across civic governance and clean urban infrastructure."

The hedge reads as unfinished work, it is repeated three times, and the form states the same text without a hedge.

- Fix: confirm the wording (the founder's screenshot) and quote it. If it is not confirmed, drop the hedge everywhere and write "The Rise of New India asks for practical innovation for fast-growing regional hubs, starting with Indore and Madhya Pradesh, across civic governance and urban infrastructure."
- Also check the word "clean": the challenge text given for this read says "civic governance and urban infrastructure". Use the portal's words exactly.

**4. Video, `script.md` line 17; `captions.srt` cue 1.**
> "Indian cities take complaints in private chats, so nobody sees the whole city."

The opening is generic. The video never says Indore's problem or the challenge.

- Rewrite (36 words, about 14 s at 150 words a minute, fits O1's 15 s): "Indian cities, Indore too, are moving complaints to WhatsApp, where each one sits in a private chat. Built for The Rise of New India, Indore Saathi puts every report on one live map everyone can see."

**5. README, lines 1 to 4: the HTML comment at the top of the generated file.**
> "Written ahead of the build in phase 1 from BRIEF.md, DEMO.md and contract/README.md: at phase 4, check every line against the live URL and fix what the build does not show."

GitHub hides it, but an automated scorer reads raw Markdown. It tells the scorer that the claims were written before the build and may be unchecked. It also tells a reader to "edit this", which would be overwritten.

- Fix: make `fill.py` strip template comments from `README.md` (keep them in `readme.md.tpl` only).
- If a note must stay, use: "Generated from docs/deck/readme.md.tpl; every number is read from web/content/numbers.json."

**6. `docs/submission.md` line 19, Prototype Brief.**
> "Working proof: live at /tour, no login (chat, map, officials, memory)."

A reader of the brief alone has no host to open, and the brief carries no cost.

- Rewrite: "Working proof: live, no login: indore-saathi.vercel.app/tour (chat, map, officials, memory)."
- Add the cost to the numbers sentence: "..., 4.1 s to first audio, 0.0132 USD a report."
- To stay within 1,024 characters, shorten the Fit line: "The Rise of New India asks for practical innovation for fast-growing regional hubs, starting with Indore and Madhya Pradesh. Indore Saathi is a voice assistant for Indore: ..."
- With today's numbers, the whole brief rewritten this way is 1,021 characters; `check_form.py` decides.
- In the Tech stack (55 characters free), add "Measured cost: 0.0132 USD a report." (now 1,005).

**7. README line 175, deck slide 11, the form line 19: the accuracy rows with no denominator.**
> "| Reports sorted into the right kind | 96 percent |"

96 percent of 30 notes is not a whole number of notes. 29 of 30 rounds to 97, and 28 of 30 to 93. So the denominator must be something other than 30, and nothing says what it is. The three 100 percent rows have the same gap, and on a small set written by the builder they look too clean without counts.

- Fix: print the fraction next to every percentage, from `numbers.json`. For example: "96 percent (N of M reports; the other notes were questions or not publishable)", and the same for placed, merged and publish-or-hold.
- If `numbers.json` has no count keys, that is a contract change for the Coordinator: the benchmark writes them and the templates read them.

**8. Deck slide 12, Future development.**
> "Demo Day on 14 Dec, only if we reach the top 10: WhatsApp for a judge's own number, a QR code in the room, officials on WhatsApp, 3D scenes of Rajwada and the venue."

This is a hackathon plan, not a product rollout. No artefact says how Saathi would reach a real city or how it plugs into the city's own complaint system, which is the first question a civic-governance judge asks.

- Rewrite as a planned rollout, marked "planned, not built":
  1. "One event: run it at a summit-sized event at the Brilliant Convention Centre with the city's sanitation team."
  2. "One ward: take reports from the city corporation's WhatsApp bot through the same adapter, and send closed pins back to the city's existing grievance system."
  3. "The whole city, then other Madhya Pradesh cities, from a template of places and venues."
- Add a short "Rollout" paragraph with the same three steps to the README, under Fit or after the cost.

**9. Video, `script.md` line 25; `captions.srt` cue 3.**
> "Each pin on this map is a report."

This contradicts the core idea, one pin per problem with a count, which the next scene explains.

- Rewrite: "Each pin is a problem people reported; the number on it counts them. The hollow ones are simulated, and the map says so."

**10. README line 11, the architecture sentence.**
> "One assistant core takes each turn, a voice note or text, through fixed steps, where Claude Sonnet 5.5 and ElevenLabs do the AI steps (hear, sort, word the reply, speak) and plain code does everything that must be exact (scrub, place, merge, count), with the browser chat and WhatsApp as thin adapters in front, one Supabase table behind, and Vercel Functions in Mumbai running it (the full diagram is below)."

At about 70 words it is the longest sentence in the README, and it sits in the four-bullet summary a scorer reads first.

- Rewrite as three sentences: "One assistant core handles every turn, voice or text. Claude Sonnet 5.5 and ElevenLabs do the AI steps (hear, sort, word the reply, speak); plain code does everything that must be exact (scrub, place, merge, count). The browser chat and WhatsApp are thin adapters in front, one Supabase table sits behind, and Vercel Functions in Mumbai run it."
- The bold lead "Architecture, in one sentence." then becomes "Architecture."

## Further fixes, smaller

- **Video, cue 7:** "Within seconds the reply comes back by voice and the pin lands on the map." The README says the pin comes first (2.6 s) and the voice after (4.1 s). Rewrite: "Within seconds the pin lands on the map, and a spoken reply follows."
- **README line 234:** "The Supabase free plan allows two projects and the builder's account already runs three, so the live map keeps its data in one table (`shared_state`) in an existing project." Running three projects on a two-project plan puzzles a reader, and it makes the store sound fragile. Rewrite: "To stay on the free plan, the live data sits in one table (`shared_state`) of an existing Supabase project, with the key on the server and a daily keep-alive. A city rollout would get its own project."
- **README line 118:** "which is why moving them there made both the time to pin and the time to first audio shorter." This claims an improvement but gives no before figure. Either print the before and after from `numbers.json`, or write "so the functions and the store sit in the same region and each round trip stays short."
- **README line 54:** "The same work also speaks to the Applied AI and Agentic Intelligence challenge". Naming a second challenge weakens the fit with the chosen one. Keep the fact (Claude calls tools over the stored reports, and the calls are shown) under the architecture, and drop the second challenge's name.
- **Form line 26:** "Hosting: React, Vite, TypeScript and Vercel Functions in Mumbai." React is not hosting. Rewrite: "App: React, Vite, TypeScript. Hosting: Vercel Functions in Mumbai."
- **Deck slide 1:** "Problem Statement : Private complaint chats give the city no shared picture". Rewrite: "Indore's complaints sit in private chats: no shared map, no closed loop, no memory".
- **Deck slide 7:** the column header "What people see" sits over "Store: one Supabase table...". People do not see the store. Move the store under the core, or rename the column "Store and screens".
- **Deck slide 7, Scrub box:** "phone numbers, emails removed". The README and slide 4 also list long digit runs. Use the same list everywhere.
- **Deck slide 10:** the six snapshots are too small to read in the PDF. Use four larger shots, each with a caption that makes a claim, such as "Four reports, one pin, count 4".
- **Deck slide 6:** the map screenshot reads "36 pins from 62 reports, 29 still open", but the README and slide 11 say 126 seeded city reports. Caption it "(demo room)", or retake it in the city room.
- **Deck slide 11:** the honest note covers the synthetic voices but not that the set is small and written by the builder, which the README says (line 233). Add it, and add the hard-set line once J3 lands.
- **README line 124:** "and it is in the same room". "Room" is not defined until line 149. Add "(each sandbox is its own room)".
- **README line 235:** "In the demo video, WhatsApp runs on the builder's phone." This is true only once the D1 clip is filmed; the script still marks it PENDING. Make the line conditional, or film D1 before the README ships.
- **Deck slide 9:** the last bullet is styled differently from the others (grey, no bold lead). Give it a lead: "**Not a quote:** this is the prototype's running cost scaled by an assumed volume."

## What a judge would find unclear, unproven, inconsistent or over-claimed

### Inconsistent between artefacts

1. **The challenge.** The README and the form name The Rise of New India. The deck and the video never do.
2. **The challenge wording.** It is hedged as a paraphrase in the README (lines 10, 44, 240) but stated as fact in the form (line 17). The word "clean" in "clean urban infrastructure" may not be in the organisers' text.
3. **The order of pin and voice.** In the video, the voice comes first, then the pin (cue 7). In the README, the pin comes first, then the voice (line 105, and the timings).
4. **Meta's free tier.** README line 51 says "eligible government accounts"; deck slide 9 says "eligible government and non-profit accounts".
5. **The scrub list.** The deck architecture omits "long digit runs"; the README and deck slide 4 include them.
6. **The map's report count.** The screenshot shows 62 reports; the text says 126 seeded city reports. They are different rooms, but no caption says so.
7. **WhatsApp in the video.** The README says the video shows WhatsApp on the builder's phone; the script marks that shot PENDING.
8. **The caveats.** The README says the benchmark is small and written by the builder; the deck and the form do not.
9. **The entry link.** The form brief gives "/tour" with no host, the deck gives the root with "at /tour", and the video's end card gives the root only. Point all of them at `indore-saathi.vercel.app/tour`.

### Unclear or unproven

1. **What the percentages are out of.** See fix 7.
2. **Hindi accuracy.** 12 of the 30 notes are in Hindi, but no artefact gives the result per language. A judge will ask how Hindi did on its own. If `numbers.json` has a per-language split, show it; if not, say the set is too small to split.
3. **What the clock measures.** Time to pin runs "from the request's arrival". That leaves out the upload from a phone on a mobile network, and the WhatsApp path is not measured at all. Say so in one line.
4. **The 100,000 reports a month.** It is marked as an assumption, which is right, but nothing says why that figure. One clause on the basis, or a range, would help.
5. **The memory's rule.** The screenshot on slides 6 and 10 shows "Rule: 1 sweeper per 6 reports, rounded up", but no text says where the rule comes from or who sets it. Say that the city sets the staffing rules and the code applies them, if that is true.
6. **Whether the memory works.** It is shown only on a simulated past event. That is labelled, but nothing shows that the plan is better than what an official would do. Being honest about it is enough; do not claim an outcome.
7. **How it joins the city's systems.** No artefact says whether Saathi replaces the corporation's WhatsApp bot or sits on top of it, or how closed pins reach the city's existing grievance system. This is the biggest open question for feasibility. See fix 8.
8. **How the problem is sized.** No sourced figure on Indore: population, complaint volume, or events a year. Impact is asserted, not sized. Have the scout find one or two dated, sourced figures and put one line in the README and on deck slide 2.
   - For Madhya Pradesh, Ujjain's Simhastha (expected in 2028) is an obvious "next event" for the memory. Verify the date and the scale with the scout before using it.
9. **Privacy.** The scrub and "photos to officials only" are stated. India's data protection law (the DPDP Act, 2023) is not mentioned, and nothing says where a WhatsApp reporter's number is kept so that the Fixed notice can reach them. One honest line would close the question.
10. **The WhatsApp reply window (unverified, check with the expert).** A Fixed notice sent more than 24 hours after a report falls outside WhatsApp's customer service window. It would then need an approved template message, which Meta may price separately from free service messages. The cost lines do not say whether this is counted.
11. **Officials have no logins.** In the demo, anyone can assign and close a pin. Deck slide 12 lists logins as planned. Say in the README that closing is open only for the demo.

### Over-claimed

1. **"One voice assistant for every citizen of Indore"** (README line 7, form line 17, deck slide 2). Today WhatsApp runs on a test number for hand-added phones, and the interface is in English only. Write "a voice assistant any citizen of Indore can talk to, in Hindi, English or Hinglish" in the body text, and keep the bold line only as the vision.
2. **"Auditable"** (deck slide 3, USP). Every turn has a trace, but there is no record of who assigned or closed a pin, since there are no logins. Write "Traceable: every report keeps a trace of each step's model, effort and time."
3. **"Within seconds"** (video cue 7) is fine as wording. Keep any figure tied to the measured medians, never "instantly".

## What is already strong (do not lose it in the fixes)

- **The competitor table** (README lines 30 to 38), with sources and dates. The plain admission that a complaint bot is a commodity is persuasive.
- **The code-versus-AI rules** and the merge table. This is the clearest technical-depth signal in all four artefacts.
- **The benchmark caveat** (synthetic voices, same vendor) is in all four artefacts, and the timings are measured on the live site.
- **The cost derivation:** measured per report, the assumption labelled, and what is included and left out.
- **The video's middle,** from S2 to S5: the merge, the closed loop and the memory are shown, not just told.

## Notes for the Media lane

- **Character budget:** the Prototype Brief has 22 characters free and the Tech stack 55. The rewrites in fix 6 were counted with today's numbers.
- **Numbers:** keep every figure as a key from `numbers.json` or `facts.json`. New count keys for fix 7 are a contract change for the Coordinator.
- **The video:** the narration is generated from `docs/video/edit.yaml`, so fixes 4 and 9 and cue 7 go there. Fix 4's line is about 14 s, so check it still fits O1's 15 s.
- **Order:** fixes 1, 2, 3, 6 and 8 move the evaluator's score most. Fix 1 alone removes the most visible defect.
