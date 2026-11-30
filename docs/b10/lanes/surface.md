# B10 SURFACE lane log

Branch `b10-surface`, cut from `origin/b10` at 6d89f5d. Written 30 Nov 2026. Spend: none (fixtures only, no voices, no fal, no API calls).

## Decisions

- **Messaging box wording.** `/how` and chapter 6's stack show "Messaging channels (next)" with "thin adapters on the same core", plus "Not live yet" (`/how`, dashed outline) and "not live yet" (chapter 6, the stack's existing dimmed `off` box). The dashed style on `/how` is inline, because `parts.css` is not my file.
- **Presenter, no `?wa=1`.** The WhatsApp room step and the outbox are not rendered, and their two fetches (`/api/state?key=whatsapp_room`, `/api/wa-outbox`) are not made (checked: 0 requests without the flag, 4 with it). The flag is read once on mount, from the address.
- **Presenter step numbers.** With the room step hidden, the later steps count 2 to 6 instead of 3 to 7, and the text that says "step 3" (the auto crew) follows. With `?wa=1` the numbers are as before.
- **/privacy first line** reads `CHAPTERS[0].line` (the site's own line, one source: `lib/story.ts`), not a second copy of the string. The page says "when a messaging channel is connected" for the anonymous phone-number id, and "on a messaging channel it does not message you unless you wrote to it first". Everything else on the page is unchanged (it still points Meta's app at an honest note).
- **Officials' fixtures.** The two sample reports are channel `chat`; I also changed their `wa-...` user ids to `u-fx...` (`wa-` ids mean live WhatsApp users in `web/server/whatsapp/`; they are not rendered, but a fixture should not carry one). `CHANNEL_NAME.whatsapp` is "Messaging channel".
- **Scorecards.** Each hits cell reads `85 day-90 model  vs  91 best baseline` (the numbers still come from `cards.json` through `lastPoint`; the day is `p.checkpoint`). The skill column is wider on desktop (290 px minimum). On a phone the hits row takes its own line under the agent's name instead of sharing the first line (the labelled pair does not fit beside the name at 390 px). The footnote now says the two numbers are the day-90 model against its best baseline on the same days.
- **Share image is a JPEG, `web/public/og.jpg`** (63 KB). The PNG came to 291 KB, too close to 300; the brief allows `og.png` or `og.jpg`. Tags point at `https://indore-saathi.vercel.app/og.jpg`.
- **Share image script** `scripts/share/make_og.mjs`: an HTML card (tokens read from `design/look.json`: bg, fg, muted, accent, accentInk, accent2, kind colours, Nunito) drawn by Playwright; the pin and the city-map lines are SVG in code. It refuses to write unless Nunito really loaded from Google Fonts (retries four times; one run had silently fallen back to the system font). It finds `playwright-core` in `PW_CORE_DIR`, the kit's cache under `~/.cache/kit/verify`, or `node_modules`; no `/Users/...` paths.
- The "Hack2skill Build 2036" eyebrow on the card names the event, as CLAUDE.md does. No logo, no photo, no AI image.

## Measurements

- Share image: 1200x630 JPEG, 63 KB (PNG first try: 291 KB). Built `dist/index.html` carries 14 `og:` and `twitter:` lines; `dist/og.jpg` is copied. `vercel.json`'s rewrite skips paths with a dot, so `/og.jpg` is served as a file.
- Playwright against `npm run dev` (fixtures), 1440x900 and 390x844, rendered text, `aria-label`, `title` and `alt` searched for "whatsapp": no hit on `/`, `/?chapter=6` (with the stack plate scrolled in), `/map`, `/chat`, `/ops`, `/crew`, `/official`, `/memory`, `/how`, `/explore`, `/presenter`, `/privacy`; `/presenter?wa=1` shows it (both sections), as intended. No sideways scroll on any of them (scrollWidth minus clientWidth was 0).
- The built bundle's only remaining "WhatsApp" strings are the five in `PresenterPage.tsx` behind `?wa=1`.
- `cd web && npx tsc --noEmit -p api && npm run build` passes.
- Screenshots: `/Users/hrishikesh/code/indore-saathi/out/b10/surface/` (before and after scorecards at both sizes, `/how` architecture, chapter 6 stack, presenter, privacy).

## Outside my files

- `web/server/officials/notices.ts` line 108 writes `whatsapp_<result>` keys into the notify step's trace `detail`; `components/Trace.tsx` prints keys as "whatsapp sent: 1". It only appears for a turn that sent a WhatsApp notice (not in the story or the demo room, where no adapter user exists), so I left it. If the lead wants it gone completely: rename the keys to `message_...` in `notices.ts`.
- `web/content/test-notes/hard/cases.json` (case h38, a spam note that says "message me on WhatsApp") is a benchmark input, not imported by any page (`tour.ts` reads `notes.json` only). Not rendered; left alone.
- `web/src/pages/presenter.css` line 74, `web/src/pages/chat.css` line 2, `ChatPage.tsx` line 1, `story/landing/Hook.tsx` line 3: the word appears in comments only.
- `docs/DEMO-DAY.md` (submission pass) probably tells the presenter about the WhatsApp step on `/presenter`; it now needs `?wa=1`.

## Done / Not done

- C1 (my files): done. No rendered "WhatsApp" on `/how`, chapter 6, `/presenter` without `?wa=1`, `/privacy`, `/official`, and the other routes above; `/how` and chapter 6 show "Messaging channels (next)" marked not live; `/presenter?wa=1` shows the room switch and the outbox; `/privacy` loads, opens with the site's line and speaks of "a messaging channel, when one is connected". Checked on `npm run dev` only (fixtures); the branch preview was not walked.
- Chapter 6 scorecards (observation 6): done, both numbers labelled, 1440 and 390, no sideways scroll.
- C9 page half: done (tags in the built `dist/index.html`, image 1200x630, 63 KB). That the image answers on production is the lead's check after the merge: `curl -I https://indore-saathi.vercel.app/og.jpg`.
- Not done: no walk against the branch preview `https://indore-saathi-git-b10-surface-hrizzup.vercel.app` (protected; the clock). `vercel dev` in `index.html` left as is.
