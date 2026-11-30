# B11: the final site and the submission, in one run

From the thinking partner, 30 Nov 2026, about 22:10 IST, written against main at `10f22fa` (B10 on production, tagged `core-freeze`). The founder asked for this run at 21:56 IST: his 18 refinements (R1 to R18) and everything the submission needs, in one run with a hard stop. Build from this brief and say so in the hand-back.

**Size:** L. Six build lanes and two submission lanes in parallel worktrees, one lead.

**The form closes tonight, Mon 30 Nov 2026, at 23:59 IST.** A smaller run that lands is worth more than a larger one that doesn't. The run is planned so that a complete submission exists by minute 40 and only gets better after that.

## The clock

The founder asked for a hard stop, so for this run only, phases have cut-offs. T is minutes from your start. **The hard stop is T+75 or 23:35 IST, whichever comes first.** If 23:35 comes first, take the missing minutes out of the build window (T+6 to T+36); the safety pack and the last 30 minutes never shrink. Write your start time and every cut-off in IST at the top of `docs/final/LOG.md` before anything else. At each cut-off, act on what exists. Never extend one.

| By | What must be true | If it isn't |
| --- | --- | --- |
| T+6 | Setup done, every lane dispatched | Lanes never wait for setup: dispatch first |
| T+10 | `spot()` merged into `final` | Lanes keep their own simple highlight |
| T+12 | The narrator's voice chosen | Keep Sarah |
| T+20 | Each lane's floor handed back and merged | Merge what builds; the lane carries on |
| T+35 | The safety video built (production as it is now) | The lead helps VIDEO; nothing else outranks it |
| T+36 | Lanes' last hand-back | Work not handed back stays on its branch for the Demo Day layer |
| T+40 | **The safety pack is complete** and the form is filled in Chrome, not submitted | Stop merging until it is |
| T+45 | Freeze: merged, smoke and two walks pass, tag `final-rc` | Take out the lane that breaks the walk (revert its merge); don't fix it |
| T+53 | Production serves the frozen build, tagged `final`; the repo is public | Revert; production stays at `core-freeze`; the safety pack is the submission |
| T+55 | Filming done, from the frozen build's fixed deployment URL | A segment that failed twice: use the safety cut's |
| T+64 | The final video built and checked | The safety video is the submission |
| T+68 | The final video uploaded; its link opens logged out | One line to the founder to drag the file in; else the safety link |
| T+73 | Deck rebuilt with the link, `fill.py`, form updated | Keep the safety deck and link |
| T+75 | **Hard stop.** The folder is on the Desktop, the form is ready, the founder is told | Nothing after this changes the product or the submission |

## What done is

`~/Desktop/indore-saathi-submission/` (and `out/submission/`):

1. `1-form.md`: every field's text, exactly as pasted into the form
2. `2-deck.pdf`: on the organisers' template, at most 5 MB
3. `3-demo-video.mp4` and `3-captions.srt`
4. `4-links.txt`: the live link, the repo, the video
5. `READ-BEFORE-SUBMIT.md`: five plain lines: what is final, what is the safety version, what was left for Demo Day
6. `safety/`: the safety deck and video, kept

And: production on the final build (or left at `core-freeze`), the repo public, the form filled in the founder's Chrome. **The founder presses Submit himself.**

## What the founder decided (30 Nov 2026, 21:25 to 21:56 IST)

