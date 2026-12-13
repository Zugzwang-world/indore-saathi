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

## Calls

- [D] Reached the protected preview with the OIDC header under `vercel env run -e preview`, as the smoke does; no bypass secret made or changed.
- [D] Turn 1's live note was n03 (English, the bins at BCC Food Court), the story's own report.
- [D] Linked the worktree to Vercel by copying `.vercel/project.json` (gitignored), so no `vercel link` ran.

## Turn 2: the cost measurement

- 22:51 IST **MEASUREMENT STARTED** on `https://indore-saathi-git-polish-hrizzup.vercel.app` (build `indore-saathi-3bmk63i88`, polish `790e2c8`, Ready and aliased). Nothing else may call this preview's paid routes until the STOP line below.
