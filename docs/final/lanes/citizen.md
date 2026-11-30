# CITIZEN lane (B11): chapters 3 and 4

Built from docs/briefs/B11-final-site-and-submission.md ("CITIZEN"). Branch `final-citizen`, cut from `final` at f3897c6.
The lead's setup command could not run as written (this agent is fenced to its own worktree), so the branch lives in
the agent's worktree `.claude/worktrees/agent-ae1dd7a6177f9ba09` instead of `.claude/worktrees/final-citizen`. Same
branch name, same base.

## Floor

- **R17.** Chapter 3's title and line live in `web/src/lib/story.ts` (CHAPTERS), so this lane changed them:
  "Report your issue, in your voice, in your language" / "In Hindi, Hinglish or English. Saathi sorts it and pins it on
  the map." StoryPage renders them unchanged.
- **R8.** The chat no longer draws the route step as the thin route strip (the "Sanitation" strip that got cut off).
  Each report's cards end in one card: the agent's icon, "Sent to Sanitation" (and any second agent), and "Next: its
  agent plans a crew, an official approves it, and you hear here when it's fixed." The agent comes from the route
  step's card; when a turn has none (the `?mock=1` fixtures carry no route step), from the same routing table the
  server uses (`routeOf(kind)` in lib/cards.ts, the agents.json rows), with the kind from the pin or the
  "Understood" card. Built in `ChatPage.tsx` (TurnCards, SentCard), styled in `chat.css`.
- **R7.** The pin card of each report in the chat carries a "Locate" button. In the story it flies chapter 3's live
  map to that pin (closer zoom) and pulses it with three rings for about 3.5 s. On a phone the chat sheet closes, the
  page scrolls to the map and the map opens on the pin, pulsing. On `/chat` (no map beside it) it opens
  `/map?pin=<id>` in a new tab. Files: `ChatPage.tsx` (onLocate prop), `ReportPanel.tsx`, `citizen/LiveMap.tsx`
  (`locate` prop), `citizen/citizen.css`.
- **Beats.** `data-beat` on the newest report's cards in the chat: `c3-understood`, `c3-placed`, `c3-onmap` (the
  "On the map" pin card), `c3-photo`, `c3-sent` (the new card). Chapter 4 in `TogetherPanel.tsx`: `c4-joined` (the
  merge card), `c4-understood`, `c4-tags` (the category card), `c4-params`, `c4-sent` (the dark lane's routed card),
  `c4-queue` (the priority list), `c4-conversation` (the conversation pane). One extra, outside the contract:
  `c3-map` on chapter 3's map box, should PACE want the map itself lit.

## Gaps and notes

- On `?mock=1` the dark lane's fixture turn has no category, params or route events, so `c4-tags`, `c4-params` and
  `c4-sent` exist only on a live run. `spot()` still shows the caption when the element is missing. Not changed:
  fixtures are not this lane's files.
- "Do it for me" lives in StoryPage.tsx (PACE's): this lane put no `await spot()` in its own files. PACE's runner can
  `await spot({ id })` for every id above.

## Requests for PACE (StoryPage.tsx)

- None needed for the floor.
