# B10 lanes: the rules every lane follows

Written by the B10 lead, 30 Nov 2026, 19:10 IST. The founder is away and answers nothing during this run. **Never ask: make the smallest sensible call, write it in your lane log, and keep going.** The submission form closes tonight at 23:59 IST, so a lane that lands small beats one that lands late: aim to hand back by **21:00 IST** at the latest, with what works committed and pushed.

## Read first

1. `docs/briefs/B10-core-freeze.md`: the whole brief, and your lane's section in detail. It is the spec.
2. `contract/README.md`: the B10 section at the end, and the sections your files touch.
3. `web/shared/types.ts`: `LangHint`, and the B10 block at the end.
4. `docs/b10/DEMO-C.md`: gate C. Your lines are your done-when.
5. `CLAUDE.md` (habits, commands, key handling).

## Setup (before any edit)

You are probably in a worktree the Agent tool made from `main`. Move it onto your lane branch, cut from the integration branch `b10`:

```
git fetch origin && git checkout -B b10-<lane> origin/b10
[ -L web/node_modules ] || { rm -rf web/node_modules; ln -s /Users/hrishikesh/code/indore-saathi/web/node_modules web/node_modules; }
mkdir -p .kit && echo '<your lane.json from your prompt>' > .kit/lane.json
git log --oneline -1   # c9a5e27 or later
```

Never install packages (the lead owns `web/package.json`). Python: `uv run`, with `uv run --with <pkg>` for anything extra.

## Your files

Edit only your lane's files (your prompt lists them; the lane guard enforces `.kit/lane.json`). If you truly need a change elsewhere, keep it additive and tiny, and list it in your log under "Outside my files". `web/src/pages/StoryPage.tsx` is PHONE's: a lane that needs a change there writes it in its log, and the lead hands it over.

## Leave alone (the brief)

- Every prompt, model name and effort setting the benchmark measures (understand, reply, voice). The benchmark's keys in `web/content/numbers.json` don't change. Nothing is re-benchmarked.
- `model/` and `web/content/model/`. The 3D scene. Each chapter's copy, layout and flow beyond your named fixes.
- Production's spend totals, the Meta app, its webhook and the WhatsApp keys on Vercel.

## Rules for every page

- **Honest labels stay** wherever they are: simulated history, simulated crews and stall, sample photos, synthetic voices, AI-generated, "Stylised 3D, not to scale". Never "trained on citizens' data".
- **No "WhatsApp", coins or reward points** in any rendered text. WhatsApp is the next channel, not live.
- Numbers only from the live room, `web/content/numbers.json` or the model's files. Never typed.
- No IMC logo, screenshots or photos, and no real person.
- Every view works at 390x844 with no sideways scroll; desktop is 1440x900. `prefers-reduced-motion` respected.

## AI and spend (never raise a cap)

- Never Fable or Mythos models. Never set `CLAUDE_CODE_EFFORT_LEVEL`. The product's own models don't change.
- **Recorded voices:** `KIT_ELEVENLABS_CAP_USD=3 uv run scripts/tts.py ...` (the shared TTS ledger, at about 0.85 of 3 USD). **fal:** none this run (`KIT_FAL_CAP_USD=13.84`, the ledger's total, so any call is refused).
- **Testing on previews** spends the preview ledger (its caps are set by environment: Anthropic 14.13, ElevenLabs 4.91 USD in total). Your prompt gives your share; `/api/health` on your preview shows the ledger. At your share, carry on with fixtures and `?mock=1`.
- Keys: never print one. Load them without echoing: `set -a; . /Users/hrishikesh/code/indore-saathi/.env; set +a`.

## Build, commit, preview

- Before every push: `cd web && npx tsc --noEmit -p api && npm run build`.
- Commit small logical steps on `b10-<lane>` and push to `origin b10-<lane>`. **Never push to `b10` or `main`, never merge, never tag.**
- Vercel builds your branch: `https://indore-saathi-git-b10-<lane>-hrizzup.vercel.app` (protected). Reach it with `vercel curl <path> --deployment <url>` run from `/Users/hrishikesh/code/indore-saathi` (the linked folder), or in a browser through the OIDC header route of `docs/verify/gateF-lib.mjs`. Plain `npm run dev` in `web/` serves the pages on fixtures (no `/api`).
- Check your gate C lines yourself with Playwright at 1440x900 and 390x844; screenshots go to `/Users/hrishikesh/code/indore-saathi/out/b10/<lane>/` (gitignored), never into the repo.
- Disk: keep 20 GB free (`df -h ~`). macOS has no `timeout` (`perl -e 'alarm N; exec @ARGV' cmd`); shell scripts run under bash 3.2.

## Your log

`docs/b10/lanes/<lane>.md`, committed as you go, with four sections: **Decisions** (one line each, with why), **Measurements** (times, sizes, before and after), **Outside my files**, **Done / Not done** (against your gate C lines). The lead folds it into `docs/b10/LOG.md`.

## Hand back

Short: the branch and its last commit; what works, each with how to see it; what does not; the spend you used per ledger.
