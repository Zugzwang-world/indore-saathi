# B11 log: the final site and the submission

Brief: docs/briefs/B11-final-site-and-submission.md. Lead: Opus 5.5 xhigh, worktree .claude/worktrees/final, branch `final` from main `10f22fa`.

**Start: Mon 30 Nov 2026, 22:12 IST.** T+75 is 23:27 IST, before 23:35, so the hard stop is **23:27 IST** and the build window is not shortened.

| T | IST | Cut-off |
| --- | --- | --- |
| T+6 | 22:18 | Setup done, every lane dispatched |
| T+10 | 22:22 | `spot()` merged into `final` |
| T+12 | 22:24 | Narrator's voice chosen (else Sarah) |
| T+20 | 22:32 | Each lane's floor handed back and merged |
| T+35 | 22:47 | Safety video built |
| T+36 | 22:48 | Lanes' last hand-back |
| T+40 | 22:52 | Safety pack complete, form filled in Chrome, not submitted |
| T+45 | 22:57 | Freeze: merged, smoke, two walks, tag `final-rc` |
| T+53 | 23:05 | Production on the frozen build, tag `final`, repo public |
| T+55 | 23:07 | Filming done |
| T+64 | 23:16 | Final video built and checked |
| T+68 | 23:20 | Final video uploaded, link opens logged out |
| T+73 | 23:25 | Deck rebuilt with the link, fill.py, form updated |
| T+75 | 23:27 | **Hard stop** |

## Log

