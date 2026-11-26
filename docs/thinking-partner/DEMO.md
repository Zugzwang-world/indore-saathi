# Demo path

<!-- The path a judge walks, as numbered lines. The verifier walks them on the live preview and reports pass or fail per line. Each line: one action, then what must be visible. Keep the opening moment first. -->

Live URL: https://indore-saathi.vercel.app. Walk at 1440x900, and the lines marked (phone) at 390x844 too. The judges' path is the tour (`/tour`, phase 3); until it exists, walk the same steps on the pages named in brackets.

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

## Chapter 4: your turn as an official

5. The dashboard opens with the queue, the merged garbage pin on top. Press Assign; the pin turns "assigned" on the map.
6. Press Close, add the sample photo, confirm. The pin turns "closed"; in the chat, the citizen's thread shows "Fixed" (in English, then Hindi for Hindi and Hinglish reporters) with the official's note and the photo; on a phone the confirmation stays in view. The photo appears on the dashboard only, never on the public map.
7. Ask the dashboard "What is urgent near the venue?" (best right after Assign, before Close, while the merged pin is still active). The answer lists active pins near the venue with counts, and the tool calls are shown.

## Chapter 5: the city remembers

8. Press Replay. The past event's reports appear on the map in time order, with a clock; garbage bunches at the food court after 22:00.
9. The plan for the next event appears unasked: each line has a number and the count it rests on (for example "4 extra sweepers at the food court from 22:00, because 23 garbage reports came after 22:00 last time"). Press Accept; the plan shows accepted.

## Chapter 6: under the hood

10. The judge's own report from chapter 2 is shown step by step: model, effort and milliseconds per step, time to pin and time to first audio.
11. The architecture card shows the channels, the one assistant core, the code steps (merge, place, counts) and the AI steps (sort, words, summary), the store, and the measured numbers from the benchmark.

## Always

12. (phone) `/` shows a QR code on desktop and a "Talk to Saathi" button on a phone; the QR opens `/chat` on a phone.
13. `/presenter`: one tap resets the `demo` room to its seed; the map shows only the seeded pins afterwards.
14. At the spend cap, a typed report still makes a pin, and the reply says Saathi has used today's demo budget.
