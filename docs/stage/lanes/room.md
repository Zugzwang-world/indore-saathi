# B12 ROOM: a clean room and real neighbours

Built from brief B12 (`docs/briefs/B12-stage-round-1.md`), section "ROOM", calls C2, C3 and C4. Branch `stage-room-agent` (the harness keeps this lane in its own worktree, `.claude/worktrees/agent-a28d2e712c584c6e7`; the lead's `stage-room` stays empty).

## The bare room, read from the code (C2)

**Nothing in the code breaks on a bare room.** No fallback to the seeded reset is needed. What a bare room changes:

- **The chief's brief** (`server/ops/open.ts`) is code: the 3 most urgent open pins of the queue with their `count`. In a bare room those are his own reports, and `count` includes the neighbours that joined (chapter 4's counts reach chapter 5). The event plan card is skipped (no past or next event: the step logs `ok: false`, "this room has no past and next event", and posts nothing). The lessons post only if the room's reports give a hotspot or a peak; with three fresh reports they usually post nothing.
- **The forecast** (`server/model/forecast.ts`) is code over the model's files: tonight's rows do not depend on the room's pins. With no events, tonight's day type comes from the calendar alone (no event effect at BCC; on 14 Dec a seeded room would say "event day", a bare one does not). His report becomes `update`, `learned` and a decision with `includes_your_issue` as before.
- **The neighbours do not move the forecast.** `liveReports` (`server/model/live.ts`) skips every report marked simulated, as it skips the seeds, and the brief says the neighbours' reports are marked simulated. So the model's live inputs count his own reports only; the pin's count, the brief and chapter 4 count the neighbours. If the lead wants the neighbours in the forecast, that is a one-line change in `server/model/live.ts` (outside this lane; not made).
- `/api/memory` already answers 404 for a room with no past or next event (contract/README.md); `/memory` is not on the story's path.

## What is built

