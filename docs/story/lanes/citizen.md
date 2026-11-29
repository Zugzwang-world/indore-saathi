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

## Spec changes

## Outside my folders

## Done / Not done
