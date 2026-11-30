<!-- GENERATED FILE. docs/DEMO-DAY.md is written from docs/deck/leave-behind/demo-day.md.tpl by `uv run scripts/deck/leave_behind.py md`.
Edit the template, not this file. Every number below is a double-brace key filled from web/content/numbers.json (the one source of
every number); never type a measured number into the template. After a new benchmark run: uv run scripts/deck/cost.py, then
uv run scripts/deck/leave_behind.py. Built from B6 job J4 (docs/briefs/B6-polish-round.md). -->
# Demo Day runbook: Mon 14 Dec 2026, Brilliant Convention Centre

**This runbook is rewritten for 14 Dec (B11, 30 Nov 2026): the story, the numbers and the video below describe the core freeze, before the final site. Read it after the rewrite, not before.**

For the presenter. First written on 26 Nov 2026 from B4 part A item 7, B3 item 2e and DEMO.md; the spoken script, the judge questions and the leave-behind were added on 27 Nov 2026 (B6, job J4). Nothing is built after 30 Nov (DECISIONS 23), so on the day you only reset, switch and talk. Do not deploy, change a key or raise a cap in the room.

The product is at {{LIVE_URL}}. The judges' tour is `/tour`. The presenter's page is `/presenter`. The fallback video is `~/Desktop/indore-saathi-demo.mp4`. The leave-behind to hand out is `out/deck/leave-behind.pdf`, one A4 page with a QR code that opens the tour (see the last section).

