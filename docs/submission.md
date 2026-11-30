# Submission form

## Challenge

The Rise of New India

## Prototype Brief (max 1024 characters)

Problem: Indore's city website is a page to read; its helpline bot is a fixed menu. Complaints go into private chats: citizens cannot see what others reported or if it was fixed, officials get a pile of messages, and the city learns nothing.

Fit: for The Rise of New India, Indore Saathi brings civic governance to a fast-rising regional hub: a city that listens, acts and learns. Visitors explore Rajwada in 3D. Citizens report by voice or text, in Hindi, Hinglish or English, with a photo; Saathi sorts it and pins it on a live shared map, merging repeats. A chief agent and 8 department agents with simulated crews act; AI checks the fix photo; every reporter is told. A real model trained on 180 simulated days forecasts tonight's hotspots.

Working proof: live, no login: indore-saathi.vercel.app. On 30 synthetic-voice notes (27 Nov 2026): 27 of 28 sorted right, 2.6 s median to a pin, 4.1 s to a spoken reply. Model, day 90: 222 of 560 hotspot picks right; best simple rule 174. Crews and history: simulated.

## Tech stack (max 1024 characters)

Architecture: one assistant core, AI steps and code steps kept apart; a chief agent, 8 department agents, a learning model.
AI steps: ElevenLabs Scribe v3 hears Hindi, English and Hinglish. Claude Sonnet 5.5 sorts each report and checks photos (medium effort), words the spoken reply (low) and runs the chief agent. ElevenLabs Eleven v4 Turbo speaks. Claude Opus 5.5 wrote the playbooks once.
Code steps: scrub personal details; place on the map; merge by kind, distance and time; route to agents; check every number the AI words.
Learning: LightGBM per agent (demand, time to fix), trained on 180 simulated days, exported as trees, run live in TypeScript; each report updates tonight's forecast.
App: React, Vite, TypeScript; three.js (3D Rajwada); MapLibre on OpenFreeMap. Store: one Supabase table behind our own API. Hosting: Vercel Functions in Mumbai. Every report keeps a trace of each step's model, effort and time. Cost: 0.0132 USD a report, measured. Built with Claude Code.

## GitHub repository link

https://github.com/Zugzwang-world/indore-saathi

## Demo video link

https://youtu.be/gEesAaSel-0

## Deployed link

https://indore-saathi.vercel.app/

## Deck

Upload out/deck/deck.pdf