- All 18 refinements go in. A refinement that isn't finished at the freeze waits for the Demo Day layer; the video goes ahead.
- **The website and the video are made together.** The site's own animations are the video's scenes; the video explains them by zooming in, like an explainer.
- **The crux, for the video and every word written tonight:** an AI, self-learning city. It talks with citizens in a better way, AI agents handle each report, officials and the government benefit, and it gets better with use. **No WhatsApp and no "channels" story** in the video, the site, the deck or the form.
- The video has **burnt-in subtitles in yellow**.
- The closing loses its function list, the IS 18006 paragraph and the "working prototype" line.
- The narrator is a young Indian woman's voice, on Eleven v4. Narration only: **Saathi's own voice does not change.**
- One scene of the real IMC website replaces the redrawn portal (this reverses B8's "no IMC screenshot" rule for that one scene; log it in DECISIONS).

**Calls the thinking partner made:**
- On the site, the "narrator" of each step is a big caption, with no extra voice: a voice would talk over Saathi's and the chief's own spoken replies. In the video the narrator speaks.
- Chapter 3 says "in your language" and names Hindi, Hinglish and English: Saathi is tested in those three.
- The closing keeps one small source line for the cleanest-city claim.
- The README keeps one honest note about the parked adapter's code, because the repo goes public; nothing calls it the next step.

## Leave alone

- **Everything under `web/api/`, `web/server/`, `web/shared/`, `contract/`, `model/`, `web/content/model/` and `web/content/numbers.json`.** No prompt, model name or effort changes; nothing is re-benchmarked. If a refinement seems to need a server change, build it on what the routes return today and log the gap.
- The 3D scene (`web/src/explore/`, `web/public/3d/`). R4 cuts the scene's recorded walkthrough; it doesn't change the scene.
- Saathi's voice (`voice_id` in `web/content/voice.json`), production's spend totals, the Meta app and its keys.
- Every honest label: simulated, synthetic, sample photo, AI-generated, "Stylised 3D, not to scale".
- `/how`'s wording (the gate's line matches it).

## Sessions and models

**The B11 lead:** a new Claude Code session (Opus 5.5 xhigh), its own worktree, a new branch `final` cut from main. Every other session pushes nothing until the hard stop. All decisions are the lead's; a lane that needs one makes the smallest sensible call and logs it in `docs/final/lanes/<lane>.md`.

| Role | Model |
| --- | --- |
| Lead; PACE, LAND, CITIZEN, CITY, LEARN, BUILT, VIDEO | Opus 5.5 xhigh (builder) |
| WORDS | Sonnet 5.5 xhigh (text) |
| The two walks | Sonnet 5.5 xhigh (verifier) |
| One read of the whole diff before production | Opus 5.5 xhigh (reviewer, read-only) |
| Web checks | Haiku 5.5 xhigh (scout), with date and source |

Never Fable or Mythos. Never set `CLAUDE_CODE_EFFORT_LEVEL`.

## The lead, first (T+0 to T+6, the founder is at the Mac)

Dispatch every lane first; the contract below is fixed in this brief, so nobody waits. Then:

1. **The branch and the preview.** `final` from main; its preview answers. Preview spend: Anthropic up to 4 USD more and ElevenLabs up to 1.5 more on the preview's ledger; the TTS ledger up to 1 USD more, inside its 3 USD cap; fal only for the voice fallback, up to 1 USD. Never raise a cap. Lanes test on fixtures (`?mock=1`) unless a live turn is the point.
2. **The form, read-only,** in the founder's Chrome (Hack2skill; one line to him if it needs his login). Type nothing. Note every field, its limit and whether it is required; the video's length limit; whether the form saves a draft or can be edited after Submit; the challenge's exact text (screenshot to `inbox/`). If a limit differs from this brief, the form wins.
3. **The narrator's voice (R5).** The scout finds three young Indian women's voices in the ElevenLabs Voice Library that are natural in English and Hindi. A library voice may first need "Add to My Voices" in the founder's ElevenLabs account, in Chrome; whether our restricted key can then speak it is unverified (DECISIONS 36 found it could not on 26 Nov). Make the same two lines in each on `eleven_v4` through `scripts/tts.py`, play them to the founder, and take his pick; no answer in three minutes, pick the clearest yourself. Fallback: the same voices through fal. By T+12 with nothing working, keep Sarah and log it. Write the choice to `web/content/voice.json` as `narrator_voice_id` and `narrator_voice_name`; the reel's and the video's scripts read those when present.
4. **`docs/final/DEMO-R.md`:** gate R below, for the two walks.
5. Tell the founder in one line that you are on your own, and that you need him back at T+60.

