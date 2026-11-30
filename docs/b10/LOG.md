# B10 the core code freeze: the lead's log

<!-- The B10 lead's decisions, newest last. Built from docs/briefs/B10-core-freeze.md. The summary goes at the top at hand-back. Lanes log in docs/b10/lanes/<lane>.md; the lead folds them in here, and this file into DECISIONS.md (203 on) at the production step. -->

## Summary

(Written at hand-back.)

## Decisions

1. **30 Nov 2026, 18:55 IST. The lead's worktree.** `.claude/worktrees/b10`, branch `b10` cut from main at 277c39b, pushed to `origin/b10` (its upstream is `origin/b10`, never main). The brief is saved as `docs/briefs/B10-core-freeze.md`, and `docs/briefs/README.md` now lists every brief.
2. **Disk.** 39 GB free at the start, above the 20 GB rule. Removed the merged, clean `b8-story` worktree (943 MB; `story` is merged into main). The B7 session's worktree (`reverent-northcutt-3e4178`, 24 MB, merged) is left: a session still holds it. Renders in `out/` are kept (700 MB; the space is not needed). No duplicate `node_modules` (lane worktrees link the main checkout's). `inbox/` and `private/` untouched. 40 GB free after.
3. **The founder-present checks.** `gh auth status`: the token already has the `workflow` scope, so CI can be pushed with no browser approval. `gitleaks` 8.30.1 is installed (`/opt/homebrew/bin/gitleaks`). Node v24.21.0, npm 11.19.0, uv 0.13.1.
4. **Spend settings for the run** (the brief: Anthropic up to 6 USD more and ElevenLabs up to 2 more on the preview's ledger; fal nothing):
   - The preview ledger (`_spend_test`, read from `/api/health` on the `story` preview at 18:57 IST): Anthropic 8.1277 USD total (3.4457 today), ElevenLabs 2.9116 (1.705 today).
   - Vercel Preview: `SAATHI_TOTAL_CAP_ANTHROPIC_USD` 16.7 → **14.13** (8.13 plus 6), `SAATHI_TOTAL_CAP_ELEVENLABS_USD` 6.2 → **4.91** (2.91 plus 2). Both lowered, none raised. The daily fuses stay at 12 and 5 USD: today's spend plus each share stays under them, so the totals are the hard stop.
   - Local, `.claude/settings.local.json` (gitignored): `KIT_ELEVENLABS_CAP_USD` 5.77 → **3** (the brief's TTS cap; the ledger is at 0.85, so 2.15 USD of headroom for the fillers and any re-voiced reel line), `KIT_FAL_CAP_USD` 24 → **13.84** (the fal ledger's total, so no fal call can go out). Every lane's prompt carries both.
   - Production is unchanged: 30 and 10 USD totals, no daily limit; its own ledger pays for the production gate.
5. **The `b10` preview answers:** https://indore-saathi-git-b10-hrizzup.vercel.app, `/api/health` ok and the store ok through `vercel curl`; the page answers 200.
6. **The contract, one field** (the lead, first): `lang_hint` (`hi`, `en` or `hinglish`) on `POST /api/turn`: `LangHint` and `LANG_HINTS` in `web/shared/types.ts`, `Report.lang_hint` kept next to `place_hint`, `TurnInput.langHint` sent by `streamTurn` in `web/src/lib/api.ts`, and a B10 section at the end of `contract/README.md` (the hint's one rule, the warm-ups, the approve's filler, the parked adapter, this run's spend). `web/shared/types.ts` ends with a B10 block where API adds new shapes, so no two lanes edit the same lines.
7. **`.env.example`** lists every name the code reads (`process.env`, `os.environ` and the scripts' `${…}`), by name only with one line each, grouped: the app's server keys, the `SAATHI_*` settings, the parked WhatsApp adapter (`WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_USER_SALT`, `WHATSAPP_DRY_RUN`, `WHATSAPP_GRAPH_VERSION` added), the local scripts' `KIT_*` and `FAL_KEY`, and the gate and reel scripts' names.
