# Demo path

<!-- The path a judge walks, as numbered lines. The verifier walks them on the live preview and reports pass or fail per line. Each line: one action, then what must be visible. Keep the opening moment first. Lines O1 to O7 came from docs/ops/DEMO-O.md when B7 City Ops merged (28 Nov 2026, DECISIONS 95 to 129); lines 5 to 7 moved from the tour's chapter 4 to `/official`, keeping their numbers. -->

Live URL: https://indore-saathi.vercel.app. Walk at 1440x900, and the lines marked (phone) at 390x844 too. The judges' path is the tour (`/tour`). The full gate is G1 to G3, lines 1 to 14 and O1 to O7, at both sizes, with voice. Walk in a fresh room: reset `demo` from `/presenter` first, or use the tour's own sandbox.

## Gate 1 (phase 1)

G1. Reset `demo` (`/presenter`), then open `/chat?room=demo` (phone). Hold the talk button and say "Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain" (or send the test note `n01` with the file button). A Hindi filler plays at once; the pin card says "first to report"; the spoken reply starts within about 5 seconds (4.4 to 5.5 s measured on production, 26 Nov). Then send `n02` (the same bins, in Hindi): the card says "2 people reported this".
G2. Open `/?room=demo` in a second tab before sending `n02`. The live garbage pin at the BCC food court is the topmost, readable marker (filled, not a hollow simulated ring) and its badge goes from 1 to 2 within a few seconds, without reloading.
G3. Open `/how?room=demo`. The last turn lists transcribe, understand, scrub, place, merge, store, reply and voice, each with its model (where one ran) and milliseconds.

## Chapter 1: the problem

1. Open `/tour`. Within 2 seconds a card states the problem in two lines (complaints go into private one-to-one chats; nobody sees the city's picture; nothing is learned for the next event) and shows a Next button. The map of Indore is behind it with simulated pins drawn hollow; it tilts into 3D from chapter 2.

## Chapter 2: your turn, report by voice or text

2. The tour opens the Saathi chat beside the map (phone frame on a desktop). Tap the talk button and speak, or tap a suggested line. A filler plays at once ("Haan ji, sun liya..."); the reply plays in the same language within about 5 seconds.
3. The new pin drops on the map, placed at the right spot, in the colour of its kind.

## Chapter 3: watch the map merge

4. Press "Watch". Three more reports about the same bins arrive (one Hindi, one English, one Hinglish); the pin's count goes 1, 2, 3, 4 instead of four pins. A caption says merging is code: same kind, within 120 metres and 12 hours.

## Chapter 4: you're the official (City Ops)

O7. The tour's chapter 4 ("You're the official") opens `/ops` in the sandbox: the chief posts the brief and the plan card; approve with one edit ("make it 5 sweepers"); the agents acknowledge; switch to the crew; the overflowing photo is rejected; the cleared photo is verified and closes the pin; the judge's own chat shows "Fixed". Chapter 5 then adds the chief's plan and lessons after the replay (lines 8 and 9). Both pass at both sizes. With WhatsApp off everything still works, and `/official?room=demo` shows the same tasks and links to `/ops`.

## Chapter 5: the city remembers

8. Press Replay. The past event's reports appear on the map in time order, with a clock; garbage bunches at the food court after 22:00.
9. The plan for the next event appears unasked: each line has a number and the count it rests on (for example "4 extra sweepers at the food court from 22:00, because 23 garbage reports came after 22:00 last time"). Press Accept; the plan shows accepted. Then the chief's plan and lessons follow (O7): the sweepers "edited by the official, counted 4", verified and closed.

## Chapter 6: under the hood

10. The judge's own report from chapter 2 is shown step by step: model, effort and milliseconds per step, time to pin and time to first audio.
11. The architecture card shows the channels, the one assistant core, the code steps (merge, place, counts) and the AI steps (sort, words, summary), the store, and the measured numbers from the benchmark.

## The officials' dashboard (`/official`, the desktop control room)

Setup for lines 5 to 7: reset `demo` (`/presenter`), then G1 (`n01` and `n02`), so the food court's garbage pin is open with 2 reports.

5. Open `/official?room=demo`. The queue opens with the merged garbage pin on top. On a fresh room nothing is urgent; an urgent pin, such as O6's, sorts above it. Press Assign; the pin turns "assigned" on the map.
6. Press Close, add the sample photo, confirm. The pin turns "closed"; in the chat, the citizen's thread shows "Fixed" (in English, then Hindi for Hindi and Hinglish reporters) with the official's note and the photo; on a phone the confirmation stays in view. The photo appears on the dashboard only, never on the public map.
7. Ask the dashboard "What is urgent near the venue?" (best right after Assign, before Close, while the merged pin is still active). The answer lists active pins near the venue with counts, and the tool calls are shown.

## City Ops (`/ops` and `/crew`)

Setup for O1 to O4: reset `demo` (`/presenter`), then in `/chat?room=demo` report "Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain" (or send `n01` and `n02`), so the food court's garbage pin is open with your own thread on it.

O1. Open `/ops?room=demo` at 390x844. Without asking, the chief posts three things, in English or Hindi as chosen, and the brief's voice plays:
- the brief: the 3 most urgent open pins, each with its count and place;
- the event plan as a card with Approve and Edit: 4 sweepers at the food court from 22:00, lights and 1 patrol on the parking road from 21:00, 2 volunteers at Gate 2 from 18:00, each with the count it rests on;
- two lessons counted from stored reports: a repeat hotspot and a peak hour.
O2. Hold to talk and say "Approve the plan, but make it 5 sweepers" (or type it). The sweepers item shows 5, marked "edited by the official", with the counted 4 still visible. Sanitation, Women safety and Traffic each post their acknowledgement in City Ops. Task markers (agent icon, status colour) appear on the map: on a desktop beside the phone, on a phone through the Map button.
O3. Open `/crew?room=demo&team=sanitation` (a second tab or phone). The task card shows the food court with its map pin. Send "Done" with the overflowing sample photo: it is rejected with a one-line reason, the task stays open, and the chief flags it in City Ops.
O4. Send "Done" with the cleared sample photo: it is verified, the food court pin closes, City Ops shows "Sanitation: done and verified", and the citizen's chat from the setup shows "Fixed" with that photo.
O5. In `/chat?room=demo`, report "BCC ke parking mein ek aadmi behosh hokar gir gaya hai". The reply says to call 112 now and has a tap-to-call button (`tel:112`), fully in view above the composer; in `/ops?room=demo` the Emergency agent posts that it is tracking it. The emergency is not on the public map.
O6. In `/chat?room=demo`, share a location (or name the place when asked) and say "Raat ko yahan akele chalna ladkiyon ke liye safe nahi". It goes to the Women safety agent, marked urgent, in City Ops.

## Always

12. (phone) `/` shows a QR code on desktop and a "Talk to Saathi" button on a phone; the QR opens `/chat` on a phone.
13. `/presenter`: step 1, one tap, resets the `demo` room to its seed; the map shows only the seeded pins afterwards. Step 3 is the auto crew toggle (simulated; it acts in `demo` and `bench-*` rooms only).
14. At the spend cap, a typed report still makes a pin, and the reply says Saathi has used today's demo budget. An emergency at the cap still gets the fixed "call 112" reply with its button.