- `POST /api/story/join { room, pin_id }` → `{ pin, joins, capped?, text?, lang? }` (`web/api/story/join.ts`, `web/server/story/join.ts`). Through the merge code as `flowReport.ts` does: `casModify` on the pin with `joinPin` and `addReporter`, then the report row (`simulated: true`, `channel: 'chat'`, reporter `u-nb<n>x<pin id>`, the pin's kind, place and signals). Rooms `t-*`, `demo`, `bench-*` only (`city` 403); only a pin a person made (a seeded or flow sample pin, an emergency, or a closed pin: 409; missing: 404); at most 12 joins a pin (room key `story:joins:<pin id>`; the 13th answers 200 with `capped: true`). When the join verifies the pin: `proposeForVerified` (garbage only) and `ownerHello`, as a live turn's `afterChange`.
- `web/content/story/neighbours.json`: nine lines for each category (garbage, safety, traffic, road, water, crowd, other), three each in Hindi, Hinglish and English, no place named. Traffic is picked by `categoryOf` (a crowd or road pin with congestion or blocked_road).
- `web/src/lib/storyRoom.ts`: `joinNeighbour(room, pinId, pin?)`. Fixtures (`?mock=1`), a missing route or a network error: counts in the browser (count + 1, at most 12), and on the story's fixture sandbox bumps the sandbox's own pin (`mockJoinPin` in `tour.ts`) so the map's poll shows the same count. `source: 'fixture'` says so.
- `web/src/lib/tour.ts`: `resetSandbox` resets with `&seed=none`; the fixture's reset is bare too. `BARE_ROOM = false` in the same file turns the seeded reset back on.
- contract/README.md: the route in the Routes table and a B12 section.

## Proved locally (no AI call, no spend)

The server module bundled with vite and run against the shared store in room `bench-b12room` (cleared before and after): a person's garbage pin took 12 joins (count 1 to 13, reporters 1 to 13, verified from the first join), the 13th answered `capped: true`, the Sanitation card's once-key `ops:verified:<pin>` was written, 13 report rows; a traffic pin (crowd + congestion) took a traffic line; a seeded pin 409, room `city` 403, a missing pin 404. `npm run build` and `npx tsc --noEmit -p api` pass.

The fixture path, in a headless browser on local vite with `?mock=1` (room `t-fixtst`): the bare reset leaves 0 pins; a fixture turn pins the bins at Rajwada; 13 calls to `joinNeighbour` give counts 2 to 13 (`source: 'fixture'`, verified), the 13th stays at 13; the sandbox map's poll then shows the same pin at count 13 with 13 reporters. The free smoke passes on the local production build (`vite preview`, fixtures): all lines.

## The live checks for the lead (on the `stage` deployment after ROOM is merged)

Run from the main checkout (the linked folder). `D` is the stage build's fixed URL. Step 2 is one live turn (one Sonnet understand and reply, about 0.01 to 0.02 USD, no voice); everything else is code.

```sh
cd /Users/hrishikesh/code/indore-saathi
D=https://indore-saathi-XXXXXXXX-hrizzup.vercel.app   # the stage deployment with ROOM merged
R=t-b12rm1
# 1. C2: a bare reset. Expect {"room":"t-b12rm1","pins":0,"reports":0,"events":0,...}, then "pins":[]
vercel curl "/api/reset?room=$R&seed=none" --deployment $D -- --request POST
vercel curl "/api/map?room=$R" --deployment $D
# 2. C2: a typed report pins in the bare room. Expect NDJSON with a "pin" event at Rajwada (kind garbage)
vercel curl /api/turn --deployment $D -- --request POST --form-string room=$R --form-string user=u-b12room01 --form-string 'text=Rajwada ke paas dustbin bhar gaye hain, kachra sadak par aa gaya hai'
P=$(vercel curl "/api/map?room=$R" --deployment $D | jq -r '.pins[0].id'); echo $P
# 3. C3: three neighbours join. Expect count 2, 3, 4; verified true from the first; joins 1, 2, 3; a line each
for i in 1 2 3; do vercel curl /api/story/join --deployment $D -- --request POST --header 'content-type: application/json' --data "{\"room\":\"$R\",\"pin_id\":\"$P\"}" | jq -c '{count:.pin.count,reporters:.pin.reporters,verified:.pin.verified,joins,capped,text}'; done
# 4. C3: the Sanitation card the join earned. Expect one proposal from sanitation for this pin
vercel curl "/api/ops/state?room=$R" --deployment $D | jq -c '[.proposals[]? | {id,title_en,status}]'
# 5. C2: the forecast includes his report. Expect update.place_name "Rajwada" and learned.from_pin_id == $P
vercel curl "/api/model/forecast?room=$R" --deployment $D | jq -c '{day:.tonight.day_type,update:.update.place_name,from:.learned.from_pin_id,yours:[.decisions[]|select(.includes_your_issue)|.place_name]}'
# 6. C2: the chief's brief posts (text, no voice). Expect a message with part "brief" naming Rajwada with count 4; no plan part; no error
vercel curl /api/ops/open --deployment $D -- --request POST --header 'content-type: application/json' --data "{\"room\":\"$R\",\"lang\":\"en\"}"
# 7. The guards. Expect 403, then 404
vercel curl /api/story/join --deployment $D -- --request POST --header 'content-type: application/json' --data "{\"room\":\"city\",\"pin_id\":\"$P\"}"
vercel curl /api/story/join --deployment $D -- --request POST --header 'content-type: application/json' --data "{\"room\":\"$R\",\"pin_id\":\"p_nothere1\"}"
```

If step 2, 5 or 6 fails on the bare room: set `BARE_ROOM = false` in `web/src/lib/tour.ts` (the seeded reset), and tell CITY to hide the unrelated parts in the UI.

## C4: the Traffic flow at Rajwada (stretch)

`web/content/flows.json`'s `traffic` flow now plays at Rajwada: place `rajwada`, title "Traffic: a jam at Rajwada" (Hindi "ट्रैफ़िक: राजवाड़ा पर जाम"), report "Heavy traffic jam at Rajwada, vehicles are stuck on every side of the square." (kind `road`, signal `congestion`, as before), and the marshals' three lines name Rajwada. The close stays `ack` (no photo).

How it reaches his pin: the flow runner (`server/ops/flow.ts`) uses `ownPin` only for Sanitation and Women safety, so the Traffic flow stores its sample report with `storeFlowReport`, which joins an open, non-simulated pin of the same kind at the same place (`findMerge`). Proved locally in `bench-b12flow` (cleared after): his pin at `rajwada`, kind `road` with congestion: the flow's report **merged into his pin** (count 2, still his). His pin as kind `crowd`: **not merged**, the flow made its own sample pin. So the join depends on the understand step sorting his traffic report as `road` (the prompt's road is "broken or blocked roads", crowd is "crowding"; `rules.json` lists "traffic jam" under road). Unverified until the live check below.

