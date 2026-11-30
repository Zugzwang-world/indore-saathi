# CITY lane (B11): chapter 5 on one screen

Branch `final-city`, cut from `final` (f3897c6). Built in the isolated agent worktree `.claude/worktrees/agent-a8f1091d2f528b579` (the harness refused a second worktree; same branch name, same base).

## FLOOR (R10, R11, R13)

- **R10.** At 1440x900 chapter 5 is exactly one screen (900 px), at 1280x800 too (800 px). The phone is 424 px wide (was 384), 750 tall at 900. Nothing cut on the left. The phone layout (390x844) keeps working: no sideways scroll; the phone opens as the sheet, as before.
- **R11.** The eight flows are one row above the phone ("Run a flow": Sanitation, Women safety, Traffic, Emergency a little wider, then Roads, Water, Event operations and Sanitation's second case). On a phone, two rows of four.
- **R13.** The right-hand checklist is gone. Its steps sit on the tree, under the agents, from the same store (`useFlowSteps` in `ops/FlowSide.tsx` reads `flowStore`, as the tree's motion does). Each step carries `data-beat`: `c5-routed`, `c5-proposed`, `c5-approved`, `c5-onway`, `c5-rejected`, `c5-verified`, `c5-fixed`.
- "Crews simulated" stays under the tree; "Simulated crews and reports; sample photos" stays beside the phone, with the close ("Fixed, in your chat" with the crew's sample photo, or the 112 reply).

## R12 (stretch), partly

- Done: on a desktop at least 1181 px wide, the tree takes the larger share of chapter 5 (the phone's column is capped at 620 px), and a tree at least 540 px wide draws larger bubbles, labels and data trails. The data already moves along its lines on every act (the activity bus). Checked on ?mock=1: one tap on Sanitation ticks every step on the tree in order, in about 16 s, with the close beside the phone.
- Not done: the tree at the chapter's full width. At 1440x900 that would push the phone below the fold and break R10; R10 won. A full-width tree with the phone beside it at a smaller size is the next step if the lead wants it.

## Calls made (small, logged here)

- **The "Run"/"Again" button and the spoken "Approve, but send 3" button are gone from chapter 5's panel** (R11: the flows are the only hands-on controls). The Sanitation flow still speaks "Approve, but send 3" itself, and Do it for me still runs it. `CityPanel` keeps the `onSayApprove`, `sayBusy`, `canSay` props (unused) so StoryPage needs no change.
- **Your pin's id reaches the tree through the store** (`setOurPin` in `flowStore.ts`, set by CityPanel), since StoryPage passes `ourPinId` only to CityPanel.
- The tree draws its 8 agents in one row from 380 px wide (was 430), so it stays one row at 1280.
- Chapter 5's paddings and the phone's size are overridden from `ops/city.css`, scoped to `.s-ch-5`, so story.css is untouched.

## Requests for PACE (StoryPage.tsx, story.css)

- None needed for the floor. Optional: pass `ourPinId={ourPin?.id}` to `<CityGraphic>` as well; it works today through the store.
- Chapter 5's step logic lives in `startFlow` (my `flowStore.ts`) and the server stream; the steps tick as acts arrive. PACE's runner can `await spot({ id: 'c5-routed' })` and so on: the elements exist from the moment chapter 5 mounts, and each turns `.done` when its act lands.

## Checks

`cd web && npm run build && npx tsc --noEmit -p api`; `node scripts/gate/smoke.mjs http://localhost:4304 --jobs 1` on `vite preview`: all 22 lines pass. Screenshots: `out/city/ch5-floor-1440x900.png`, `out/city/ch5-floor-1280x800.png`, `out/city/ch5-floor-390x844.png` (gitignored, in this worktree).