## The contract: `spot()`

One primitive gives the site its spotlight and the video its camera. PACE lands it by T+10; every lane codes against this signature from T+0.

```ts
// web/src/components/story/spot.tsx
export interface Beat { id: string; el?: Element | string | null; ms?: number }
export function useSpot(): { spot(b: Beat): Promise<void>; clear(): void }
```

- **What `spot()` does:** brings the element into view only if it is off screen (no racing scroll), dims the rest of the chapter, lifts and enlarges the element slightly, and shows that beat's line as a large caption. It resolves after `ms` (default 2,600), so a caller can `await` it.
- **The lines** live in `web/content/story/beats.json` (`{ id: { line, ms } }`): one plain sentence of at most 70 characters that says what just happened and why it matters. No code names. Numbers only from the files.
- **Elements** carry `data-beat="<id>"`, so `spot({ id })` finds them.
- **By hand too:** the same beat fires when a visitor does the step themselves.
- **For the camera:** with `?capture=1`, every beat is pushed to `window.__beats` as `{ id, t, rect, line }`, and `?pace=0.6` scales every `ms`.
- **Beat ids:** `c3-understood`, `c3-placed`, `c3-onmap`, `c3-photo`, `c3-sent`; `c4-joined`, `c4-understood`, `c4-tags`, `c4-params`, `c4-sent`, `c4-queue`, `c4-conversation`; `c5-routed`, `c5-proposed`, `c5-approved`, `c5-onway`, `c5-rejected`, `c5-verified`, `c5-fixed`; `c6-data`, `c6-models`, `c6-curve`, `c6-chief`, `c6-cards`, `c6-question`, `c6-yours`, `c6-loop`; `c6-j-<step>` for the journey; `c6-close`.

## The lanes

Each lane works in its own worktree, on `final-<lane>`, and edits only its own files. `StoryPage.tsx` and `story.css` are PACE's: a lane that needs a line there sends it through the lead. **Floor first:** hand the floor back by T+20, then go on to the stretch. Every hand-back builds (`npm run build`, `npx tsc --noEmit -p api`) and passes `node scripts/gate/smoke.mjs` on its own preview.

| Lane | Owns | Floor | Stretch |
| --- | --- | --- | --- |
| PACE | `web/src/components/story/spot.tsx`, `web/content/story/beats.json`, `web/src/pages/StoryPage.tsx`, `web/src/components/story/story.css` | `spot()`; R6 in "Do it for me" and "Do it all for me" | R6 by hand in every chapter |
| LAND | `web/src/components/story/landing/`, `web/content/story/hook.json`, `scripts/reel/`, `web/public/reel/` | R1, R3, R4, R5 | R2 |
| CITIZEN | `ReportPanel.tsx`, `TogetherPanel.tsx`, `story/citizen/`, `web/src/lib/story.ts`, `web/src/pages/ChatPage.tsx`, `chat.css` | R17, R8, R7 | R9 |
| CITY | `CityPanel.tsx`, `story/ops/` | R10, R11, R13 | R12 |
| LEARN | `LearnPanel.tsx`, `story/learn/` except `Stack.tsx` | R15, R18 | R14 |
| BUILT | `story/learn/Stack.tsx`, a new `story/learn/journey/` | R16 | Your own report's real step times |
| WORDS | `docs/deck/`, `docs/video/`, `docs/DEMO-DAY.md`, the generated `README.md` and `docs/submission.md` | The form's text, the narration script, the safety deck | The final deck, the README's edits |
| VIDEO | `scripts/video/`, `out/video/` | The recorder and the safety cut | The final cut |

### PACE: every step gets its moment (R6)

- Today "Do it for me" scrolls past what matters. Now each step of chapters 3, 4 and 5 awaits its beat: the part that matters is lit and enlarged, its caption says what happened, then the run moves on. Nothing races.
- The founder's example: sorting is powerful, so show it. "Understood from your words and your photo: garbage" gets its own beat, then the category, then the pin.
- Chapter 6's story and the journey call their own beats (LEARN, BUILT).
- "Do it all for me" still reaches the end of chapter 6 on its own, at both sizes. On a phone the spotlight is the highlight and the caption only.

