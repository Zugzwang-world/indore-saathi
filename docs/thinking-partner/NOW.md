# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 30 Nov 2026, evening IST. **B8 and B9 are on production, tagged `final-freeze`** (main 61a0fff); since then only `/privacy` and the WhatsApp keys (DECISIONS 200). The B9 lead did the production step (docs/briefs/B9-final-build.md); the main Coordinator held main still until then.

## For the kit, later

- Absorb the founder's question rule (CLAUDE.md, Founder communication; DECISIONS 131) into the kit's template and skills.
- Absorb his new drawing workflow: he draws the frontend story flow on paper and explains it by voice; Claude Code configures everything underneath.

## For the final brief (founder, 30 Nov 2026)

- On WhatsApp the quick acknowledgement "मिल गया! इसे मैप पर लगा रहे हैं। Got it, placing it on the map." fired on a plain "hi" before Saathi knew it was a greeting; it should go only when the turn is a report.
- `/api/whatsapp` counts status webhooks but neither logs nor stores them, so a failed delivery is invisible from our side; log a failed status's error code and title at least.

## Where it stands

- **Live:** https://indore-saathi.vercel.app is the six-chapter story at `/` (B8's structure, finished in B9): the landing's one-minute pitch and reel; Rajwada in 3D with Saathi as a tour guide; reporting by voice with a live photo on a map that mirrors the phone; the report becoming the city's data and splitting across agents; the city acting through a family tree of agents and crews with eight honest flows; and the city learning from a real model trained and validated on 180 simulated days. The app pages (`/map`, `/chat`, `/ops`, `/crew`, `/official`, `/memory`, `/how`, `/explore`, `/presenter`) carry the same upgrades. Points and coins are gone everywhere.
- **Gates:** gate F 18 of 18 lines at 1440x900 and 390x844 with voice, on the preview and on production (docs/verify/gateF-A-20261130-1345.md, gateF-prod-20261130-1510.md); G1 to G3, lines 5 to 7 and O1 to O6 pass too. DEMO.md now leads with F1 to F9; the old tour's lines retired with `/tour`.
- **The model** (docs/story/MODEL-SPEC.md, model/NOTES.md "Read this first"): at day 90, 222 of 560 top-20 hotspot hits against the best baseline's 174 (+8 to +28 percent across seven simulated worlds); the chief's replay 4.01 h to fix against 4.41 h first come, first served; decisions written by Opus 5.5 and number-checked. Always labelled simulated; never "trained on citizens' data".
- **Decisions:** DECISIONS 132 to 199 (B8 and B9, folded from docs/story/LOG.md, whose summary sits at its top).
- **Spend this run:** Anthropic about 10.2 of 20 USD (preview testing 3.45, production gate 1.41, the model's Opus calls 5.38), ElevenLabs about 2.3 of 10, fal 0.58 of 10. Production's live ledger: 7.80 of 30 USD Anthropic and 2.40 of 10 ElevenLabs; no daily limit (refinement C), the totals are the hard stop.
- **`city`** reseeded after the merge (52 pins, 126 reports, 2 events, with reporter data).
- **WhatsApp** (DECISIONS 200): all five keys on Vercel, room `demo`, `/api/whatsapp` passes Meta's verify, `/privacy` live, a 1024 px स icon on the founder's Desktop for Meta. Webhook configured in Meta (callback ours, `messages` field on) and our app subscribed to WABA 1860711665064071 (DECISIONS 201). Meta still delivers only dashboard test webhooks while the app is unpublished.
- **WhatsApp replies are not delivered** (DECISIONS 202): the first real test (16:35 IST) reached Saathi and made a pin in `demo`, and Meta accepted all four replies, but every one then failed with 131031 "Business Account locked".
- **Blocked:** Meta health says BLOCKED: payment method error on the WABA, business not verified, business profile missing legal name, country and website. Replies inside the 24-hour window are not blocked by these.

## Next

1. **Tomorrow, the deliverables pass** (not in B9): the README, deck, submission video, form and leave-behind describe none of B8 or B9 yet; `README.md` and `docs/submission.md` still call `/` the live map and `/tour` the tour, and the AI evaluation reads them. Lead with the hit rate and deviance skill, never MAE; quote the model's +8 to +28 percent range; numbers only from `web/content/numbers.json` (the `MODEL_*` and `REPLAY_*` keys are new).
2. Then B4 part B with the founder: finish Meta (publish the app with /privacy as the privacy URL and the icon), the WhatsApp clip, uploads, the repo public, the form.

## Founder asks

- **Look at the pack:** `~/Desktop/indore-saathi-final/` has every chapter at both sizes and the reel, numbered in story order.
- **Known, your call** (DECISIONS row for B9 decision 24): a Hinglish line spoken (not typed) gets "Fixed" in Devanagari, because the transcript comes back in mixed script; on a phone chapter 3's chat sheet closes itself after the first pin; the spoken one-tap approve starts about 9.5 s after the tap; at 390 the landing's reel is cropped to the map side.
- **The model's honesty notes** for the pitch: the simulated world was reshaped after the first run to hold more learnable structure, and most of the replay's gain is placing crews ahead (4.41 → 4.17 h with the day-1 models), the learned model adding 4.17 → 4.01 h.
- Still open from before: the ElevenLabs balance (never checked; nothing was refused tonight), one native read of the Hindi text, the real-phone mic test.
