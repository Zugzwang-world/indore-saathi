<!-- Source of docs/submission.md. Edit this file, then run: uv run scripts/deck/fill.py && uv run scripts/deck/check_form.py
     Numbers are double-brace keys filled from web/content/numbers.json (the benchmark writes it) and docs/deck/facts.json.
     Never type a measured number here. Plain ASCII only, so a browser counts the same characters as Python. -->
# Submission form

<!-- One heading per form field, named as the portal names it, with its limit. Under each heading, the field's text exactly as it will be pasted. -->

## Challenge

<!-- One of six. The Rise of New India is DECISIONS 18. The portal's exact wording is still to confirm (OPEN 12: the founder's screenshot of the challenge text); paste the option as the portal lists it. -->
The Rise of New India

## Prototype Brief (max 1024 characters)

Problem: Indian cities, Indore included (a city WhatsApp complaints bot was announced in July 2026), take complaints in private chats. Citizens cannot see what others reported or whether it was fixed, officials get a pile of messages, not a picture, and nothing carries over to the next event.

Fit with The Rise of New India (civic governance and urban infrastructure in a fast-growing regional hub): Indore Saathi is one voice assistant for every citizen. People report in Hindi, English or Hinglish; each report is sorted, placed and merged with the same issue into one pin on a live map shared by citizens and officials. Officials assign and close a pin with a photo, and every reporter is told. The city remembers: stored reports replay the last event and plan the next, with every number counted in code.

Working today at the live link: chat, map, dashboard, memory, judges' tour. Seeded reports are labelled simulated. On {{BENCH_N}} test notes: {{SORT_ACCURACY_PCT}} percent sorted right, {{TIME_TO_PIN_MEDIAN_S}} s median to a pin.

## Tech stack (max 1024 characters)

One assistant core behind channel adapters: the Saathi chat (browser, voice and text) and WhatsApp (Meta Cloud API, optional) call the same code.
AI steps: ElevenLabs Scribe v3 transcribes Hindi, English and Hinglish. Claude Sonnet 5.5 sorts each report and writes its summary (medium effort), speaks the reply (low) and words the memory's plan and officials' answers (high). ElevenLabs Eleven v4 Turbo speaks.
Code steps: scrub personal details; place from our list of Indore places, a shared pin or cached Nominatim; merge by kind, distance and time window; count every number the memory shows. A number in the AI's wording that is not in the counts fails a check.
Map: MapLibre on OpenFreeMap tiles. Store: one Supabase table behind our own API, key on the server. Hosting: React, Vite, TypeScript and Vercel Functions. Every report keeps a trace of each step's model, effort and milliseconds. Built with Claude Code.

## GitHub repository link

<!-- Must be public before submission (CHECKLIST 5). -->
https://github.com/Zugzwang-world/indore-saathi

## Demo video link

<!-- Length not stated (CHECKLIST 6, unclear); the plan is up to 3 minutes. The founder uploads out/video/demo.mp4 and puts the link in docs/deck/facts.json as VIDEO_URL. -->
{{VIDEO_URL}}

## Deployed link

<!-- Optional. The Vercel production URL, Deployment Protection off. -->
https://indore-saathi.vercel.app

## Deck

<!-- PDF of at most 5 MB, on the organizers' template: out/deck/deck.pdf, built from docs/deck/deck.yaml (CLAUDE.md, Commands). -->
Upload out/deck/deck.pdf