### LAND: the landing

- **R1.** The caption under each scene is large: at least 28 px at 1440 and 18 px at 390, two lines at most, and on a phone it sits below the picture, not on its edge.
- **R3.** Scene 2's caption: "Its helpline bot is a fixed menu. It takes your complaint, and never learns from it." We say this of a fixed menu, never of what IMC runs behind it.
- **R4.** The reel's chapter 2 today is mostly the auto ride. Cut it from the scene's own recorded walkthrough (`web/public/3d/story-loop.mp4`, 25.9 s) to four moments: a second of the drop-off, the stall owner, the phone asking about Rajwada, the mission marker. About 10 s. Keep the scene's own order.
- **R5.** Remake the hook's and the reel's narration in the narrator's voice and re-mux, reusing B10's take (`node scripts/reel/make.mjs --take …`). Still labelled synthetic.
- **R2, stretch.** Scene 1 becomes a short muted recording of the real site, https://imcindore.mp.gov.in: the home page, then its Tourism page. One scene.
  - Label on screen: the address and "recorded 30 Nov 2026". Caption: "Today, the city's website is a page to read." Factual, never mocking.
  - No person's face: skip or blur any photo of a person. The lead looks at the frames before it merges.
  - Small (about 1.5 MB), with a poster. If the site won't load in two tries, the redrawn portal stays.

### CITIZEN: chapters 3 and 4

- **R17.** Chapter 3's title: "Report your issue, in your voice, in your language". Its line: "In Hindi, Hinglish or English. Saathi sorts it and pins it on the map."
- **R8.** The cut-off "Sanitation" strip at the top of chapter 3's chat becomes one clear card: "Sent to Sanitation", with the agent's icon and what happens next.
- **R7.** Each report in the chat has a locate button. A tap flies the map to that report's pin and pulses it, so it is plainly a real pin. On a phone it opens the map on the pin.
- **R9, stretch.** Chapter 4 becomes hands-on: the visitor sits at the city's desk. One instruction and one clear control at a time: let the neighbours report it (the merge); open the new report (the two tags and the card); send it to its agents; pick the top of the queue; open its conversation. The same calls as today, gated by taps. "Do it for me" still does it all.

### CITY: chapter 5 on one screen

- **R10.** At 1440x900 (check 1280x800 too) the chapter fits one screen: nothing cut on the left, no scroll inside it, a larger phone.
- **R11.** The flows (Sanitation, Women safety, Traffic, Emergency and the four short ones) are the chapter's only hands-on controls: one clear row above the phone.
- **R13.** The right-hand checklist goes. Its steps (routed, crew proposed, approved, on the way, photo turned down, verified, Fixed) show on the tree, from the same store, so they can't fall out of step.
- **R12, stretch.** The tree of the chief, the 8 agents and their crews is the main animation, at full width, with the data moving along its lines.
- "Crews simulated" and the sample-photo label stay in view. The phone layout keeps working.

### LEARN: chapter 6 as one story

- **R15.** No code names on screen (`c1`, `c7`, `backlog`, `lights_out`): plain words, such as "reports here last night". The code name shows on hover and in an "Under the hood" section. Fewer, larger figures. Move "hours to fix a new one" under the hood: it reads as if the report made things worse.
- **R18.** The closing is one high-impact motion statement and nothing else:
  - "Indore showed India what a clean city looks like." then "Now Indore can do it again."
  - then the name, Indore Saathi, with "A city that listens, acts and learns."
  - small: "Built for The Rise of New India." and the source line: India's cleanest city for the eighth year running, Swachh Survekshan 2024-25. The scout checks today whether a newer ranking is out; say only what is true.
  - Gone: the function list, the IS 18006 paragraph and its footnote, "A working prototype…". The three links stay.
