# B9 lane OPS: chapter 5, the city acts

Branch `b9-ops`, from `story` at 46c8b90 (story merged in again at 277d521, with DATA's flows). Spec: docs/briefs/B9-final-build.md chapter 5; contract/README.md B9 (the activity bus, chapter 5's flows); gate F5 and F7's `/ops`, `/crew` and "Approve, but send 3" lines; O1 to O6 keep passing.

## Decisions

- **The flow's report is stored in code** from the fixture (its kind and signals), not through `/api/turn`: the fixture already says what it is, so no understand call is spent; the rest is the real pipeline (keyword signals, code's urgency, the merge, the pin and report rows, routing, the tasks, the crew turn, the photo check, the close and the notices). Marked simulated, from a simulated reporter (`u-flow<id>`) whose chat gets the real "Fixed" notice. The tree's "Sorted" step says it was sorted from the report (no model named), honestly.
- A flow's report never merges into a seeded pin of the city's background (closing one would change the room's simulated picture) nor into an earlier flow's sample pin; it joins a citizen's open pin like any report.
- **Your own pin first:** the sanitation flow continues your Rajwada pin when the room has one (a live garbage pin within 150 m of the stalls); the women safety flow continues chapter 4's dark-lane pin when there is one (a live safety pin with `women_safety` within 400 m of Rajwada). Otherwise each makes its own sample report, so a judge can run any flow on its own without chapters 3 and 4.
- A flow uses only a task made for its pin (never an event plan's or a model decision's task), so running a flow never approves O1 and O2's event plan.
- **Crew lines in the fixture's order**, each spoken by its own crew member (`crew` 1 to 3) of its own agent (`agent`, Streetlights in the dark lane); a Done line sends exactly the photo its `photo` field names (never inferred from the order, the lead's rule) through the AI photo check; a Done line without a photo is the crew's own word (the ack flows).
- **The honest closes:** photo flows close by the check (sanitation after one rejection); women safety closes by the lit lamp's checked photo (sent by the Streetlights crew on the shared task) and the patrol's visit, a crew line plus a task note, never a photo; traffic and event operations end with the task `acknowledged` plus the fixture's close note, no photo check and no "verified" or "fixed" status (the pin stays assigned: the close action needs a photo); emergency gets the fixed 112 reply (emergencyReply, no AI), the arrival's tracking task dispatched as "coordinating", the control room's lines, and the close note: tracked, never fixed.
- The story's own flow edits the crew to 3 ("Approve, but send 3", `STORY_CREW`, the same number as `APPROVE_CREW`), approves and dispatches by the tap path, and speaks a one-line confirmation through the TTS ledger. The checklist keeps the separate one-tap "Approve, but send 3" that goes to the chief by voice (its spoken reply plays), shown while your pin's card waits.
- A proposal titled after its one task follows the official's edit (tasks.ts `edit`), so "Approved by the official" says 3 sweepers, not the 1 first proposed. This also fixes the chief's "Approve, but send 3" line.
- The crew turn takes `crew` (which simulated crew member speaks) and `photo_sample` (an uploaded sample photo is labelled "sample photo"): server-internal, not the HTTP route.
- Pacing: 900 ms after each act, on the server, so the phone, the tree and the checklist stay in step (the photo checks add their own 2 seconds each). A full sanitation flow takes about 15 s.
- One run of a flow at a time per room (room key `flow:run:<flow>`, taken over after 2 minutes).
- **The tree:** one SVG sized to its box (8 agents in a row on a desktop, two rows of 4 on a phone), orthogonal "family tree" connectors, dashed lines to the crews (simulated). Each act blinks its actor, a pulse travels the tree path to every receiver (which blinks on arrival), and a caption names the act. Agents with a live task keep a slow dashed ring. Reduced motion: blinks only.
- **The activity bus is fed twice, without doubles:** a flow's stream emits its own acts (the server names actor, receivers, verb, caption and checklist item in each `step` with step `flow`); the ops poll's diff (CityPanel) emits an act for every new City Ops message no flow stream carried (the chief's spoken approve, a tap on the phone, the auto crew, another tab).
- The phone follows a running flow: City Ops' group first, the agent's whole chat when it dispatches, the finishing crew's agent when the photo goes; a tap anywhere takes over. An agent's whole chat is its crew chat plus its own City Ops lines and the official's approvals and the chief's flags on its tasks, in time order.
- Flow messages and tasks reach every open City Ops phone at once (lib/ops.ts `pushOps`, a window event), before its 2-second poll.
- The checklist ticks from this page's run, and from the room's state when there is no run in this page (a reload, a step done by hand).
- The tree and the flow buttons load lazily with chapter 5 (they bring City Ops' agents file), never with chapter 1.
- `/crew` gets the same big sideways row, of every agent's crew (it replaces the aside's four featured links).

## Spec changes

- `POST /api/ops/flow` also reads an optional `voice: true` (speak the official's approve in the story's own flow, through the TTS ledger). Additive; FlowRequest is unchanged.

## Outside my folders

- Pulled, not edited: CITIZEN's `web/src/components/cards/` and `web/src/lib/cards.ts` (origin/b9-citizen 2f075e9), DATA's `web/content/flows.json`, `web/content/crew-samples.json` and `web/public/samples/flows/` (identical to story 8cd73fc).
- `web/server/ops/flowFixtures.ts` and `flowPlan.ts` are pure modules the browser imports from `web/server/ops/` (lib/ops.ts), so the flow buttons, the checklist and the runner read one list.
- StoryPage.tsx outside chapter 5's block: two lazy loaders next to `CityPanel` (`CityGraphic`, `flowLib`), the chapter 5 handlers (`ensureCityActs` now runs the sanitation flow; the old tap and crew helpers and the old checklist removed), a `gen` effect that resets the flows on Start over, and the unused `CityView` import removed.

## Done / Not done

(in progress)
