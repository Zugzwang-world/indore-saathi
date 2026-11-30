# B10: the core code freeze, and a repo ready to go public

From the thinking partner, 30 Nov 2026, 18:50 IST, written against main at `277c39b` (B9 on production, tagged `final-freeze`, plus `/privacy` and DECISIONS 200 to 202). The founder asked for this run at 18:24 IST. Build from this brief and say so in the hand-back.

**Size:** L, six lanes in parallel worktrees, one unattended run. The founder asked for a short run, about two hours, and will not answer questions during it. No task has a clock target: work down the priority order at the end, and cut from the bottom.

**The deadline is real.** The submission form closes tonight, Mon 30 Nov 2026, at 23:59 IST. After this run the founder still has his own test, a small round of UI changes, and the submission. So when his window is nearly used up, stop building, gate what has merged, and either ship that or leave production exactly as it is. A smaller run that lands is worth more than a larger one that doesn't.

**What this run is.** The final core code freeze. After it, the founder's changes are user flow, look and words only. So everything technical is finished here: the last rough edges, WhatsApp parked, and the whole repo fit for a stranger to read, run and trust. The repo goes public tonight, and the portal's AI evaluation reads it.

**The bar: the stranger test.** Someone who has never seen this project clones the repo. They must be able to:
1. understand from the README's first screen what it is, the problem, the fit with the challenge, the architecture and the working proof
2. see the pages running in three commands, with no keys
3. reproduce the model's numbers with one command
4. find where any feature lives from the repo map
5. find no secret, no personal data, no dead code, and no sentence that is no longer true

**Not in this run:** the deck, the video, the form's wording and `docs/DEMO-DAY.md` (the submission pass, next); Twilio or any other route to live WhatsApp; new features; any change to copy, layout or flow beyond the fixes named here.

## What the founder decided (30 Nov 2026)

- **WhatsApp is a future integration, and nothing about it shows on the website.**
  - What happened: the adapter is built. At 16:35 IST a real WhatsApp message reached Saathi through Meta's Cloud API and became a pin in `demo`. All four replies then failed with Meta's error 131031, "Business Account locked", because the business isn't verified (DECISIONS 202).
  - A different phone number wouldn't help: the lock is on the account.
- **The one honest line** for the README, and later the deck: WhatsApp is the next channel; the adapter is built and a real message has reached the map; replies go live once Meta verifies the business.
- The adapter's code stays in the repo, the keys stay on Vercel, and the webhook keeps delivering into `demo`.
- This run ends in a tag, `core-freeze`.

## Leave alone

- **Every prompt, model name and effort setting the benchmark measures** (understand, reply, voice). Nothing is re-benchmarked, and the benchmark's keys in `web/content/numbers.json` don't change.
- **`model/` and `web/content/model/`.** After `uv run model/run.py all`, `git status` must still show nothing.
- **The 3D scene.**
- **Each chapter's copy, layout and flow,** beyond the named fixes. The founder's next round owns those.
- **Production's spend totals** (30 USD Anthropic, 10 USD ElevenLabs).
- **The Meta app, its webhook and the WhatsApp keys on Vercel.**

## Sessions

**The B10 lead:** a new Claude Code session (Opus 5.5 xhigh) in its own worktree, on a new integration branch `b10` cut from main.

