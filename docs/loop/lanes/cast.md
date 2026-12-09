# CAST (B13): the lane's log

Lane CAST of B13, "the loop" (brief: docs/briefs/B13-the-loop.md). Owns `web/src/components/story/loop/cast/` and this file.

## Calls

- 18:24 The harness runs this lane in its own worktree (`.claude/worktrees/agent-a7512feb1a8d19188`, branch `worktree-agent-a7512feb1a8d19188`), not in `loop-cast`: the branch was moved to `loop-cast`'s tip (no commits of its own were lost), the lane guard copied in, `web/node_modules` linked. The lead confirmed this at 18:30.
- 18:26 One geometry, several paints: every piece is drawn once with roles (cloth, skin, stone, wood, ...) in `cast/draw.tsx`, and a Paint (`cast/paint.tsx`) turns roles into fills and strokes. The trial's three directions are the same drawing with three paints, so the comparison is fair, and the chosen style is one object.
- 18:27 The trial's chip carries the sample report's own words (`web/content/story/cases.json`, first line, Hinglish), cut to three lines, with the Sanitation agent's icon from `agents.json` as its tag.
- 18:28 Block print's ochre is `C.accent` at 42 percent over the dusk ground (a dull ochre), so no new colour enters.
- 18:29 The cast reads `agents.json` for the agents' icons (import, read only): one source for the icons.
- 18:30 Filming before the dev page: `out/loop/cast/film.mjs` (not committed) renders the components to static SVG through Vite's SSR loader and screenshots them with `scripts/reel/paths.mjs`'s `launch()`. React comes through node's require (Vite's SSR loader cannot evaluate React's CommonJS entry as a module).
- 18:31 Cut paper's pallu and drape lifted to `C.haze` (the saree's fall reads against the violet body); the citizen enlarged to 1.45.
- 18:32 The dev page's `?trial` shows each direction at 4:3 (viewBox 0 0 1200 900): the block print's scalloped frame is drawn for 16:9, so its sides fall outside there. The 16:9 images under `out/loop/cast/` are the ones to judge.