- **R14, stretch.** The six separate sections become one continuous story of 60 to 75 seconds, built as it plays, with the same Rajwada example throughout:
  1. the simulated history pours in as reports on the map
  2. they feed the 8 agents' models
  3. the learning curve draws itself, day 1 to day 90
  4. the chief sends crews ahead
  5. each agent's scorecard
  6. the same question on day 1 and on day 90, as two short lines
  7. your report updates tonight's forecast
  8. one summary shot of how it learns
  - Build it as a sequencer over the existing components, with one new opening scene. It plays when it comes into view, with pause and replay. The existing sections stay below, folded, as "Under the hood".
  - "Simulated history" stays on screen throughout. Every number comes from the model's files. Never MAE in a headline. Never say the model retrains as you use it: your report updates its inputs.

### BUILT: how it is built, as one report's journey (R16)

- The static diagram becomes a loop: the Rajwada bins report travels from the Saathi chat through transcribe, understand and sort, check the photo, scrub, place, merge, route, the card, the store, the chief and the agents, the model, and the forecast back to the chief.
- Each box lights as the report reaches it, with one plain line on what happens there. The model and its effort show on the lit box and on hover.
- The "Messaging channels (next)" box leaves this diagram.

## The safety pack (never cut)

By T+40, from production as it is now:

- **The form's text:** `docs/deck/form.md.tpl` from appendix A, `uv run scripts/deck/fill.py`, then `uv run scripts/deck/check_form.py --crlf` passes.
- **The safety deck:** `docs/deck/deck.yaml` rewritten for the final product, with B10's snapshots (`docs/readme/1-landing.jpg` to `6-city-learns.jpg`), built and rendered under 5 MB.
- **The safety video:** the same pipeline as the final one, filmed on production. Uploaded unlisted; its link opens logged out.
- **The form filled** in the founder's Chrome with these, not submitted. If the form says it can be edited after Submit, tell the founder in one line that he can submit now and update later.

## The video (VIDEO builds it, WORDS writes it)

- **What it is:** the site explaining itself. Up to 3 minutes (or the form's limit), 1920x1080, narrated in the narrator's voice, with **yellow burnt-in captions**.
- **Scenes, in order:**
  1. the landing's hook: today's website and bot, then "Indore Saathi changes that"
  2. chapter 2's four moments (LAND's cut)
  3. chapters 3 to 5 through "Do it all for me", in a fresh sandbox room
  4. chapter 6's story
  5. how it is built
  6. the closing
  7. an end card: the live link, the repo, Build 2036, The Rise of New India, team Indore Saathi, "Narration: synthetic voice"
- **The camera:** record the page large (2x) and punch in on what matters. With `window.__beats` present, cut to each beat's rectangle; without it (the safety cut), use a short list of selectors for each chapter. Punch-in cuts are enough.
- **The narration:** `docs/video/edit.yaml`, from appendix B. It names Indore and the challenge in its first lines, says "simulated" where it applies, and never mentions WhatsApp or channels. Numbers are `{{KEY}}`s. Voiced through `scripts/video/make_vo.py` and its ledger.
- **The captions:** in `scripts/video/video_kit.py` the caption style's `PrimaryColour` becomes yellow, `&H0000FFFF`; keep the dark box behind it.
- **Tools:** `scripts/video/capture.py` walks the old tour: rewrite its segments for the story, or film with `scripts/reel/record.mjs`, which already runs "Do it all for me" chapter by chapter. Film from a fixed deployment URL, never the branch alias (B10, decision 25).
- **Before upload,** the lead looks at a frame every five seconds and checks the length, the yellow captions, and that no frame shows a face, a key or the word WhatsApp.

## The deck, the README and the rest (WORDS)

