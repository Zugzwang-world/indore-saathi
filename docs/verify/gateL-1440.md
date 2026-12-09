# Gate L at 1440x900 (verifier, 9 Dec 2026)

Build: https://indore-saathi-9g6mhh83t-hrizzup.vercel.app (fixed deployment URL, run under `vercel env run`). Live room **t-l14g7q** (Start over, chapter 3 "Do it for me", rail to chapter 6, keys only). Fixture rooms t-l14m02 to t-l14m06 (`?mock=1`, every non-GET /api refused). Shots: `out/verify-img/gateL/1440/` (live-*, m-*). Scripts and raw JSON: `/tmp/gateL-1440/`.

- **L1 PASS.** Arrival at=0 idle; the dial sits large on the right (413 px box); two shots 1 s apart differ in 2,163 px, all inside the dial's box (bbox 1144,423 to 1192,491: the ring's light); no `lf-`/`ln-` element (B12's frames) anywhere, live and after "Do it all for me"; the rail shows 6 chapters. live-10-arrival-a.png, live-11-arrival-b.png.
- **L2 PASS.** Each press plays one beat (at=k playing, then held at t=duration, 12.1 to 20.1 s) and waits for the next press. A press during beat 5 at 2.5 s landed on poster 5. PageDown during beat 6 at 3.0 s landed on poster 6. ← from poster 6 showed poster 5 with no replay. PageUp showed poster 4. PageDown played beat 2. ← on the arrival goes back to chapter 5 (fixtures: m-l2-left-on-arrival.png). **→ on the future page does nothing**: it stays at 7 and the page does not move. ← then shows poster 6. live-30 to live-33, live-42-right-on-future.png.
- **L3 PASS.** All six posters, the arrival and the future page keep every text inside the stage and the viewport (0 outside). Smallest text: 19 px in the beats, 18 px on the arrival and the future page. Figure landed (full opacity), against the beat's length:
  - Beat 1: "8 AI agents" at 9.2 of 12 s (2.8 s lead)
  - Beat 2: "18" at 7.9 of 12 s (4.1 s)
  - Beat 3: "20,155" at 7.1 of 15 s (7.9 s)
  - Beat 4: "1,927" at 12.6 of 15 s (2.4 s)
  - Beat 5: "4.01 h" at 9.2 of 12 s (2.8 s; the dial's figure 9.8 s, 2.2 s)
  - Beat 6: "222" at 11.5 of 20 s (8.5 s)

  Each poster reads alone, with the beat 2 and beat 5 notes below. live-21 to live-26-poster-N.png, live-41-future-built.png.
- **L4 live half PASS as written.** Compared the page's two `/api/model/forecast` responses, which were identical, against chapter 6.
  - The update: Rajwada food stalls (rajwada-stalls), slot 18-21, p_any 0.68 to 0.68, rank 4 to 3. Moved: c1 5→6, c7 12→13, c14 27→28, c28 89→90, c7_place 53→54, backlog 1→2, backlog_agent 3→4.
  - Beat 2: 6 amber tokens, which equals the 6 moved signals among the 18 (backlog_agent is not one of the 18). The three shown before and after are 5→6, 12→13, 27→28 (c1, c7, c14). Place and slot read "Rajwada food stalls 18:00 to 21:00".
  - Beat 5: his amber row reads "Rajwada food stalls 68% → 68%", third in the list. That matches p_any and rank.after 3. But see defect 1.
- **L5 PASS.** "Simulated history, a real model…" under the dial on the arrival and every beat; "Simulated. Real places, real festival dates." in beat 3. "Simulated replay. Crews simulated." under Time to fix in beat 5 (fades in at 8.1 s, Time to fix at 7.95 s). **"Sample report" shows on no poster:** the thread is his (his Hinglish words on the chip). "Trained once, on the simulated half year." in beat 4. "27 Mar 2027" in beat 6 (date shown, not checked against a calendar). None of retrains, accurate, trained on citizens' data, MAE, WhatsApp, coins or cleanest on the arrival, the six posters or the future page. The only % is beat 5's chance, 68%→68% (a chance, not a gain). The future page says "Indore showed India how to be clean." (past tense, claims no rank).
- **L8 part PASS** (fixtures, Start over first).
  - **S1:** the four parts played once over about 23 s, then held. ← ← → stepped 3→2→1→2 and it held. No video or audio element, QR, sound button or sound.
  - **S2:** the slider stayed on "1 of 4" for 6 s, with no endless animation. → went to 2 of 4, ← back to 1. No model name. The 3D canvas (703x640) and "not to scale" are there.
  - **S3:** three raised pins, all inside the map. The women's-safety pin carries two tags (Women safety, Streetlights). The captions say "Sent to Sanitation / Women safety / Traffic". The parameter card has 9 fields.
  - **S4:** each category climbed 1→10, equal to the map's 10/10/10. The word "agent" first appears at the hook. The next → goes to chapter 5.
  - **S5:** the chief's first message lists the three Rajwada cases at 10 reports each, with no approve button. Sanitation's and Women safety's chats each hold a card ("Approve and dispatch"). The bins case ran to "Fixed, in your chat". Chapter 5 is 900 px tall.
  - **S7:** no floating bar. No model or partner name on chapters 1 to 5 or `/crew`. No WhatsApp or coins. Labels present. No sideways scroll on any chapter, chapter 6, the future page or `/crew`. The only sound was the silent 0.01 s unlock clip after a press. "Do it all for me" reached the future page in 161 s (m-s7-doitall-end.png).
  - Live: chapter 6 made no sound. The one real sound was the 7.5 s spoken reply in chapter 3, after "Do it for me" was pressed.

**Anything else that looked wrong**
1. **Beat 5 shows "Rajwada food stalls" twice (lane S1).** `scenes/b5-crews.tsx:79` matches his row by place id or name only, not by slot. Tonight's top five held Rajwada twice: 21-24 at 83% (the first) and his own 18-21 at 68%. His amber row took the 21-24 slot's place, and his own slot shows again as a plain row under it. The list reads Rajendra Nagar, Sarafa Bazaar, Rajwada 68%→68%, Rajwada, Bengali Square, so the city's top spot is gone (live-25-poster-5.png). It will recur whenever his place holds two slots in the top five.
2. **Beat 2 cuts the before-and-after names (lane S2):** they read "reports…", "last 7…", "last 14…" (live-22-poster-2.png).
3. **Jumping by the rail from 3 to 6 crosses chapter 5 (STAGE/CITY, B12 behaviour):** chapter 5 counts as arrived and fires POST /api/ops/open (the chief's brief, chief mode, no voice). Spend shows no cost for it.
4. **Chapter 3's pin photo stayed black on the live path (REPORT/API, B12 code; this branch changes nothing under web/api/).** GET /api/issue/photo answered 404 at first load and 200 when fetched again later, so it was a race with no retry (live-02-ch3-pin.png).
5. **Minor (ENGINE):** the arrival's "Start" button is grey beside the amber "Do it for me", so it can read as disabled.

**Paid calls: one.** It was /api/turn, from chapter 3's "Do it for me". On the preview's ledger today: Anthropic 0 → 0.0165 USD, ElevenLabs 0 → 0.0089 USD (the reply's voice). The ledger is shared with any other walks running at the same time; these numbers match one turn. The dry run and all other checks ran on fixtures.
