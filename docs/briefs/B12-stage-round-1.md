# B12: the stage cut, round 1

From the thinking partner, 8 Dec 2026, about 14:25 IST, written against main at `ae66ee2`. Production serves B11's final site with the voice through fal (`e744bb5`, tag `finals-baseline`). The founder walked every page on 8 Dec (12:07 to 13:32 IST) and asked for one unattended run of exactly 90 minutes that rebuilds the site around his live presentation. He then looks at the result, and a second round follows. Build from this brief and say so in the hand-back.

**Size:** L. Eight lanes in parallel worktrees, one lead.

**Unattended.** The founder is away for the whole run. Ask him nothing, open no key box, and start nothing that needs a login from him. Where this brief does not fit what you find, make the smallest sensible call, log it in `docs/stage/LOG.md` and keep moving.

## What changed

- Indore Saathi is in the top 10. Demo Day is 14 Dec, in person: **5 minutes of demo, then 2 minutes of questions** (the founder, 8 Dec, 12:55 IST; NOW.md still says 7 and 3). The site may change until 13 Dec.
- **The site is now the founder's stage.** The judges no longer open it by themselves: he speaks, and the site shows. Judge every choice by how it reads on a projector while a person talks over it.
- His running order: the problem (the landing), Explore, the live demo (chapters 3 to 5), the model and how it is built (chapter 6), the closing. The timings come in a later round.
- His verdict on today's site: chapters 4 and 5 break the story with examples that have nothing to do with what he just reported, and chapter 6 "looks like AI slop": too many words, charts that stand still, numbers set plainly.

## The clock

The founder asked for exactly 90 minutes, so for this run phases have cut-offs. T is minutes from your start. **The hard stop is T+90.** Write your start time and every cut-off in IST at the top of `docs/stage/LOG.md` before anything else. At each cut-off, act on what exists. Never extend one.

| By | What must be true | If it isn't |
| --- | --- | --- |
| T+5 | Branch `stage` cut from main, its preview answers, this brief committed, every lane dispatched | Dispatch first: no lane waits for setup |
| T+12 | The contracts below are merged into `stage` | Lanes go on against the signatures in this brief |
| T+30 | Every lane's floor handed back and merged | Merge what builds; the lane carries on |
| T+40 | The lead's first look: every chapter of the merged floors at 1440x900 on fixtures, as screenshots, and one list of fixes to each lane | A lane with nothing to show gets no list |
| T+58 | Lanes' last hand-back | Work not handed back stays on its branch for round 2 |
| T+62 | Freeze: merged, the build, both type-checks and the smoke pass; tag `stage1-rc` | Take out the lane that breaks it (revert its merge); don't fix it |
| T+76 | Gate S walked live on the frozen build's fixed URL at 1440x900 and 1920x1080; the reviewer's read done | A failing line gets one fix of at most 5 minutes; else its lane's merge is reverted |
| T+82 | Production serves the frozen build; the smoke and one live walk pass; tag `stage1` | Revert; production stays at `finals-baseline`; the founder gets the fixed preview URL |
| T+87 | The pack is on the Desktop; NOW.md and DECISIONS are pushed | The pack comes first |
| T+90 | **Hard stop.** One short message to the founder | Nothing after this changes the product |

## What done is

