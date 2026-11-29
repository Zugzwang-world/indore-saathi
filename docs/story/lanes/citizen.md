# B9 lane log: CITIZEN (branch `b9-citizen`)

Builds chapters 3 and 4, the shared motion card system, `/chat`, the params turn event, the issue page's `params` and
`owner`, the priority order and the Hinglish "Fixed". Spec: docs/briefs/B9-final-build.md (chapters 3 and 4),
contract/README.md (B9: the parameter card, the motion cards), gate F3, F4 and F7's `/chat` and Hinglish lines.

## The motion cards (for OPS and the standalone pages)

Pushed first. Import the builders from `web/src/lib/cards.ts` and the components from `web/src/components/cards`
(`index.ts` re-exports them; the CSS comes with the components).

**Builders (`lib/cards.ts`)**, pure, no fetches:
- `cardsFromTurn(e: TurnEvent, ctx: { turn: string; via?: 'voice' | 'text' | 'location' | 'photo' }): MotionCard[]`:
  voice (transcribe step or heard), understood (understand step, with model and effort), placed (place step), routed
  (route step, agents primary first), pin, merged (pin event with merged and count > 1), photo_verified (photo event),
  and from `params`: category (agents primary first) plus params (the parameter card).
- `cardsFromParams(p: ReportParams, turn?): MotionCard[]`: the category card and the parameter card.
- `photoSentCard(turn, thumb?, sample?)`: the client's own "Checking the photo" card (the `photo` event updates it).
- `cardFromNotice(m: ChatMessage): MotionCard | null`: an official's notice: fixed (with the photo) or assigned.
- `cardsFromOps(m: OpsMessage): MotionCard[]`: a crew photo's verdict (fixed, or rejected with the reason and photo);
  an Emergency agent's line (tracked).
- `cardsFromTask(t: Task, prev?: Task): MotionCard[]`: assigned (dispatched, acknowledged, done), rejected (a verify
  that was not fixed), fixed (verified or closed), tracked (Emergency, always). With `prev`, only a change makes one.
- `upsertCards(list, add)`: same id updates in place, keeping its first time and position. Ids are `<turn>:<kind>` or
  `<task id>:<kind>`.
- Helpers: `agentLook(id)` ({ name, name_hi, color, icon }), `agentWord(id, lang)`, `modelLabel(id)` ("Sonnet 5.5"),
  `byLine(model, effort)` ("Sonnet 5.5, medium effort"), `KIND_WORD`, `SIGNAL_WORD`, `LANG_WORD`, `storableCards`,
  `lastOf(list, kind)`.

**Components (`components/cards`)**:
- `<MotionCardView card size? compactParams? onOpen? />`: one card. `size` 'sm' (busy lists such as City Ops), 'md'
  (a chat, default), 'lg' (the story's stage). `onOpen(card)` makes it a button. The parameter card shows its four key
  fields with a toggle unless `size="lg"` or `compactParams={false}`.
- `<CardStack cards size? label? onOpen? hide? className? />`: a list; new cards arrive in motion (keyed by id).
  `onOpen` applies to cards with a `pin_id`.
- `<AgentTags agents lead? size? animate? />`: the categories as tags, the first marked `lead` ("leads" by default;
  pass "primary", or null for none), the others "joins".
- `<ParamsCard params compact? animate? title? />`: the parameter card on its own.
- `<AgentGlyph id size? />` and `<CardGlyph kind size? />`: the icons.

## Decisions

1. **The chat's moments are cards, one stack per turn.** Each turn's cards sit right after the citizen's message, in a
   fixed reading order (voice, understood, placed, pin, merged, photo, category, routed, params) whatever order the
   events arrive in; later events update a card in place (stable ids). Why: one block per report reads as one story and
   stays above Saathi's reply.
2. **The B8 pin card is gone**; old saved pin items are drawn as the pin motion card. A pin card opens the issue sheet
   (its parameter card and its conversation) on `/chat`, and chapter 4 in the story.
3. **An official's notice is a card** (Fixed with the crew's photo, or Assigned), with the notice's own words as its
   detail, so a Hinglish "Fixed: problem theek kar di gayi hai, photo check se pakka hua." shows as it is.