- **The deck:** one slide per section of the organisers' template (CHECKLIST 11), for the final product: the six chapters, the agents, the learning model. Performance: the benchmark with N of M; the model's hit rate and deviance skill with the +8 to +28 percent range across seven simulated worlds; the replay with its honest split. Never MAE. Team name Indore Saathi. Slide 13 gets the video's link. Build with `--strict`; render with `--max-mb 5` and the Poppins flags.
- **The README** (`docs/deck/readme.md.tpl`, then `fill.py`): "what's next" leads with the self-learning city; the lines that call WhatsApp the next channel or the rollout's feed are reworded; the honest note about the parked adapter's code stays.
- **The challenge's text:** if step 2 of setup got it, quote it exactly (`facts.json`); otherwise keep "our fit" in our own words.
- **`docs/DEMO-DAY.md`:** one line at the top: it is rewritten for 14 Dec.
- The lead reads every claim in the form, the deck and the narration against the code and `numbers.json` before the pack is called complete.

## Freeze, gate R, production

1. **Merge** in this order: PACE, LAND, CITIZEN, CITY, LEARN, BUILT. The build, the type-check and the smoke after each.
2. **Two walks** on the frozen build's fixed deployment URL, at 1440x900 and 390x844: `docs/final/DEMO-R.md`.
   - **Gate R:** "Do it all for me" reaches the end of chapter 6 with every chapter marked done; no page shows WhatsApp, coins or a code name in chapter 6; every honest label is still there; no sideways scroll; chapter 5 fits 1440x900; each merged refinement does what its lines above say.
3. **Tag `final-rc`. Nothing merges after.**
4. **One reviewer's read** of the whole diff, alongside the walks: does it run, does it break the demo, did anything under "Leave alone" change.
5. **Production:** rerun `gitleaks` on `final`; merge into main as a merge commit; push; smoke on production and one "Do it all for me" at 1440x900.
   - Passes: tag `final`; reset `demo`.
   - Fails: `git revert -m 1`, push, confirm production serves `core-freeze` again, and the safety pack is the submission.
6. **The repo goes public** once the scan is clean and the founder has given his go: check `gh repo edit --help`, then set the visibility; confirm with `gh repo view --json visibility` and by opening the README logged out.

## Upload, the form, the folder

- **Upload** the video to YouTube as unlisted in the founder's Chrome (not made for kids). Open the link in a logged-out window. Put it in `docs/deck/facts.json` as `VIDEO_URL`, run `fill.py`, rebuild the deck.
- **The form:** fill every field from `docs/submission.md`, attach the deck, and stop. The deployed link is https://indore-saathi.vercel.app/. Never press Submit.
- **The folder,** as listed under "What done is".

## Priority order

Cut from the bottom. Never cut 1, 2 or the production rule.

1. The safety pack
2. The form filled, the repo public, the folder
3. The wording: R1, R3, R15, R17, R18
4. The narrator's voice and the reel: R5, R4
5. The final video on the final site
6. How it is built: R16
7. Chapter 6's story: R14
8. Chapter 5: R10, R11, R13, R12
9. Chapters 3 and 4: R6, R7, R8
10. Chapter 4 hands-on: R9
11. The real IMC site: R2

## Hand-back (at the hard stop)

Tell the founder in a few plain lines: the folder is ready; the form is filled and waiting for him; which video and deck are in it (final or safety); which refinements are live and which wait for Demo Day. Then, while he submits, the paperwork, docs only: `docs/final/LOG.md` with a summary on top, DECISIONS, NOW.md, CHECKLIST rows 1, 5, 6, 7, 8, 9 and 12, and gate R folded into DEMO.md. Save a screenshot of the submitted form to `private/`.

## Appendix A: the form's two fields (drafts; the lead checks every claim)

Each fits 1,024 characters with today's numbers; `check_form.py` decides.

**Prototype Brief**

Problem: Indore's city website is a page to read; its helpline chatbot is a fixed menu. A complaint goes into a private chat: citizens cannot see what others reported or if it was fixed, officials get a pile of messages, and the city learns nothing.

