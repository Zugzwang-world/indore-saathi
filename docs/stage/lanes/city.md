# CITY lane (B12, round 1): chapter 5, the government's side

Built from docs/briefs/B12-stage-round-1.md, section CITY.

## Calls

- **The branch.** The harness keeps this agent in its own worktree (`.claude/worktrees/agent-a3d216564c20732e0`,
  branch `worktree-agent-a3d216564c20732e0`), refuses git in `.claude/worktrees/stage-city` and refuses moving
  `refs/heads/stage-city`. The work is on `worktree-agent-a3d216564c20732e0`, reset to `4b40515` (the brief) with
  `stage` merged in. Merge that branch, not `stage-city` (which still sits at `4b40515`).
- **R31.** The flows are one column to the right of the phone, headed "Run a case". The phone is 384 wide and
  `min(760px, 100svh - 96px)` tall, as chapter 3's. The four full flows are tiles; a tile is named for his own
  report when `mine` holds one for that agent ("Your report, Rajwada"), else the flow's title. The four short flows
  fold under "More" (a `details`, opened by itself when one of them is chosen or running). The close in the
  reporter's chat and the honest label ("Simulated crews and reports; sample photos") sit under the column.
- **R30.** The official sits above the chief with one line to the chief and none to the agents. Two marked areas:
  "For citizens" (the citizen, Saathi; warm sand, dashed) and "For the government" (the official, the chief, its
  agents and crews, the model; periwinkle), the colours story.css already gives the citizen and the city. An approve
  on the activity bus sends a pulse from the official down to the chief.
- **R32.** `OpsChat` takes `mode="chief"` (CityPanel only; /ops keeps the default). The group is "Chief", "One
  chief, 8 agents". It opens when `arrived` is true; `arrived` not given (StoryPage before STAGE wires it) opens on
  mount, as before. The open is asked with `voice: false`, so the brief arrives as text, silent. The group view drops
  the plan, the lessons and tonight's risk; a proposal message becomes one amber line, "{Agent} has a plan waiting",
  that opens that agent's chat (a dispatched one shows nothing: the agent's "on it" line already says it). A
  proposal the chief wrote also shows in its agents' chats, so its Approve is reachable there. The chips are the
  chief's two questions, each shown until it is asked; a turn is spoken as before (the speaker is on by default).
- **R21 in these files.** The steps' agents and a plan item's co-agent are amber `tag sm`. The flow tiles and the
  steps lost their agent tints: agent colours stay on the agents' icons; the steps' "now" uses the city's periwinkle.
- **R33.** The steps under the tree follow the agent chat open on the phone (OpsChat `onView` into the flow store),
  else the chosen flow. On sample data (`?mock=1`) the story's room starts bare, like the live story room (C2):
  `setStorySim` in lib/ops.ts (called by CityPanel only; /ops never calls it) makes the simulated room empty, and the
  sample `/api/ops/open` builds the chief's brief from `mine` at the moment it is posted (the chief's own templates
  from agents.json: "Your top N right now", one line per case with its count; none: "Nothing urgent is open right
  now."). His Sanitation and Women safety cases get a waiting card in their own chats, as the live server's auto
  proposals do (the Sanitation card for a verified pin, Women safety's urgent patrol). A card proposed before he
  arrived reads after the brief in the chief chat, not above it.
- **The lead's first look (14:16).** No "BRIEF" label in the chief chat; card labels in sentence case there. The tree's
  names at 16 px (the eight agents' names in one line each, every other one a line lower, so each has two columns of
  room), the official and both sides at 18 px; the steps are a row of ticks and only the current step (running, else
  the last done) shows its words, at 18 px; each step keeps its `data-beat` and its words for screen readers. With
  STAGE's three-line title chapter 5 is 900 px tall at 1440x900 with about 100 px to spare. 1280-wide laptops get a
  narrower phone (344) and column, so the tree keeps its row of eight.
- **An approve by hand: the gap.** Today's routes cannot resume a flow from a hand approve. `POST /api/ops/flow` runs
  its own report, proposal and approve every time, and after a hand Approve and dispatch only the auto crew acts, and
  only in `demo` and `bench-*` rooms with the /presenter toggle on (for Sanitation it then sends Done with the cleared
  sample photo through the photo check; other agents only acknowledge). Not changed (no server change in this lane):
  in a `t-*` story room the task stays dispatched, and the flow's tile stays the way to run a case to its close. Round 2
  should check live what the Sanitation flow does to his pin's task once it was dispatched by hand.
- **After the fixes.** The chief chat wears the chief's own avatar (the tree's); agent names there are plain, the
  agents' colours stay on their icons (rule 6). In the story's sample room a flow acts on his own waiting card (as
  the live flow acts on his pin), so the waiting line clears when the flow dispatches it; the Sanitation tile runs to
  "Fixed, in your chat" with the close in the column, still one screen at 1440x900.
- **C12, the lead's ask (14:25).** At a height of 780 or less (1280x720) the steps fold to the category tag and the
  current step on one row and the tree sits closer under the copy; the phone's frame follows its column (story.css
  gave `.s-ops` a fixed 384 px track, so at 1280 the phone overlapped the flows); a narrow row of eight sets the
  agents' names at 13.5 px. Measured: 720 tall at 1280x720, 900 at 1440x900, 1080 at 1920x1080. At 1920 the
  names are one line (the stagger is only for narrow columns).
- **The smoke at 14:25** on `vite preview` of this branch (stage merged in): /ops and /crew pass at both sizes; `/`
  fails at both on "honest label missing: synthetic", which came with `stage` (the landing's narration left the page,
  R24), not from CITY's files. The smoke's label list is the lead's to update.
- **For STAGE.** On a phone chapter 5's second button still reads "Open City Ops" (StoryPage); "Open the chief's chat"
  would match. The sheet itself is labelled "Chief".
- **R34.** /crew says "the chief" where it said City Ops (the empty line in both languages, the aside, its link).
- **The smoke on the local dev server** fails `/` at 1440x900 on a 403 for the 3D scene's draco decoder under
  `/@fs/.../web/node_modules/...`: the worktree's `node_modules` is a symlink to the main checkout's, outside Vite's
  allowed folders. It is the dev server's file rule, not this lane's code; `/ops` and `/crew` pass at both sizes, `/`
  passes at 390x844.