1. Production serves the new build, tagged `stage1`. If the gate fails, production still serves `finals-baseline` and the new build sits on a fixed preview URL.
2. `~/Desktop/indore-saathi-stage-1/` (and `out/stage-1/`):
   - `REPORT.md`: one screen in plain words. How to start a clean run (the mark's menu, Start over). For each refinement R19 to R38: done, partly or not done, in one line. Then every call you made, and the three things the founder should look at first.
   - Screenshots at 1920x1080, numbered in the story's order: the landing's four beats; chapter 2 with each infographic; chapter 3 with three pins; chapter 4 with each of the three categories after its neighbours joined, and the hook; chapter 5 with the chief's chat, one agent's chat with its card, and a close; every frame of chapter 6 at its end.
   - `LINKS.txt`: the live link, the fixed URL of the new build, the fallback.
3. NOW.md and DECISIONS say what happened, including the 5 and 2 minute format.

## What the founder decided (8 Dec 2026)

**Everywhere**

- **R19.** The floating "Simulated history" bar (dots, Play, Replay) goes from every page. It is chapter 6's old story control.
- **R20.** No model, effort or partner name on chapters 1 to 5 or on `/crew`: no "Sonnet 5.5, medium effort", no Scribe, no ElevenLabs. They belong to the last frames of chapter 6. The space they leave makes the card's own words bigger.
- **R21.** Every category tag is ochre yellow: the look's amber (`--accent`), dark ink, the category's own icon. The purple tags and the per-agent tag colours go.
- **R22.** One story. Chapters 4, 5 and 6 carry on from the reports the presenter made in chapter 3. Nothing on his path shows an unrelated simulated example: no BCC, no TiE Demo Day plan, no Indore Startup Night, no Vijay Nagar jam.
- **R23.** Built for a presenter. Pictures before words. Nothing plays or speaks unless his own action asked for it. What was made for a judge browsing alone leaves the page.

**The landing**

- **R24.** The landing is the problem and nothing else, in three parts: visiting the city (a website you can only read), raising a complaint (a bot that is a fixed menu), and a city that learns nothing from its complaints. No reel of the solution (the live demo replaces it), no synthetic narration (he pitches live), no "Tap for sound".

**Chapter 2, Explore**

- **R25.** The four infographics stop playing by themselves. He steps through them, explains one, then shows it in the 3D.

**Chapter 3, Report**

- **R26.** The spotlight's captions are never wrong. Today they say "garbage" and "Sanitation" for every report.
- **R27.** Every report gets its pin, and all of them can be seen. On stage he speaks three: the bins, a women's-safety report and a traffic report. A pin without a photo shows its category's icon. A report that goes to two agents shows two tags on its pin.
- **R28.** "What the city learns from it" always shows all its fields. No "show all" switch.

**Chapter 4**

- **R29.** Rebuilt as the city's picture, sorted by category. It starts from his own three reports. He opens a category: his report is there, simulated neighbours join it, a large count climbs to about ten, and on the map their pins gather round his pin and become one. No mixed queue of every agent's issues. Nothing here says "agent": the hook into chapter 5 is that each category is an AI agent.

**Chapter 5, The city acts**

- **R30.** The message, in the title and on the screen: the government talks to one agent, the chief, and the chief runs a team of AI agents, like a municipal corporation whose staff are AI. It must be plain which side is the citizen's and which is the government's.
- **R31.** The row of flows above the phone becomes a column to the right of the phone. The phone grows as tall as chapter 3's.
- **R32.** The chief's chat is the intelligence layer: he asks it what is open, and it answers. No Approve and dispatch cards there. Those live in each agent's own chat.
- **R33.** Only his three Rajwada cases on this phone, with added detail.
- **R34.** The crew's phone works and stays. It carries the same cases.

**Chapter 6, the tech part**

- **R35.** One continuous story in motion, with far fewer words.
- **R36.** The circle in "How it learns": as the pointer lands on each part, that part's own picture shows beside it and changes with it.
- **R37.** Charts draw themselves as he presents. Numbers arrive with motion and mean something.
- **R38.** Where a technology is named, its logo goes with it. This run builds the slot; the logos come in round 2.

## Not in this run

- The real vendor (his photo, shop, menu and the message to him).
- Any change to the 3D scene, and the real photo of Rajwada.
- IMC's real website and chatbot in the landing. Fetch nothing from the web for the landing. Leave a slot.
- Logos. Fetch none.
- The 5-minute trim, the scripts, the deck, the README, the video.

## Calls the thinking partner made

- **C1.** The run ends on production if gate S passes; the fallback tag is one command away.
- **C2.** The story's room starts bare (`/api/reset?seed=none`, which exists). With no background pins and no events, the chief's brief and its answers are about his three cases without touching a prompt. If a bare room breaks the forecast or the chief, go back to the seeded room and hide the unrelated parts in the UI.
- **C3.** The neighbours really join on the server, through the merge code, with no AI call: one small new route (ROOM). It is the one exception in this run to the finals freeze (DECISIONS 242). It keeps chapter 5 true: the chief's brief shows the counts chapter 4 made.
- **C4.** The Traffic flow's fixture moves from Vijay Nagar Square to Rajwada (`web/content/flows.json`), so it carries on from his traffic report.
- **C5.** In the story the chief's brief is posted when he arrives at chapter 5, as text, silent. Of the unasked posts only the brief shows.
- **C6.** "Do it all for me" and "Start over" leave the landing's header for a small presenter menu on the mark (top left). The QR card leaves the landing; `/presenter` keeps its QR (CHECKLIST 16).
- **C7.** The two measured times (2.6 s to the pin, 4.1 s to the spoken reply) leave chapter 3. They were measured on 27 Nov with ElevenLabs called directly; production now speaks through fal and is slower. In chapter 6 they may show only with "27 Nov 2026, ElevenLabs direct"; else leave them out.
- **C8.** Chapter 6 names the models that run now, read from `GET /api/health`. Today speech to text is Scribe v2 through fal, not v3 (DECISIONS 246).
- **C9.** Chapter 4 is a dashboard, not a phone. Its conversation tab and its parameter card leave chapter 4.
- **C10.** Every infographic is drawn in code (SVG, CSS, the Web Animations API). No generated images, no new packages.
- **C11.** `/ops`, `/chat`, `/map`, `/official`, `/memory`, `/how` and `/presenter` keep their behaviour. The shared cards' new look reaches them too.
- **C12.** The stage is a laptop on a projector: 1920x1080, 1440x900 and 1280x720 are the sizes that matter. A phone must still load every chapter with no blank screen and no sideways scroll; its polish waits.
- **C13.** The landing's parts 1 and 2 play today's redrawn scenes and keep the words "helpline bot". The real captures, and the word WhatsApp for the city's own bot, are a round 2 decision.

## Leave alone

- **Everything under `web/server/`, `web/api/`, `web/shared/`, `contract/`, `model/`, `web/content/model/` and `web/content/numbers.json`**, except ROOM's new files named below. No prompt, model name or effort changes. Nothing is re-benchmarked. `web/content/agents.json` stays.
- The 3D scene (`web/src/explore/`, `web/public/3d/`), Saathi's voice (`web/content/voice.json`), the spend caps, the Meta app.
- Every honest label that still applies: simulated, synthetic voice, sample photo, "Stylised 3D, not to scale", "Simulated history" on the model's frames, "Crews simulated". A label leaves only when the thing it labelled left the page (the narration).
- Never MAE in a headline. Never say the model retrains as you use it: a report updates its inputs. Numbers only from the model's files, `numbers.json`, the live forecast or the room. A picture that needs a number the files don't hold is not drawn with an invented one.
- No WhatsApp, coins or reward points on any page.

## The look, for every lane

Stay in the site's look (`design/look.json`, "Dusk over Indore": violet ink ground, cream type, amber light, Nunito). No new colours, no new typefaces. What reads as machine-made today is the same few habits on every screen, and this run removes them:

1. **A picture before words.** Each screen states one idea and shows it as a drawing in motion, built from the real data. Words: a title of at most 7 words and at most one sentence under it. Longer text goes behind "Under the hood".
2. **Motion explains.** A build shows the thing happening: reports arriving, a line being drawn, pins merging, a pointer moving. No fade-and-rise on every block, and nothing loops for decoration.
3. **Not everything is a card.** Cards are for objects: a report, a phone, a task. Charts and pictures sit on the ground at full size.
4. **Plain type.** Sentence case everywhere. No small capitals labels above things, no "A · B · C" strings, no arrows in button text.
5. **Stage sizes.** At 1440x900: titles at least 56 px, body at least 22 px, nothing under 18 px (text under the hood aside).
6. **Amber is the one accent:** category tags, the live pin, its count, a screen's one primary action. Violet stays the model's colour; greys are baselines. Agent colours stay only on the agents' own icons.
7. **Reduced motion:** every build shows its end state.

## Sessions and models

**The B12 lead:** a new Claude Code session (Opus 5.5 xhigh), its own worktree, branch `stage` cut from main. Every other session pushes nothing until the hard stop. All decisions are the lead's; a lane that needs one makes the smallest sensible call and logs it in `docs/stage/lanes/<lane>.md`.

- Every Agent call passes `model: "opus"` and `effort: "xhigh"` (DECISIONS 245): the lanes and the verifier's walks.
- The one reviewer's read before production runs at `max`.
- Never Fable or Mythos. Never set `CLAUDE_CODE_EFFORT_LEVEL`.
- An agent that stops on a usage or billing error is dispatched again once. After that the lead finishes its floor or leaves it. The clock does not move.
- Kit commands where they fit: `/kit:freeze` for the lanes' guards, `/kit:verify` for the walks, `/kit:learn` after the hard stop.

## The lead, first (T+0 to T+5)

Dispatch every lane first: the contracts are fixed in this brief, so nobody waits. Then:

1. **The branch and the preview.** `stage` from main; its preview answers. Film and walk only on a fixed deployment URL, never the branch alias (B10, decision 25).
2. **Spend.** Read production's and the preview's ledgers. This run may spend at most 3 USD of Anthropic and 1 USD of voice in all. Never raise a cap. Lanes work on fixtures (`?mock=1`) unless a live turn is the point.
3. **`docs/stage/DEMO-S.md`:** gate S below, for the walks.
4. **B11's leftovers.** The local branches `final-land` (R2) and `final-citizen` (R9) may hold work. Look once; take only what saves time.
5. Tell the founder in one line: started, the hard stop's time in IST, where the pack will be.

## The contracts

Each owner lands its piece by T+12. Every lane codes against these signatures from T+0.

```ts
// web/src/lib/story.ts (STAGE): every report the presenter made in this room, in order
export interface OwnReport {
  pin: PublicPin            // kept fresh from the map poll: count, status
  report_id?: string
  at: string
  agents: AgentId[]         // who it goes to, primary first: the turn's params.categories, else routeOf(kind, signals)
  params?: ReportParams
  voice?: boolean
  photo?: { url?: string; state: 'checking' | 'yes' | 'no' | 'unsure' }
  standIn?: boolean         // an example the page sent because he made no report of this kind
}
// StoryState gains `mine?: OwnReport[]`. `report` stays: the bins, else the first.
```

```ts
// web/src/components/story/stage.ts (STAGE): the presenter's keys, for a clicker or the keyboard
// → or PageDown: next. ← or PageUp: previous. Active only while that chapter is the one on screen and the focus is
// not in a text field, the 3D scene or a phone's composer. A handler that returns false has nothing left to step:
// the page then moves to the next or previous chapter.
export function useStageKeys(chapter: number, on: { next?: () => boolean | void; prev?: () => boolean | void }): void
```

```ts
// web/src/lib/cards.ts and story.css (STAGE)
// byLine() names a model only when asked: byLine(model, effort, { tech: true }). Only chapter 6's last frames, /how
// and the chat's layers drawer ask.
// One tag look, class `tag`, for every category tag: --tag: var(--accent); --tag-ink: var(--accent-ink).
```

```ts
// web/src/components/story/citizen/LiveMap.tsx (REPORT)
// LivePin gains `mergeInto?: string`: a small simulated pin that appears at its own spot, travels into the pin with
// that id in about 900 ms, and goes.
```

```ts
// web/src/lib/storyRoom.ts (ROOM): POST /api/story/join { room, pin_id } → { pin: PublicPin }
// On fixtures, or when the route is missing, it counts in the browser and says so.
export function joinNeighbour(room: string, pinId: string): Promise<{ pin: PublicPin; source: 'live' | 'fixture' }>
```

```ts
// web/src/components/story/sees/store.ts (SEES): chapter 4's state, in the pattern of ops/flowStore.ts
export function useSees(): { tab: AgentId | null; joins: Record<string, { n: number; of: number; running: boolean; done: boolean }> }
export function openTab(a: AgentId): void
export function runJoin(room: string, r: OwnReport): Promise<void>   // his neighbours join this report's pin, one by one
```

```tsx
// web/src/components/story/learn/Frame.tsx (LEARN): chapter 6's frames
// A frame fills one screen. It builds when it comes on screen and builds again when he comes back to it.
// Next: finish the build that is running, else the frame's next step, else the next frame.
export function Frame(p: { id: string; title: string; line?: string; sim?: boolean; steps?: number; children: ReactNode }): JSX.Element
export function useFrame(): { active: boolean; step: number; done: boolean }
export function CountUp(p: { to: number; from?: number; ms?: number; fmt?: (n: number) => string }): JSX.Element
export function playFrames(): Promise<void>   // every frame to its end, in order: chapter 6's "Do it for me"
```

Panels' props: `SeesPanel { room, user, mine, pins, onStandIn(agent), onNext() }`. `CityPanel` gains `mine` and `arrived` (chapter 5 has been the chapter on screen). `LearnPanel` gains `mine`. `Landing` keeps `setup`, `setupError` and `onStart`, and loses the rest.

## The lanes

Each lane works in its own worktree on `stage-<lane>` and edits only its own files. **Floor first:** hand the floor back by T+30, then go on to the stretch. Every hand-back builds (`npm run build`, `npx tsc --noEmit -p api`) and passes `node scripts/gate/smoke.mjs` on its own preview. **A control that does not work yet is hidden, never left broken.**

| Lane | Owns | Floor | Stretch |
| --- | --- | --- | --- |
| STAGE | `web/src/pages/StoryPage.tsx`, `web/src/components/story/story.css`, `spot.tsx`, `stage.ts`, `Rail.tsx`, `web/src/lib/story.ts`, `web/src/lib/cards.ts`, `web/src/components/cards/`, `web/content/story/beats.json`, `web/content/story/cases.json` | Its contracts; R20, R21, R26, R28; the chapters' words; the new panels wired, on stubs until their lanes land | Stage keys through the whole story; the runners; the presenter menu |
| LAND | `web/src/components/story/landing/`, `web/content/story/hook.json`, `scene/GameSlider.tsx`, `scene/slider.css`, `web/content/story/slider.json`, the model label in `scene/GuidePhone.tsx` | R24, R25 | The slots for round 2's real captures |
| REPORT | `ReportPanel.tsx`, `citizen/LiveMap.tsx`, `citizen/pins.ts`, `citizen/StepTrail.tsx`, `citizen/mirror.ts`, `citizen/citizen.css`, `web/src/pages/ChatPage.tsx`, `chat.css` | R27; `mergeInto` | The steps beside the phone |
| SEES | New `web/src/components/story/sees/`. It replaces `TogetherPanel.tsx`, `citizen/PriorityList.tsx`, `citizen/together.ts` and `citizen/darklane.ts`, which the lead deletes at the freeze once nothing imports them | R29 on fixtures | R29 on ROOM's route; the hook |
| ROOM | `web/api/story/join.ts`, new `web/server/story/`, `web/content/story/neighbours.json`, `web/content/flows.json`, `web/src/lib/storyRoom.ts`, `web/src/lib/tour.ts`, the route's types in `web/shared/types.ts`, its section in `contract/README.md` | C2, C3 | C4, checked live |
| CITY | `CityPanel.tsx`, `web/src/components/story/ops/`, `web/src/components/ops/`, `web/src/lib/ops.ts`, `web/src/pages/CrewPage.tsx`, `crew.css`, `web/src/components/crew/` | R30, R31, R32 | R33, R34; an approve by hand runs to its close |
| LEARN | `LearnPanel.tsx`, `web/src/components/story/learn/` except BUILT's files; helpers only in `web/src/components/model/files.ts` | `Frame`; R19; frames 1 to 4 | Frames 5 to 7 |
| BUILT | `learn/Stack.tsx`, `learn/journey/`, `learn/Closing.tsx`, new `learn/tech/` | Frame 8 | Frame 9; the logo slots |

### STAGE: the frame every chapter stands in

- **The contracts** by T+12: `mine` filled from every pin the presenter's own chat makes (the `pin`, `params` and `photo` events), `useStageKeys`, `byLine`, the `tag` class.
- **R20.** Sweep chapters 1 to 5, the chat's cards, `/ops` and `/crew` for model, effort and partner names. The line a card loses makes its own words bigger: the category card reads "Traffic" at the title's size.
- **R21.** The amber tag everywhere a category or an agent is tagged: the chat's cards, the routed legs, the parameter card, the pins, the steps.
- **R28.** The parameter card shows all nine fields, always. No toggle, and no "Understood by" line.
- **R26.** A beat's line takes the report's own words: `spot({ id, vars })`, with lines such as "Understood: {category}" and "Sent to {agents}". Chapter 3's beats fire once for each of his pins, and the photo's beat only when a photo went. No line names garbage or Sanitation by itself.
- **R22.** `mine` goes to chapters 3 to 6. Chapters 4 and 5 no longer lock: each shows its own empty state. For a case he did not report, `web/content/story/cases.json` holds a stand-in line (the bins, the dark lane, traffic near Rajwada), sent through the real pipeline when he asks for it or when a run needs it.
- **R23.** The chapters' names, sides, titles and lines from appendix A, with each chapter's side by its number. The presenter menu on the mark: Start over, Do it all for me, the keys. Nothing on the page makes a sound by itself.
- **Stretch:** each chapter's "Do it for me" on the new chapters (chapter 4: the three cases' neighbours, then the hook; chapter 5: the chief's brief, then the Sanitation flow as today; chapter 6: `playFrames`), "Do it all for me" through all of them, and the stage keys from the landing to the closing.

### LAND: the landing and chapter 2

- **R24.** The header keeps the name, its Hindi, its line and Start. The player becomes the problem in four beats, about 30 seconds, muted, played once and held on the last:
  1. Visiting: the city's website is a page to read (today's `PortalScene`).
  2. Complaining: a fixed menu (today's `BotScene`).
  3. Learning: a new scene. The same complaint comes in on three nights. Each is closed and filed. Nothing connects them.
  4. The turn: the founder's own line (today's `BoldScene`).
