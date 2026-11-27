# Verify: the DEMO.md path and gate O on the `ops` preview, 27 Nov 2026

- URL tried: https://indore-saathi-git-ops-hrizzup.vercel.app (the `ops` branch's stable preview address, from docs/ops/LOG.md O-15; the request carried no URL and NOW.md names only production).
- Checked at 14:50 to 14:58 IST on branch `ops` at `fd71497`. Sizes: 1440x900 and 390x844.
- Result of `verify.mjs`: **FAIL, 0 of 1 lines pass.** The first line of the walk, the page opening, fails at both sizes, so **no DEMO.md line (G1 to G3, 1 to 14) and no gate O line (O1 to O7) was walked.** Nothing below is a product failure; the product was never reached.
- Raw results: 2026-11-27-ops-preview.json. Charter: steps-ops-preview.json.

## First failure: the preview is protected

| Line | What the judge should see | 1440x900 | 390x844 | Owner | Evidence |
| --- | --- | --- | --- | --- | --- |
| access | `/tour` opens with no login; within 2 seconds a card states the problem in two lines and shows a Next button | FAIL: the page is Vercel's "Log in to Vercel" screen; neither "nobody sees" nor the Next button ever appears | FAIL: same | Coordinator (the Vercel project's deployment protection; `web/vercel.json` is its file, the setting itself is in the Vercel dashboard) | [1440x900](img/2026-11-27-ops-preview-1440x900-02.jpg) [390x844](img/2026-11-27-ops-preview-390x844-02.jpg) |

`curl -I` on the same address answers 302 to `https://vercel.com/sso-api?url=...`, the same thing the browser sees. I did not sign in, and I did not use the OIDC header or a share link, because the verify skill says to report a protected preview and never to try to get past it.

**One-line fix, either of these:**

