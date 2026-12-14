# B18 lane STAGE: the live path (Reset, the recorded run, the stall line)

Builder: Opus 5.5 xhigh, harness worktree `agent-a0b6c7a288179808e`, built from `docs/briefs/B18-final-polish.md` ("The live path", "Reset", "Recorded run" without the presenter's live check, "The services" glitches). Words from `web/content/story/loop.json`'s `stage` (the lead's, merged from `polish` at 22:47). Port 5702. Frames in `$OUT5/stage/`. No paid call.

## Done

- **Reset (R89, C104).** A small "Reset" button on the rail under the mark (beside it on a phone), always there, and Shift+R (Shift alone; never while typing in a field, the 3D scene or a phone's composer; a held key fires once). In order: turns on their way are cut off (an epoch and an AbortController; anything they still say is dropped, so a late pin or spoken reply never comes back), the run stops, audio stops, the stall line and the spotlight's queue clear, then `resetSandbox(room, true)` lands (at most 4 s: past that the story empties anyway and the chapter's note says the room did not reset, press Reset again), then `forgetProgress()` (chat back to its greeting, steps clear, chapter 4's joins and chapter 5's flows fresh, chapter 6 back to its arrival). The map is not rebuilt (`setup` never goes busy) and its camera does not move; the page stays on the chapter it is on (the chapter's top is held if panels above it change height). The pins poll paints nothing while the reset is on its way and for 2.5 s after (the map's 2 s edge cache). A turn sent while the reset is on its way waits for it. "Start over" in the menu is unchanged.
- **Recorded run (C105).** Shift+F and "Recorded run" in the mark's menu (a tick while it is on; the keys line lists Reset and the recorded run). The story reloads on the same chapter in the same room with `mock=1` added or removed, and starts clean in the new mode (`?fresh=1`, taken at load: this browser's story and chat for the room cleared, the room reset in that mode, the flag dropped from the address). A quiet "Recorded" tag sits in the phone's header while it is on (`forceMock()`, never plain vite's fallback). A recorded run's voice notes play the three cases of `web/content/story/cases.json` in order (bins, dark lane, traffic jam, then round again); the index lives in the fixture room, so Reset starts the order again.
- **Stall line.** A live turn with no pin 12 s after sending shows "Slow connection. Shift+F plays the recorded run." as one quiet line over the phone's composer. It leaves when the pin lands, when the turn answers without a pin (a place's story, a question back), when the next turn starts, and on Reset; an error or the day's cap keeps a line already showing. Never on fixtures. Nothing switches by itself.
- **Glitch: a rail jump from 3 to 6 opened chapter 5's paid brief.** Chapter 5 now counts as arrived only after it holds the screen for 0.7 s. After Reset on chapter 5 the chief's chat waits until he comes back to chapter 5 (or a run brings it): a brief on an empty room would be a paid call about nothing.
- **Glitch found in the audit: chapter 3's spotlight beats dragged the page back.** Three reports queue fifteen hand beats (about 2.6 s each); a beat whose part is off screen scrolls the page to it, so pressing on to chapter 4 bounced back to chapter 3 for half a minute. A beat of a chapter no longer on screen is now dropped, and moving to another chapter by hand ends the one on screen (`47daf50`). Before: the chapter 4 audit's second press found the page on chapter 3; after: five presses, the page stays on chapter 4.
- Commits: `1e4fe4e`, `20d1daa`, `8021a3c` (this file), `47daf50`, `d3cd75b` (this file), `ccef17d` (fixes after the advisor's read: Reset's 4 s bound, the stall clock from the send, no re-arrival after Reset, `loop.json` read through a cast), `09001f4` (merge of `polish` at 23:18), and this file's last commit.

## How it was tested (plain Vite on 5702, Playwright from `scripts/reel/paths.mjs`)

- Fixtures, 1440x900 and 390x844: three voice notes through the chat's audio input (heard as the bins, the dark lane, the traffic jam: three pins, garbage, safety, road, each count 1, each with its reply), Reset (140 ms desktop, 92 ms phone), the same three again: three new pin ids, each count 1, each with its reply; the address and the chapter unchanged; no sideways scroll. Frames: `desk-1-three.png`, `desk-2-reset.png`, `desk-3-again.png`, `phone-1-three.png` to `phone-3-again.png`.
- Live path on stubbed routes (`page.route`, no paid call): the `demo` room with an old thread on the server; Reset with a 500 ms room reset took 602 ms; 4 s later only the greeting shows (the old thread did not come back); the map's canvas is the same node; address and chapter unchanged. A turn held 14 s: no line at 11 s, the line at 12.6 s, gone at 14.1 s when the pin landed (`live-stall.png`). Reset 0.8 s into a held turn: its pin and reply never appear.
- Shift+F there and back on chapter 3 and from chapter 5: the address keeps room and chapter, `mock=1` toggles, the tag follows, the chat and his reports start empty, the page lands on the same chapter. Typing "FR" with Shift in the composer types the letters and switches nothing. `menu-recorded-on.png`, `toggle-live.png`.
- Chapter 6: three presses into the loop, Reset: the loop back at its arrival (`data-step=0`), the page still on chapter 6; a second Reset the same (`ch6-stepped.png`, `ch6-after-reset.png`). Reset twice within 150 ms: one reset at a time.
- Rail jump 3 to 6 on fixtures: chapter 5's chief chat stays empty; on chapter 5 itself it opens.
- Phone rail at 390 and 360: mark, Reset, the six stops, "N of 6"; no sideways scroll (`phone-rail.png`, `phone360-rail.png`).
- The whole story, then Reset at its end (his real path), on a production build: three notes, chapter 4's presses, chapter 5, chapter 6, Shift+R: his reports 0, chapter 6's top unchanged (0 px), the loop at its arrival, the rail on chapter 6; then the same three again from chapter 3: three new pins, each count 1. Passes in Chromium and in WebKit (`full-chromium-reset-on-6.png`, `full-webkit-reset-on-6.png`). The same with Reset on chapter 4: chapter 4's top unchanged, his reports 0, three new pins after.
- Every commit: `npm run build` and `npx tsc --noEmit -p api` pass. The free smoke (`scripts/gate/smoke.mjs --only /,/chat`) passes at 1440x900 and 390x844 on a production build (`vite preview` on 5702); the fixture walk and the stubbed live walk pass on that build too.

## The audit of chapters 1, 2 and 4 (C97), on fixtures at 1440x900

None of these steps live in STAGE's files, so nothing was changed there; for the lead:

- **Chapter 1** (`landing/Problem.tsx`, LAND's): by design (B12 R24) its four parts play once by themselves when the chapter is on screen, until the first press; after that each press plays one part, 6.5 to 8.5 s long with several motions inside (longer than rule 1's 4 s). To make it press-only: `useState(true)` for `auto` becomes `useState(false)` (one line).
- **Chapter 2** (`scene/GameSlider.tsx`): one slide per press. Passes.
- **Chapter 4** (`sees/`): one category per press, its neighbours joining one by one. The joins of one category run past 4 s: the second press landed the last neighbour (9 to 10) instead of opening the next category, so the presenter needs two presses per category when he waits about 4 s. The fix sits in `sees/` (the join's pacing, or a press on a tail opening the next tab).
- Frames: `audit-ch4-press1.png` to `audit-ch4-press5.png`.

## Not done, or for the lead

- **Check live on the `polish` preview:** in `demo` and a `t-*` room, three voice reports, Reset, the same three again, each a new pin with its own AI reply, the chapter unchanged, under 2 s; Shift+F there and back; the stall line (hold `/api/turn`).
- **After switching back to live, the live room is reset** by the reload (`fresh=1`), so his pins from before the recorded run go too. If that reset fails, press Reset once.
- **Ghost pin.** A live Reset pressed while a turn is on its way aborts the browser's side, but the server may still store that pin after the room's reset; it then shows on the map after 2.5 s and a repeated query joins it. Press Reset only after a reply has landed (or press it twice).
- **In `demo`, Reset clears the whole room** (`seed=none`), not only his pins: in the story's bare room his pins are the only pins, as the brief says.
- **On a phone the chat sheet covers the rail** while it is open (as before), so Reset is reached by closing the sheet or by Shift+R.
- **Not fixed (not my files):** chapter 3's pin can show a dark photo until the photo loads (`citizen/LiveMap.tsx`, `citizen/pins.ts`); the rail's highlight staying on chapter 6 after ← did not reproduce at 1440x900 in Chromium (← from chapter 6's arrival lands on chapter 5 and the rail follows).
- `loop.json` is now in the story's first download through `lib/tour.ts` (Vite does not tree-shake a JSON over 10 kB): about 14 kB raw. Fine for the demo; a small file of its own would avoid it.

- **Shift+F reloads the page**: it rescues a slow AI call, not a dead network.
- **Switching to the recorded run mid-demo starts blank**: his live reports leave the screen and the first recorded note is the bins again.
- `loop.json`'s `stage` is read by `lib/tour.ts` (through a cast, with the same words as fallbacks), not through `say()`.

## Calls [D]

- [D] Reset's order: the room's reset lands first, then the chat empties (an empty chat takes the server's whole thread on its first poll, so emptying it first could bring the old conversation back).
- [D] Reset cuts off turns on their way and drops their late events.
- [D] Switching the recorded run on or off starts this browser's story clean in the new mode and resets the room in it (mixing live pins with fixture pins broke the "pin gone" check, which wipes the story about 25 s later).
- [D] The stall line sits inside the phone, over the composer (the lane owns only `ChatPage.tsx` and `chat.css` for it, and on a phone the chat is a full-screen sheet).
- [D] The "Recorded" tag sits in the chat's header, beside "Saathi".
- [D] Chapter 5 counts as arrived after 0.7 s on screen (the rail-jump glitch); after Reset on chapter 5 it is not re-arrived until he comes back.
- [D] Reset waits at most 4 s for the room's reset; the stall clock starts at the send, before any wait for a reset.
- [D] On a phone narrower than 460 px the rail drops the chapter's name beside Reset ("3 of 6" stays).
- [D] A hand beat of a chapter no longer on screen is dropped; moving to another chapter by hand ends the spotlight of the one he left (runs keep theirs).

## After the lead's live walk (23:46 to 23:55)

- **The last exchange came back after Reset** (live only). Cause: a turn still finishing when Reset is pressed (its reply shown, its voice and writes not yet done) appends its exchange to the server's thread after the room's reset, and the fresh chat's first poll took the whole thread. Fix (`d6ab904`): a chat emptied by Reset, Start over or a recorded-run switch never takes the server's thread back (officials' notices still arrive). With that, Reset clears the screen at once; the button stays busy until the room's reset lands (at most 4 s); a turn sent meanwhile waits for it; `/api/reset` is warmed with chapter 3 (a GET answers 405); chapter 6's forecast reloads once the room is reset. Stub test: a thread that holds a late exchange after the reset stays out of the chat.
- **Reset took 3.6 s live**: the time is the room's reset call (`/api/reset`, the function and the store's delete), not the client. The screen no longer waits for it.
- **Shift+F a second time did not go back (gate U's walk)**: by hand on the live-path preview, Shift+F went there and back three times in a row. Made sturdier anyway (`fc35e7d`): the shortcuts listen in the capture phase and answer whatever else handled the key; after a switch the page lands on its chapter again at 1.5 s and 3.5 s unless he has moved it.
- **The note that never pinned**: the chat ignores a new turn until the previous one's stream ends (its `done`, which comes after the reply's voice is made, a few seconds after the typing dots go). The file input drops an upload silently in that window; the mic button is disabled in it, so a presenter who presses and speaks then records nothing. After `done` he can speak over a reply still playing (it is cut short). Not changed tonight.
- On the live-path preview's current build (mock=1): chapter 6 three presses then Shift+R back at the arrival on chapter 6 (pass); a rail jump 3 to 6 posts nothing to `/api/ops` and opens no chief chat (pass); Shift+F there and back three times (pass); the smoke, 11 routes at both sizes (pass).

## Live walk on the live-path preview after the fixes (23:56 to 23:58, real AI, 8 turns)

The preview served the new JS (checked: the tour chunk holds `chatreset`); `/api/health` ok, store ok, not capped. 1440x900, chapter 3, waiting for the mic button between notes.

- `demo` (one note, Reset, one note): chat only the greeting after Reset (pass); the map no old pin (pass: 53 pins before, the room's seeded background with his, 0 after: `seed=none` empties the whole room); the new note a new pin, count 1, with its own reply (pass); chapter unchanged (pass). Chat cleared 72 ms after the press; button busy 306 ms.
- A `t-*` room (three notes, Reset, the same three): chat only the greeting (pass); the map no old pin (pass); three new pins, each count 1, each with its own AI reply (pass); chapter unchanged (pass). Chat cleared at 72 ms; button busy 696 ms.
- The first live note took 18.6 to 18.8 s to its pin in both rooms (a cold function); the others 3.1 to 7.8 s. Over 12 s the stall line shows on that first note.
- Frames: `live-demo-1.png`, `live-demo-2-reset.png`, `live-demo-3-again.png`, `live-troom-1.png`, `live-troom-2-reset.png`, `live-troom-3-again.png` in `$OUT5/stage/`.
