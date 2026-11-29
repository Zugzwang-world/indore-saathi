# B9 lanes: the rules every lane follows

Written by the B9 lead, 30 Nov 2026. The founder is asleep and nobody answers questions tonight. **Never ask: make the smallest sensible call, write it in your lane log, and keep going.**

## Read first

1. `docs/briefs/B9-final-build.md`: the whole brief, and your chapter in detail. It is the spec.
2. `contract/README.md`: the B9 section at the end, and the sections your files touch.
3. `web/shared/types.ts`: the B9 blocks at the end.
4. `docs/story/DEMO-F.md`: gate F. Your lines are your done-when.
5. `docs/story/MODEL-SPEC.md` if you touch the model.
6. `CLAUDE.md` (habits, commands, key handling).

## Setup (before any edit)

You may be in a worktree the Agent tool made from `main`. Move it onto the integration branch:

```
git fetch origin && git checkout -B b9-<lane> origin/story
[ -L web/node_modules ] || { rm -rf web/node_modules; ln -s /Users/hrishikesh/code/indore-saathi/web/node_modules web/node_modules; }
mkdir -p .kit && echo '<your lane.json from the lead>' > .kit/lane.json
git log --oneline -1   # 2a958c7 or later
```

Never install packages (the lead owns `web/package.json`). Python: `uv run`, with packages in your own `pyproject.toml` or `uv run --with`.

## Your files

Edit only your lane's folders (your prompt lists them; the lane guard enforces `.kit/lane.json`). If you truly need a change elsewhere, keep it additive and tiny, and list it in your log under "Outside my folders".

- **`web/src/pages/StoryPage.tsx` is shared.** Edit only your own chapter's block (from its `{/* ---- N ... ---- */}` comment to the next) and state or handlers only your chapter uses. Put new logic and components in your own files under `web/src/components/story/<lane>/`. LANDING owns the rest of the page (the top, the rail, "Do it for me" and "Do it all for me").
- Do not edit `web/src/components/story/graphics.tsx` or `story.css` (LANDING owns `story.css`). Stop using an old graphic instead of deleting it; the lead removes dead code at merge. Your CSS goes in your own file.
- Another lane's content: never hand-edit it. When it lands on that lane's branch, pull it in with `git fetch origin && git checkout origin/b9-<lane> -- <path>` (identical files merge cleanly). Until then, use a local stand-in in your own folder, shaped like the contract.

## Rules for every page (the brief)

- **Very few words.** Each chapter has at most one headline and one short sentence. Everything else is visual and in motion: infographics, the live phone, the live map.
- **Numbers** come only from the live room, `web/content/numbers.json` or the model's files in `web/content/model/`. Never typed.
- **Honest labels everywhere:** simulated history, simulated crews and stall, sample photos, synthetic voices, "Stylised 3D, not to scale".
- Never claim "trained on citizens' data". The model is real, trained and validated for real, on simulated data.
- No IMC logo, screenshots or photos, and no photo of any real person. Our own brand, look A (`design/look.json`, `web/src/lib/look.ts`).
- **No points or coins anywhere.** They were removed in b7491a0; nothing brings them back.
- **Phones:** every view works at 390x844 with no sideways scroll. Desktop is 1440x900.
- Motion: calm, purposeful, `prefers-reduced-motion` respected. No bounce.

## AI in the product

- Live steps use Sonnet 5.5 (`claude-sonnet-5-5`) through `SpendLedger` (`web/server/spend.ts`), with the contract's rules (server-side fallbacks, `stop_reason` checked, no forced `tool_choice`, structured output via `output_config.format`). Load the `claude-api` skill before writing Claude code. Effort goes in `output_config.effort`.
- Never Fable or Mythos models. Never set `CLAUDE_CODE_EFFORT_LEVEL`.

## Spend (the founder's limits; never raise a cap)

- **fal:** `KIT_FAL_CAP_USD=24 uv run scripts/fal_call.py ...` (the ledger is shared; your prompt gives your share).
- **Voices:** `KIT_ELEVENLABS_CAP_USD=5.77 uv run scripts/tts.py ...` (your prompt gives your share). If ElevenLabs refuses (the real balance is unchecked), carry on with text and cached audio and log it.
- **Testing on previews** spends the preview ledger (caps already set by environment). Keep your own testing under 1.5 USD of Anthropic and 0.5 of ElevenLabs; `/api/health` on your preview shows the ledger.
- At your share, carry on with fixtures and samples.
- Keys: never print one. Load them without echoing: `set -a; . /Users/hrishikesh/code/indore-saathi/.env; set +a`.

## Build, commit, preview

- Before every push: `cd web && npx tsc --noEmit -p api && npm run build`.
- Commit small logical steps on `b9-<lane>`, push to `origin b9-<lane>`. **Never push to `story` or `main`, never merge.**
- Vercel builds your branch: `https://indore-saathi-git-b9-<lane>-hrizzup.vercel.app` (protected). Reach it with `vercel curl <path> --deployment <url>` run from `/Users/hrishikesh/code/indore-saathi` (the linked folder), or in a browser with the OIDC header route of `docs/verify/gateS-*.mjs`. `vercel dev` works locally too.
- Check your gate F lines yourself with Playwright at 1440x900 and 390x844; screenshots go to `/Users/hrishikesh/code/indore-saathi/out/b9/<lane>/` (gitignored).
- Disk: keep 20 GB free (`df -h ~`); delete renders you no longer need.
- macOS has no `timeout` (`perl -e 'alarm N; exec @ARGV' cmd`); shell scripts run under bash 3.2.

## Your log

`docs/story/lanes/<lane>.md`, committed as you go, with four sections: **Decisions** (one line each, with why), **Spec changes**, **Outside my folders**, **Done / Not done** (against your gate F lines). The lead folds it into `docs/story/LOG.md`.

## Hand back

Short: the branch and its last commit; what works, each with how to see it; what does not; the spend you used per ledger.
