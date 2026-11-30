<!-- Source of docs/submission.md. Edit this file, then run: uv run scripts/deck/fill.py && uv run scripts/deck/check_form.py --crlf
     Numbers are double-brace keys filled from web/content/numbers.json (the benchmark writes it) and docs/deck/facts.json.
     Never type a measured number here. Plain ASCII only, so a browser counts the same characters as Python.
     Comments are stripped from docs/submission.md. -->
# Submission form

<!-- One heading per form field, named as the portal names it, with its limit. Under each heading, the field's text exactly as it will be pasted. -->

## Challenge

<!-- One of six. The Rise of New India is DECISIONS 18; paste the option as the portal lists it. -->
The Rise of New India

## Prototype Brief (max 1024 characters)

Problem: Indian cities, Indore included (a WhatsApp complaints bot was announced in July 2026), take complaints in private chats. Citizens cannot see what others reported or whether it was fixed, officials get a pile of messages, not a picture, and nothing carries over to the next event.

Fit: Indore Saathi is our answer to The Rise of New India for a fast-growing regional hub: Indore first, then Madhya Pradesh. Any Indore citizen can report in Hindi, English or Hinglish; reports are sorted, placed and merged into one pin on a live map shared with officials, who assign and close it with a photo; every reporter is told. The city remembers: stored reports replay the last event and plan the next, every number counted in code.

Working proof: live, no login: indore-saathi.vercel.app (the story; chat, map, officials, memory). On {{BENCH_N}} synthetic-voice test notes ({{BENCH_DATE}}): {{SORT_RIGHT_N}} of {{SORT_N}} reports sorted right, {{TIME_TO_PIN_MEDIAN_S}} s median to a pin, {{TIME_TO_FIRST_AUDIO_MEDIAN_S}} s to first audio, {{COST_PER_REPORT_USD}} USD a report. Seeded pins are labelled simulated.

## Tech stack (max 1024 characters)

Architecture: one assistant core behind thin channel adapters: the Saathi chat (browser, voice and text) calls it; WhatsApp is the next adapter, built, not yet live.
AI steps: ElevenLabs Scribe v3 transcribes Hindi, English and Hinglish. Claude Sonnet 5.5 sorts each report and writes its summary (medium effort), speaks a one-sentence reply written ahead (low) and words the memory's plan and officials' answers (high). ElevenLabs Eleven v4 Turbo speaks.
Code steps: scrub personal details; place from our list of Indore places, a shared pin or cached Nominatim; merge by kind, distance and time window; count every number the memory shows. A number in the AI's wording that is not in the counts fails a check.
Map: MapLibre on OpenFreeMap tiles. Store: one Supabase table behind our own API, key on the server. App: React, Vite, TypeScript. Hosting: Vercel Functions in Mumbai. Every report keeps a trace of each step's model, effort and milliseconds. Measured cost: {{COST_PER_REPORT_USD}} USD a report. Built with Claude Code.

## GitHub repository link

<!-- Must be public before submission (CHECKLIST 5). -->
https://github.com/Zugzwang-world/indore-saathi

## Demo video link

<!-- Length not stated (CHECKLIST 6, unclear); the plan is up to 3 minutes. The founder uploads out/video/demo.mp4 and puts the link in docs/deck/facts.json as VIDEO_URL. -->
{{VIDEO_URL}}

## Deployed link

<!-- Optional. The story on the Vercel production URL, Deployment Protection off (B10: `/tour` now lands on `/`, so the link is the root). -->
https://indore-saathi.vercel.app/

## Deck

<!-- PDF of at most 5 MB, on the organizers' template: out/deck/deck.pdf, built from docs/deck/deck.yaml (CLAUDE.md, Commands). -->
Upload out/deck/deck.pdf
