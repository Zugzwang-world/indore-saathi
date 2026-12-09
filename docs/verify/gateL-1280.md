# Gate L at 1280x720 (verifier, 9 Dec 2026)

Build: https://indore-saathi-9g6mhh83t-hrizzup.vercel.app (the freeze, `2a96ffe`, tag `loop1-rc`), Playwright under `vercel env run`, token sent only to that host. Live room **t-l1y33g** (mark's menu, Start over, rail to chapter 3, "Do it for me", rail to chapter 6, keys only). Fixture rooms (`?mock=1`): t-l3lbop (phone), t-l5utfa (pointer), t-l43ubl (reduced motion). Scripts: `/tmp/gateL-1280/` (results in `out/*.json`). Shots: `out/verify-img/gateL/1280/`.

- **L1 PASS.** Rail: six chapters. Rail to chapter 6 gives at=0, idle. The dial's box is 321 px, 45% of the height (`11-arrival.jpg`). Two shots 1 s apart differ in 621 px, all inside the dial's box. Nothing differs outside it (`10-arrival-a/b.png`, `10-arrival-diff.png`).
  - No `ln-`/`lf-` element and none of B12's frame titles anywhere in the story. "Under the hood" matched, but it is chapter 6's own label.
  - Pointer over the ring's five stops: only the stop's label gets an underline (`65-hover-diff-1.png`). No picture beside the ring changes.
- **L2 PASS.** Each press played one beat (at=k, playing), and it held its poster at t=duration with no move 2 s later. → for beats 1, 2, 4 and 6; PageDown for beats 3 and 5.
  - A press 1 s into beat 6 landed on its poster, with → and with PageDown (`52-landed-poster6.jpg`).
  - ← and PageUp each showed the previous poster with no replay. ← walked 7 to 0, a poster each time. ← on the arrival went to chapter 5 (`55-left-from-arrival-ch5.jpg`).
  - **→ on the future page does nothing.** It stays at 7, the page does not scroll, chapter 6 stays (`53-right-on-future.jpg`).
- **L3 PASS** (measured). On the arrival, the six posters and the future page, no text sits outside the stage, the scene box or the viewport.
  - **Nothing is under 18 px.** The smallest is exactly 18 px on every screen: each beat's line, the arrival's eyebrow and buttons, and the future page's small lines and links. The smallest SVG text is 18.6 px.
  - The figure landed this long before each beat ended: beat 2 4.0 s, beat 3 7.9 s, beat 4 2.2 s, beat 5 2.3 s, beat 6 8.0 s. Beat 1 has no figure. Shots: `2N-beatN-figure.jpg`.
  - Each poster reads alone (`31` to `36-posterN.jpg`, `41-future.jpg`), except for notes 2 and 3 below.
- **L5 PASS.**
  - The model's label "Simulated history, a real model…" shows under the dial on the arrival and on beats 1 to 5, and under beat 6.
  - Beat 3 shows "Six months of Indore, simulated" and "Simulated. Real places, real festival dates."
  - "Simulated replay. Crews simulated." is already up when the time to fix lands (9.7 s).
  - "Sample report" shows on no poster: the thread is his own report. On fixtures it shows on poster 1 (`81-reduced-poster1.jpg`).
  - Beat 4 shows "Trained once, on the simulated half year." Beat 6 shows "Rang Panchami at Rajwada?" and "27 Mar 2027".
  - None of the banned words, in what shows or in chapter 6's whole text. The only percentage is "68%", his chance.
- **L8 (my part) PASS.**
  - `/how` and `/memory?view=model` (fixtures): HTTP 200, no page or console errors (`60-how.jpg`, `60-memory-model.jpg`).
  - No sideways scroll at 1280 (arrival, every poster, the future page) or at 390x844 (chapter 6, each poster, the future page).
  - The phone shows the list: the model's label, posters 1 to 6 each with title, line and drawing, then the future page (`70-phone-ch6.jpg`, `71-phone-poster1..6.jpg`, `72-phone-future.jpg`).
  - Reduced motion: each key put its beat straight on its poster within 80 ms, and the future page showed built at once (`81` to `87-reduced-*.jpg`).
  - No sound in chapter 6 or on the future page, live or on fixtures. The only sounds were in chapter 3, after his press: the silent unlock clip and the spoken reply.

**Anything else that looked wrong** (owner)
1. Chapter 3: his pin's photo on the map is an empty dark square, because `/api/issue/photo?room=t-l1y33g&id=r_s2aqrtvm` returned 404 (`05-ch3-pin-on-map.jpg`). Owner: REPORT, or API for the route. This is outside B13.
2. Poster 2 at 1280: the before-and-after names are cut to "reports...", "last 7..." and "last 14..." (`32-poster2.jpg`). Owner: S2. Fixed after the freeze in `e80fcfb`, not on this build.
3. Poster 5 lists "Rajwada food stalls" twice and shows "68% → 68%", an arrow with no change (`35-poster5.jpg`). Owner: S1. Fixed after the freeze in `29f5778` and `bd1d368`, not on this build.
4. Phone, poster 1: the poster's frame cuts off the bottom of "8 AI agents" (`70-phone-ch6-zoom-agents.jpg`). Owner: ENGINE (`Posters.tsx` box) with S1.
5. Phone, poster 4: one drawn element reaches x=398 but is clipped. There is no sideways scroll and nothing visibly cut.
6. After a rail click, the rail keeps its highlight box on "The city learns" even when ← has moved the page to chapter 5. Owner: STAGE (Rail), minor.

**Paid AI calls: 1** (chapter 3's `/api/turn`). The shared ledger moved by anthropic +0.0145 USD and elevenlabs +0.0042 USD over that step, and by nothing over the rest of the walk. Other calls were free: `/api/reset` twice and `/api/ops/open` once. No paid call on fixtures. Room: t-l1y33g.