- 22:12 Start. Worktree `final` cut from main `10f22fa`; brief saved.
- 22:15 Lanes dispatched (PACE, LAND, CITIZEN, CITY, LEARN, BUILT, WORDS, VIDEO) and a scout; `final` pushed for its preview; `spot()` stub on `final` so every lane builds against the contract.
- 22:19 The form, read only (Hack2skill, Build 2036 > Submissions > Prototype Submissions; the founder was logged in): Challenges (required, select; "The Rise of New India" is an option); Prototype Brief (required, 1,024); tech stack (required, 1,024); GitHub Public Repository Link (required, 1,024); Demo Video Link (required, 1,024); Deployed Link (optional, 1,024); deck PDF (required, up to 5 MB). No video length limit stated: the brief's 3 minutes stands. No draft button seen; the page's feedback widget speaks of "your latest submission", which suggests resubmission, unverified. Closes 30/11/2026 11:59 PM IST. Challenge text (exact): "Starting with Indore and Madhya Pradesh, build practical innovations for fast-rising regional hubs—across AgriTech, civic governance, MSME digitization, skilling, and clean urban infrastructure." Tags: "Indore & MP · Bharat · Regional Growth". Screenshots in inbox/.
- 22:20 The narrator (R5): Monika Sogam, Natural Conversations (`EaBs7G1VibMrNAuz2Na7`), picked by the founder from three young Indian women's voices found through the ElevenLabs shared-voices API (Monika, Tara `P7vsEyTOpZ6YUTulin8m`, Naina `6BZyx2XekeeXOkTVn8un`). Our restricted key now speaks a library voice on `eleven_v4` through `scripts/tts.py` directly, with no "Add to My Voices" (DECISIONS 36 found otherwise on 26 Nov). Written to `web/content/voice.json` as `narrator_voice_id`, `narrator_voice_name`, `narrator_model`; Saathi's `voice_id` unchanged. Three samples cost 0.035 USD on the TTS ledger (0.886 of 3).
- 22:22 The scout (sources fetched 30 Nov 2026): Indore was India's cleanest city for the eighth year in a row in Swachh Survekshan 2024-25 (ThePrint, 17 Jul 2025); Swachh Survekshan 2025-26 is out (awards 11 Nov 2026): Navi Mumbai first, Indore second in the new Mentor City category with Depalpur (Daily Pioneer 11 Nov 2026; Time Out 12 Nov 2026; Gulf News 12 Nov 2026; PIB returned 403, unverified). The closing's source line becomes "India's cleanest city eight years in a row, up to Swachh Survekshan 2024-25." No word tonight says Indore is cleanest today. ElevenLabs docs: Voice Library voices usable "directly without saving them to My Voices"; `eleven_v4` confirmed as a model id.
- 22:20 Merged PACE's `spot()` (3675d31) into `final` at T+8: build and server type-check pass.
- 22:22 The form, pre-filled in the founder's Chrome (not submitted): challenge, Prototype Brief (1,014 of 1,024), tech stack (984), GitHub link, deployed link. The brief's two fields are single-line inputs on the form, so the pasted text joins the paragraphs with a space; `1-form.md` keeps it exactly as pasted. The form carries a reCAPTCHA on Submit: the founder's. YouTube Studio is signed in.
- 22:26 Merged the floors of LAND (3242049: R1, R3, R4, R5), LEARN (819a577: R15, R18) and BUILT (4891a14: R16); build and server type-check pass after each.
- 22:29 Merged WORDS (712bd1c), CITIZEN's floor (7133c4d: R17, R8, R7, beats), PACE's floor (5385f33: R6 in the runners) and CITY's floor (2671c85: R10, R11, R13). Every floor is in at T+17. Smoke on the first three floors: 22 of 22.
- 22:31 T+20 cut-off: every floor was merged by 22:29. BUILT's LAST (27cdae4) merged; the lead corrected the journey's photo line to match the code (the citizen's photo is checked by AI, web/server/report/check.ts). An early walk runs on the floors preview (https://indore-saathi-qft8qyddq-hrizzup.vercel.app).
- 22:38 **The safety pack is complete (T+26).** Safety video: 2:29, 1920x1080, yellow captions, frames checked every 5 s (no face, key or WhatsApp), built by VIDEO (b0be673, finished by the lead at 1367d25 after the lane was cut off by an API billing error), uploaded unlisted to YouTube in the founder's Chrome as a 9.4 MB copy (the browser tool takes 10 MB a file): https://youtu.be/gEesAaSel-0. Safety deck: 16 slides, 2.5 MB, VIDEO_URL set, rendered with Poppins and Poppins Medium. The form is filled (all fields, the deck attached), not submitted. The folder is on the Desktop with the safety version. VIDEO, LAND and CITIZEN agents stopped at 22:33 on an API error ('payment past due', oauth_org_not_allowed); their committed work stands.
- 22:39 Merged CITY's LAST (6c535f6: R12 in part), LEARN's LAST (72805ee: R14, chapter 6 as one 66 s story) and PACE's LAST (be7c77f). The lead moved chapter 6's model version ("b9-model-1", a code name the early walk saw) to hover. The early walk on the floors build (qft8qyddq, 1440x900, live) passed: "Do it all for me" 106.5 s to the end of chapter 6, every beat lit and captioned, R1, R3, R7, R8, R11, R13, R16, R17, R18 pass; /how and /privacy still say "channel" (their wording is frozen by the brief; for Demo Day).
- 22:40 **Freeze at 35a80bb (T+28).** Build and server type-check pass; nothing under "Leave alone" changed except `narrator_*` keys added to voice.json. Fixed deployment: https://indore-saathi-kls8f6ml6-hrizzup.vercel.app. gitleaks 8.30.1 on main..final (38 commits) and on web/public, docs, scripts: no leaks. The two walks (1440x900, 390x844) and the reviewer started; filming of the final video started on the same deployment. LAND (R2) and CITIZEN (R9) did not hand back (the agents stopped on the API error); their branches keep their committed work for the Demo Day layer.
- 22:40 The founder (at the Mac) found the uploaded safety video blurry (the 9.4 MB copy); asked for HD and said he uploads to YouTube himself from Downloads. HD safety copy: ~/Downloads/Indore-Saathi-demo-SAFETY-HD.mp4. FILM URL: https://indore-saathi-kls8f6ml6-hrizzup.vercel.app
- 22:44 Before the T+45 cut-off, two more changes went into the frozen build: PACE's phone fix (6e5d151, handed back 22:41: on a phone the spotlight is the element's own outline, as the overlay could blank the page) and the lead's guard for the reviewer's one risk (chapter 6's new story auto-started during "Do it all for me", fighting for the caption and scrolling back after the run; it now never auto-starts while a run goes or another part holds the spotlight). Reviewer (Opus, read-only, 35a80bb): runs OK; that one risk; nothing under "Leave alone" changed (voice_id unchanged, only narrator_* keys added; /how untouched; honest labels kept). **Frozen build: 5158751, https://indore-saathi-rnzgh7q9e-hrizzup.vercel.app.** Both walks re-pointed to it.
