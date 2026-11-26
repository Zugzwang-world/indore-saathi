# Problem

<!-- From carry-in: build2036-carry-in-v2.md, 26 Nov 2026. The scout checks unverified rows and fills empty sections only. -->

<!-- Research-first file, written by the Coordinator from the scout's facts at /kit:office-hours (format: plugins/kit/skills/office-hours/reference/problem.md). Every claim carries a source and a date; anything unconfirmed says unverified. -->

## The pain, in one paragraph

Indian cities are putting complaint bots on WhatsApp, and Indore announced its own in July 2026. But each report goes into a private one-to-one channel: citizens cannot see what others reported or whether it was fixed, and officials get a pile of messages instead of a picture of the city. Nothing is learned from one event to the next.

## Prior art

Verified 26 Nov 2026 unless marked (carry-in section 10).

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

## Feasibility of the core trick

The carry-in's columns (section 11); "verify" marks what is not yet confirmed.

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

## Risky unknowns

The carry-in's columns (section 12).

| Risk | Why it could bite | Cheap way to handle it |
| --- | --- | --- |
| WhatsApp setup or limits | The live demo depends on it | The browser phone talks to the same assistant |
| Hindi voice accuracy | The core use is voice | Test early on real voice notes; let users correct the transcript in chat |
| Moderation | A public map attracts abuse | An AI check before publishing; invited users for the demo |
| Scope | The 3D layer can eat the build | Must first; the 3D stays secondary |
| Two hackathons at once | The founder's time is shared with Innodata | Sprint tempo; reduce mode in `/kit:scope` |
| Submission limits | PDF of at most 5 MB; fields of 1,024 characters | KIT-02's submission helpers, or the same checks in the repo |

Note: the "Two hackathons at once" row's fix says sprint tempo; the founder chose marathon at kickoff (BRIEF Decided 1), so reduce mode in `/kit:scope` carries that risk now.

## What this means for the build

## Sources

The carry-in (`inbox/build2036-carry-in-v2.md`, verbatim in RESEARCH.md); each row names its own source.

Also in RESEARCH.md: the Must, Should, Could and Out lists, the design rules, the demo sketch, the event rules and the kit notes.
