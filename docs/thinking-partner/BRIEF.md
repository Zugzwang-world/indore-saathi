# BRIEF

<!-- The agreed concept. Changes here are decisions: log them in DECISIONS.md too. -->

## Concept

**Leaning, not decided** (from the carry-in, which "calls this decided"; office hours and /kit:scope agree it).

Indore Saathi: one WhatsApp assistant for every citizen of Indore that turns what people say into a live, shared city map, and a memory that helps the government decide better.

- Citizens talk to it by voice or text, in Hindi, English or Hinglish; whatever they report appears live on a map of Indore, sorted by kind and placed on the right spot, and citizens and officials see the same map.
- Officials use their own side of the same assistant (WhatsApp and a dashboard) to ask, assign and close reports with a photo; the people who reported are told.
- The hook: the city remembers. Every report becomes anonymous knowledge with a place and a time, so the assistant recommends decisions before the next event (the demo shows one event where the city reacts, and a second one planned ahead).

The full Must, Should, Could and Out lists, the design rules and the demo sketch are in RESEARCH.md (the carry-in, verbatim).

## Event and rules

- **Event:** Build 2036 on Hack2skill, the official hackathon of the 11th TiE Global Summit 2026, Indore. Solo, hybrid and free; participants keep ownership. Team name: Indore 2036.
- **Challenge:** one of six; leaning to The Rise of New India (practical innovation for fast-growing regional hubs, starting with Indore and MP, across civic governance and clean urban infrastructure, paraphrased). It also speaks to Applied AI & Agentic Intelligence. Open: OPEN.md 7.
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