4. **The params event** goes out after `pin` (in the turn's background list, so it never delays the reply; the room's
   events are read beside the pins, at most 400 ms waited for) and again after the photo check. The understand step is
   read from the turn's own trace when the report carries none yet.
5. **Priority order (urgency, then people, then age)**: `byPriority` in `web/server/officials/data.ts` now sorts by
   urgency, then distinct reporters, then the oldest first report first. A verified pin goes before an unconfirmed one
   only when the count of people ties (B8's "unconfirmed sorted lower" kept as a tie-break), then the latest report.
   Before it was urgency, verified, count of reports, latest. The queue still puts live pins before simulated ones.
6. **The conversation's owner** is the primary of `route()` (`IssueResponse.owner`). Officials' status lines in the
   issue chat now come in that agent's name (`chatStatus` reads the pin), and when a pin first becomes verified the
   owner posts one line: "<Agent> has this issue for the city. Every step shows here, and this conversation closes once
   it is fixed." Code only, no AI. Why: the brief's "owned by one agent on the corporation's side" needs a voice.
7. **Hinglish notices**: `notices.json` gains `hinglish` lines in Latin script, `teams_hinglish` and
   `known_notes_hinglish`; `notices.ts` picks by the reporter's language (a missing Hinglish line falls back to English,
   never to Devanagari). Checked live on the preview: the close reads "Fixed: problem theek kar di gayi hai, photo check
   se pakka hua." with `lang: hinglish`.
8. **Chapters 3 and 4 keep the page's Chapter layout** with a narrower copy column (CSS scoped to `.s-ch-3`, `.s-ch-4`
   in my own file), so the phone and the live map sit side by side; the steps go in the copy column's graphic slot,
   right beside the phone. Under 1180 px the copy stacks on top; under 768 px the map comes first, then the phone.
9. **My own live map** (`citizen/LiveMap.tsx`, MapLibre with the dusk style) instead of RoomMap: each pin's contents are
   React portalled into its marker, so the voice badge, the photo thumbnail, the count, the agent tags and the callout
   can move. Before your first report a dashed "your spot" pin marks the place set from the mission.
10. **Chapter 3 on a phone**: the chat stays a full-screen sheet (B8), now with a strip of the same live map on top, so
    the mirror is visible while you talk; the chapter itself shows the map and a status card.
