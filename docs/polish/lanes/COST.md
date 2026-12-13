# COST lane (B18)

Builder, Opus 5.5 xhigh, harness worktree `.claude/worktrees/agent-a948fdf58625b3caf`, branch `worktree-agent-a948fdf58625b3caf` (polish merged at T+0). Port 5701. Scratch `$OUT5/cost/`. Built from `docs/briefs/B18-final-polish.md` ("The services", "The cost measurement", "Spend", the presenter's live check).

## Turn 1: the services (22:40 to 22:45 IST)

### 1. Production `/api/health` (22:41)

`GET https://indore-saathi.vercel.app/api/health`:

- `ok` true, `store_ok` true, `capped` false, `last_keepalive_at` 2026-12-13T03:30:17.492Z (09:00 IST today).
- anthropic: `total_usd` 10.626 of `total_cap_usd` 30 (19.37 USD of room); today 0; no daily cap.
- elevenlabs (both voice steps, through fal): `total_usd` 3.5501 of 10 (6.45 USD of room); today 0.0131; no daily cap.
- **No total cap has less than 5 USD of room**, so C108's cap raise is not needed on production by this rule (the `TOUR_TURNS_PER_DAY` 30 → 300 half of C108 still stands; the lead's).
- `models`: understand `claude-sonnet-5-5`, reply `claude-sonnet-5-5`, plan `claude-sonnet-5-5`, stt `scribe_v2`, tts_live `eleven_v4_turbo`.

### 2. Vercel env names (22:42; `vercel env list <env>`, CLI 66.6.0, first column only, no value printed)

- Production: ANTHROPIC_API_KEY, CITY_RESET_KEY, ELEVENLABS_API_KEY, FAL_KEY, SAATHI_ELEVEN_VIA, SUPABASE_ANON_KEY, SUPABASE_URL, and the five WHATSAPP_* names.
- Preview: the same, plus SAATHI_DAILY_CAP_ANTHROPIC_USD, SAATHI_DAILY_CAP_ELEVENLABS_USD, SAATHI_SPEND_ROOM, SAATHI_TOTAL_CAP_ANTHROPIC_USD, SAATHI_TOTAL_CAP_ELEVENLABS_USD.
- **All six the brief names are set in both. Nothing missing.**

### 3. One live voice turn on the polish preview (22:42)

- Preview: `https://indore-saathi-git-polish-hrizzup.vercel.app` (the branch alias of deployment `indore-saathi-mszjxautx-hrizzup.vercel.app`, built 22:39 IST from `polish`; found with `vercel ls` and `vercel inspect`).
- Reached the way the smoke reaches it: `vercel env run -e preview -- <cmd>` puts `VERCEL_OIDC_TOKEN` in the child's environment, and the script sends it as `x-vercel-trusted-oidc-idp-token` to `*.vercel.app` only. The worktree is linked by copying the main checkout's `.vercel/project.json` (gitignored).
- Script: `$OUT5/cost/one_turn.py` (scratch), posting as `scripts/bench/run.py` posts: multipart `audio` = `web/content/test-notes/audio/n03.mp3`, `room` = `bench-20261213-2242`, a fresh `u-*` user, `voice=1`, NDJSON read line by line. Raw events: `$OUT5/cost/turn1-n03.json`.
- **Pass.** HTTP 200. Trace: transcribe ok 1,951 ms (scribe_v2, 4.9 s of audio, English 0.97); understand ok 2,461 ms (claude-sonnet-5-5: garbage, report, publishable, "BCC food court"); scrub 0; place ok 1 ms (BCC Food Court, list, exact); merge 0 (new pin); store ok 146 ms (pin `p_3j6u5io4`, report `r_fdhce8sg`, count 1); route 0 (sanitation); reply ok 2,505 ms (claude-sonnet-5-5, 104 chars, `written_ahead` true); voice ok 2,725 ms (eleven_v4_turbo, 29 chars spoken, 15,717 bytes).
- Server timings: to pin 4,620 ms, to first audio 7,234 ms. Client: pin event at 6.26 s, audio at 8.89 s, done at 9.05 s after the post. Audio arrives as a data URL: 15,717 bytes of mp3 decoded.
- Cost of this turn: about 0.013 USD on the preview's ledger.

### Preview `/api/health` (22:42, same OIDC header)