1. Turn off Vercel Authentication for Preview deployments on the `indore-saathi` project (Settings, Deployment Protection), then rerun the command below. Switch it back on afterwards if you want it on.
2. Or say yes, in chat, to a walk that sends the project's own OIDC token as the `x-vercel-trusted-oidc-idp-token` header (the way `scripts/bench/hard.py` already does, through `vc env run`). `verify.mjs` cannot add a header, so that needs either a one-line `extraHTTPHeaders` option in the kit's `verify.mjs` (the Coordinator's file) or a script of mine under `docs/verify/`.

Rerun, once the preview opens (the full charter is not written yet: I will write it from DEMO.md and `docs/ops/DEMO-O.md` against the real pages once I can see them, the way gate 3's `steps-gate3.json` was):

`node /Users/hrishikesh/code/indore-saathi/.claude/skills/kit/skills/verify/scripts/verify.mjs --url https://indore-saathi-git-ops-hrizzup.vercel.app --steps docs/verify/steps-ops-preview.json --slug ops-preview`

## Why I did not walk production instead

The skill's other fallback is the production URL. I checked `https://indore-saathi.vercel.app/api/health` (a read-only GET) at 14:52 IST: Anthropic spend today **2.34 of 3 USD** (0.66 USD of headroom), ElevenLabs **0.58 of 1 USD**. DECISIONS 93 says the full gate on production runs after 00:00 IST unless at least 1 USD of Anthropic headroom is left, and that the live app must never show the cap notice. A walk costs roughly 0.3 to 0.5 USD a size in model calls, so it could trip the cap. And production holds `main`, not `ops`, so it would not test gate O or the new tour chapters 4 and 5. I walked nothing on production.

## Demo-path lines: not run

Every DEMO.md line and gate O line is **not run** (blocked by the first failure above), at both sizes. That is not a pass.

| Line | Demo path (DEMO.md and docs/ops/DEMO-O.md) | Status | Owner of the block |
| --- | --- | --- | --- |
| G1 | Reset `demo`, open `/chat?room=demo` (phone), report the bins; "first to report"; spoken reply within about 5 s; then `n02`: "2 people reported this" | not run | Coordinator (preview protection) |
| G2 | Second tab on `/?room=demo`: the live pin is the topmost, readable marker; badge 1 to 2 without reload | not run | same |
| G3 | `/how?room=demo` lists transcribe, understand, scrub, place, merge, store, reply, voice with model and ms | not run | same |
| 1 | `/tour`: within 2 s a two-line problem card and a Next button; map behind it | not run (the probe above is this line's first step, and it failed) | same |
| 2 | The tour opens the Saathi chat; talk or tap a suggested line; a filler at once; reply in about 5 s | not run | same |
| 3 | The new pin drops on the map at the right spot, in its kind's colour | not run | same |
| 4 | Watch: counts 1, 2, 3, 4 on one pin; the caption says merging is code | not run | same |
| 5 | The dashboard opens, merged pin on top; Assign; the pin turns assigned | not run; on `ops` this chapter is City Ops now (LOG O-29), see note 2 | same |
| 6 | Close with the sample photo; pin closed; the citizen's thread shows Fixed with the note and photo; photo on the dashboard only | not run; same note | same |
| 7 | Ask the dashboard "What is urgent near the venue?"; active pins with counts; tool calls shown | not run; same note | same |
| 8 | Replay: past reports in time order with a clock; garbage bunches at the food court after 22:00 | not run | same |
| 9 | The next event's plan appears unasked, each line with its count; Accept shows accepted | not run | same |
| 10 | The judge's own report shown step by step: model, effort, ms, time to pin and first audio | not run | same |
| 11 | The architecture card with the measured numbers | not run | same |
| 12 | (phone) `/`: QR on desktop, "Talk to Saathi" on a phone | not run | same |
| 13 | `/presenter`: one tap resets `demo` to its seed | not run | same |
| 14 | At the spend cap a typed report still makes a pin; the reply says today's budget is used | not run (also not walkable on a live URL without draining a cap; gate 3 proved it locally with `SAATHI_FORCE_CAP=all`) | same |
| O1 | `/ops?room=demo` at 390x844: unasked brief, plan card with Approve and Edit, two lessons; the brief's voice plays | not run | same |
| O2 | "Approve the plan, but make it 5 sweepers": 5 shown as edited with the counted 4 visible; three agents acknowledge; task markers on the map | not run | same |
| O3 | `/crew?room=demo&team=sanitation`: "Done" with the overflowing sample photo is rejected; the chief flags it | not run | same |
| O4 | "Done" with the cleared photo is verified; the pin closes; the citizen's chat shows Fixed with that photo | not run | same |
| O5 | Medical emergency report: call 112 now with a `tel:112` button; the Emergency agent tracks it in City Ops; not on the public map | not run | same |
| O6 | "Raat ko yahan akele chalna ladkiyon ke liye safe nahi" goes to Women safety, marked urgent | not run | same |
| O7 | Tour chapters 4 and 5 at both sizes; WhatsApp off still works; `/official` shows the same tasks and links to `/ops` | not run | same |

## Notes

1. **Judge-visible, if this protection were left on for a judge:** anyone opening the preview address sees "Log in to Vercel" and nothing of Indore Saathi ([desktop](img/2026-11-27-ops-preview-1440x900-02.jpg), [phone](img/2026-11-27-ops-preview-390x844-02.jpg)). Production is not protected (`curl` 200, no redirect), so the judges' link is fine; this affects only the preview address.
2. **DEMO.md lines 5 to 7 describe the old tour chapter 4** (the dashboard with Assign, Close and Ask). On `ops` that chapter is City Ops, and LOG O-29 already says those lines move to O7 when the Coordinator folds `docs/ops/DEMO-O.md` into DEMO.md. Walked as written against the `ops` preview, lines 5 to 7 will fail by design; they stay valid on production until the merge. For the walk I will treat O7 as the `ops` version of 5 to 7 and keep the old wording for `/official`. Owner: Coordinator (DEMO.md).
3. **Console and network noise on the login page** (a 403 from `vercel.com/api/jwt`, a 429 from Sentry, a Google sign-in logger line) belongs to Vercel's page, not to Indore Saathi, and is left out of the findings.
4. **Spend for the walk, when it runs:** previews use their own ledger (`_spend_test`, DECISIONS 83), so the preview walk does not touch production's 0.66 USD of headroom; the lead's budget line for the gate walk was about 0.70 USD (LOG O-15).
