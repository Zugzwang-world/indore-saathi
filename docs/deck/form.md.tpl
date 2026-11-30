<!-- Source of docs/submission.md. Edit this file, then run: uv run scripts/deck/fill.py && uv run scripts/deck/check_form.py --crlf
     Numbers are double-brace keys filled from web/content/numbers.json (the benchmark writes it) and docs/deck/facts.json.
     Never type a measured number here. Plain ASCII only, so a browser counts the same characters as Python.
     Comments are stripped from docs/submission.md.
     B11 (30 Nov 2026): the crux is an AI, self-learning city (talks with citizens better, AI agents handle each report, officials and
     the government benefit, it gets better with use). No WhatsApp and no channels story in any field. -->
# Submission form

<!-- One heading per form field, named as the portal names it, with its limit. Under each heading, the field's text exactly as it will be pasted. -->

## Challenge

<!-- One of six. The Rise of New India is DECISIONS 18; paste the option as the portal lists it. -->
The Rise of New India

## Prototype Brief (max 1024 characters)

Problem: Indore's city website is a page to read; its helpline bot is a fixed menu. Complaints go into private chats: citizens cannot see what others reported or if it was fixed, officials get a pile of messages, and the city learns nothing.

Fit: for The Rise of New India, Indore Saathi brings civic governance to a fast-rising regional hub: a city that listens, acts and learns. Visitors explore Rajwada in 3D. Citizens report by voice or text, in Hindi, Hinglish or English, with a photo; Saathi sorts it and pins it on a live shared map, merging repeats. A chief agent and {{MODEL_AGENTS_N}} department agents with simulated crews act; AI checks the fix photo; every reporter is told. A real model trained on {{MODEL_HISTORY_DAYS}} simulated days forecasts tonight's hotspots.

Working proof: live, no login: indore-saathi.vercel.app. On {{BENCH_N}} synthetic-voice notes ({{BENCH_DATE}}): {{SORT_RIGHT_N}} of {{SORT_N}} sorted right, {{TIME_TO_PIN_MEDIAN_S}} s median to a pin, {{TIME_TO_FIRST_AUDIO_MEDIAN_S}} s to a spoken reply. Model, day 90: {{MODEL_DAY90_HITS_N}} of {{MODEL_DAY90_HITS_M}} hotspot picks right; best simple rule {{MODEL_DAY90_BASELINE_HITS_N}}. Crews and history: simulated.

## Tech stack (max 1024 characters)

Architecture: one assistant core, AI steps and code steps kept apart; a chief agent, {{MODEL_AGENTS_N}} department agents, a learning model.
AI steps: ElevenLabs Scribe v3 hears Hindi, English and Hinglish. Claude Sonnet 5.5 sorts each report and checks photos (medium effort), words the spoken reply (low) and runs the chief agent. ElevenLabs Eleven v4 Turbo speaks. Claude Opus 5.5 wrote the playbooks once.
Code steps: scrub personal details; place on the map; merge by kind, distance and time; route to agents; check every number the AI words.
Learning: LightGBM per agent (demand, time to fix), trained on {{MODEL_HISTORY_DAYS}} simulated days, exported as trees, run live in TypeScript; each report updates tonight's forecast.
App: React, Vite, TypeScript; three.js (3D Rajwada); MapLibre on OpenFreeMap. Store: one Supabase table behind our own API. Hosting: Vercel Functions in Mumbai. Every report keeps a trace of each step's model, effort and time. Cost: {{COST_PER_REPORT_USD}} USD a report, measured. Built with Claude Code.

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