11. **Chapter 4's dark-lane report** is sent as a simulated neighbour (`u-sd<room>dark`) through the real `/api/turn`,
    with its synthetic English voice note (DATA's `dark-en.mp3`, so Scribe then Sonnet 5.5 sort it), placed at
    `rajwada` (the palace, a short walk from the stalls), voice reply off. Text if the audio is missing.
12. **Chapter 4's phone** shows the city's side as reports arrive (the others joining, the dark lane, its cards, the
    agents' priority list), with a second tab for the issue's conversation; "Do it for me" ends on the conversation.
    The priority list reads `/api/official/queue` (public fields only: summary, place, people, age, urgency).
13. **The step captions and the dark-lane sender load lazily** (they bring the agents file, 39 KB), so chapter 1's
    download does not grow.
14. **Chapter 4's headline** is now "From your report to the city’s agents" with "Others join it, the city reads what
    it means, and the right agents take it." (`CHAPTERS` in `lib/story.ts`; the rail name stays "Together").

## Spec changes

- None to the contract. `ChatProps` gains `onCards` and `onOpenPin` (my own file).

## Outside my folders

- `web/src/pages/StoryPage.tsx`, outside the chapter 3 and 4 blocks: the imports (additive), the lazy `StepTrail` and
  the `togetherLib` loader, chapter 3 and 4 state beside `issueOpen`, `ensureDark` and `ensureTogether` beside
  `ensureWatch`, and in the shared `RUN` map `4: ensureWatch` became `4: ensureTogether` (one token; chapter 5 still
  calls `ensureWatch` directly). The old `ReportPath`, `FourToOne` and `ReportStatus` are no longer used (left for the
  lead to remove at merge).
- Pulled from DATA as is: `web/content/story/darklane.json`, `web/public/audio/story/dark-*.mp3` (then merged
  `origin/story`, which has the same files).

## Done / Not done

Checked on the b9-citizen preview with Playwright (scripts in the session's scratchpad; screenshots in
`out/b9/citizen/`), in fresh `t-*` rooms, live API, 30 Nov 2026 about 01:25 IST.

- **F3, desktop 1440x900: done.** "Do it for me" (the Hinglish line with the labelled sample photo): your spot shows
  first (the place set from the mission), the photo pin with its thumbnail at 0.6 s, the pin at 4.6 s, "verified" on it
  at 6.3 s; a voice note (test note n23, sent by the file button) attaches the voice badge to the same pin. The steps
  beside the phone read "Understood: garbage, by Sonnet 5.5, medium effort", "Placed: Rajwada food stalls", "On the
  map", "Photo verified", "Sent to Sanitation". The chat's cards: understood, placed, pin, photo verified, category,
  routed, the parameter card. The callout by the pin: "2.6 s to the pin, 4.1 s to the spoken reply, median of 30 live
  runs, 27 Nov 2026" (numbers.json). No step flow, no legend, no "points" or "coins" in the page's text.
- **F4, desktop: done.** The three Watch notes join (synthetic voices, labelled): one merged card, the count rises on
  your pin with each report flying in (5 reports, 4 people, with the voice note). The dark lane arrives as a simulated
  neighbour's synthetic voice note, sorted by Sonnet 5.5 ("Understood by Sonnet 5.5, medium effort"; safety; women's
  safety, dark spot) into Women safety (primary) and Streetlights (joins), on the phone and as two tags under its pin on
  the map; the parameter card (kind and categories, place, hour and slot, day type, urgency high, language, people,
  photo verified, time to fix "once fixed", understood by); "Sent to Women safety with Streetlights"; the agents' queue
  from `/api/official/queue`: the dark lane (urgent) first, your bins (4 people) second; then the conversation, owned
  by Sanitation, with its first line, open (it locks when the pin closes: checked by API, `chat_locked: true` after the
  close).
- **F7, `/chat` and the Hinglish "Fixed": done.** A Hinglish report, then the officials' close: the reporter's thread
  gets "Fixed: problem theek kar di gayi hai, photo check se pakka hua." (`lang: hinglish`), and `/chat` at 390x844
  shows it as the Fixed card with the photo. `/chat` turns show the motion cards; a pin card opens the issue sheet with
  its parameter card and its conversation.
- **At 390x844 (phone): F3 and F4 done.** Chapter 3's "Do it for me" opens the chat as a sheet with the live map strip
  on top (the photo pin, then verified); the chapter shows the steps, then the map with your pin, then the status card.
  Chapter 4 stacks the steps, the map, then the phone (the full parameter card, the queue with the live reports first
  and the simulated background under its own label, the conversation owned by Sanitation). No sideways scroll on
  either chapter. `/chat` at 390x844 shows the Hinglish Fixed card.

**Not done or not checked**
- The voice note at phone size was not walked (the desktop walk covered the voice badge; the phone's sheet uses the
  same chat and map).
- On sample data (no API, `?mock=1`) the fixtures have no `params` event, so chapter 4 shows no tags or parameter card
  there; live it does.
- "Do it all for me" across chapters 3 to 6 was not walked by this lane (chapters 5 and 6 are OPS's and LEARN's);
  `RUN[4]` now runs the whole of chapter 4 (Watch, the dark lane, the conversation, about 30 s live).
- A deploy that lands while a page is open breaks its lazy chunks (seen once mid-walk): the page's PanelBoundary asks
  for a reload. Not this lane's to fix.

**Spend.** The preview ledger is shared by every lane: from the start of this lane to the end of its checks it moved
Anthropic 4.77 to 5.43 USD and ElevenLabs 1.24 to 1.46 USD in total, all lanes together. This lane's own use was four
live walks of chapters 3 and 4, two Hinglish close checks and one `/chat` check (estimated under 0.4 USD Anthropic and
0.15 USD ElevenLabs). No fal, no TTS ledger.