Two things outside this lane, for the lead to decide (not made):

- The flow's first step reads "“Heavy traffic jam at Rajwada …” (sample report)" even when it joined his pin, because `ownPin` (`server/ops/flowReport.ts`) has no traffic case. Adding `traffic` there (kind `road` or `crowd`, the congestion signal, within 200 m of Rajwada) would make it say "Your report: …" and skip the sample report. About four lines in a frozen file.
- If his traffic pin comes back as `crowd`, the flow will not join it; the same `ownPin` case would fix that too.

Live check (after his typed traffic report in the room `R` above; the Traffic flow has no photo check, so it should make no paid call, unverified):

```sh
vercel curl /api/turn --deployment $D -- --request POST --form-string room=$R --form-string user=u-b12room02 --form-string 'text=Rajwada ke paas bahut traffic jam hai, gaadiyan phansi hui hain.'
vercel curl "/api/map?room=$R" --deployment $D | jq -c '[.pins[] | {id,kind,category,place_name,count}]'   # expect a road pin, category traffic, at Rajwada
vercel curl /api/ops/flow --deployment $D -- --request POST --header 'content-type: application/json' --data "{\"room\":\"$R\",\"flow\":\"traffic\",\"lang\":\"en\"}" | grep -m3 '"flow"'
vercel curl "/api/map?room=$R" --deployment $D | jq -c '[.pins[] | select(.category=="traffic") | {id,count,status}]'   # expect one traffic pin, his, count up by one (closed once the flow ends)
```

## The DECISIONS entry (for the lead to paste; this lane does not edit docs/thinking-partner/)

| 247 | 8 Dec 2026 | **B12's one exception to the finals freeze (DECISIONS 242): `POST /api/story/join`.** One simulated neighbour's report joins the presenter's own open pin through the merge code (as a flow's report is stored: `joinPin`, `addReporter`, `casModify`), with no AI call and no spend: only in `t-*`, `demo` and `bench-*` rooms, only on a pin a person made, at most 12 joins a pin. Each report is marked simulated, from its own simulated reporter, with words from `web/content/story/neighbours.json` (nine lines for each category in Hindi, Hinglish and English). A garbage pin the join verifies gets its Sanitation card, as on a live turn. The neighbours raise the pin's count, which chapter 4 and the chief's brief show; the forecast's live inputs skip them, as they skip every simulated report. The story's room now resets bare (`seed=none`, the fixture's reset too; `BARE_ROOM` in `web/src/lib/tour.ts` turns the seed back on). New files only: `web/api/story/join.ts`, `web/server/story/join.ts`, the route's types in the B12 block of `web/shared/types.ts`, its section in `contract/README.md`. | Brief B12 (C2, C3); the ROOM lane |

## The lead's fix (14:16): the fixture turn routes as live

`mockTurn` in `web/src/lib/tour.ts` (4f069ad) now finds the keyword signals with agents.json's `signal_words` (the rules of `server/ops/route.ts`), routes with `routeOf` (`web/src/lib/cards.ts`), and sends a `route` step and a `params` card as a live turn does; the pin carries its `category`. In a headless browser on `?mock=1`, `cases.json`'s three lines: the bins to Sanitation at Rajwada food stalls; the dark lane to Women safety then Streetlights (women_safety, dark_spot); the traffic line to Traffic (kind road, category traffic, congestion) at Rajwada. A turn naming no place takes its place hint (`placeId`), else Rajwada, never BCC; a fixture voice note's transcript is the story's bins line; the bins pin's summary names its own place.

## Calls this lane made

- The harness refused git in the lead's `stage-room` worktree, so the lane works on `stage-room-agent` in its own worktree (the lead's LOG already says so).
- `joinNeighbour` takes an optional third argument, the page's copy of the pin, so the browser's count starts from the real count (the lead kept it).
- A failure after the route has answered live keeps the last pin on screen (source 'live') instead of switching to a browser count, as `api.ts` does for other routes.
- The neighbours' reports are `channel: 'chat'` (as the flow's report), with the pin's signals so they sort with it; they never add signals to the pin.
- Neighbour lines name no place, so they fit any pin; the 10th to 12th joins reuse lines 1 to 3.
- `routeArrival` is not called on a join: it posts once per pin, and his own turn already did.