- Each part carries its number (it is a sequence), one caption of at most 12 words at 40 px or more, and a picture that uses the width. → and ← step the beats.
- Out: the reel and its chips, both voice tracks, "Tap for sound", the montage fallback, the QR card, and the header's "Do it all for me" and "Start over" (they move to STAGE's presenter menu). Stop loading `/reel/*`; leave the files.
- Parts 2 and 3 speak of a fixed menu and a complaint log, never of what IMC runs behind its bot (B11's rule). The redrawn scenes keep their honest labels.
- **Stretch:** parts 1 and 2 each take an optional `media` in `hook.json` (a muted clip, or stills with a cursor's path). With none, the redrawn scene plays.
- **R25.** `GameSlider` loses its timer. Previous and next buttons large enough to hit while talking, "2 of 4", → and ← while chapter 2 is on screen and the focus is outside the 3D. The drawing is larger. The guide phone's answer no longer names a model.

### REPORT: chapter 3

- **R27.** Every pin in `mine` is drawn as his own: raised, ringed, with the voice and photo marks of its own turns. Pins that would overlap on screen fan apart, each with a short stem to its true spot. None hides another. No photo: the category's icon fills the pin. Two agents: two amber tags on the pin, the primary first. When a new pin lands, the map eases to frame all of his.
- The measured-times callout leaves the map (C7). "Simulated background pins" shows only when the room has some.
- `mergeInto`, for SEES.
- **Stretch:** the steps beside the phone: at most five, larger, headed by the report they describe ("Your traffic report"), with no model line.

### SEES: chapter 4, the city's picture

- A dashboard: the city's picture on the left two thirds, the live map (`LiveMap`) on the right.
- Across the top, the eight categories in chapter 5's order, with its icons and names, called categories. Those with reports are lit and carry their count. The others are quiet.
- Opening a category shows his own report for it (his words, its voice and photo marks, its time). Then the neighbours arrive one by one, each a short line or a plain dot, and one large count of people climbs with them, to about ten. On the map their small pins appear round his pin and travel into it (`mergeInto`), and the pin's count climbs in step.
- A report with two agents shows under both its categories, with one shared count.
- A category he wants to show and did not report: "Add an example report" (`onStandIn`).
- With no report at all: the categories quiet, one line ("Report something in chapter 3, and it shows up here."), a button back to chapter 3, and "Add example reports".
- When his cases have their neighbours, the hook, set large: "These are more than categories. Each one is an AI agent." One button, "Meet the agents", goes to chapter 5. Before the hook, nothing in chapter 4 says agent.
- "Simulated neighbours" stays by the count.
- **Floor:** all of it on fixtures (`joinNeighbour` counts in the browser). **Stretch:** on ROOM's route.

### ROOM: a clean room and real neighbours

The one lane that may add server code. No AI call, no spend, no prompt.

- **C3.** `POST /api/story/join { room, pin_id }`: one simulated neighbour's report joins that open pin through the merge code, the way `web/server/ops/flowReport.ts` stores a flow's report (`joinPin`, `addReporter`, `casModify`). Only in `t-*`, `demo` and `bench-*` rooms, only on a pin a person made, at most 12 joins a pin. The report is marked simulated, has its own reporter key, and takes its words from `web/content/story/neighbours.json` (nine short lines for each kind, in Hindi, Hinglish and English, in the voice of the test notes). A garbage pin that becomes verified gets its Sanitation card (`proposeForVerified`), as on a live turn. Returns the pin.
- `joinNeighbour` in `web/src/lib/storyRoom.ts`, with its fixture.
- **C2.** The story's room resets bare: `resetSandbox` takes `seed=none` for the story page, and so does the fixture's reset. Check on the preview, in a bare `t-*` room: a typed report pins; `/api/model/forecast` includes it; `/api/ops/open` posts the brief. If the forecast or the chief breaks on a bare room, go back to the seeded reset and tell the lead and CITY.
- **Stretch, C4.** The Traffic flow in `web/content/flows.json` moves to Rajwada: its place, its title, its report and its crew's lines. Check live that the flow joins his own traffic pin.
- Add the route to `contract/README.md`. Log the exception to DECISIONS 242.

### CITY: chapter 5, the government's side

- **R31.** At 1440x900 the chapter fits one screen with no scroll inside it: the tree on the left, the phone as tall as chapter 3's, the flows as one column to the right of the phone. The column holds Sanitation, Women safety and Traffic (named for his reports when the room has them), then Emergency. The four short flows fold under "More".
- **R30.** The tree gains the official at its top: one line from the official to the chief, none to the agents.
- **R32.** `OpsChat` gets `mode="chief"`, in the story only:
  - the group chat is called "Chief", with "One chief, 8 agents" under it;
  - it opens when he arrives at chapter 5 (`arrived`), not when the chapter comes near, so the brief counts what chapters 3 and 4 made; the brief arrives as text, silent (C5);
  - of the unasked posts only the brief shows: the plan, the lessons and tonight's risk stay out of this chat;
  - a card that waits for approval shows in the chief's chat as one line ("Women safety has a plan waiting") that opens that agent's chat; Approve and dispatch live only in the agent's own chat;
  - the chips: "Which cases are still open?" and "What needs my approval?", with their Hinglish in Hindi mode. The answer is spoken: he asked.
- **Stretch:** an approve by hand in an agent's chat lets that agent's flow carry on to its honest close (the simulated crew, the photo check). If today's routes can't resume a flow from a hand approve, the flow's tile stays the way to run it; log the gap.
- **R33.** The steps under the tree follow the case in view: the agent's chat that is open, else the chosen flow.
- **R34.** `/crew` says "the chief" where it said City Ops. Nothing else there changes.
- "Crews simulated" and the sample-photo label stay in view.

### LEARN: chapter 6 as frames

The chapter becomes frames: one screen each at 1920x1080, 1440x900 and 1280x720, with no scroll inside a frame. The presenter moves with the next key. The old plates' details (code names, error measures, the numbers tables, the feature lists, the two full answers) go into one "Under the hood" fold at the chapter's end. "Simulated history" stays small on every frame that shows the model.

- **R19.** `StoryBar` and its fixed bar go.
- **Frame 1, your report moved tonight's forecast.** The live forecast for his own place, before and after his report (`/api/model/forecast`), drawn as one gauge that fills from the first value to the second as the frame opens, with the chief's rank moving beside it. One line names the decision it led to, with its Approve. With no report: one line says so, and a sample labelled as a sample.
- **Frame 2, six months of a city, simulated.** The reports pour in as dots while a day counter runs to its end. Then the four counts settle (eval.json's history).
- **Frame 3, how it learns (R36).** Today's ring. The pointer moves from part to part, by the next key or by itself in about 20 seconds. On each landing the space beside the ring shows that part's own small picture in motion: the calendar filling; a report becoming its nine fields; eight agents' models; the chief's bars sorting; a decision being written; a pin closing with its hours; the curve stepping up at each retrain. The feature lists go under the hood.
- **Frame 4, it gets better with every day (R37).** The learning curve draws from left to right while the day counter runs: the simple rules first, in grey, then the model's line, which starts below them and crosses them. Then the hits as a picture: every test pick as a dot, the best simple rule's hits lit in grey, then the model's in violet. The drawing shows day 1 honestly, below every rule.
- **Frame 5, eight agents, eight models.** Small multiples: each agent's bars grow from day 1 to day 90, and a grey tick marks its best simple rule. Where an agent sits under its tick, the drawing shows it.
- **Frame 6, crews go out first.** The replay as a race: the same crews sent first come, first served, and sent by the chief. Two bars run to their hours; the missed hotspots show as dots. One short line keeps the honest split: most of the gain is placing crews ahead, and the learning adds the rest.
- **Frame 7, the same question on day 1 and day 90.** The question, then the first sentence of each stored answer, set large, with each day's two numbers. The full answers are one tap away.
- **Floor:** `Frame` and frames 1 to 4. **Stretch:** frames 5 to 7. A frame that is not rebuilt keeps its old plate inside a `Frame`, cut down to its title and its picture.

### BUILT: how it is built, and the closing

- **Frame 8, how it is built (R38).** One report's journey as a single path across the screen. The report's dot travels it through today's twelve stops (`journey/steps.ts`). An AI stop and a code stop look different. A stop's one line shows only while the dot is on it. He steps stop by stop or lets it run in about 20 seconds.
- At each AI stop, a chip: a logo slot and the name. A quiet row holds the rest of the stack (LightGBM, React, three.js, MapLibre on OpenFreeMap, Supabase, Vercel, Claude Code). The slot holds a plain monogram this round. `learn/tech/chips.json` keeps each name, its role and `logo: null`.
- The running models' names come from `GET /api/health` (`models`), with the file as the fallback (C8). Name nothing that is not running.
- The two measured times follow C7. The sorter's result (`SORT_RIGHT_N` of `SORT_N`, with its date) may show.
- The foot paragraph and the "Measured on" line go under the hood.
- **Stretch, frame 9, the closing.** R18's statement becomes the last frame. Its three links stay small.

## Freeze, gate S, production

1. **Merge** in this order: STAGE, ROOM, REPORT, SEES, CITY, LEARN, BUILT, LAND. The build, the type-check and the smoke after each. The lead updates `scripts/gate/smoke.mjs` only where a labelled thing left the page.
2. **Gate S** (`docs/stage/DEMO-S.md`), walked by hand as the presenter would, live, in a fresh room, at 1440x900 and 1920x1080, on the frozen build's fixed URL. Typed reports stand in for his voice.
   - **S1 The landing.** The three problems and the turn play once, muted, and step with the keys. No reel, narration, sound button or QR.
   - **S2 Chapter 2.** The infographics move only when stepped. No model's name. The 3D is as before.
   - **S3 Chapter 3.** The bins by "Do it for me", then a typed women's-safety report and a typed traffic report: three raised pins, none hidden, the two-agent pin with two amber tags. Each report's captions name its own category. The parameter card shows nine fields.
   - **S4 Chapter 4.** Each of the three categories shows his report; the neighbours join; the count ends where the map's pin ends. Nothing says agent before the hook. The hook leads to chapter 5.
   - **S5 Chapter 5.** The chief's first message lists his Rajwada cases, with chapter 4's counts when ROOM's route is in (if the joins fell back to the browser, `REPORT.md` says so). Its chat holds no approve card, plan, lessons or risk. Sanitation's and Women safety's chats hold their cards. One case runs to its honest close. The chapter fits 1440x900.
   - **S6 Chapter 6.** Every frame fits the screen and builds on the next key. The ring's side picture changes with the pointer. The charts draw. Five numbers picked at random equal the model's files. The models named equal `/api/health`.
   - **S7 Everywhere.** No floating bar. No "Sonnet", "Opus", "Scribe", "ElevenLabs" or "effort" on chapters 1 to 5 or `/crew`. No WhatsApp or coins. Every honest label that applies. No sideways scroll at 1920x1080, 1440x900, 1280x720 and 390x844. Nothing makes a sound unasked. "Do it all for me", if it is on the menu, reaches the closing.
3. **Tag `stage1-rc`. Nothing merges after.**
4. **One reviewer's read** of the whole diff, at max effort, alongside the walks: does it run, does it break the presenter's path, did anything under "Leave alone" change outside ROOM's exception, are the honest labels there.
5. **Production:** `gitleaks` on `stage`; merge into main as a merge commit; push; the smoke on production and one live walk of S3 to S5 at 1440x900.
   - Passes: tag `stage1`.
   - Fails: `git revert -m 1`, push, confirm production serves `finals-baseline` again. The founder gets the fixed preview URL.

## Priority order

Cut from the bottom. Never cut 1.

1. The production rule, and the pack
2. Chapter 5: R30, R31, R32
3. Chapter 4: R29, with C2 and C3
4. Chapter 3: R27, R26, R28
5. Chapter 6: R35, R36, R37
6. Everywhere: R19, R20, R21
7. The landing and chapter 2: R24, R25
8. R33, R34, R38, C4, the stage keys, the runners

## Hand-back (at the hard stop)

Tell the founder in a few plain lines: the new site is live (or where it is), the pack is on his Desktop, which refinements landed and which wait, and the three things to look at first. Then the paperwork, docs only: `docs/stage/LOG.md` with a summary on top, DECISIONS, NOW.md, CLAUDE.md's lanes, gate S folded into DEMO.md with the gate F lines it retires.

## Appendix A: the words

**Chapters** (the rail's name; the side by the number; the title; the line)

| # | Name | Side | Title | Line |
| --- | --- | --- | --- | --- |
| 1 | The problem | | Indore Saathi | Indore's AI companion for visitors, citizens and the city |
| 2 | Explore | For visitors | Explore Rajwada at night | Walk the square, meet a stall owner, then step into the yellow mission marker. |
| 3 | Report | For citizens | Report your issue, in your voice, in your language | In Hindi, Hinglish or English. Saathi sorts it and pins it on the map. |
| 4 | The city sees | The city's view | Every report, sorted as it arrives | Neighbours report the same thing. The city sees one issue, and how many people it matters to. |
| 5 | The city acts | For the government | One chief agent runs the city's AI team | Officials talk to one chief. It coordinates the agents that handle every citizen's report. |
| 6 | The city learns | Under the hood | A city that learns from every report | Your report updates tonight's forecast, so crews go out before anyone has to complain. |

**The landing's captions**

1. "Today, the city's website is a page to read."
2. "To report a problem, you follow a fixed menu."
3. "Each complaint is closed and filed. What it could teach the city is lost."
4. The turn: the founder's line, as it is in `hook.json` today.

**Chapter 4's hook:** "These are more than categories. Each one is an AI agent." Button: "Meet the agents".

**The chief's chips:** "Which cases are still open?", "What needs my approval?"; in Hindi mode "Abhi kaun se cases khule hain?", "Mujhe kya approve karna hai?".

**The stand-in reports** (`cases.json`): the bins (the story's own line); the dark lane ("The lane behind Rajwada is dark at night, unsafe for girls."); traffic ("Rajwada ke paas bahut traffic jam hai, gaadiyan phansi hui hain.").

These words are drafts. The founder changes them in round 2.
