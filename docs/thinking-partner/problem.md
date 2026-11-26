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

Carry-in rows, checked by two scouts on 26 Nov 2026 (sources 1 to 12 below). Unverified means no page confirmed it.

| Piece | Option | Limits, free tier, price | Verdict | Source |
| --- | --- | --- | --- | --- |
| WhatsApp, founder's phone | Meta Cloud API test number | Free-form replies only inside the 24-hour window after the user's last message, templates outside it. Per-message pricing since 1 Jul 2025; from 1 Oct 2026 the first 1,000 service messages per number per month are free. Eligible governments and non-profits keep service messages free through 31 Dec 2027 (Media lane re-check, 26 Nov 2026). Recipients are added by hand; how many is unverified. A voice note arrives as a media ID; its download URL needs the token and expires in 5 minutes | Use: the founder's phone and the video | 1, 2, 3 |
| WhatsApp, anyone by QR | Twilio sandbox | Anyone joins by sending "join code" (a QR code fills it in); the session ends after 3 days; one message every 3 seconds; 100 messages on a trial; "testing only"; inbound audio unverified | Backup only: fragile in front of judges | 4 |
| Speech to text | ElevenLabs Scribe v3 (`scribe_v3`) | Hindi supported, in the 5 to 10 percent word-error tier on the v2 chart; mid-sentence language switches handled, Hinglish not named; Devanagari or Roman output unverified. Takes WhatsApp's OGG Opus as is. 0.20 USD an hour; the free tier has 4.5 hours | Feasible: test three real voice notes first | 5, 6 |
| Text to speech | `eleven_multilingual_v2`, `eleven_v3`, `eleven_v4`, `eleven_flash_v2_5` (all Hindi) | 0.04 to 0.08 USD per 1,000 characters; Opus output at 48 kHz. WhatsApp wants OGG Opus, mono; whether ElevenLabs' Opus is OGG and mono is unverified | Feasible: convert with ffmpeg if needed | 3, 7, 8 |
| Live map backend | Supabase Realtime (the kit's module) | Free plan: two active projects. The account runs three (hrizzup-staging, tutor-grandma, Tutor Nani), so a new one is blocked | A new project is out; a separate schema inside an existing project would work (OPEN 9) | DECISIONS 9; `supabase projects list`, 26 Nov 2026 |
| Live map backend, fallback | Firebase Realtime Database, Spark plan | No payment method; 100 simultaneous connections, 1 GB stored, 10 GB a month down; idle pausing unverified | Best verified free fallback | 9 |
| Second fallback | Convex free plan | 1,000 concurrent sessions, 0.5 GB, 1M function calls; card and idle rules unverified | Possible | 10 |
| Live map backend, leaning | Neon Postgres free, through the Vercel Marketplace; the map polls an API | No card; 100 CU-hours of compute and 5 GB of transfer a month per project, then suspended until the next month; 1 GB storage; scales to zero after 5 minutes and wakes in a few hundred milliseconds. The Marketplace lists a $0 plan; whether its limits match neon.com is unverified | Leaning (OPEN 9). A map that polls around the clock keeps compute awake, so poll only while the tab is visible and cache the answer at Vercel's edge for a few seconds | 15, 16 |
| Functions | Vercel Hobby | 300 seconds default and maximum duration; 1,000,000 invocations, 4 active CPU-hours and 360 GB-hours of memory a month; past a limit the feature stops for 30 days | Enough for a voice note round trip; the WhatsApp webhook answers at once and works after the reply | 17, 18 |
| Ruled out | InstantDB | New signups closed; cloud apps shut on 31 Aug 2027 | Out | 11 |
| Map tiles | OpenFreeMap with MapLibre | No key, no account, no stated view limits; OSM credit required. Indore has buildings: decoding three zoom-14 tiles (build 20261122) around Rajwada, Sarafa, Vijay Nagar and Palasia gave 9,600 to 12,500 building outlines and 1,000 to 1,500 points of interest each; most buildings carry the default height (5 m), a few real heights (11 to 26 m) | Use; raised 3D buildings work as low blocks with a few tall ones | 12; tiles decoded 26 Nov 2026 |
| Place resolution | Nominatim (OSM) | At most 1 request a second, results must be cached, an identifying User-Agent, end-user traffic only | Use behind a cache and a short list of demo places | 13 |
| Place resolution, fallback | Ola Maps | Geocoding free up to 100,000 requests (search excerpt; older sources conflict); needs an account and key; Indore coverage unverified | Fallback | 14 |
| 3D | three.js in the browser; Blender for the two places with baked lighting; fal image-to-3D | Google's photorealistic 3D tiles do not cover India (carry-in) | Secondary to the product | carry-in |
| Hero character | fal Meshy rigging | Auto-rigs any humanoid GLB; 0.20 USD a request; walk and run included (carry-in) | Secondary | carry-in |
| Background people | Quaternius Universal Animation Library | CC0, 120+ animations (carry-in) | Secondary | carry-in |
| Air quality (Could) | Open-Meteo | Free, no key; modelled (CAMS), so label it estimated (carry-in) | Could | carry-in |
| Distance | Rajwada to the venue | About 8 to 10 km by listings, so fast-travel the long leg (carry-in) | | carry-in |

## Risky unknowns

The top three are the thinking partner's demo risks (26 Nov 2026), raised at office hours.

| # | Risk | Why it could bite | Cheap way to handle it | Source, checked |
| --- | --- | --- | --- | --- |
| 1 | WhatsApp cannot be the judges' path | Meta's test number sends free messages to at most 5 verified recipients, and the API Setup token expires within 24 hours, so the server needs a System User token. The Twilio sandbox bills at standard rates and its session ends three days after joining | Meta test number on the founder's phone, with a System User token; the browser phone is the judges' path (OPEN 2) | Thinking partner, 26 Nov 2026. Scout re-check the same day: the System User token as the long-lived option and the sandbox's standard-rate billing and three-day session are confirmed (sources 1, 4, 19); the 5-recipient cap and the 24-hour token life are not on Meta's pages (unverified) |
| 2 | The live map has no store | Supabase's free plan allows two active projects across all orgs; the account runs three, and pausing or deleting one is not allowed | Leaning: Neon Postgres free through the Vercel Marketplace, the map polling an API. Also open: a separate schema inside an existing Supabase project, or Firebase on Spark (OPEN 9) | supabase.com/docs/guides/platform/billing-on-supabase, 26 Nov 2026 (DECISIONS 9) |
| 3 | Scope | The 3D layer and the extras can eat the four days | The Must loop first, end to end on the live URL; the 3D at most an opening shot in the submission video | Thinking partner, 26 Nov 2026; carry-in build order |
| 4 | Hindi and Hinglish voice | The core use is voice; the transcript's script (Devanagari or Roman) is unverified | Test three real voice notes on day one; let users correct the transcript in chat | Sources 5, 6, 26 Nov 2026 |
| 5 | Voice-note format going out | WhatsApp wants OGG Opus mono | One ffmpeg step after text to speech, tested on day one | Sources 3, 8, 26 Nov 2026 |
| 6 | Place resolution | Casual place names ("behind Sarafa") may not geocode | A short list of demo places, the WhatsApp location pin, Nominatim behind a cache | Source 13, 26 Nov 2026 |
| 7 | Moderation | A public map attracts abuse | An AI check before publishing; invited users for the demo | Carry-in |
| 8 | Two hackathons at once | The founder's time is shared with Innodata (marathon tempo, BRIEF Decided 1) | Reduce mode in `/kit:scope` | Carry-in |
| 9 | The event page is behind a login | The challenge wording and dates come only from the founder's read of the dashboard; the scouts found no public page | The founder screenshots the challenge text into `inbox/` | hack2skill.com, 26 Nov 2026 |
| 10 | Submission limits | PDF of at most 5 MB; fields of 1,024 characters | `check_form.py` and `render_deck.py --max-mb 5` | Carry-in |

## What this means for the build

A complaint bot is a commodity (Indore's own city corporation launched one in July 2026). The wedge is what happens after the message: the shared live map with merged pins, the officials' loop that tells the reporter, and the memory that plans the next event. Voice notes are feasible end to end for cents: Scribe takes WhatsApp's own audio as is. Build the browser phone first, since it is the judges' path and the demo's safety net; the Meta test number on the founder's phone carries the video. Avoid anything paid, the Twilio sandbox as the main route, and bulk geocoding.

## Sources

The carry-in (`inbox/build2036-carry-in-v2.md`, verbatim in RESEARCH.md) for the prior art and the rows marked carry-in. Checked 26 Nov 2026:

1. Meta, WhatsApp Cloud API get started, https://developers.facebook.com/docs/whatsapp/cloud-api/get-started
2. Meta, WhatsApp pricing, https://developers.facebook.com/docs/whatsapp/pricing
3. Meta, Cloud API media reference, https://developers.facebook.com/docs/whatsapp/cloud-api/reference/media
4. Twilio, WhatsApp Sandbox (page dated 19 Aug 2026), https://www.twilio.com/docs/whatsapp/sandbox
5. ElevenLabs, speech to text, https://elevenlabs.io/docs/capabilities/speech-to-text
6. ElevenLabs, API pricing, https://elevenlabs.io/pricing/api
7. ElevenLabs, models, https://elevenlabs.io/docs/overview/models
8. ElevenLabs, text to speech convert, https://elevenlabs.io/docs/api-reference/text-to-speech/convert
9. Firebase pricing, https://firebase.google.com/pricing
10. Convex pricing, https://www.convex.dev/pricing
11. InstantDB pricing, https://www.instantdb.com/pricing
12. OpenFreeMap, https://openfreemap.org/
13. OSMF Nominatim usage policy, https://operations.osmfoundation.org/policies/nominatim/
14. Ola Maps pricing, https://maps.olakrutrim.com/pricing (search excerpt only)
15. Neon pricing, https://neon.com/pricing
16. Vercel Marketplace, Neon, https://vercel.com/marketplace/neon
17. Vercel, function duration (updated 24 Aug 2026), https://vercel.com/docs/functions/configuring-functions/duration
18. Vercel, Hobby plan (updated 12 Nov 2026), https://vercel.com/docs/plans/hobby
19. Meta, WhatsApp access tokens, https://developers.facebook.com/docs/whatsapp/access-tokens

Also in RESEARCH.md: the Must, Should, Could and Out lists, the design rules, the demo sketch, the event rules and the kit notes.
