# B10 lane API: log

Built from `docs/briefs/B10-core-freeze.md` (section "API: three fixes behind the pages") and the lead's 19:2x note (hand back by 20:30; the filler and warm-ups first, then the hint, then the adapter). Branch `b10-api`, cut from `origin/b10` at 6d89f5d.

## Decisions

1. **The filler comes from the server, as an ordinary `audio` event** (`message_id: 'filler'`, `OPS_FILLER_ID` in the B10 block of `web/shared/types.ts`, a static URL `/audio/fillers/chief-<lang>.mp3`), emitted by `runChief` right after the spend ledger loads and before any paid call. Why: only the server knows the ElevenLabs cap, and the story's existing handler (`StoryPage.tsx`, PHONE's file: `stopAll(); enqueue(url)`) and City Ops' own chat (`gotAudio`, which honours its speaker switch) play it with no change on their side. No filler when `voice` is off or the ElevenLabs ledger is at its cap.
2. **Filler words, neutral and never "approved":** "One moment, checking that now." / "जी, एक पल। हम देख रहे हैं।" / "Ji, ek pal. Hum dekh rahe hain." (plural "we", as the citizen fillers). Voice Sarah `EXAVITQu4vr4xnSDxMaL`, `eleven_v4_turbo`, `mp3_44100_64` (the chief's voice and model in `web/content/voice.json`), made once through the shared TTS ledger (`scripts/tts.py`, `KIT_REPO` = the main checkout so the shared ledger counts it). Labelled synthetic in `web/public/audio/fillers/chief.json`. The chat's existing fillers and `web/content/fillers.json` are untouched.
3. **The filler's language:** a typed line's own language (`officialLang`, as the reply), else the page's `lang`. "Approve, but send 3" gets the English one.
4. **Warm-ups:** `GET /api/ops/turn` and `GET /api/ops/flow` read the spend cache and answer `{ ok, warm_ms }`, as `/api/turn` and `/api/guide` do (no paid call, no write). `warmOps()` in `web/src/lib/ops.ts` calls both and pre-fetches the English filler, at most once a minute, never on `?mock=1`. **PHONE calls `warmOps()`** (from `opsLib()`) when chapter 5 nears; the lead hands that over.
5. **The chief's first word sooner, without touching the prompts:** the chief's reply is voiced as two clips in parallel, the first sentence alone and the rest (`spokenParts`, `web/server/ops/voice.ts`; one clip when either part is short). The first goes out as soon as its voice is ready; the second as `message_id: '<reply id>#2'`. Streaming the chief's final round was not done: it is a short round (0.9 to 1.4 s) behind a code number check that needs the whole answer, so the gain did not justify the risk.
6. **The second clip waits in `opsTurn`** (`web/src/lib/ops.ts`) until the first has about finished (its length from the MP3's size at 64 kbps, plus 350 ms), because the story's handler stops anything playing on each `audio` event. No change to `StoryPage.tsx` or `lib/audio.ts`.
7. **The hint (`lang_hint`)** is read in `web/api/turn.ts` (only `hi`, `en`, `hinglish`; anything else ignored) and applied in `web/server/assistant/turn.ts` in code, after understand: on an audio turn with hint `hi` or `hinglish`, a turn classed Hindi or Hinglish becomes the hinted one (also for the reply written early from the understand stream). English is never changed and `en` changes nothing; typed turns and turns without a hint behave as before. The report keeps `lang_hint` whenever the turn carried one. Prompts untouched.
8. **A written-ahead reply variant is used on a hinted turn only in the settled script** (no Devanagari for Hinglish, Devanagari for Hindi); otherwise the fresh reply is written in the settled language. Untouched when there is no hint.
9. **C1:** the notify step's trace detail keys are `messaging_sent`, `messaging_dry_run`, … instead of `whatsapp_*` (`web/server/officials/notices.ts`). Nothing in `web/src` read them.
10. **Greeting rule:** `isPlainGreeting` (`web/server/whatsapp/config.ts`): a text that is only a greeting or thanks, in English, Hindi or Hinglish, with emoji or punctuation, at most 40 characters ("hi", "namaste ji", "thank you 🙏", "नमस्ते"). It gets no quick line, only the core's reply. Every other text, voice notes, locations and captioned photos keep the quick line.
11. **Delivery status:** each sent message's `wamid` is kept on its outbox entry (dry-run ids made unique). A status webhook is logged (`[wa] status <status> <wamid>`, a failure with `error <code> <title>`; never the recipient), and `markDelivery` (`web/server/whatsapp/db.ts`) finds the entry by `value->>wamid` and records `status`, `status_at` (never moving back: sent < delivered < read; failed wins). A failed status also sets `ok: false` and `error: "131031 Business Account locked (status failed)"`, so the presenter's existing outbox list (behind `?wa=1`) shows it with no UI change. Shape in `WaDelivery` (B10 block). Meta's status payload (`statuses[].id`, `status`, `errors[].code`, `errors[].title`) is as seen live on 30 Nov (DECISIONS 202); not re-checked on the web this run.
13. **The filler starts at the tap when the voice is known to be available.** A browser on `/ops` heard the server-sent filler 1.43 s after Enter (inside 1.5 s, but close), so: `GET /api/ops/turn` also answers `voice` (a voice id and ElevenLabs not at its cap, read from the spend cache), `warmOps()` keeps that for 10 minutes, and `opsTurn` then hands the caller the filler event itself, at once, and drops the server's copy. Without a fresh warm-up the server's event plays as before, so the cap rule holds either way. City Ops' chat (`OpsChat`, mine) calls `warmOps()` on mount, and the story's chapter 5 panel (`CityPanel`) mounts it, so the story is covered with no change to `StoryPage.tsx`.
12. **The adapter's self-tests ran locally, not on the preview:** the Preview environment holds `WHATSAPP_TOKEN`, so the preview is live, not dry-run, and its `?test=` hooks refuse. The server code was compiled with `tsc` to the scratchpad and run with the store's env and `WHATSAPP_DRY_RUN=1` forced, in room `bench-wa-b10`. Nothing went to Meta.

## Measurements

**The spoken approve (C5).** Measured with a stream timer from this Mac (Node `fetch`, the OIDC header route), the clock starting at the request, as a tap does. The proxy line is DEMO O2's "Approve the plan, but make it 5 sweepers" with `voice=1`, `lang=en`, in a fresh `t-` room after `/api/ops/open` (the story's own "Approve, but send 3" needs a verified citizen pin from chapter 4; it is the same chief path: edit, approve, dispatch, then a short answer). Server times are the events' own `ms` (since the request reached the function). Script: `approve-time.mjs` in the scratchpad.

| Run | First sound | The chief's first word (client / server) | Audio | Where the time went (server) |
| --- | --- | --- | --- | --- |
| Before, `b10`, first call (cold) | 11.3 s (the chief) | 11.25 s / 6.34 s | 9.8 s, one 77 KB clip | headers 4.6 s (cold start); chief round 1 2.80 s (tools edit, approve, dispatch); tools 0.9 s; round 2 1.43 s; voice 1.03 s |
| Before, `b10`, second call | 13.9 s | 13.89 s / 5.76 s | 10.8 s, one 84 KB clip | headers 7.1 s (no warm-up; the network was poor); round 1 2.92 s; tools 0.7 s; round 2 0.94 s; voice 1.08 s; the clip's line arrived 1.0 s after the voice step |
| Before, `b10`, warmed by a GET first | 10.0 s | 10.04 s / 5.83 s | 12.0 s, one 94 KB clip | round 1 2.45 s; tools 0.55 s; round 2 1.34 s; voice 1.20 s; **the 125 KB base64 line took 3.0 s to arrive** after the voice step |
| **After, `b10-api`, warmed (`GET /api/ops/turn` 200)** | **0.43 s** (the filler; server 9 ms) | **5.66 s / 5.15 s** | 3.5 s first sentence (27 KB), then 8.1 s (63 KB) | round 1 2.48 s; tools 0.6 s; round 2 1.48 s; first-sentence voice 0.52 s (45 chars; the rest 0.89 s in parallel); first clip arrived 0.1 s after its voice step |
| **After, second sample** | **0.55 s** (server 15 ms) | **7.44 s / 6.89 s** | 2.9 s, then 11.1 s | round 1 2.93 s; tools 0.9 s; round 2 2.20 s (Claude's variance); first-sentence voice 0.73 s (the whole would be 1.37 s) |

- **Where the time goes:** the chief's two Claude rounds and the three tool calls are 4 to 6 s of it (unchanged, prompts and models untouched); the voice was 1.0 to 1.2 s for the whole reply and is now 0.5 to 0.7 s for the first sentence; the download of the one big data-URL line was 0.5 to 3 s on this connection and is now about 0.1 s for the first clip; a cold function added 4 to 7 s, which the warm-up GETs now remove before the tap.
- **First sound:** 0.43 to 0.55 s from the request to the filler event. The browser then plays a static 18 KB MP3, which `opsTurn` fetches beside the turn and `warmOps()` pre-fetches; a cold fetch of it took 0.6 to 1.5 s from this Mac, so the pre-fetch matters.
- **In a real browser** (headless Chromium through Playwright on `/ops?room=t-…` of the `b10-api` preview, 1440x900, the same typed line with the speaker on; `HTMLMediaElement.play` and `playing`/`ended` timed from the Enter key; script `ops-play.mjs`): with the server-sent filler (commit 92d86bc) the filler was playing at **1.43 s** and the chief at 8.59 s, his second clip starting 0.25 s after the first ended; with the tap-time filler (commit 7f442df, Decision 13) the filler was playing at **0.15 s**, the chief at **5.99 s**, and the second clip again 0.25 s after the first (no cut, no overlap). No "WhatsApp" in the page text.
- **The chief's first word:** 10.0 s warmed before, 5.7 and 7.4 s after (server 5.8 s → 5.2 and 6.9 s; the after spread is Claude's own round-2 time). The observation's 9.3 to 9.8 s from the story includes the cold start the warm-up now removes.
- **O2 still passes** in every run above: 5 sweepers "edited by the official" (counted 4), the plan approved, Sanitation, Women safety and Traffic each acknowledge, "Tasks dispatched: 3".
- Filler files on the preview: `chief-en.mp3` 18,433 bytes (about 2.3 s), `chief-hi.mp3` 24,284, `chief-hinglish.mp3` 23,030, all 200 `audio/mpeg`.

**The hint (C4, server half), on the `b10-api` preview** (`hint-check.mjs`: a voice turn, then `POST /api/ops/flow` sanitation, then the reporter's thread):

| Turn | Heard (Scribe) | Stored `lang` | Saathi's reply | "Fixed" in the thread |
| --- | --- | --- | --- | --- |
| `out/tts/story-hinglish.mp3` (the story's Hinglish line, spoken), `lang_hint=hinglish` | "राजवाड़ा के पास खाने के थैलों के पास dustbin भर गए हैं।" (classed `hi`) | `hinglish` | Latin: "Rajwada ke paas dustbin bhar jaane ki shikayat map par daal di gayi hai, aapka shukriya." | Latin: "Aapki report Safai vibhag ko saunp di gayi hai." then "Fixed: problem theek kar di gayi hai, photo check se pakka hua." |
| `n09.mp3` (Hindi, Rajwada garbage), `lang_hint=hi` | Devanagari | `hi` | Devanagari | Devanagari: "Fixed: समस्या ठीक कर दी गई है: फ़ोटो जाँच से पुष्टि हुई" |
| The Hinglish line again, **no hint** | mixed script | `hi` (as today) | Devanagari (as today) | (flow not run) |

**The adapter (C6), dry-run, room `bench-wa-b10`** (local run of `adapterSelfTest`; nothing sent to Meta):
- `greeting`: pass. "hi" → one message out, the core's reply alone ("Hello, I'm Saathi, so feel free to report any problem in Indore by voice or text."), no quick line.
- `report`: pass. "Rajwada ke paas kachra pada hai, dustbin bhar gaye hain" → the quick line first, then "Shukriya, Rajwada ke paas kachre ki yeh shikayat ab shehar ke live map par darj ho gayi hai."; pin made.
- `status`: pass. A dry-run text, then Meta's failed status for its wamid → log line `[wa] status failed wamid.dry-run-…: error 131031 Business Account locked`; its outbox entry reads `ok: false`, `status: failed`, `error_code: 131031`, `error_title: "Business Account locked"`, `error: "131031 Business Account locked (status failed)"`.

**Build:** `cd web && npx tsc --noEmit -p api && npx tsc --noEmit -p . && npm run build` passes.

## Outside my files

- None edited. **For PHONE (via the lead), optional:** `(await opsLib()).warmOps()` when chapter 5 comes into view, a little earlier than the City panel's own call (Decision 13). No other change is needed in `StoryPage.tsx`: the filler and the two clips play through its existing `audio` handler.

## Done / Not done

- **C5, done:** on the stream a sound 0.43 to 0.55 s after the request (server-sent filler), and in a browser on `/ops` 0.15 s after the tap (tap-time filler); the chief's first word 5.7 to 7.4 s against 10.0 s before (warmed), times above; O2 passes. **Not walked in a browser on the story's own chapter 5 tap** (that needs the chapter 4 verified pin); it uses the same `opsTurn` and the City panel's `OpsChat` warms it, and the verifier's walk is the check.
- **Warm-ups, done:** `GET /api/ops/turn` and `GET /api/ops/flow` answer `{ ok: true, warm_ms }` (87 to 103 ms on the preview).
- **C4 server half, done:** hinted Hinglish stores Hinglish and the Sanitation flow's "Fixed" is Latin; hinted Hindi stays Devanagari; no hint unchanged (table above). The page half (PHONE sending `lang_hint`) is not mine.
- **C6, done in dry-run** (locally; the preview is live, not dry-run, so its `?test=greeting|report|status` hooks answer 403 there by design).
- **C1 for my files, done:** `messaging_*` trace keys; no "WhatsApp" in `web/src/components/ops/`, `web/src/components/story/ops/`, `CityPanel.tsx`, `web/src/lib/ops.ts`.
- **G1 and F7's approve:** not re-walked. G1's path (no hint) is unchanged in code and the no-hint voice turn above behaves as before; F7's approve on `/official` is untouched code.
- **Not done:** streaming the chief's final Claude round (Decision 5).

## Spend

- TTS ledger (`out/spend/elevenlabs.jsonl`): the three fillers, 0.0069 USD (0.8448 → 0.8518 of 3 USD).
- Preview ledger (shared with the other lanes; `/api/health` read 8.64 of 14.13 USD Anthropic and 3.05 of 4.91 ElevenLabs at 19:45): my calls were 5 spoken approves, 6 `/api/ops/open`, 3 voice turns, 2 sanitation flows (with their photo checks) and 2 local adapter turns; estimated about 0.8 USD Anthropic and 0.1 USD ElevenLabs, inside the 1.5 and 0.6 shares. fal: none.