- `ok`, `store_ok` true, `capped` false.
- `models`: **equal to production's**, all five keys.
- anthropic: `total_usd` 11.9813 of `total_cap_usd` 14.13 (2.15 USD of room); daily fuse 12.
- elevenlabs: `total_usd` 4.4607 of `total_cap_usd` 4.91 (**0.45 USD of room**); daily fuse 5.
- The measurement (30 notes) should take roughly 0.2 USD of the elevenlabs room at the 27 Nov rate, so it fits, but the preview's elevenlabs total is the tight one. [D] If the lead wants margin for the presenter check and gate U6 after the measurement, a fresh ledger room (`SAATHI_SPEND_ROOM=_spend_polish`, Preview only) is the brief's own remedy; COST does not change Vercel env.

### 4. Balances (22:44)

- fal: `GET https://api.fal.ai/v1/account/billing?expand=credits` (fal Platform API, docs read 13 Dec) answered **403 "This API key is not permitted to perform this action"** with the repo's FAL_KEY (the key is not printed; the call needs an admin-scoped key). Not readable.
- Anthropic: no public balance endpoint for an API key (the Admin API needs an admin key we do not have). Not readable.
- **The two dashboard links for REPORT.md** (checked on the web 13 Dec): Anthropic `https://platform.claude.com/settings/billing` (credit balance on the Billing page; Admin or Billing role) and fal `https://fal.ai/dashboard/billing` (current balance and expiry; an account under its lock threshold is refused).


## Turn 2: the cost measurement

- 22:51 IST **MEASUREMENT STARTED** on `https://indore-saathi-git-polish-hrizzup.vercel.app` (build `indore-saathi-3bmk63i88`, polish `790e2c8`, Ready and aliased). Nothing else may call this preview's paid routes until the STOP line below.
- 22:56 IST **MEASUREMENT STOPPED** (30 notes, 22:51:48 to 22:56:32, then the 10 s wait and the second health read). The preview's paid routes are free again.

### Result: `web/content/cost_split.json`, `"ok": true`

