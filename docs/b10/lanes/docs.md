# DOCS lane log (B10, 30 Nov 2026)

Branch `b10-docs`, cut from `origin/b10` at 6d89f5d. Builder: Sonnet 5.5. Files: `docs/deck/readme.md.tpl`, `docs/deck/facts.json`, `docs/deck/form.md.tpl`, `scripts/deck/fill.py`, `README.md` and `docs/submission.md` (both generated), `docs/readme/` (new), `docs/README.md` (new), `docs/verify/README.md` (new), this log. The lead asked at about 19:20 IST for a hand-back by 20:15 IST, in this order: the README and fill.py, then the two index files, then the form template's false lines. All three are done.

## Decisions

1. **The README is rewritten from scratch in `readme.md.tpl`**, in the brief's order: first screen (name, the line, the live link, the four explicit bullets: problem, fit, architecture, working proof), Try it, What it does, then The problem and Fit with The Rise of New India (kept and updated: CHECKLIST row 12 wants those four headings, and the related-work table with its sources is evidence), Architecture, The learning model, Working proof, Honest notes, Run it, Repo map, How it was built, Credits. The old Snapshots section, the tour, the map at `/` and WhatsApp as a live adapter are gone.
2. **`fill.py` accepts the model's keys without listing 159 of them.** Any key starting `MODEL_`, `REPLAY_` or `HARD_` is known when numbers.json or facts.json has it, and is a typo (the run stops) when not. The new facts keys are listed in `KNOWN`.
3. **`fill.py` derives four things from numbers.json**, so no sentence needs a typed number: `MODEL_DAY{1,7,30,60,90}_HITS_GAIN_PCT` (hits over the best baseline's, 28 at day 90), and `REPLAY_PLACING_GAIN_H` (4.41 to the day-1 chief, 0.24 h), `REPLAY_LEARNED_GAIN_H` (0.16 h), `REPLAY_TOTAL_GAIN_H` and `REPLAY_TOTAL_GAIN_PCT` (0.40 h, 9 percent): the replay's honest split. It prints a warning if day 90's gain stops equalling `MODEL_WORLDS_GAIN_HIGH_PCT`.
4. **The range across seven simulated worlds is not in numbers.json** (it comes from `run.py seeds`, quoted in `model/NOTES.md`; `out/model/seeds.json` is gitignored). It goes in `facts.json` as `MODEL_WORLDS_*`: 7 worlds, +8 to +28 percent more top-20 hits, deviance 4.6 to 13.2 percent better, hotspots missed lower in 3 of 6 other worlds. If the model is ever re-seeded the lead must update them from `model/NOTES.md`.
5. **Gate F's counts are facts too:** `GATE_F_PASS_N` and `GATE_F_LINES_N` (18 and 18) and `GATE_F_DATE`. The README says 18 of 18 on the preview and on production, which the reports bear out only with their rechecks (the preview report's last section; `gateF-prod-F8-recheck-20261130.md`), so the README names both.
6. **This run's gate and CI are conditional blocks the lead fills.** Facts `GATE_C_RESULT` (one sentence), `GATE_C_PREVIEW` and `GATE_C_PROD` (the reports' paths, rendered as links) and `CI_BADGE` (the whole markdown badge, only if CI is kept) are empty now, so none of those lines is in the README. `docs/verify/README.md` lists `gateC-*.md` and `b10-audit.md` as "to come", by pattern; the lead may name the files.
7. **The places count in the README is `MODEL_PLACES_N` (56), not `PLACES_N` (55).** `places.json` has 56 entries; `PLACES_N` in numbers.json is stale from the 27 Nov benchmark run (the benchmark's keys must not change in this run, so I did not refresh it). The old README quoted 55.
8. **Headline numbers: hit rate and deviance skill only.** MAE is named once, as the reason it is not a headline, with no MAE number shown (model/NOTES.md: never beside the backtest's 746 against 560). The time-to-fix error in hours is left out too; the replay's time to fix is the result.
9. **WhatsApp:** the founder's line exactly, first in the Honest notes; elsewhere it appears only as other cities' and the corporation's complaint bots (the problem), the rollout's step 2 (the city's own bot), the parked adapter's folders, and the key names. No claim that it is live.
10. **Honest notes added beyond the old ones:** the model's reshaping and the replay split (pointing to model/NOTES.md), the 3D assets and sample photos are AI-generated, the voice path was walked with recorded audio through the browser's fake microphone (no stranger's phone yet), and Hindi has had no native review (both are open in NOW.md, "Still open from before").
11. **Run it** uses Node v24.21.0 and uv 0.13.1 (what the lead's log 3 records, and what is installed here) and one plain line that the film and screenshot scripts, Blender and deck builders need the builder's private kit. The `.claude/skills/kit` link in the repo map is described as "a link to the builder's private kit" because it is a symlink to the builder's home folder.
12. **Snapshots:** stand-ins from B9's pack (`out/final-shots/*-desktop.jpg`, chapters 1 to 6), 1200 px wide, JPEG quality 60, 84 to 160 KB each, named `1-landing.jpg` to `6-city-learns.jpg`. I looked at them: no IMC logo, no real person (the landing shows a generic "City Portal" redrawn in our own words). The lead re-shoots them with `scripts/reel/shots.mjs --readme` after the merges.
13. **The Mermaid diagram** is one `flowchart TB`: web app; assistant core (AI boxes red, code boxes grey, kept apart in one chain); the store; City Ops (routing in code, the chief, eight agents with simulated crews, the photo check); the learning model (Python LightGBM, exported trees, the TypeScript evaluator); the stored decisions by Opus 5.5. I checked that it parses and renders with mermaid 11.4.0 in a browser (GitHub's own version may differ slightly in spacing). My first draft was `LR` and came out too wide to read, so I restructured it.
14. **The form template:** three false lines fixed and nothing else. Working proof's `/tour` link becomes the site's root ("the story; chat, map, officials, memory"); the tech stack's "and WhatsApp (Meta Cloud API, optional) call the same code" becomes "WhatsApp is the next adapter, built, not yet live"; the Deployed link `/tour` becomes the root (it still worked as a redirect, but no longer names a page). `check_form.py --crlf` passes: Prototype Brief 1,017 of 1,024, Tech stack 1,016 of 1,024.
15. **Model names are read from the code**, not memory: `grep` over `web/server`, `web/api`, `model/` and `scripts/tts.py` gave `claude-sonnet-5-5` (understand, reply, chief, memory wording, officials' question, photo checks, guide), `claude-opus-5-5` (`model/write_decisions.py` only), `scribe_v3`, `eleven_v4_turbo` (live) and `eleven_v4` (`voice.json`'s `model_premade`). The efforts are from the same grep (`claude.ts`, `chief.ts`, `claudeHigh.ts`, `crew/check.ts`, `report/check.ts`, `guide.ts`, `write_decisions.py`'s header). `scripts/tts.py`'s default `eleven_flash_v2_5` is a recorded-line default, not a product step, so it is not in the models table.

16. **The lead's five fixes (about 19:45 IST), all done:** the team is "Indore Saathi" (DECISIONS 94; it said "Indore 2036"); no line names `scripts/video/capture.py` (the old README's did), and the snapshots are said to come from `scripts/reel/shots.mjs --readme` (README, `docs/README.md`; **that flag does not exist in `shots.mjs` yet, the lead adds it**); the Honest notes say outright that the 3D models, their textures and the sample photos are AI-generated and that the site labels them only "Stylised 3D, not to scale" and "Sample photo"; Credits opens with one line that there is no open-source licence (all rights reserved; Build 2036 participants keep ownership); `docs/verify/README.md` says the older gate scripts ran on the builder's machine with the private kit (their `/Users` paths are the record) and that the screenshots they mention are local only (`docs/verify/img/` is gitignored).

## Measurements

- `uv run model/run.py all` here, in this worktree: exit 0 in about 31 s; `git status` showed only my own changes afterwards, so the files are byte-identical. (`check` was not run by me; it is the lead's C7.)
- `cd web && npm run build` (tsc, then vite build): exit 0. I did not run `npx tsc --noEmit -p api` (no server code was touched).
- `uv run scripts/deck/fill.py`: README.md has 123 numbers filled, 0 placeholders; docs/submission.md has 8 filled and 1 left (`{{VIDEO_URL}}`, as before, until the video exists).
- Links: a small script over `README.md`, `docs/README.md` and `docs/verify/README.md` checks that every relative link and every `#anchor` in a Markdown target exists: all pass. Backticked file paths in the README were checked too (the relative ones in the repo map are partial names inside `web/server/`, `docs/` and so on).
- A grep of the README for `tour`, points, coins, reward and WhatsApp: "tour" appears only in "tour guide" (chapter 2); WhatsApp only as listed in decision 9.
- Every filled number comes from `web/content/numbers.json` or `docs/deck/facts.json` through `fill.py`; typed numbers in the template are only structure (dates, the nine and eight and six of the story's design, the merge rules table, which I checked against `web/server/merge.ts`).

## Outside my files

None. (No edit outside the allow list. `web/dist/` from the build is gitignored.)

## For the lead

- **Fill after the gate:** in `docs/deck/facts.json`: `GATE_C_RESULT` (one sentence, for example "Gate C and the full gate passed at 1440x900 and 390x844 with voice"), `GATE_C_PREVIEW`, `GATE_C_PROD` (relative paths such as `docs/verify/gateC-...md`), and `CI_BADGE` only if CI is kept; then `uv run scripts/deck/fill.py`. Then re-run the link check (anything named there must exist).
- **Stale files that still say `/tour` and are not mine:** `docs/DEMO-DAY.md` (8 mentions) and its template `docs/deck/leave-behind/demo-day.md.tpl` (7), `docs/deck/deck.yaml` (2) and `docs/video/script.md` (1). They belong to the submission pass.
- **`web/src/pages/PrivacyPage.tsx`** still opens with "the WhatsApp assistant" (SURFACE's file; the brief already says its first line changes).
- **numbers.json `PLACES_N` is 55 but `places.json` has 56** (see decision 7).
- **`.claude/skills/kit` is a symlink to `/Users/hrishikesh/code/hrishikesh-kit/...`** and `docs/verify/*.mjs` carry `/Users/...` paths (51 of 136 scripts); the verify README says so. A clean clone has a dangling `.claude/skills/kit`.
- **`web/package.json` `engines`** (the lead's file) should match the Node version the README names, v24.21.0.

## Run steps to be confirmed by the lead's clean clone

The README's "Run it" section says the following; I ran none of it from a clean clone (only `model/run.py all` and `npm run build` in this worktree, which links the main checkout's `node_modules`):

1. `git clone https://github.com/Zugzwang-world/indore-saathi.git`, `cd indore-saathi/web`, `npm ci`: passes with Node v24.21.0.
2. `npm run dev` shows the story and the pages on fixtures with no keys. I wrote what the API client's header says (every call falls back to `web/shared/fixtures.ts` when the route is missing, and `?mock=1` forces it) and that anything needing a live route shows sample data. **If a chapter cannot run on fixtures, the README must say so plainly (gate C7); I could not check which.**
3. `npm run build` and `npx tsc --noEmit -p api` pass.
4. `npx vercel dev` serves `/api`; the page answers 500 under it (gate F report; the lead's item 5). The README says "`npx vercel dev` serves the pages and `/api` together and needs the keys"; change it if the page is still broken.
5. `uv run model/run.py all` leaves `git status` empty and `uv run model/run.py check` passes (my own `all` run did leave it empty; `check` needs Node for the TypeScript files).
6. The key names are those in `.env.example` (read, not run).

## Done / Not done

Done: the README (all sections listed in the brief), `fill.py` changes, `facts.json` additions, `docs/readme/` six stand-in snapshots, `docs/README.md`, `docs/verify/README.md`, the form template's three false lines, the checks above, this log. Committed and pushed on `b10-docs`.

Not done: the snapshots are stand-ins from B9's pack until the lead re-shoots them; this run's gate and the CI badge wait for the lead's facts; the run-it steps await the clean clone; the README has not been read by anyone else.
