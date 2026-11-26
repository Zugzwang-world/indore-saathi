# N0: the night run (unattended), 26 to 27 Nov 2026

From the thinking partner. The founder is offline until morning. Tonight Claude Code builds everything that doesn't need him:
- B2, B3 and part A of B4 in the Coordinator's session
- B5, the 3D layer, in a separate session

Build from these briefs and say so in each hand-back. These files replace any earlier B2, B3 or B4 in `docs/briefs/`.

## Sessions

| Session | Who | Runs | Merges |
| --- | --- | --- | --- |
| Coordinator (the current session) | Coordinator, plus builders in worktrees | Finish phase 1, then B2, B3 and B4 part A | To main, through the gates |
| 3D (a new session) | builder and scene-builder, worktree `../indore-saathi-3d`, branch `lane-3d` | B5 | Never to main itself. It pushes its branch; the Coordinator merges it under B5's rule |

## Rules for tonight

1. **Decide everything yourself** and log it in DECISIONS.md. The Coordinator answers the builders' questions. Never wait for the founder.

2. **Skip anything that needs the founder,** and list each item in one line under "Founder asks" in NOW.md:
   - the Meta login and the webhook's live check
   - the challenge screenshot
   - the ElevenLabs balance
   - the real-phone mic test
   - real voice notes
   - the WhatsApp phone recording
   - the video upload
   - making the repo public
   - the form and the submit

   Stop the Meta setup that is waiting in Chrome.

3. **A step that fails three times:** log it, mark its PLAN item blocked with the reason, and move on to the next independent item.

4. **Main always deploys.** The reviewer passes every L before it merges. After each merge, the verifier walks the DEMO.md lines that merge touches, on the live URL.

5. **Spend guard.** The app's caps are the product's budget until 14 Dec: Anthropic 3 USD a day and 30 in all, ElevenLabs 1 a day and 10 in all.
   - Tonight's testing uses at most 6 USD of the Anthropic total and 2 of the ElevenLabs total.
   - UI work runs on fixtures (`?mock=1`). Live turns only for the gates, a few spot checks, and at most two benchmark runs.
   - If a daily cap is hit, pause live tests until midnight IST and carry on with fixture work.
   - Never raise a cap. fal: the founder raised its cap to 20 USD on 27 Nov (DECISIONS 74). Every fal call runs with `KIT_FAL_CAP_USD=20` through the one shared ledger (`out/spend/fal.jsonl` in the main checkout), which enforces the total: the 3D session up to 15 USD, the Media lane up to 5 USD (a generated deck cover and the video's title cards; no real people, no logos). The Anthropic and ElevenLabs caps stay as they are.

6. **Don't:**
   - make the repo public, upload anything, or submit the form
   - touch Meta, or change the caps
   - write anything in tutor-grandma other than `shared_state`
   - reset `city`, except through `scripts/seed/`

7. **Keep the Mac awake** all night (`caffeinate` in the background). Compact your context when it fills.

8. **Keep NOW.md current.** Rewrite it and push after every merge. Before stopping, put a morning summary at the top:
   - what merged
   - each gate's result, with its `docs/verify/` file
   - spend used tonight
   - what waits for the founder
   - what is blocked, and why

## Order (Coordinator session)

### Before dispatching

Finish phase 1: the G2 stacking fix and the `api-speed` branch (B3 item 2c decides whether it stays), then gate 1.

Then put the shared pieces on main first, so lanes don't collide in the router or the types:
- route stubs for `/official`, `/memory` and `/tour`
- B2's contract amendments: the seed-date rule, `ChatMessage.image_url`, the officials' team list, and the `city` write rule

### Wave 1, in parallel, now

| Lane | Agent | Work | Files |
| --- | --- | --- | --- |
| API-1 | builder | B2 items 0, 1 and 2 (server) | `web/server/seed.ts`, `web/server/officials/`, `web/server/memory/`, `web/api/official/`, `web/api/memory*` |
| API-2 | builder | B2 item 3: the WhatsApp adapter, in dry-run mode | `web/api/whatsapp.ts`, `web/server/whatsapp/` |
| UI-1 | builder | B2's UI: `/official` and `/memory` | `web/src/pages/OfficialPage.tsx`, `MemoryPage.tsx`, `web/src/components/officials/`, `web/src/components/memory/` |
| UI-2 | builder | B3 item 1: the `/tour` shell and chapters 1, 2, 3 and 6, on fixtures | `web/src/pages/TourPage.tsx`, `web/src/components/tour/` |
| Data | builder-fast | B2's Data extras; the voice-guide stories for B3 | `web/content/`, `web/public/samples/` |
| Media | builder-fast | B4 part A items 2 and 7: the honest words and the runbook | README and form templates, `docs/deck/`, `docs/video/`, and `docs/DEMO-DAY.md` (the Coordinator gives it to Media) |

**Gate 2:** once API-1 and UI-1 have merged (API-2 too, if it's done).

### Wave 2, after gate 2

- UI-2 wires chapters 4 and 5 to the real routes.
- B3 item 2: the voice guide, the caps proven, and `/presenter` as the run-sheet.
- API-2's dry-run checks run on the live URL.

**Gate 3:** `/kit:freeze`, then a full verifier pass (B3).

### Wave 3, on frozen main

B4 part A items 1, 3, 4 and 5: the benchmark, the screenshots and the deck, the video cut, and the history scan.

Merge B5's branch under B5's rule whenever it's ready.

## Morning

The founder comes online with the thinking partner. B4 part B and the founder asks run then.