- Script: `vercel env run -e preview -- uv run scripts/bench/cost_split.py --url https://indore-saathi-git-polish-hrizzup.vercel.app` (free dry check: `--check`). Prices parsed from `PRICES` in `web/server/spend.ts` (Scribe through fal `scribe_v2_fal` 0.48 USD an hour; voice `eleven_v4_turbo` 0.04 USD per 1,000 chars). Full traces: `out/bench/cost-20261213-2251.json` (gitignored). Log: `$OUT5/cost/run.log`.
- All 30 notes ok (no failed paid step, no cap); 26 pins (n23, n24 ask for a pin, n27 is a question, n28 the abusive line, as expected). Models equal production's.
- Ledger deltas over 30 notes: anthropic 0.2925 USD, elevenlabs 0.1355 USD, together 0.428 USD (my spend for the run).
- **Per report: 0.014267 USD**, of which Claude (understands and replies) 0.00975, hears (159.0 s of audio at the Scribe price, / 30) 0.000707, speaks (the elevenlabs delta less the hearing, / 30) 0.00381.
- At the stage rate 92.7024 (C107): **₹1.3226 → ₹1.32**; parts ₹0.9038, ₹0.0655, ₹0.3532 → by largest remainder to the paisa **₹0.90 + ₹0.07 + ₹0.35 = ₹1.32** (no part moved; figs.py does the rounding, this is the check).
- **Median time to pin 3.3 s** (3,292 ms; server `to_pin_ms`, over the 26 pins, as `run.py` takes it). 27 Nov's figure was 2.6 s.
- The check (only): the characters spoken (2,324) at the voice price come to 0.003099 USD a report, 0.00071 under the measured "speaks". Likely cause, from the code: when the written-ahead reply is late, `turn.ts` lets both reply lines race, and "the other one's cost is counted, its voice unused" (two voice clips charged, one in the trace). The measurement keeps the ledger's figure, as the brief says.
- Against 27 Nov (0.0132 USD, ₹1.22 at that day's rate): 0.0011 USD (about 10 paise) more a report. About 0.0004 USD (4 paise) of it is the Scribe price (through fal at 0.48 USD an hour against 0.20 then, on 5.3 s of audio a note); the rest cannot be split, since the 27 Nov run kept no parts (C106).
- `/api/health` reads the ledger fresh (`readSpend`, not the 60 s cached read), so the after-read holds every turn's spend.

## Turn 2: the presenter's live check (`/presenter`)

- **What landed** (`web/src/pages/PresenterPage.tsx`, `presenter.css`; client only): a "Live check" panel under the three health lights. One button, "Run the live check", fetches the committed note `web/content/test-notes/audio/n03.mp3` (bundled by Vite as an asset, 41 KB) and posts it to `/api/turn` as `run.py` does (multipart audio, `voice=1`, a fresh `u-*` user) in a fresh room `bench-live-MMDD-HHMMSS` per press, so it always makes a new pin with the AI's own reply. Four lights, Heard, Understood, Replied, Spoken, each lit by its trace step (transcribe, understand, reply, voice): green "at N s" from the press, with the model and the step's own time; red with the reason (the spend cap is named). Under them: "All four answered. Pin stored at N s, the whole turn N s, N KB of voice." and the words heard with the room. Never a fixture: under `?mock=1` or plain Vite it still calls the live route and says when the API is not reached. 45 s timeout. Re-reads `/api/health` after the turn, so the Spend light shows the turn.
- **Tested once on the preview's API, 22:58 IST** (one paid turn, about 0.014 USD): the worktree's page on `localhost:5701` with `/api` proxied to `https://indore-saathi-git-polish-hrizzup.vercel.app` (OIDC header, scratch config `$OUT5/cost/vite.presenter.config.mjs`, its own Vite cache). All four green: Heard at 3.3 s (Scribe v2, 1.8 s), Understood at 4.9 s (Claude Sonnet 5.5, 1.5 s), Replied at 5.2 s (1.8 s), Spoken at 9.1 s (Eleven v4 Turbo, 3.9 s); pin at 4.9 s, whole turn 10.0 s, 51 KB of voice; room `bench-live-1213-225802`.
- Red paths replayed free (Playwright answering `/api/turn`): a 503 with JSON lights all four red "Not reached"; the voice step at the cap lights Spoken red "stopped at the spend cap"; a turn with no pin keeps four green but fails with "no pin was stored". Each ends on one red line naming the reason, and the button comes back as "Run it again". Frames `$OUT5/cost/presenter-livecheck-red-*.png`.
- Not done: a press on a deployed build of this branch (only the local page against the preview's API). One press on the polish preview after the merge is the lead's, one paid turn.
- Layout checked with the turn's events replayed (free) at 1440x900 and 390x844: no sideways scroll, four lights in a row on a desk, two by two on a phone. `node scripts/gate/smoke.mjs http://localhost:5701 --only /presenter`: pass at both sizes.
- Frames: `$OUT5/cost/presenter-livecheck-1440x900-pressed.png` (the live press), `presenter-livecheck-1440x900-mockpressed.png`, `presenter-livecheck-390x844-mockpressed.png`, `presenter-livecheck-1440x900.png`, `presenter-livecheck-390x844.png`.
- Every commit builds: `cd web && npm run build && npx tsc --noEmit -p api`.
- Preview spend after everything of mine (22:58): Claude 12.28 of 14.13 USD (1.85 room), ElevenLabs 4.60 of 4.91 USD (0.31 room). My total spend this run: about 0.45 USD (turn 1 0.0106, the measurement 0.428, the button 0.014).

## Calls

- [D] Reached the protected preview with the OIDC header under `vercel env run -e preview`, as the smoke does; no bypass secret made or changed.
- [D] Turn 1's live note was n03 (English, the bins at BCC Food Court), the story's own report.
- [D] Linked the worktree to Vercel by copying `.vercel/project.json` (gitignored), so no `vercel link` ran.
- [D] The measurement's script is `scripts/bench/cost_split.py` (uv, like `run.py`; reuses `run.py`'s `digest()` and `secs()` so the time to pin is taken the same way). It never writes `numbers.json`.
- [D] "Any note failed" = a transport or HTTP error, an `error` or `cap` event, no `done`, no transcribe step, or any of transcribe, understand, reply, voice with `ok` false. Code steps (place, merge) are not counted: notes n23 and n24 are meant to ask for a pin.
- [D] The Scribe price is chosen by the trace's transcribe model (`scribe_v2` is the fal path, so `scribe_v2_fal`), mirroring `scribeCost` in `spend.ts`, since the preview's `SAATHI_ELEVEN_VIA` value cannot be read.
- [D] A pre-flight refusal too: the script will not start when a ledger has less room than the run needs (anthropic 0.6, elevenlabs 0.15 USD), so a cap cannot stop it half way.
- [D] `cost_split.json` carries USD only; the rupees stay with `figs.py` and the stage rate in `cost_inputs.json` (one source for the rate).
- [D] The live check uses n03 (the story's own bins report, English) and a fresh `bench-live-*` room per press; it calls the live route even under `?mock=1`, because a check that can fall back to a fixture would light green falsely.
- [D] The live check's failure line points to "Shift+F in the story plays the recorded run" (STAGE's key, per the brief); if STAGE's key does not ship, that sentence must go.