- 18:35 The lead picked direction 1, lamp-lit cut paper, with four notes. Taken as: people in `C.map.labelDim` (body) and `C.map.label` (pallu, dupatta, vest), lighter than everything in the city (`map.minor`, `map.building`, `map.rail`, `map.major`); the warm rim (`C.accent`, 4 units toward the light) on every person, the stall and the crew; faces `C.accent2` with two dots; the hand that holds a lit phone is amber with the screen, so the gesture is one amber spot; Rajwada's windows `map.lit` at 30 to 75 percent, never amber; no ochre, no dotted cloth. The two other paints stay in `paint.tsx` for the trial only.
- 18:36 Glows share one gradient per colour (bounding-box units, so one definition fits every size): a beat may draw 56 place lamps without 56 different ids. Pieces need no `uid`.
- 18:36 The chief wears its own colour from `agents.json` (`#7ED8B2`, the look's `kind.place`) and its own icon; each agent its own icon and colour. Waiting agents show their icon in haze.
- 18:37 A Seal tells its kind by its mark: demand the agent's icon; ttf the same icon inside a clock's twelve ticks; doubt a magnifier. All violet (`C.model`) with a scalloped rim.
- 18:37 SignalToken: the five buckets by mark (stacked chips, clock, calendar page, rain cloud, pulse), on haze; amber when changed. Its `label` is the one text a piece other than ReportChip draws: it is the contract's prop, and the beat writes it through `fig()`.
- 18:37 Pin: amber while open; closed turns it to the places' green with a tick drawn on. Colour: puffs of gulal in the kind colours, blooming one after another, plus a few rising specks.
- 18:37 Optional props beyond the contract, all with defaults that keep the stub's meaning: Citizen `flip`, `rim` (-1, 0, 1), `o`; CrewWorker `flip`, `o`; Rajwada, Lamp `o`; Stall `bulb`, `bin`, `o`; CrewCart `roll`, `flip`, `o`; Pin, ReportChip, Chief, AgentNode, SignalToken, Seal, StopIcon `o`; ReportChip `r` (a tilt); StopIcon `color`. New exports: `Bin`, and the paint's helpers (`CUT`, `RIM`, `Part`, `Limb`, `box`, `circ`, `Glow`, `wrap`) for the beats' own props in the same style.
- 18:38 The phone, when down, hangs from the hand (rotated 172 degrees), not held out.

## Hand-backs

### 1. The style trial (18:33)

- `out/loop/cast/trial-full.png` (each direction at 1280x720, side by side), `out/loop/cast/trial-quarter.png` (each at 320x180), and each alone: `trial-1.png`, `trial-2.png`, `trial-3.png`.
- On the dev page: `?trial`.

### 2. The cast and its sheet (18:40)

- Landed (`cast/index.tsx`, geometry in `cast/draw.tsx`, the paint in `cast/paint.tsx`): Citizen (four looks, phone down and up, lit), ReportChip (his: amber, tags, words; plain: haze), Chief, AgentNode (eight, waiting and lit), PlaceLamp, Rajwada, Lamp, Stall (and Bin), CrewWorker (still, walking, with or without broom), CrewCart, Pin (open, closed), Colour, SignalToken (five buckets, changed, label), Seal (demand, ttf, doubt, forming), StopIcon (five).
- The sheet (`cast/sheet.tsx`, `SHEET_PAGES = 3`; `?cast` on the dev page): `out/loop/cast/sheet-1.png`, `sheet-2.png`, `sheet-3.png` at 1280x720 (the 16:9 view), `sheet-N-safe.png` at 1200x900, `sheet-N-1080.png` at 1920x1080; the dev page's own view: `out/loop/cast/dev-cast.png` (no console errors).
- Hidden: nothing. Perf: not measured (no beat uses the cast yet); a citizen is about 50 nodes with its rim, a place lamp at most 6.

## Calls after the cast landed

- 18:41 The lead's list: the default rim is now warm cream (`C.accent2`) at 70 percent (`RIM_SOFT`, `RIM_SOFT_O`) on people, the crew and the stall. Amber stays for the lit phone and its hand, a rim on the phone's side while the phone is lit (its light), his own chip, changed tokens and lit lamps. A scene that puts a lit lamp beside a person passes `rim` (the side) and `lamp` (0..1, warms that rim to amber).
- 18:41 The cart's wheels: a solid wheel, a lighter ring, six spokes and a hub (the "+" read as a cross at quarter size). The crew: a peaked cap in the vest's lilac and a wider cream vest band, so a crew reads apart from a citizen at 48 px with no label.
- 18:43 Second poses and props the beats ask for: Citizen `walk` (a stride's phase, the kit's `stride()`) and `nophone` (empty hands: beat 3's "a woman walking alone"); `Rain` and `Pothole` (beat 3's second rule card, so it need not draw them in its own file); a Seal with no agent draws a small bar chart (demand) or a clock hand (ttf) instead of an empty disc (beat 4 draws one); the unlit Lamp's post and glass lighter, so a dark lamp reads on a card.
- 18:44 Looked at every beat's board on a local, uncommitted merge of loop and the four beat lanes' branches (`cast-board-tmp`, never pushed or handed over). From it: his small chip keeps its agents' tags (beat 1's poster asks for "his chip at rest with its amber tag"); `spot` puts a small patch of ground under a person or a crew standing on the map; the bloom over Rajwada lifted and thinned so the façade shows through.
- 18:45 PlaceLamp's halo tried as two soft discs to save nodes; at beat 1's scale they read as target rings, so it is back on the shared gradient (18:48). Beat 1's poster: 1,202 SVG nodes, under the 1,500 budget.
- 18:49 The chief's ring takes its own green, dim (it read grey).
- 18:49 fal: not used. The lead ruled at 18:43 that the code-drawn Rajwada does not fall short. Spend: 0 USD.

### 3. The cast in use (18:50)

- Contact sheet: `out/loop/cast/board-1920.png` (`node scripts/loop/capture.mjs board --size 1920x1080` against the local merge of loop and the four beat lanes): every beat's five key frames with the cast in use.
- Perf (the same merge, `capture.mjs perf --size 1920x1080`): 0 frames over 50 ms in all six beats (worst 17 ms; beat 1 33 ms with the gradient halos). Nodes on the posters: beat 1 1,202, beat 2 155, beat 3 621, beat 4 127, beat 5 938, beat 6 362.
- The sheet: four pages (`SHEET_PAGES = 4`), `out/loop/cast/sheet-1.png` to `sheet-4.png` at 1280x720.
