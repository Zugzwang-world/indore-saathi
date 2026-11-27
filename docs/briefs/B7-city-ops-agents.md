# B7: City Ops, the officials' side as agents in a chat

From the thinking partner, 27 Nov 2026, 13:10 IST, written against main at `f2f10dc`. The founder agreed this in a refinement round (refinement 1). Build from this brief and say so in the hand-back.

**Size:** L, several lanes in parallel worktrees. It runs unattended as one heavy stretch.

## Sessions (so no session's context fills up)

**The B7 lead:** a new Claude Code session in its own worktree. It owns the integration branch `ops`, cut from the latest main.
- Its builders run in their own worktrees, branched from `ops`, and the lead merges them into `ops`.
- It verifies on the `ops` branch's Vercel preview URL. It pushes only `ops` and the lane branches, never main.
- Wherever this brief says "the Coordinator, first" or "on main", the B7 lead does it on `ops` instead.
- It never edits `docs/thinking-partner/` or `CLAUDE.md`. Its decisions go to `docs/ops/LOG.md`.
- It merges main into `ops` after each of the main Coordinator's merges, to pick up B6's look.
- **Hand-back:** gate O and every existing DEMO.md line pass on the `ops` preview. Then it tells the founder, writes the summary at the top of `docs/ops/LOG.md`, and stops.

**The main Coordinator:** the existing session.
- It finishes B6 (J2 apply, J5) and keeps main stable.
- At hand-back, it merges `ops` into main after a reviewer pass, runs the full gate on production, tags `ops-freeze`, folds `docs/ops/LOG.md` into DECISIONS.md and updates NOW.md.

## The idea, in one paragraph

The official doesn't manage a dashboard. He talks to **Saathi in official mode**: a **chief agent** that coordinates **department agents**, one per government team, in a phone chat that works like a WhatsApp group. It supports voice and text, in Hindi and English.
- The chief posts what matters without being asked.
- The official approves or edits by voice.
- The chief dispatches tasks to the department agents.
- Each department agent notifies its field crew, which replies "done" with a photo. An AI checks the photo before the pin closes, and the citizens get "Fixed".
- The map shows every task.

The story: **AI agents coordinate, people act, and the city's memory makes each decision better.**

## Scope rules (the founder's)

- **Lean, high impact, clear.** Few screens, few examples, each one strong. No extra features.
- **Product only.** No README, deck, video, PDF or form work in this run. Those come later, in one pass.
- **No training or simulation data in this run.** Agents show *lessons counted from stored reports* (below). Learning from outcomes stays a roadmap line, never shown as done. Never claim the agents were "trained on citizens' data".
- **Build next to what works.** `/official` stays as the desktop control room, linked from the chat. Every existing DEMO.md line keeps passing. WhatsApp stays citizen-only; the whole run works with WhatsApp off.

## Agents

**Where they live:** one file, `web/content/agents.json`. One engine runs every agent; an agent is a config: id, names in English and Hindi, icon, colour, the kinds and signals it handles, its crew (simulated names, labelled simulated), and its message templates in English and Hindi.

| Agent | Handles | Featured in the demo |
| --- | --- | --- |
| Sanitation | garbage | **yes** |
| Women safety | safety reports with women's-safety signals (harassment, alone at night, "ladkiyon ke liye") | **yes** |
| Traffic | crowd and congestion, blocked roads | **yes** |
| Emergency | the new `emergency` kind: accident, fire, medical | **yes** |
| Roads | road | configured |
| Water | water | configured |
| Streetlights | dark spots, as a second agent on safety pins | configured |
| Event operations | event and crowd at venues | configured |

**Routing is code first:** kind plus the understand step's signals. The chief's AI only resolves what code can't.

**Emergency is never an AI emergency line.**
- The citizen's reply first says to call 112 now, with a tap-to-call link. The Emergency agent then only tracks and coordinates.
- If a women's helpline number is shown, the scout verifies it with its date and source; otherwise it's left out.
- The scout also confirms 112 with its date and source.

**Contract change:** add `emergency` to `Kind` and to the understand step, with a test case for it in J3's hard set.