- **First, while the founder is still at the Mac,** do everything that could need him, then tell him in one line that you are on your own:
  - disk space, toward the 20 GB rule: remove merged worktrees, old renders and duplicate `node_modules`; never touch `inbox/` or `private/`
  - `gh auth status` shows the `workflow` scope (a CI file can't be pushed without it). If it's missing, run `gh auth refresh -s workflow` and tell him in one line that a browser approval is open. If he has gone, drop the CI item
  - `gitleaks` is installed (`brew install gitleaks`)
  - the spend settings below
  - the `b10` preview answers
  - this brief saved as `docs/briefs/B10-core-freeze.md` on `b10`, and listed in `docs/briefs/README.md`
- **All major decisions are the lead's.** Lanes don't wait when the lead is busy: they make the smallest sensible call and log it in `docs/b10/LOG.md`; the lead reconciles at merge.
- **The production step is the lead's.** For this run only, that covers `docs/thinking-partner/`, `CLAUDE.md` and `project/`.
- **Every other session holds main still** until the founder is back: "Workspace trust setup" and "WhatsApp setup and configuration" push nothing.
- **If the usage limit or anything else stops the run,** stop cleanly: everything committed and pushed on `b10`, the log current, production untouched unless the production step already passed.

## Models

| Role | Model | Used for |
| --- | --- | --- |
| Lead | Opus 5.5 xhigh | Every decision, the merges, the sweep, the production step |
| PHONE, REEL, API | builder, Opus 5.5 xhigh | Code whose behaviour changes |
| SURFACE, DOCS | builder-fast, Sonnet 5.5 xhigh | Well-specified edits and text |
| AUDIT, and the pass before each code merge and before production | reviewer, Opus 5.5 xhigh, read-only | Findings only |
| The gate | verifier, Sonnet 5.5 xhigh | Gate C and the full gate |
| Web checks | scout, Haiku 5.5 xhigh | Tool names, versions and flags, with date and source |

Never use Fable or Mythos models. Never set `CLAUDE_CODE_EFFORT_LEVEL`. The product's own models don't change.

## Lead, first

- **The contract, one field.** The turn request gains an optional `lang_hint` (`hi`, `en` or `hinglish`): the language the visitor chose on the page before speaking. It goes in `web/shared/types.ts`, `contract/README.md`, and the turn client in `web/src/lib/api.ts`.
- **`.env.example`.** Every name the code reads (`grep process.env`), by name only, with one line on what each is for. Today it lacks the WhatsApp names (`WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_USER_SALT`, `WHATSAPP_DRY_RUN`) and the `SAATHI_*` settings.
- **`docs/b10/LOG.md` and `docs/b10/DEMO-C.md`** (gate C, below), and each worktree's lane file.
- **The secrets scan** (below). It doesn't wait for the lanes.

## The lanes

| Lane | Agent | Files |
| --- | --- | --- |
| PHONE | builder | `web/src/pages/StoryPage.tsx`, `web/src/components/story/ReportPanel.tsx`, `web/src/components/story/citizen/` |
| REEL | builder | `scripts/reel/`, `web/public/reel/`, `web/src/components/story/landing/` |
| SURFACE | builder-fast | `web/src/components/Architecture.tsx`, `web/src/components/story/learn/`, `web/src/components/story/LearnPanel.tsx`, `web/src/pages/PresenterPage.tsx`, `presenter.css`, `PrivacyPage.tsx`, `privacy.css`, `web/src/components/officials/fixtures.ts`, `web/index.html`, `web/public/og.*`, `scripts/share/` |
| API | builder | `web/api/`, `web/server/`, `web/src/components/ops/`, `web/src/components/story/ops/`, `web/src/components/story/CityPanel.tsx`, `web/src/lib/ops.ts`, the filler files in `web/public/audio/` |
| DOCS | builder-fast | `docs/deck/readme.md.tpl`, `docs/deck/facts.json`, `scripts/deck/fill.py`, `README.md` (generated), `docs/readme/` (new), `docs/README.md` (new), `docs/verify/README.md` (new) |
| AUDIT | reviewer | Reads everything, writes nothing |

`StoryPage.tsx` is PHONE's: a lane that needs a change there hands it over through the lead.

**Order.** The lead lands the contract first; then every lane runs at once. Merge API, then PHONE, REEL, SURFACE and DOCS. API, PHONE and REEL each get a reviewer's pass before merging; SURFACE and DOCS get the lead's own read.

### PHONE: judges arrive on a phone, by the QR code

1. **Chapter 3's chat sheet stays open.**
   - Today, on a phone, it closes itself after the first pin, and the visitor has to find "Your pin is on the map" to reopen it (`docs/verify/gateF-A-20261130-1345.md`, observation 2).
   - It stays open through all three steps: the pin, the voice note, the photo. It closes when the visitor closes it.
   - The laptop layout doesn't change.
2. **The language hint, from the page.** When the visitor picks a sample line and then speaks it, the turn carries that line's language as `lang_hint`.
3. **Warm the functions before the first tap.** When chapter 3 comes into view, call `GET /api/turn` (it exists for this). When chapter 5 comes into view, call the ops routes' new GETs (API adds them). No paid call.

### REEL: nothing cropped on a phone

1. **A portrait cut.**
   - Today, at 390, the landscape reel is cropped to the map side and the phone's chat is cut off (observation 4).
   - The recorder films a second cut from the phone layout. The player shows whichever cut matches its own shape.
   - Each file stays small (about 5 MB at most) and has its own poster.
2. **If the portrait recording can't be made to work,** show the whole landscape frame on phones instead (contained, on the dusk backdrop), and log it.
3. **At 1440,** the player's chapter chip no longer sits on top of the recorded page's own heading.
4. **One command still makes everything.** `scripts/reel/run.sh URL` produces both cuts, the posters, the stills and `reel.json`. It runs again at the final freeze, so it must need no hand steps.
5. **No home paths.** The scripts in `scripts/reel/` hard-code `/Users/…`, including the import of the kit's browser launcher. Resolve from the repo root, or from one environment setting with a default.

### SURFACE: small edits a visitor can see

1. **WhatsApp off the site.** The word appears in no rendered text on any route.
   - `/how` (`Architecture.tsx`) and chapter 6's stack (`learn/Stack.tsx`): the box becomes "Messaging channels (next)", "thin adapters on the same core", marked not live.
   - `/presenter`: the room switch and the outbox are hidden unless the address carries `?wa=1`.
   - `/privacy` stays, because Meta's app points at it. Its first line becomes the site's own line, and it speaks of "a messaging channel, when one is connected".
   - The officials' fixtures: the two sample reports marked `whatsapp` become `chat`.
   - The landing's redrawn helpline bot stays: it is the problem we show, and it names nobody.
2. **Chapter 6's scorecards.** "85 vs 91" reads as day 1 against day 90, but it is the day-90 model against its best baseline (observation 6). Label both numbers.
3. **The share preview.**
   - `web/index.html` gains Open Graph and Twitter card tags: title, description, image, address.
   - The image is 1200 by 630, under 300 KB, drawn from our own look by a small script in `scripts/share/`.
   - No AI image, no logo, no photo.

### API: three fixes behind the pages

1. **The spoken approve starts at once.** Today the one-tap "Approve, but send 3" takes 9.3 to 9.8 s from the tap to the first word, then 12 s of audio (observation 5).
   - First measure where the time goes: the chief's reply, the voice, the download.
   - **The first sound comes within 1.5 s:** a short neutral filler in the chief's voice, in each language the chief speaks, made once through the TTS ledger and labelled synthetic like the rest. It must not say the plan is approved before the chief has answered. No filler when the voice is off or at the cap.
   - **The chief's own words start sooner:** speak the first sentence as soon as it exists, and the rest after it.
   - Record the times before and after in the log. If the second part turns out to be invasive, ship the filler alone.
   - `GET` on `/api/ops/turn` and `/api/ops/flow` warms them, as `/api/turn` and `/api/guide` already do.
2. **The hint, on the server.**
   - Today Scribe writes spoken Hinglish in mixed script, so the report is classed Hindi, and a visitor who chose the Hinglish line gets "Fixed" in Devanagari (observation 3).
   - With `lang_hint: hinglish`, a voice turn that would be classed Hindi or Hinglish is stored as Hinglish, and its notices come in Latin script. With `lang_hint: hi`, the reverse.
   - The hint settles only that one question. It never turns English into Hindi or Hindi into English, and a turn with no hint behaves exactly as today.
3. **The WhatsApp adapter, parked but correct** (NOW.md, "For the final brief").
   - A plain greeting gets the greeting alone: the quick "placing it on the map" line goes out only for a report. A cheap rule before the quick line is enough; voice notes keep it.
   - A failed delivery is no longer invisible: status webhooks are logged with their error code and title, and the outbox record shows delivered or failed.
   - `selftest.ts` covers both. Test in dry-run and in `bench-*` rooms only; send nothing to Meta.

### DOCS: the README is the first thing the evaluation reads

`README.md` is generated: edit `docs/deck/readme.md.tpl`, then run `uv run scripts/deck/fill.py`. Never edit `README.md` by hand. Today it still describes the product before B8: `/tour`, the map at `/`, WhatsApp as a live adapter, and snapshots of pages that are gone.

**Its first screen:**
- the name, and "Indore's AI companion for visitors, citizens and the city"
- the live link
- four bullets in explicit words, because the score reads words (CHECKLIST 12): the problem, the fit with The Rise of New India, the architecture, the working proof

**Then:**
- **Try it.** `/` is the six-chapter story; the app's pages are listed under it.
- **What it does.** The six chapters, a line each, with one snapshot each.
- **Architecture.**
  - One Mermaid diagram (GitHub draws it): the web app; the assistant core, with its AI steps and code steps kept apart; the store; the chief and the eight department agents with their simulated crews; the learning model (LightGBM for each agent, exported trees, the TypeScript evaluator at runtime); the stored decisions.
  - The code-or-AI table and the models table. Every model name is read from the code, not from memory.
- **The learning model.**
  - What is simulated and what is real.
  - The headline numbers with their N, M and baseline, from the `MODEL_*` and `REPLAY_*` keys: the hit rate and the deviance skill, never MAE; the range across seven simulated worlds; the replay's honest split between placing crews ahead and what the model learned.
  - How to reproduce it: `uv run model/run.py all`, then `check`.
  - Links to `model/NOTES.md` and `docs/story/MODEL-SPEC.md`.
- **Working proof.** The live site; gate F, 18 of 18 at two sizes with voice, linking both reports, and this run's gate; the benchmark and the hard cases; the CI badge if CI is kept.
- **Honest notes.** Keep them. Correct the WhatsApp one to the founder's line above, and say the 3D assets and the sample photos are AI-generated.
- **Run it.**
  - Only steps the lead has run from a clean clone in this run.
  - What works with no keys, and the names of the keys.
  - The Node and uv versions used.
  - One plain line: the scripts that film or take screenshots need the builder's private kit, and nothing needs them to run the site or the model.
- **Repo map.** Every top-level folder and the main ones inside `web/` and `docs/`, including `model/`, `blender/`, `design/`, `docs/story/`, `docs/verify/`, `project/` and `.claude/`.
- **How it was built,** and **credits:** OpenStreetMap and OpenFreeMap, and the files derived from OpenStreetMap data.

**Rules:**
- Numbers reach the README only through `fill.py`.
- No IMC logo or screenshot, and no real person.
- "Simulated" wherever it applies; never "trained on citizens' data".
- Snapshots come only from `scripts/reel/shots.mjs`, saved small under `docs/readme/`, so the final freeze refreshes them with one command. The deck's own shots in `docs/deck/shots/` stay until the submission pass.

**Also:**
- `docs/README.md`: an index of `docs/`, saying what each folder is and what to read first.
- `docs/verify/README.md`: which reports are the final gates, and that the rest is the working record.
- `fill.py` also rewrites `docs/submission.md`. In `docs/deck/form.md.tpl`, fix only the lines that are now false; its wording belongs to the submission pass.

### AUDIT, then the sweep

**AUDIT** starts at once and returns one list; the lead saves it as `docs/verify/b10-audit.md`. It looks for:
- unused files, exports and dependencies in `web/` (check the tool's name and flags on the web first, or follow the imports)
- comments and doc lines describing things that are gone: the tour as a page, the map at `/`, points and coins, WhatsApp as live
- what a stranger would trip on: dead routes (`web/api/hello.ts`), stand-in fixtures (`hook.standin.json`), duplicate assets, large files the site doesn't use, `/Users/…` paths in scripts
- `contract/README.md` against `web/api/`: every route documented, and none listed that is gone
- every script the README or CLAUDE.md names: it exists and it starts
- every `@ts-expect-error` and `eslint-disable`: still needed
- the honest labels: every simulated, synthetic and AI-generated label is still on its page

**The sweep** is the lead's, after the lanes have merged.
- One commit for each kind of removal, with the build and the type-check after each.
- Never delete a file that a command in the README, CLAUDE.md, the deck's content or a script still names without fixing that command.
- In doubt, keep it and log it.

## The secrets scan (never cut)

- Run `gitleaks git` over the whole history, every branch and tag. Log the tool's version, the date and the number of commits scanned.
- The thinking partner scanned all 519 commits by pattern on 30 Nov and found no key (Anthropic, ElevenLabs, fal, Meta, Supabase, Vercel, GitHub, Twilio, tokens, private keys), no phone number and no personal email. The only matches were image data and a third party's public Sentry key inside two verify reports. Confirm it with the tool.
- If something real turns up, don't rewrite history. Have that key replaced through the kit's key flow, tell the founder in one line if he must act, and log it.
- `inbox/` and `private/` hold only `.gitkeep`. Keep it so.
- The repo stays private in this run. The founder makes it public when he submits.

## After the merges (the lead)

1. **The sweep.**
2. **The reel,** both cuts, recorded from the `b10` preview. Then the README's snapshots.
3. **A free smoke command for the next round:** `node scripts/gate/smoke.mjs URL`.
   - It opens every route at 1440x900 and 390x844, with the browser launcher the reel's scripts use.
   - It checks that each page loads, logs no error, doesn't scroll sideways, shows none of the banned words (WhatsApp, coins, reward points) and still carries its honest labels.
   - No paid call. It prints pass or fail for each line and exits non-zero on a fail.
   - The founder's UI round runs it after every change.
4. **The clean clone** (gate C7). Add `engines` to `web/package.json` with the Node version used.
5. **`npx vercel dev`.** It serves `/api` but answers 500 for the page (observation 1; `web/index.html`, line 13). Fix it, or make the README's run steps say what works.
6. **CI,** last: `.github/workflows/ci.yml` with two jobs.
   - `web`: install, type-check `api`, build.
   - `model`: `uv run model/run.py all`, the files unchanged, then `check`.
   - Check the actions' current versions on the web first.
   - If the files differ on the runner but not on the Mac, compare the `MODEL_*` and `REPLAY_*` numbers instead, and say so.
   - It ships only if it's green within two tries. Otherwise remove it and log why. The badge goes in the README.

## Gate C (in `docs/b10/DEMO-C.md`)

The verifier walks it on the `b10` preview at 1440x900 and 390x844, with voice, together with the full gate in DEMO.md: F1 to F9, G1 to G3, lines 5 to 7, O1 to O6 and lines 12 to 14.

- **C1 No WhatsApp on the site.** No route shows the word at either size. `/presenter` shows no WhatsApp panel without `?wa=1`. `/privacy` loads.
- **C2 Chapter 3 on a phone.** The pin, the voice note and the photo in one go, with the sheet open throughout. Closing it by hand works.
- **C3 The reel.** On a phone the whole picture is visible and the captions can be read. At 1440 the chip is clear of the heading. It plays muted, with one tap for sound.
- **C4 Hinglish by voice.** Pick the Hinglish line, speak it, and run the Sanitation flow: "Fixed" comes in Latin script. Pick the Hindi line and speak it: Devanagari, as today.
- **C5 The spoken approve.** A sound within 1.5 s of the tap. The time to the chief's first word, before and after, is in the report. O2 still passes.
- **C6 The adapter,** in dry-run. "hi" gets the greeting alone. A report gets the quick line, then the confirmation. A failed status shows in the outbox with its code.
- **C7 The clean clone.** In a fresh folder:
  - `npm ci`, the build and the `api` type-check pass
  - `npm run dev` shows the story on fixtures with no keys; if a chapter can't run on fixtures, the README says so plainly
  - `uv run model/run.py all` leaves `git status` empty, and `uv run model/run.py check` passes
- **C8 The repo.**
  - The scan is clean.
  - The audit's list is closed or logged.
  - Every link in the README answers.
  - The README says nothing false: no `/tour`, no map at `/`, no live WhatsApp, no points. Its numbers equal `numbers.json`.
- **C9 The share preview.** The tags are in the page, and the image answers on production.
- **C10 CI,** if kept: green on the pushed commit.

## Production

1. After the gate passes on the preview, and a reviewer has read the whole `b10` diff: merge `b10` into main and push.
2. Walk gate C and the full gate on production, at both sizes, with voice.
3. **If it passes:**
   - tag `core-freeze`
   - reset `demo`, which still holds the 16:35 WhatsApp test pin
   - fold `docs/b10/LOG.md` into DECISIONS.md (203 on) and `DEMO-C.md` into DEMO.md
   - CLAUDE.md: the Purpose line becomes the final one-liner, with WhatsApp named as the next channel, and the lanes table gains this run's lanes. The same Purpose line goes into `project/PROJECT_INSTRUCTIONS.md`
   - BRIEF.md's Decided table, OPEN.md rows 2 and 11, and CHECKLIST rows 5, 12 and 17: WhatsApp as the founder decided it
   - rewrite NOW.md. It still says the deliverables are tomorrow; they are due tonight
   - delete the merged remote branches (`story`, `b10`, the lanes), so the repo shows main and its tags
4. **If anything fails on production that passed on the preview:** revert the merge on main (`git revert -m 1`), push, confirm production is back to what `277c39b` served, log why, and stop. Never leave production half-working.

## Spend

- **Anthropic:** up to 6 USD more on the preview's ledger. Set the preview's total to what its ledger shows now, plus 6.
- **ElevenLabs:** up to 2 USD more on the preview's ledger. The fillers and any re-voiced reel line go through the TTS ledger, inside its 3 USD cap.
- **fal:** nothing.
- Production's own ledger pays for the production gate.
- Never raise a cap. A lane that reaches its share carries on with fixtures.

## Priority order

Cut from the bottom. Never cut 1, 2 or the production step.

1. WhatsApp off the site
2. The secrets scan
3. The two phone fixes: chapter 3's sheet, and the reel uncropped
4. The README true to the final product, with run steps that work from a clean clone
5. The spoken approve's first sound, and the warm-ups
6. The Hinglish hint, and the adapter's two fixes
7. The audit and the sweep
8. The free smoke command
9. The share preview
10. `vercel dev` for the page, and CI with its badge

The production step runs whenever the gate passes on what has been built.

## Hand-back

- **A pack for the founder:** every chapter at both sizes, and both cuts of the reel, in `out/core-freeze/`, copied to `~/Desktop/indore-saathi-core-freeze/` and numbered in story order. He tests from it.
- **`docs/b10/LOG.md`, with a short summary at the top:**
  - what merged, and what a visitor will notice
  - gate C and the full gate, on the preview and on production, with their `docs/verify/` files
  - the approve's times before and after, and first paint against `final-freeze`
  - the scan: tool, version, commits, result
  - what the sweep removed
  - CI: kept or removed, and why
  - spend by ledger, and what one full walk of the story costs on production (Anthropic and ElevenLabs), so the founder can size the budget to 14 Dec
  - what was dropped
  - the production result and its tag
- Tell the founder in a few plain lines that the core is frozen and live (or why not), then stop.
