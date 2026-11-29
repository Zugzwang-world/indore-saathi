# B8 the story site: the lead's log

<!-- The B8 lead's decisions, newest last. The summary goes at the top at hand-back. The main Coordinator folds this into DECISIONS.md when it merges `story`. -->

## Summary

(Written at hand-back.)

## Calls

- **S-1** (29 Nov 2026, 17:10 IST). Built from docs/briefs/B8-story-site.md (saved on `story`). The B8 lead's worktree is `.claude/worktrees/b8-story`; branch `story` cut from main at `ed848ba`, its upstream unset so a bare push can never reach main.
- **S-2.** The founder's screenshot of the city's helpline bot (29 Nov 2026) is not in `inbox/` or `private/`; chapter 1's "Today" lane is drawn from the brief's description of it (choose an option → municipal complaint or suggestion → share location → type), as a redrawn diagram, never their screenshot or logo.
- **S-3.** Contract on `story` first (contract/README.md, Story; web/shared/types.ts B8 blocks; web/shared/storyFixtures.ts): the photo check on reports, verified or unconfirmed on pins, the issue timeline, points, the model's outputs, the place handed from 3D to the chat, the story's content files, and the client in lib/api.ts. Shared stubs with fixed props so every lane starts at once: `StoryPage`, `RajwadaScene`, `IssueSheet`, the model's `DecisionCards`, `LearnedCard`, `TtfByArea`, `BacktestCard`, `riskLayer.drawRisk` (called by RoomMap's new `risk` prop), and the chat's `placeHint`, `allowPhoto` and `ask.photoSample` props.
- **S-4.** Traffic is a display category (`categoryOf`: a crowd or road pin carrying `congestion` or `blocked_road`), not a new kind, so merging, routing, the understand step and the agents stay unchanged.
- **S-5.** The model learns statelessly: each forecast request adds the room's own reports and closes to the shipped base counters, so "Updated from your issue" is the base alone versus base plus the room, with no new stored state to reset.
- **S-6.** Points live in room key `points:<user>` (per device, per room), so a sandbox reset clears them with the room. The offer unlocks at 15 points (a verified report plus its fix).
- **S-7.** Spend (refinement C): production has no daily limit; previews keep a 3 USD Anthropic and 1 USD ElevenLabs daily fuse by default whenever the ledger is `_spend_test`, so no Vercel setting is needed; either can be overridden by environment. Every budget notice now says Saathi "has used its demo budget" (the turn, the officials' ask, the chief, the crew's voice and photo check). `/presenter`'s spend light reads the totals, and the preview's daily fuse when there is one.
- **S-8.** `/tour` lands on `/` with its query kept (a replaceState before the first render); the live map moved to `/map`, and links that meant the live map now point there (chat, how, presenter, explore, the old tour). "Back to the story" is one small fixed link rendered by App.tsx on the nine tool pages (bottom-left on a desktop, top-left on a phone; hidden inside an iframe), so no lane edits those pages' headers for it.
