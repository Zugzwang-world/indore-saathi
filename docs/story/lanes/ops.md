# B9 lane OPS: chapter 5, the city acts

Branch `b9-ops`, from `story` at 46c8b90. Spec: docs/briefs/B9-final-build.md chapter 5; contract/README.md B9 (the activity bus, chapter 5's flows); gate F5 and F7's `/ops`, `/crew` and "Approve, but send 3" lines; O1 to O6 keep passing.

## Decisions

- The flow's report is stored in code from the fixture (its kind and signals), not through `/api/turn`: the fixture already says what it is, so no understand call is spent; the rest is the real pipeline (keyword signals, code's urgency, the merge, the pin and report rows, routing, the tasks, the crew turn, the photo check, the close and the notices). Marked simulated, from a simulated reporter (`u-flow<id>`) whose chat gets the real "Fixed" notice.
- A flow's report never merges into a seeded pin of the city's background (closing one would change the room's simulated picture) nor into an earlier flow's sample pin; it joins a citizen's open pin like any report.
- The sanitation flow continues your own Rajwada pin when the room has one (a live garbage pin within 150 m of the stalls); the women safety flow continues chapter 4's dark-lane pin when there is one (a live safety pin with `women_safety` within 400 m of Rajwada). Otherwise each makes its own sample report.
- A flow uses only a task made for its pin (never an event plan's or a model decision's task), so running a flow never approves the event plan of O1 and O2.
- Traffic and event operations end with the task `acknowledged` and a note ("Closed on the marshal's acknowledgement"): no photo check, and no "verified" or "fixed" status, since nothing was checked. The pin stays assigned (the close action needs a photo).
- Emergency: the fixed 112 reply (emergencyReply, no AI), then the arrival's tracking task, dispatched as "coordinating", acknowledged by the control room (simulated), and a closing note that it is tracked and never marked fixed.
- Women safety with Streetlights: the patrol's visit is a crew line plus a task note (never a photo); the lit lamp's photo is sent by the Streetlights crew on the shared task and closes it through the photo check.
- The crew turn takes `crew` (1 to 3: which simulated crew member speaks) and `photo_sample` (an uploaded sample photo is labelled "sample photo"): server-internal, not the HTTP route.
- Pacing: 900 ms after each act, on the server, so the phone (which polls), the tree and the checklist stay in step.
- One run of a flow at a time per room (room key `flow:run:<flow>`, taken over after 2 minutes).
- Sample photos for flows: DATA's `crew-samples.json` `by_flow` first; until it lands the Rajwada and BCC pairs and two close samples stand in (`web/server/ops/flow-standin-samples.json`: close-2, a lit road at dusk, for the lamp; close-3, a cleaned street corner, for roads and water).

## Spec changes

- `POST /api/ops/flow` also reads an optional `voice: true` (speak the official's approve in the story's own flow, through the TTS ledger). Additive; FlowRequest is unchanged.

## Outside my folders

(none yet)

## Done / Not done

(in progress)