## Records (contract changes on `ops` first)

**Tasks:** `task:<id>` in the room:
- `{ id, pin_id, agent, crew_size, from_time?, status, notes[], created_at, approved_at?, dispatched_at?, ack_at?, done_at?, photo_key?, verify: { result: 'fixed'|'not_fixed'|'unsure', reason }?, closed_at? }`
- Status runs: `proposed → approved → dispatched → acknowledged → done → verified → closed`. A rejected photo goes back to `dispatched`, with the reason.

**Messages**
- The ops group: `ops:<room>:group`, the last 100 messages.
- Each agent's chat with its crew: `ops:<room>:<agent>`.
- Message types:
  - text and voice
  - a proposal card (items with Approve and Edit)
  - a task card (pin, place, crew, status)
  - a photo, with its verdict
  - a system line, e.g. "Sanitation acknowledged"

**Plan items** get an `edited_by_official` mark and the old value whenever the official changes a number. The counted number stays visible next to it.

## The chief agent (`/api/ops/turn`)

**Model:** Sonnet 5.5. Conversation at `medium`; plan edits and questions at `high`. The rules on tools and structured output follow the contract's models section.

**Tools**
- the existing officials' tools: `list_pins`, `count_reports`, `get_pin`
- `propose_tasks`, `approve`, `edit_item`, `dispatch`, `get_tasks`
- `lessons`: computed in code

**Posted unasked** when `/ops` opens on a room:
1. **Brief:** the 3 most urgent open pins, with their counts and places.
2. **The event plan:** the existing counted plan, as a proposal card.
3. **Two lessons** from stored reports, counted in code:
   - a repeat hotspot, e.g. "garbage at the BCC food court in 3 of the last 3 events"
   - a peak hour, e.g. "safety reports on the parking road peak at 21:00"

**Approve and edit, by voice or by tap.**
- "Approve the plan, but make it 5 sweepers" → `edit_item`, then `approve`, then `dispatch`.
- "Pehle police bhejo" (send police first) → reorders the dispatch.
- The numbers rule still holds: every number the chief says comes from a tool result or from the official's own edit. The memory's existing check is reused.

**Department agents** post short acknowledgements from their templates: no AI, fast, in the official's language. They post into the group and into their crew chat.

## The crew (`/crew?team=<agent>`)

- A phone chat with its department agent: the task card arrives with the place and a map pin.
- The crew can reply by voice or text, and send "Done" with a photo: upload, or one of two sample photos.
- **The AI photo check:** Sonnet 5.5 with vision. Input is the task (kind, place) and the photo; output is `fixed`, `not_fixed` or `unsure`, with a one-line reason.
  - **fixed:** verified. Close the pin through the existing close action, so citizens get "Fixed" with the photo as now. The group gets "Sanitation: done and verified".
  - **not_fixed** or **unsure:** the task goes back to the crew with the reason, and the chief flags it in the group.
- **Two sample photos for the garbage task,** made by the Data lane with fal: one cleared, one still overflowing. Both are labelled "sample photo". The overflowing one shows a rejection in the demo, which is the anti-fake-closure moment.
- An "auto crew" toggle in `/presenter`, labelled simulated, lets the demo run without a second phone: the crew acknowledges and sends the cleared sample photo on its own.

## Surfaces (UI, lean)

**`/ops`: the official's chat**
- **Phone:** the City Ops group first. One tap opens each agent's chat. Hold-to-talk, voice replies, proposal cards with Approve and Edit, task cards with status.
- **Desktop:** the phone frame beside the map.
- Reuse the citizen chat's components and voice. One look for both, the look B6 J2 picks.

**`/crew?team=`:** the crew chat, same components.

**Map:** each pin with a task shows its agent's icon and status colour: dispatched, acknowledged, done, verified. No route lines.

**`/official`:** unchanged, plus the tasks list and a link to `/ops`.

**Tour, chapters 4 and 5, rewritten**
- **4, You're the official:** `/ops` in the sandbox. The chief's brief; approve with one edit; agents acknowledge; switch to the crew; send the overflowing photo, which is rejected; send the cleared photo, which is verified and closes the pin; the judge's own chat shows "Fixed".
- **5, The city remembers:** the replay, then the chief's plan and lessons.

