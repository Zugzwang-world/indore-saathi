# B7 City Ops: the lead's log

<!-- The B7 lead's decisions, newest last. The summary goes at the top at hand-back. The main Coordinator folds this into DECISIONS.md and NOW.md when it merges `ops`. -->

## Summary

(Written at hand-back.)

## Calls

- **O-1** (27 Nov, 13:40 IST). Built from docs/briefs/B7-city-ops-agents.md (saved on `ops`). Branch `ops` cut from main at `f33bc0a`.
- **O-2.** Merged `origin/ui-look-a` (look A, the founder's pick, BRIEF 15, at `346f2c2`, still in its review on main) into `ops` at once, so `/ops` and `/crew` are built in look A from the start instead of restyled later. When main merges it, the merge into `ops` is a no-op for those commits; any review fixes arrive with main.
- **O-3.** Contract on `ops` first: `emergency` added to `Kind` (officials-only: never on `/api/map`; merges 150 m and 2 hours; team 'Emergency response'); `Signal`, the agents, `Task`, `Proposal`, `OpsMessage`, `OpsEvent` and the route shapes in `web/shared/types.ts`; `ChatMessage.actions` for the tap-to-call button; `Report.signals`, `Pin.signals`; `PlanItem.edited_by_official`, `official_number`, `edited_at` (`number` stays counted); new teams 'Traffic police' and 'Emergency response'; trace steps `route`, `chief`, `photo_check`. Prose in contract/README.md, City Ops.
- **O-4.** The brief's `ops:<room>:group` is room key `ops:group` (the room is the row's room column); likewise `ops:<agent id>`.
- **O-5.** The emergency kind needed a colour: `#FF5A47` added to design/look.json (synced by look-sync.mjs), plus its name, chip word and glyph in web/src/lib/look.ts. A design/ file is the main Coordinator's; this is the one token the type change forces.
- **O-6.** Shared pieces the lanes reuse: `useRecorder`, `pickMime` and `fileNameFor` exported from ChatPage.tsx, `readNdjson` exported (generic) from lib/api.ts; the ops client `web/src/lib/ops.ts` with a small local simulation of the fixtures (`web/shared/opsFixtures.ts`), so the UI lanes build before the APIs land.
- **O-7.** The brief, the plan card's heading and the two lessons are code templates (agents.json `chief.templates`), not AI: instant, free, and their numbers are counted. The chief's AI runs only when the official speaks or types.
- **O-8.** A plan item becomes a task that links in code to an open pin of the same kind near the item's place; that is how the demo's sweepers task closes the judge's own food-court pin. Dispatch runs the existing assign; a verified photo runs the existing close, so the citizens' "Fixed" with the photo is unchanged.
- **O-9.** Lessons, counted from stored reports only: a repeat hotspot (distinct days with reports in the last 7 days) and a peak hour (the past event's largest safety group). The seed has one past event, so "3 of the last 3 events" cannot be said honestly; days are used instead. No new simulated data.
- **O-10.** Lane split, adjusted to the files: TourPage.tsx and lib/tour.ts go to the CREW-UI and tour lane; the chat's `actions` buttons (ChatPage.tsx, chat.css) to OPS-UI, the only lane already reusing the chat; web/api/map.ts's emergency filter and the citizen reply's fixed emergency text to OPS-API (understand and reply files); notices.json's two new teams' Hindi names to Data.
- **O-11.** Hard set: h65 to h68 added (three emergencies: medical, accident, fire; and the O6 women-safety line with a shared pin), typed, so no TTS spend. The HARD_* numbers stay those of the 64-case run; the new cases are run on the `ops` preview and reported here, never pooled.
- **O-12.** The auto crew runs on the server (in `waitUntil` after dispatch) and reads its sample from a bundled data-URL copy (`web/content/crew-samples.json`), so it never fetches its own protected preview.
- **O-13** (14:25 IST). The lead also wrote three shared stubs so all lanes run in parallel from the start: `web/server/ops/store.ts` (the store and the templates; OPS-API owns it after, keeping its signatures), `web/server/crew/auto.ts` `runAutoCrew` (CREW-API implements; OPS-API calls it after every dispatch), `web/src/components/ops/OpsChat.tsx` with fixed props (OPS-UI builds it; the tour embeds it), RoomMap's optional `tasks` prop, and an empty `web/content/crew-samples.json` (Data fills).
- **O-14.** Lanes started 14:25 IST, each in its own worktree branched from `ops` at `71559de`: OPS-API (`ops-api`, builder), CREW-API (`crew-api`, builder), OPS-UI (`ops-ui`, builder), CREW-UI and tour (`crew-ui`, builder), Data (`ops-data`, builder-fast). Lane guards in each `.kit/lane.json`.
- **O-15.** The `ops` preview's stable address is https://indore-saathi-git-ops-hrizzup.vercel.app (protected: `vercel curl`, or the OIDC header from `vercel env run`). Previews share the test spend ledger (`_spend_test`, DECISIONS 83), which B6's previews also use: 1.28 USD of its 3 USD Anthropic day at 14:25 IST. B7's testing budget: OPS-API 0.60, CREW-API 0.40, the gate walk about 0.70; UI lanes on fixtures only.