The fallback video is the product recorded from production: about two and a half minutes, narrated in Saathi's voice, with captions, in the same order as the tour (a stylised 3D shot from Rajwada to the venue, labelled "Stylised 3D" on screen, then the live map, a Hindi voice note and the merge, the official's close, the city's memory, under the hood, then the end card). It has one marked slot for the founder's WhatsApp-on-a-real-phone clip; if it still shows the slot card on the day, say so in one sentence and move on. Its title cards are AI-generated pictures, labelled so. To remake it: `uv run scripts/video/capture.py segments` (the 3D opening comes from the 3D lane's `out/3d/opening.mp4`), then `scripts/video/make_video.sh`, then copy `out/video/demo.mp4` to the Desktop (only before the freeze on 30 Nov).

## Numbers you may say

These are filled from `web/content/numbers.json` (benchmark of {{BENCH_DATE}}: {{BENCH_N}} labelled test notes, {{HINDI_NOTES_N}} Hindi, {{ENGLISH_NOTES_N}} English, {{HINGLISH_NOTES_N}} Hinglish, with **synthetic voices from the same vendor as the transcription, so they are a best case**). The tour's last chapter shows the same numbers with their date. If the tour shows something different from this page, say the tour's.

| What | Number |
| --- | --- |
| Time to pin, median (90th percentile) | {{TIME_TO_PIN_MEDIAN_S}} s ({{TIME_TO_PIN_P90_S}} s) |
| Time to first spoken word, median (90th percentile) | {{TIME_TO_FIRST_AUDIO_MEDIAN_S}} s ({{TIME_TO_FIRST_AUDIO_P90_S}} s) |
| Sorted into the right kind | {{SORT_ACCURACY_PCT}} percent |
| Placed at the right place | {{PLACE_ACCURACY_PCT}} percent |
| Merged with the right pin | {{MERGE_ACCURACY_PCT}} percent |
| Right decision to publish or hold | {{PUBLISH_CHECK_PCT}} percent |
| Cost per report | {{COST_PER_REPORT_USD}} USD |
| A month at an assumed {{COST_VOLUME_REPORTS_PER_MONTH}} reports (an assumption, not a measurement) | about {{COST_MONTHLY_USD}} USD, or ₹{{COST_MONTHLY_INR}} at {{COST_USD_INR_RATE}} rupees to the dollar ({{COST_USD_INR_RATE_DATE}}) |

## The five steps (before the judges arrive)

1. **Open `/presenter` and look at the three lights.** Spend, the store and the last keep-alive should be green. If one is red, read "If something fails" below before anything else.
2. **Reset the demo room.** Press "Reset the demo room". It says "Reset at HH:MM" and how many pins it built, all simulated. The public city map is not touched.
3. **Switch the WhatsApp room to the demo room.** Under "WhatsApp reports land in", pick "The demo room". Do this only if WhatsApp is on for this demo, meaning a judge's number was added by hand in Meta's test recipients. Otherwise skip it.
4. **Put the QR code on the screen, full screen.** It says "Scan to talk to Saathi" and opens the Saathi chat in the demo room on a judge's own phone. The address under the code is for anyone who cannot scan.
5. **Open `/tour` in a second tab** and start at chapter 1. If the tour misbehaves, use the scripted path below. Keep the video ready: `~/Desktop/indore-saathi-demo.mp4`, opened in its player on the first frame, in another window.

The night before (13 Dec): play the video once with sound, charge the laptop and phone, pack the charger, switch on the phone's hotspot once to check it connects, print the leave-behind, and walk DEMO.md on the live address (CHECKLIST 10). After the induction on 7 Dec, rehearse the script below once, aloud.

## What to say, chapter by chapter

About five minutes if you talk straight through, about two if you use the two-minute cut at the end of this section. Each chapter takes 20 to 45 seconds. Use Next; do not wait for the judge to finish reading. If the judge wants to drive, hand over the laptop or let them scan the QR and keep talking. Short sentences, plain words, some Hindi if the judge likes it. Say the bold part; do the rest. The "If it fails" line is what to say, out loud, while you fix or skip: never go quiet and never apologise twice.

### Before the tour: the 3D opening (optional, 20 seconds, laptop only)

Only if the judge sits down early. Skip it if they are in a hurry.

- **Do:** open `/explore` on the laptop (phones get a card that says 3D is for desktop). It starts at Rajwada. Press **F** to fast-travel to the venue. Other keys: W A S D walk, **Space** opens the Saathi chat, **R** rides the auto-rickshaw.
- **Say:** **"This is Indore, in stylised 3D. Here is Rajwada, the heart of the old city. And here is the Brilliant Convention Centre, where we are standing today. It is not to scale, and it is not the product. It is a way to feel the place. The product is the live map, and its pins show up here too."**
- Hindi, if you like: **"Yeh Rajwada hai. Aur yeh woh jagah hai jahan hum abhi hain."**
- If the judge is curious: stand at Rajwada, press Space and ask "Tell me about Rajwada". **"The story is spoken from a checked text with its sources. The AI does not write history."**
- **If it fails** (slow, blank, no 3D on this laptop): **"There is a 3D view too, but the product is the map."** Close the tab and open `/tour`. Do not wait for it: it loads about 2 MB of models and walls.

### Chapter 1: the problem (about 30 seconds)

- **Do:** `/tour` is open. The problem card shows within 2 seconds, with the map of Indore behind it.
- **Say:** **"Cities now take complaints on WhatsApp. Indore's own corporation announced a bot in July."**
- **Say:** **"But every complaint goes into a private chat. Nobody sees the city. The official gets a pile of messages. And the next event starts from zero."**
- **Say:** **"Indore Saathi is the layer on top: one shared picture, one closed loop, and a memory. The hollow pins behind this card are simulated background."**
- Hindi, if you like: **"Har shikayat ek alag chat mein. Shehar ki tasveer kisi ko nahin dikhti."**
- **Do:** press Next.
- **If it fails** (card slow, map blank): say the lines anyway, they are written on the card. Reload once. If it is still blank, press Skip and go on: chapter 2 does not need the map to be pretty. Then the scripted path.

### Chapter 2: your turn (about 35 seconds)

- **Do:** the Saathi chat opens beside the map. Let the judge hold the talk button, or tap the first suggested line: "Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain."
- **Say:** **"Your turn. Talk to it, in Hindi, English or Hinglish."**
- **Say:** **"Hear that. A filler plays at once, then it answers in your language, by voice. And the pin lands on the map where the food court is."**
- **Say:** **"The card says you are the first to report. That is about to change."**
- Hindi, if you like: **"Aap bolkar bataiye. Saathi sunega, aur usi bhasha mein jawab dega."**
- **Do:** press Next when the pin is on the map.
- **If it fails:**
  - Microphone blocked: **"The browser wants permission for the microphone. Typing runs the same pipeline."** Tap the suggested line.
  - No sound: **"The reply is on the screen too. Voice needs the speakers on."**
  - No pin after about ten seconds: **"The network here is slow. The pin takes about three seconds when it is fast. Here is what it does next."** Press Skip and go on to chapter 3, which sends its own notes.
  - A short budget notice instead of a spoken reply: **"That is the spend cap working. Look at what still works: the report is on the map."** See "The spend cap hits" below.

### Chapter 3: watch the map merge (about 25 seconds)

- **Do:** press **Watch**.
- **Say:** **"Three more people report the same bins: one in Hindi, one in English, one in Hinglish."**
- **Say:** **"See the count go two, three, four. It is still one pin, not four."**
- **Say:** **"This merging is code, not AI. Same kind of problem, within 120 metres, within 12 hours. So the official sees one problem with a count, not four messages."**
- Hindi, if you like: **"Ek jagah, ek pin. Chaar log, ek hi pin."**
- **Do:** press Next once the count says four.
- **If it fails** (Watch shows an error, the count stalls): **"Four notes, one pin: that is the rule, and it is plain code. Let me show you the officials' side."** Press Skip. The queue in chapter 4 still has pins to work on.

### Chapter 4: you are the official (about 45 seconds, the longest)

- **Do:** the dashboard opens with the merged pin on top of the queue.
- **Say:** **"Now you are the official. The merged pin is at the top of your queue."**
- **Do:** press **Assign**. **Say:** **"Assigned to the sanitation team."** The pin turns assigned on the map.
- **Do:** type or tap **"What is urgent near the venue?"** (best now, after Assign and before Close, while the pin is still active).
- **Say:** **"The dashboard answers from the stored reports, and it shows the tools it called. Every number comes from a tool, not from the AI's imagination."**
- **Do:** press **Use sample photo**, then **Close as fixed**. **Say:** **"Now look at the citizen's chat. It says Fixed, with the official's note and the photo. Everyone who reported it is told, in their own language. The photo goes to officials only, never to the public map."** On a phone, tap "Open the chat".
- Hindi, if you like: **"Ab aap adhikari hain."** and, at the close, **"Theek ho gaya. Sabko bata diya gaya."**
- **If it fails:**
  - The answer takes a few seconds longer: **"It checks every number against its tool results first, and sometimes tries a second time."**
  - The ask errors: **"It reads stored reports and counts in code. The queue shows the same counts."** Point at the pin's count and go on.
  - Assign or Close does nothing: press it once more. If the dashboard says "Use the demo room to act", you are on the public city map: open `/official?room=demo`.
  - The photo is a drawn stand-in: **"That is the sample photo. The page labels it, because it is made for the demo."**

### Chapter 5: the city remembers (about 35 seconds)

- **Do:** press **Replay**.
- **Say:** **"This is the last event. It is simulated data. The reports appear in time order. Watch the garbage bunch up at the food court after ten at night."**
- **Say:** **"Now the plan appears. Nobody asked for it. Each line has a number, and the count it rests on: extra sweepers at the food court from ten, because {{FOOD_COURT_GARBAGE_AFTER_22_N}} garbage reports came after ten last time."**
- **Say:** **"The numbers are counted in code. The AI only words them, and the wording is checked."**
- **Do:** press **Accept the plan**. **Say:** **"One tap, and the plan is accepted."**
- Hindi, if you like: **"Shehar yaad rakhta hai. Agla event pehle se taiyaar."**
- **If it fails:** the plan's wording is checked in code before it shows, so the first time it can take about ten seconds. **"It is checking its own numbers. That is the point."** If no plan appears, say **"The plan is counted from {{LAST_EVENT_REPORTS_N}} simulated reports of the last event, and this is what it looks like"** and show the deck's screenshot of the plan. Next time, open `/memory?room=demo` once after the morning reset so the plan is already stored.

### Chapter 6: under the hood (about 30 seconds)

- **Do:** point at the trace of the judge's own report from chapter 2: each step with its model, effort and milliseconds.
- **Say:** **"This is your own report from a minute ago, step by step. The AI sorts, words and speaks. Plain code places, merges and counts."**
- **Say:** **"On our labelled test notes the pin appears in {{TIME_TO_PIN_MEDIAN_S}} seconds, the median, and the first spoken word in {{TIME_TO_FIRST_AUDIO_MEDIAN_S}}. A report costs {{COST_PER_REPORT_USD}} US dollars."** Read them off the card if they differ.
- **Say:** **"The test voices are synthetic, from the same vendor as the transcription, so treat these as a best case. The background reports are simulated, and the map says so."**
- **If it fails** (no trace, or the numbers panel is empty): the card says whose turn it shows (the judge's, a test note's or a sample): **"This is a sample turn, and the card says so."** Say the numbers from the "Numbers you may say" table above.

### The end card (about 15 seconds)

- **Say:** **"Everything you saw is live, and it needs no login. Scan this to try it on your own phone. The code is on GitHub."**
- **Do:** show the QR, the live map link and the repo link ({{REPO_URL}}). Hand over the leave-behind.
- Hindi, if you like: **"Dhanyavaad. Aap apne phone par bhi try kar sakte hain."**

### The two-minute cut

For a judge who has two minutes. Skip the 3D opening and the ask in chapter 4, and say only the first bold line of each chapter, plus these.

1. Chapter 1: one sentence, then Next (10 seconds).
2. Chapter 2: the judge speaks; you say "it answers in your language, and the pin lands where the food court is" (25 seconds).
3. Chapter 3: Watch, "four people, one pin, and merging is code" (15 seconds).
4. Chapter 4: Assign, then Close with the sample photo, "the reporter is told, the photo goes to officials only" (25 seconds).
5. Chapter 5: Replay, then Accept, "the city remembers, and every number is counted in code" (25 seconds).
6. Chapter 6: "this is the trace, the pin took {{TIME_TO_PIN_MEDIAN_S}} seconds, a report costs {{COST_PER_REPORT_USD}} US dollars, and the voices are synthetic" (15 seconds). Then hand over the leave-behind.

## Judge questions

Twenty questions a judge may ask, with short answers you can say aloud. Each answer starts with the one sentence to say if you have only one breath. Every fact comes from this repo; the line starting "Shows in" says where. When a number is not in `numbers.json` it is a rule in the code, not a measurement. If you do not know, say so, and say what you would check.

### Scale and cost

**1. What does a report cost, and what would the city pay?**

**It is {{COST_PER_REPORT_USD}} US dollars a report, measured.** That is from {{BENCH_N}} test notes run on {{BENCH_DATE}}, and it counts hearing, thinking and speaking. For a month we assume {{COST_VOLUME_REPORTS_PER_MONTH}} reports, which is an assumption and not a measurement: at that volume it is about {{COST_MONTHLY_USD}} US dollars, or ₹{{COST_MONTHLY_INR}}, at the RBI rate of {{COST_USD_INR_RATE}} on {{COST_USD_INR_RATE_DATE}}. It does not count hosting, the store, WhatsApp messages beyond Meta's free tier, or the people who run it.
*Shows in: README, "Estimated implementation cost"; `uv run scripts/deck/cost.py`.*

**2. Would it hold up if the whole city used it?**

**We have not tested a city, and I will not pretend we have.** We tested {{BENCH_N}} notes, and two tours at the same time. The design is light: functions in Mumbai that run only when a report comes, one store table, and a map that polls our own API, where Vercel's edge shares one answer for two seconds. The limits we know: the store is one borrowed table, the polling would want a real live feed, and the spend caps are set for a demo.
*Shows in: README "Honest notes"; `contract/README.md`, Routes and Storage.*

**3. What happens if the AI service is down or the budget runs out?**

**The report still becomes a pin.** Every paid call is checked against a daily and a total cap in code; at the cap, a typed report is sorted by a keyword sorter in Hindi and English, placed and merged as usual, and the reply is a short notice with no voice. The officials' dashboard and the memory still work, because they read stored reports and count in code. We tested the caps on previews, not a full outage of one vendor; if a Claude call errors, the reply falls back to a plain template.
*Shows in: `contract/README.md`, Spend caps; DECISIONS 66; DEMO.md line 14.*

### Privacy and moderation

**4. What stops people putting names, phone numbers or abuse on a public map?**

**Three layers.** Claude holds back abuse, spam and messages mostly about a private person: nothing is stored, and the reply says why, politely. Code removes phone numbers, emails and long digit runs from the text and the summary, and the public pin carries only a short summary, the kind, the place and a count, never the raw text, the reporter or a photo. On our test notes the publish-or-hold decision was right {{PUBLISH_CHECK_PCT}} percent of the time, but that is a small set written by us.
*Shows in: `web/server/text.ts` (the scrub); `web/server/claude.ts` (the publish check); `web/shared/types.ts` (`PublicPin`).*

**5. What happens to photos, and to faces in them?**

**A citizen's photo goes to officials only, and never into the public map's data.** The official's close photo is shown to the people who reported that pin, as proof it was fixed. Two honest gaps: we do not detect or blur faces, and with no logins in the prototype "officials only" is how the product is built, not a lock on the door. Official accounts come before any real use.
*Shows in: `contract/README.md`, rule 8; `web/api/official/photo.ts`.*

**6. Who can act as an official? Can anyone close a pin?**

**In the prototype, no logins: anyone in a sandbox can, which is how judges try it.** On the public city map, official actions are refused unless the request carries a server key, and the page shows the map read-only with "Use the demo room to act". Official accounts with logins are the first thing to add before real use.
*Shows in: `contract/README.md`, Routes (writes on room `city`); README "Honest notes".*

### Fit with the city's systems

**7. How is this different from Indore's own WhatsApp complaint bot?**

**It is the layer on top, not a replacement.** The corporation's bot, announced in July 2026, takes a complaint into a private chat. Saathi adds three things: a shared live map where the same problem is one pin with a count, a closed loop where everyone who reported is told when an official closes it with a photo, and a memory that plans the next event. We checked Mana Mitra, CCRS 2.0, Hello A Ward and Boti too (26 Nov 2026), and found none with a public map, the loop and a memory together.
*Shows in: README "The problem", prior-art table (patrika.com, 27 Jul 2026, and the others).*

**8. How would it plug into Indore's existing grievance systems?**

**Today it does not, and I will say so: we have no access to the corporation's systems.** Indore already runs the 311 app, which the corporation launched on 2 October 2016 (Smart City Indore, read 27 Nov 2026), and the state's CM Helpline. Saathi is designed as a layer, because a pin is a plain record of kind, place, count and status: one hook sends a merged pin into the existing ticket system as one ticket with a count, and the other lets the official's close there flow back so every reporter is told. Assign and close already go through one endpoint here, but neither hook is built.
*Shows in: `contract/README.md`, `POST /api/official/action`; Smart City Indore, smartcityindore.org/311-app. The CM Helpline is from a web search of 27 Nov 2026, unverified by us.*

**9. What if an official closes a pin without fixing it?**

**A false close shows up again.** Closing needs a photo and takes an optional note, and every reporter is told, with the photo. A new report after a close starts a new pin instead of joining the closed one, so if the problem is still there the map shows it again. We do not yet check the photo against the place; Ahmedabad's CCRS 2.0 curbs premature closures, which is a good next step.
*Shows in: `contract/README.md`, Merge rules; README prior-art table (CCRS 2.0, english.gujaratsamachar.com).*

### Why this design

**10. Why WhatsApp?**

**Because people are already there, and a voice note needs no app and no typing.** Indore's corporation, Andhra Pradesh's Mana Mitra (1,126 services across 35 departments) and Mumbai's Hello A Ward already serve citizens on it. On cost, Meta's pricing page (read 26 Nov 2026) gives each business number 1,000 free service messages a month and keeps service messages free for eligible government accounts until 31 December 2027. For judges the browser chat is the same assistant core, because Meta's test number only reaches numbers added by hand.
*Shows in: README "Fit with The Rise of New India"; `problem.md`, feasibility table (Meta, 26 Nov 2026).*

**11. How accurate is it in Hindi, and on real voices?**

**On our test notes it is good, but it is a best case.** Of {{BENCH_N}} labelled notes ({{HINDI_NOTES_N}} Hindi, {{ENGLISH_NOTES_N}} English, {{HINGLISH_NOTES_N}} Hinglish), {{SORT_ACCURACY_PCT}} percent were sorted into the right kind, {{PLACE_ACCURACY_PCT}} percent placed at the right place and {{MERGE_ACCURACY_PCT}} percent merged correctly. But the test voices are synthetic and made by the same vendor as the transcription, so clean speech is easier than a real person on a noisy street. A set recorded by real people is pending; when it exists it will be shown next to these numbers, never mixed in.
*Shows in: README "The benchmark" and "Honest notes".*

**12. Could it merge two different problems into one pin?**

**Yes, it can, and the rule is simple on purpose so an official can understand it.** Same kind, within a distance and a time window: garbage within 120 metres and 12 hours, potholes within 100 metres and 7 days, crowding within 200 metres and 3 hours. It is code, so the same input always gives the same result, and on our test set it merged correctly {{MERGE_ACCURACY_PCT}} percent of the time. The official sees every original report inside the pin.
*Shows in: `web/server/merge.ts`; README "What is code and what is AI".*

**13. How do you stop the AI making up numbers in the city's memory?**

**The AI never counts.** Code counts the stored reports by rules written in one file, for example one sweeper for every six garbage reports, from the busiest two hours; the AI only words the counts it is handed. Code then checks the wording: a number that is not in the counts fails, we retry once, and then we show a plain template. In the demo, the plan rests on {{FOOD_COURT_GARBAGE_AFTER_22_N}} simulated garbage reports at the food court after ten at night.
*Shows in: `contract/README.md`, Memory; `web/server/memory/rules.ts`.*

**14. Where is the AI and where is plain code, and why?**

**The AI hears, sorts, words and speaks; plain code scrubs, places, merges and counts.** Scribe turns the voice note into text, Claude understands it and writes one line, ElevenLabs speaks. What must be exact has to be repeatable, quick and cheap, and an AI that merges or counts can be wrong in ways nobody can audit. Every report keeps a trace of each step with its model, effort and milliseconds, shown on the under-the-hood page.
*Shows in: README "One turn, step by step"; `/how`; tour chapter 6.*

### Adoption and reality

**15. How will people start using it?**

**With a voice note in a chat they already use, in the language they speak.** There is no app to install, and the loop is the hook: you see that others reported the same thing, and you are told when it is fixed. We would start where a crowd and a clear owner exist, an event or a venue like this one, then a ward. Honestly, so far only the builder and invited people have used it, and WhatsApp runs on Meta's test number only; a public number is a step we have not done.
*Shows in: README "Honest notes"; BRIEF.md, Demo Day layer.*

**16. What is built, and what is only planned?**

**Built and live: the whole loop.** That is the Saathi chat by voice and text in Hindi, English and Hinglish, the live map with merging, the officials' dashboard (assign, close with a photo, ask), the reporter told, the memory's replay and counted plan, and the judges' tour; WhatsApp works on Meta's test number only, and the 3D is stylised. Simulated: the background reports ({{SEED_REPORTS_N}} in the seed, of which {{LAST_EVENT_REPORTS_N}} belong to the past event). Planned, not built: official logins, a public WhatsApp number, a Hindi interface switch, a real-voice test set, the hooks into the corporation's systems, and a venue template for any event.
*Shows in: README "Honest notes"; DEMO.md; DECISIONS 80 to 83.*

**17. Is the data real?**

**The live reports are real; the background is simulated and labelled.** Live reports come from the builder and people invited to try it; the seeded background is drawn as hollow pins with the word "simulated". The past event the memory replays is simulated too, and so are the sample photos used to close a pin. Nothing personal is on the map.
*Shows in: BRIEF.md, premise 6; `contract/README.md`, rule 6; README "Honest notes".*

**18. What is the 3D, and does the product need it?**

**No, the product does not need it.** The 3D is a stylised view of Rajwada and the Brilliant Convention Centre, used for the opening of the video and on its own page, `/explore`. It says "Stylised 3D, not to scale" on screen. The product pages never load it; the map is MapLibre on OpenStreetMap data.
*Shows in: DECISIONS 81 and `blender/NOTES.md`.*

### Tech

**19. What is the tech stack, and why those models?**

**Claude Sonnet 5.5 for the thinking, ElevenLabs for the ears and the voice, Vercel and one Supabase table for the rest.** Sonnet 5.5 sorts the report, words the reply, words the memory's plan and answers an official's question, at low, medium or high effort depending on the step: speed for the reply, depth for the plan. Scribe v3 hears Hindi, Eleven v4 Turbo speaks. The app is React on Vercel, with functions in Mumbai next to the Supabase project in the same region; the map is MapLibre on OpenFreeMap tiles; places come from our own list of {{PLACES_N}} Indore places, then a shared pin, then a cached geocoder.
*Shows in: README "Models and effort"; `contract/README.md`.*

**20. How was it built, and what would you do with more time?**

**By one person in four days with Claude Code, and every decision is logged.** A coordinator session planned and merged; builder agents each took one lane in their own branch; a reviewer and a verifier checked the work and walked the demo on the live site. With more time and a month, in this order: official logins, a real-voice test set, WhatsApp on a public number, the two hooks into the existing complaint systems, a Hindi interface switch, and a venue template so any event can switch it on.
*Shows in: README "Built with Claude Code"; DECISIONS.md.*

## If something fails

### The venue network fails

1. Switch the laptop to the phone's hotspot. Reload.
2. If the site still does not load, **play the video from the Desktop**: `~/Desktop/indore-saathi-demo.mp4`, full screen, with sound. It is a local file, so it needs no network.
3. Say: **"The network here is down, so this is the recorded run of the same product. Everything in it is live at the address on the card."**
4. Do not try to fix anything in front of the judges. When the network is back, reload and offer the live tour.

### WhatsApp fails

1. Use the Saathi chat instead. Scan the QR, or open `/chat?room=demo`. It runs on the same assistant core, so say: **"WhatsApp is only a door into the same assistant. Here is the other door."**
2. The usual causes are a judge's number that was not added by hand in Meta's test recipients, or a message outside the 24-hour window. Do not debug it in the room.
3. Switch the WhatsApp room on `/presenter` back to "The city map" afterwards, so nothing lands in the demo room by accident.

### The spend cap hits

The cap notice is the design working. Say: **"We capped the spend in code, so a demo cannot run away. Here it has kicked in, and look what still works."**

- A typed report still becomes a pin, through a keyword sorter, and still merges.
- The reply is a short notice, "Saathi has used today's demo budget, so this reply is short. Your report is on the map.", with no voice. A voice note at the voice cap gets a message asking the person to type.
- The officials' dashboard and the memory's replay still work, because they read stored reports and count in code.
- `/presenter` shows the cap in its budget card. Daily caps count by the Indore day and start again at midnight IST. If it is the total cap, play the video for the voice parts.
- Do not raise a cap in the room.
- To lower the risk: after the morning reset, open `/memory?room=demo` once, so the plan is already stored (the contract stores it on the first request after a reset).

### Other small things

- **A phone's browser blocks the microphone.** Tap a suggested line or type; in `/chat` the file button sends a recorded note.
- **A judge cannot scan the QR.** Read out the address under it, `indore-saathi.vercel.app/chat?room=demo`.
- **The tour shows a plain error.** Press Skip and go on to the next chapter. If it keeps failing, use the scripted path.
- **A tour says it has used its turns for the day.** Open `/tour` in a private window. That makes a new sandbox. (Derived from the 30-turns-a-day limit per tour room; check it on 13 Dec.)
- **A judge asks something you do not know.** Say **"I do not know, and I will not guess. Here is where I would look,"** and point at the "Shows in" line of the nearest question above. Never quote a number from memory: read it off the tour's last chapter or the "Numbers you may say" table.

### The scripted path (if `/tour` misbehaves)

Same words as the six chapters, on the pages themselves, all with `?room=demo` after a reset:

1. `/chat?room=demo`: say the chapter 1 lines, then the voice note (chapter 2).
2. `/?room=demo`: the map and the merge; send three more notes from the file button, or the Hindi, English and Hinglish test notes (chapter 3).
3. `/official?room=demo`: assign, ask, close with the sample photo (chapter 4).
4. `/memory?room=demo`: Replay, then Accept (chapter 5).
5. `/how?room=demo`: the last turn's trace and the architecture (chapter 6).

## Between runs, and at the end of the day

- **A new judge on the same laptop, in the tour:** press "Start over" in the tour. That resets that sandbox only. Or open `/tour` in a new private window.
- **After anyone used `/chat?room=demo` or the scripted path:** go to `/presenter` and press "Reset the demo room". The map shows only the seeded pins afterwards (DEMO.md line 13).
- **The public city map** (`/`, no room) is never reset by the presenter. Leave it alone.
- **At the end of the day:** switch the WhatsApp room back to "The city map", close the QR tab, and leave the video on its first frame for the next day.

## The leave-behind

One A4 page to hand to a judge: the problem in two lines, the loop in five steps, three numbers with their date, a QR code that opens `{{TOUR_URL}}`, and the live and repo links. It is built from `docs/deck/leave-behind/leave-behind.html.tpl` and the numbers in `numbers.json`:

```sh
uv run scripts/deck/leave_behind.py pdf     # out/deck/leave-behind.pdf and out/deck/leave-behind.png (needs network for the fonts)
```

Print it on the night of 13 Dec (a few copies are enough), or share the PDF by AirDrop. After any new benchmark, run `uv run scripts/deck/cost.py` and then `uv run scripts/deck/leave_behind.py` to refresh this runbook and the leave-behind together; the page never carries a number typed by hand. The PDF is in `out/`, which is not in git: rebuild it on a machine with network if it is missing.
