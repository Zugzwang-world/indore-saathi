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
- **R33 (started).** The steps under the tree follow the agent chat open on the phone (OpsChat `onView` into the
  flow store), else the chosen flow.
- **R34.** /crew says "the chief" where it said City Ops (the empty line in both languages, the aside, its link).
- **The smoke on the local dev server** fails `/` at 1440x900 on a 403 for the 3D scene's draco decoder under
  `/@fs/.../web/node_modules/...`: the worktree's `node_modules` is a symlink to the main checkout's, outside Vite's
  allowed folders. It is the dev server's file rule, not this lane's code; `/ops` and `/crew` pass at both sizes, `/`
  passes at 390x844.