The other chapters stay.

## Lanes (parallel worktrees)

| Lane | Agent | Work | Files |
| --- | --- | --- | --- |
| B7 lead, first | the B7 session, on `ops` | Contract and types (`Task`, agents, ops messages, the `emergency` kind), route stubs `/ops` and `/crew`, the `agents.json` schema, the new demo lines in `docs/ops/DEMO-O.md` | contract/, web/shared/, App.tsx, docs/ops/ |
| OPS-API | builder | The chief, tools, tasks, dispatch, templates, lessons; emergency and women-safety routing in understand and reply | `web/server/ops/`, `web/api/ops/`, the understand and reply files |
| CREW-API | builder | The crew turn, the photo check, verify → close → notify, the auto crew | `web/server/crew/`, `web/api/crew/` |
| OPS-UI | builder | `/ops` (phone and desktop), proposal and task cards, task markers on the map | `web/src/pages/OpsPage.tsx`, `web/src/components/ops/`, map task layer |
| CREW-UI and tour | builder | `/crew`, tour chapters 4 and 5, the `/presenter` auto-crew toggle, the link from `/official` | `web/src/pages/CrewPage.tsx`, `web/src/components/tour/`, `PresenterPage` |
| Data | builder-fast | `agents.json` (8 agents, English and Hindi), the two sample photos (fal ledger), verified helpline facts | `web/content/`, `web/public/samples/` |

**Order and checks**
- The B7 lead lands the contract on `ops` first. Then all lanes run in parallel. UI lanes run on fixtures until the APIs merge.
- Every L gets a reviewer pass.
- B6 J2's chosen look applies to `/ops` and `/crew` too. If J2 hasn't been picked, use its recommended direction.

## New demo lines (gate O, written to `docs/ops/DEMO-O.md`; the main Coordinator folds them into DEMO.md at merge)

- **O1:** `/ops` at 390x844. Unasked, the chief posts the brief, the plan card and two lessons, in Hindi or English, and the voice plays.
- **O2:** Voice: "Approve the plan, but make it 5 sweepers". The item shows 5, marked edited by the official, with the counted 4 visible. The agents acknowledge, and task markers appear on the map.
- **O3:** `/crew?team=sanitation`: "Done" with the overflowing sample photo is rejected with a reason. The task stays open, and the chief flags it.
- **O4:** "Done" with the cleared photo is verified. The pin closes, and the citizen's chat shows "Fixed" with the photo.
- **O5:** A citizen reports a medical emergency. The reply says call 112 now, with tap-to-call, and the Emergency agent posts tracking in City Ops.
- **O6:** "Raat ko yahan akele chalna ladkiyon ke liye safe nahi" ("walking alone here at night isn't safe for girls") goes to the Women safety agent, urgent.
- **O7:** The tour's new chapters 4 and 5 pass at both sizes. With WhatsApp off, everything still works, and `/official` shows the same tasks.

**Gate:** O1 to O7, then G1 to G3 and every existing line, at 1440x900 and 390x844, on the `ops` preview. Then hand back. The main Coordinator merges, re-runs the gate on production and tags `ops-freeze`.

## Spend

- The app's ledgers and caps stay as they are.
- Testing today uses at most 2 USD of the Anthropic daily cap, with UI work on fixtures. If a daily cap is hit, carry on with fixtures until midnight IST.
- fal: within the 20 USD ledger.

## Changes to B6

- Keep, in the main Coordinator's session: J2 (the look, which also applies here), J3 and J5. J6 is done.
- The B7 lead adds the emergency and women-safety hard cases on `ops`.
- Defer to the later deliverables pass: J1 fixes, J4 and J7.

## Hand-back

- `docs/ops/LOG.md`, with a short summary at the top: what merged into `ops`, gate O results with their `docs/verify/` files, spend, and anything blocked. Below it, every call made.
- The main Coordinator folds the log into DECISIONS.md and NOW.md when it merges `ops`.
