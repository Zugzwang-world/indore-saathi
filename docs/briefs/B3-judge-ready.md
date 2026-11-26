# B3: Phase 3, judge-ready (the tour, Demo Day readiness)

From the thinking partner, 26 Nov 2026, written against main at `ff12618` plus B2. Build from this brief and say so in the hand-back.

**Night run (N0):** all of this runs tonight except item 2d, which needs the founder's phone.
- The tour's shell and chapters 1, 2, 3 and 6 start at once, on fixtures (`?mock=1`), in parallel with B2.
- Chapters 4 and 5 and item 2 follow gate 2.
- The voice guide's content (B2's Data extras) starts at once.

## Goal

- A judge with only the link walks the whole loop alone, on a laptop or a phone.
- Everything Demo Day needs works on 30 Nov, since nothing is built after it (DECISIONS 23).

Criteria: W, A and P for the tour; D for readiness.

## Item 1: `/tour` (L, UI with small API touches; PLAN 21)

### Sandbox

- On first open, make a room `t-` plus 6 characters, keep it in localStorage, and call `POST /api/reset` on it, which seeds the city background and the past event.
- "Start over" resets the room. The 30-turns-a-day limit already applies.
- The tour keeps the judge's chat user id, so chapter 4's "Fixed" lands in their own thread.

### Layout

- **Desktop:** the map fills the screen, the chapter card sits bottom-left, and the Saathi chat opens in a phone frame on the right when a chapter needs it.
- **Phone (390x844):** the chapter card on top and the map below; the chat goes full-screen when needed.
- Every chapter has Back, Next and Skip, plus a row of six progress dots.

### Chapters (DEMO.md 1 to 11)

1. **The problem.** The two-line problem card, plus one line of cited prior art: Indore's own WhatsApp complaint bot, July 2026, where each report goes into a private chat (`problem.md`). Next.
2. **Your turn.** The chat opens with three tappable suggested lines (Hindi, English, Hinglish) and hold-to-talk. The first chip is the food-court bins line. If the mic is denied, the chips still work. The new pin drops and the camera eases to it.
3. **Watch the merge.**
   - "Watch" sends test notes about the same bins through the real pipeline, in parallel, each labelled "test note" in the feed.
   - If the judge's chapter-2 pin is garbage at `bcc-food-court`, send 3 notes. Otherwise send 4, so the count still runs 1, 2, 3, 4.
   - Caption: merging is code, meaning same kind, within 120 m and 12 hours.
4. **You're the official.** The officials' view of the sandbox, with the merged pin on top. Assign, then close with "Use sample photo". The judge's own thread shows "Fixed" with the photo. One chip: "What is urgent near the venue?"
5. **The city remembers.** The replay, the plan and Accept, reusing `/memory`.
6. **Under the hood.**
   - The judge's own chapter-2 report: its trace step by step, with time to pin and time to first audio.
   - The architecture card.
   - The benchmark numbers from `numbers.json`, with the date and N, and the honest line about synthetic test voices (B4 item 2).

**End card:** links to the live map and the repo, plus a "Try it on your phone" QR.

### Entry and failure handling

- `/` shows a "Take the tour" button. The form's Deployed link is `/tour` (B4).
- No dead ends:
  - A failed call shows a plain message and the chapter's Skip.
  - At the spend cap, the cap notice shows and the chapter carries on, because the rules sorter still pins the report.

### Done when

- DEMO.md lines 1 to 11 pass at both sizes, on the live URL, from a fresh browser.
- Two tours running at once in two browsers never see each other's reports.

## Item 2: Demo Day readiness (S and M; CHECKLIST 14 to 18)

### a. The voice guide (Must 6, the last feature built)

- "Rajwada ke baare mein batao" or "Tell me about Rajwada": the understand step returns not-a-report, with intent `place_story` and the `place_id`.
- The reply speaks that place's sourced `story_en` or `story_hi` from `places.json`. No history is made up by the AI.
- On the map, tapping Rajwada shows "Hear its story".
- **Done when:** both the Hindi and the English ask in `/chat` play the sourced story, and the trace shows the reply came from content.

### b. Spend caps proven

- On a preview with `SAATHI_FORCE_CAP`, DEMO.md line 14 passes:
  - a typed report still pins
  - the cap notice shows
  - a voice note gets the "please type" notice
- Tonight, keep the current caps. The ElevenLabs caps are re-sized in the morning, once the founder has read his balance.

### c. Speed, one attempt

- Phase 1's `api-speed` branch already does this: a shorter reply, with the voice starting on the first sentence. Merge it if the benchmark's first-audio p90 drops and DEMO.md stays green. Otherwise revert and log it.
- Don't make a second attempt tonight. The fillers already cover the wait, so this is polish, not a gate.

### d. Real phones (founder ask; morning, skipped tonight)

- The founder scans the QR with his own phone and sends one hold-to-talk voice note.
- If the mic fails in his phone's browser, fix it, or fall back to the file button, and log it.

### e. `/presenter` as the run-sheet

- The page lists the Demo Day steps in order:
  1. reset `demo`
  2. switch the WhatsApp room to `demo`
  3. open the QR full-screen
  4. open `/tour` or the scripted path
  5. the fallback video's path on the laptop
- It reads `/api/health` and shows green or red for spend, the store, and the last keep-alive.

### f. City room

- Officials' writes on `city` stay blocked (B2).
- Reseed `city` by script just before submission.

## Gate 3

- `/kit:freeze` on main.
- The verifier walks DEMO.md G1 to G3 and lines 1 to 14 at 1440x900 and 390x844, with the report in `docs/verify/`.
- After the freeze, only fixes merge, plus B5's isolated `/explore` route under B5's rule, and the morning's WhatsApp configuration. Then B4 part A.