Fit: for The Rise of New India, Indore Saathi makes a fast-growing regional hub a city that listens, acts and learns. Visitors explore Rajwada in 3D and ask Saathi about it. Citizens report by voice, in Hindi, Hinglish or English, with a photo; Saathi sorts it, pins it on a live shared map, merging repeats. A chief agent and {{MODEL_AGENTS_N}} department agents plan the work, check the fix photo and tell every reporter. A real model trained on {{MODEL_HISTORY_DAYS}} simulated days forecasts tonight's hotspots, so crews go out first.

Working proof: live, no login: indore-saathi.vercel.app. {{BENCH_N}} synthetic-voice notes ({{BENCH_DATE}}): {{SORT_RIGHT_N}} of {{SORT_N}} sorted right, {{TIME_TO_PIN_MEDIAN_S}} s to a pin, {{TIME_TO_FIRST_AUDIO_MEDIAN_S}} s to a spoken reply. Model, day 90: {{MODEL_DAY90_HITS_N}} of {{MODEL_DAY90_HITS_M}} hotspot picks right; best simple rule {{MODEL_DAY90_BASELINE_HITS_N}}. Crews and history: simulated.

**Tech stack**

Architecture: one assistant core, AI steps and code steps kept apart; a chief agent with {{MODEL_AGENTS_N}} department agents; a learning model.
AI steps: ElevenLabs Scribe v3 transcribes Hindi, English and Hinglish. Claude Sonnet 5.5 sorts each report and checks its photo (medium effort), words the spoken reply (low) and runs the chief and the agents. ElevenLabs Eleven v4 Turbo speaks. Claude Opus 5.5 wrote the agents' playbooks once.
Code steps: scrub personal details; place on the map; merge by kind, distance and time; route to agents; check every number the AI words.
Learning: LightGBM per agent (demand, time to fix), trained on {{MODEL_HISTORY_DAYS}} simulated days, exported as trees, run live in TypeScript: each report updates tonight's forecast.
App: React, Vite, TypeScript; three.js (3D Rajwada); MapLibre on OpenFreeMap. Store: one Supabase table behind our own API. Hosting: Vercel Functions. Every report keeps a trace of each step's model, effort and time. Cost: {{COST_PER_REPORT_USD}} USD a report, measured. Built with Claude Code.

## Appendix B: the narration (draft; about 300 words)

1. **The hook.** "This is how Indore talks to its city today. A website to read. And a helpline bot: a fixed menu that takes your complaint, and never learns from it."
2. **The turn.** "Indore Saathi changes that. One AI companion for visitors, citizens and the city. Built for The Rise of New India."
3. **Explore.** "Land at Rajwada, in 3D. Ask Saathi about its history, its food, tonight's events. One tap turns a visitor into a citizen with a mission."
4. **Report.** "Report in your own voice, in your language. Saathi understands your words and your photo, sorts it, and pins it on the live city map, in {{TIME_TO_PIN_MEDIAN_S}} seconds."
5. **Together.** "Neighbours report the same bins, and four reports become one pin. A dark lane is read as two problems, women's safety and streetlights, and goes to both agents."
6. **The city acts.** "Now the city acts. A chief agent and eight department agents plan the work. The official approves by voice. A crew's photo is checked by AI before the pin closes, and the citizen hears: fixed. The crews here are simulated."
7. **The city learns.** "And the city learns. A real model, trained on {{MODEL_HISTORY_DAYS}} simulated days of Indore. After one day it knows little. After ninety, it calls {{MODEL_DAY90_HITS_N}} of {{MODEL_DAY90_HITS_M}} hotspots right, against {{MODEL_DAY90_BASELINE_HITS_N}} for the best simple rule. Your report updates tonight's forecast, so crews go out before the complaints."
8. **How it is built.** "Under the hood, every report takes one path: heard, understood, checked, placed, merged, routed, learned from. AI reads and words. Code counts, and checks every number."
9. **The closing.** "For citizens, one voice note. For officials, one clear picture. For the city, a memory that gets better every day. Indore showed India what a clean city looks like. Now Indore can do it again. Indore Saathi."
