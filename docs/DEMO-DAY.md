# Demo Day runbook: Mon 14 Dec 2026, Brilliant Convention Centre

For the presenter. Written on 26 Nov 2026 from B4 part A item 7, B3 item 2e and DEMO.md. Nothing is built after 30 Nov (DECISIONS 23), so on the day you only reset, switch and talk. Do not deploy, change a key or raise a cap in the room.

The product is at https://indore-saathi.vercel.app. The judges' tour is `/tour`. The presenter's page is `/presenter`. The fallback video is `~/Desktop/indore-saathi-demo.mp4`.

The fallback video is the product recorded from production: about two and a half minutes, narrated in Saathi's voice, with captions, in the same order as the tour (a stylised 3D shot from Rajwada to the venue, labelled "Stylised 3D" on screen, then the live map, a Hindi voice note and the merge, the official's close, the city's memory, under the hood, then the end card). It has one marked slot for the founder's WhatsApp-on-a-real-phone clip; if it still shows the slot card on the day, say so in one sentence and move on. Its title cards are AI-generated pictures, labelled so. To remake it: `uv run scripts/video/capture.py segments` (the 3D opening comes from the 3D lane's `out/3d/opening.mp4`), then `scripts/video/make_video.sh`, then copy `out/video/demo.mp4` to the Desktop (only before the freeze on 30 Nov).

This file is written by hand and holds no measured numbers. When you need one (time to pin, first audio, accuracy, cost), read it off the tour's last chapter: it shows the numbers with their date and the number of test notes. Never quote one from memory.

## The five steps (before the judges arrive)

1. **Open `/presenter` and look at the three lights.** Spend, the store and the last keep-alive should be green. If one is red, read "If something fails" below before anything else.
2. **Reset the demo room.** Press "Reset the demo room". It says "Reset at HH:MM" and how many pins it built, all simulated. The public city map is not touched.
3. **Switch the WhatsApp room to the demo room.** Under "WhatsApp reports land in", pick "The demo room". Do this only if WhatsApp is on for this demo, meaning a judge's number was added by hand in Meta's test recipients. Otherwise skip it.
4. **Put the QR code on the screen, full screen.** It says "Scan to talk to Saathi" and opens the Saathi chat in the demo room on a judge's own phone. The address under the code is for anyone who cannot scan.
5. **Open `/tour` in a second tab** and start at chapter 1. If the tour misbehaves, use the scripted path below. Keep the video ready: `~/Desktop/indore-saathi-demo.mp4`, opened in its player on the first frame, in another window.

The night before (13 Dec): play the video once with sound, charge the laptop and phone, pack the charger, switch on the phone's hotspot once to check it connects, and walk DEMO.md on the live address (CHECKLIST 10). After the induction on 7 Dec, rehearse the script below once, aloud.

## What to say, chapter by chapter

About five minutes if you talk straight through. Use Next; do not wait for the judge to finish reading. If the judge wants to drive, hand over the laptop or let them scan the QR and keep talking. Short sentences, plain words. Say the bold part, do the rest.

### Chapter 1: the problem

- Say: **"Cities now take complaints on WhatsApp. Indore's own corporation announced a bot in July."**
- Say: **"But every complaint goes into a private chat. Nobody sees the city. The official gets a pile of messages. And the next event starts from zero."**
- Say: **"Indore Saathi is the layer on top: one shared picture, one closed loop, and a memory."**
- Do: press Next.

### Chapter 2: your turn

- Say: **"Your turn. Talk to it, in Hindi, English or Hinglish."**
- Do: let the judge hold the talk button, or tap the first suggested line. The line to use: "Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain." If the microphone is blocked, tap a suggestion or type it.
- Say: **"Hear that. It answers in your language, by voice, within a few seconds. And the pin lands on the map where the food court is."**
- Say: **"The card says you are the first to report. That is about to change."**

### Chapter 3: watch the map merge

- Do: press Watch.
- Say: **"Three more people report the same bins: one in Hindi, one in English, one in Hinglish."**
- Say: **"See the count go two, three, four. It is still one pin, not four."**
- Say: **"This merging is code, not AI. Same kind of problem, within 120 metres, within 12 hours."**

### Chapter 4: you are the official

- Say: **"Now you are the official. The merged pin is at the top of your queue."**
- Do: press Assign. Say: **"Assigned to the sanitation team."** The pin turns assigned on the map.
- Do: press Close, choose "Use sample photo", confirm.
- Say: **"Now look at the citizen's chat. It says Fixed, with the official's note and the photo."**
- Say: **"Everyone who reported it is told. The photo goes to officials only, never to the public map."**
- Do: tap "What is urgent near the venue?"
- Say: **"The dashboard answers from the stored reports, and it shows the tools it called. Every number comes from a tool, not from the AI's imagination."**

### Chapter 5: the city remembers

- Do: press Replay.
- Say: **"This is the last event. It is simulated data. The reports appear in time order. Watch the garbage bunch up at the food court after ten at night."**
- Say: **"Now the plan appears. Nobody asked for it."**
- Say: **"Each line has a number, and the count it rests on. Extra sweepers at the food court from ten, because of the reports counted last time."**
- Say: **"The numbers are counted in code. The AI only words them."**
- Do: press Accept. Say: **"One tap, and the plan is accepted."**

### Chapter 6: under the hood

- Say: **"This is your own report from a minute ago, step by step. Each step shows its model, its effort and its milliseconds."**
- Do: point at time to pin and time to first audio on the card, and read them off it.
- Say: **"The AI sorts, words and speaks. Plain code places, merges and counts."**
- Say: **"These numbers come from our own labelled test notes. The test voices are synthetic, from the same vendor as the transcription, so treat the numbers as a best case."**
- Say: **"The background reports are simulated, and the map says so."**

### The end card

- Say: **"Everything you saw is live, and it needs no login. Scan this to try it on your own phone."**
- Do: show the live map link and the repo link.

## Questions you may get

- **"How is this different from Indore's own WhatsApp bot?"** The bot takes a complaint into a private chat. Saathi adds the shared map, the loop that tells the reporter, and a memory that plans the next event.
- **"Where is the AI, and where is code?"** The AI hears, sorts, words and speaks. Code scrubs personal details, places, merges and counts. The memory's numbers are counted in code, and a number in the AI's wording that is not in the counts fails a check.
- **"Is the data real?"** Live reports come from us and people we invited. The background is seeded, labelled simulated, and drawn hollow. Nothing personal is on the map.
- **"What does it cost?"** Read the cost per report off the tour's last chapter. The product also has daily and total spend caps in code.
- **"Does it work on real WhatsApp?"** Yes, on Meta's test number, for numbers added by hand. WhatsApp is a thin adapter over the same assistant core, so the browser chat works the same way.
- **"What next?"** A venue template for any event, more places, an interface language switch, official accounts with logins, and moderation beyond the publish check.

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

### The scripted path (if `/tour` misbehaves)

Same words as the six chapters, on the pages themselves, all with `?room=demo` after a reset:

1. `/chat?room=demo`: say the chapter 1 lines, then the voice note (chapter 2).
2. `/?room=demo`: the map and the merge; send three more notes from the file button, or the Hindi, English and Hinglish test notes (chapter 3).
3. `/official?room=demo`: assign, close with the sample photo, ask (chapter 4).
4. `/memory?room=demo`: Replay, then Accept (chapter 5).
5. `/how?room=demo`: the last turn's trace and the architecture (chapter 6).

## Between runs, and at the end of the day

- **A new judge on the same laptop, in the tour:** press "Start over" in the tour. That resets that sandbox only. Or open `/tour` in a new private window.
- **After anyone used `/chat?room=demo` or the scripted path:** go to `/presenter` and press "Reset the demo room". The map shows only the seeded pins afterwards (DEMO.md line 13).
- **The public city map** (`/`, no room) is never reset by the presenter. Leave it alone.
- **At the end of the day:** switch the WhatsApp room back to "The city map", close the QR tab, and leave the video on its first frame for the next day.
