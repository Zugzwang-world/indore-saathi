# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 8 Dec 2026, about 13:05 IST. **Finals mode: Indore Saathi is in the top 10.** On 14 Dec the founder presents in person: 7 minutes, then 3 minutes of judges' questions and 2 of feedback. Until then only flow, look, words, infographics and the presentation change; the refinements come as one brief from the thinking partner (DECISIONS 242).

## Where it stands

- **Live:** https://indore-saathi.vercel.app serves B11's final build plus one change: the voice runs through fal (main e744bb5, tag `finals-baseline`; B11's tags `final` and `final-rc` stay). Smoke 22 of 22 on 8 Dec.
- **B11's outcome** (docs/final/LOG.md, DECISIONS 235 to 241): the six-chapter story with `spot()` (each step of chapters 3 to 5 lit and captioned), the narrator Monika, chapter 5 on one screen, chapter 6 in plain words as one story, the report's journey, the one-statement closing. Gate R passed at 1440x900 and 390x844. Not built, for this layer: R2 (the real IMC site scene), R9 (chapter 4 hands-on), the rest of R12. Known: `/how` and `/privacy` still say "channel"; chapter 6's story pill stays on screen after scrolling away on a phone; one chapter 4 beat lights an element off screen; the video's "how it is built" and closing shots show older plates.
- **What was submitted:** the form carries the founder's upload of the final video (https://www.youtube.com/watch?v=VcGtyrTB0cI, 2:29, plays logged out), the final deck, the public repo and the live link. The folder is ~/Desktop/indore-saathi-submission.
- **The AI and the voice work.** A typed report is understood and answered by the AI. The ElevenLabs account has 0 credits, so the voice now runs through fal (DECISIONS 246): Saathi's own voice on Eleven v4 Turbo, and transcription on Scribe v2 (fal has no Scribe v3). Spoken replies take about 4 s to make, so first audio lands at about 7 to 8 s, slower than the benchmark's 4.1 s. fal holds 20.59 USD in credits. Production's ledger: Anthropic 10.20 of 30 USD, ElevenLabs (now billed through fal) 3.38 of 10 USD; the founder keeps the 10 USD voice cap.
- **Fallback site for 14 Dec:** https://indore-saathi-3d70w4qq5-hrizzup.vercel.app (tag `finals-baseline`, e744bb5, voice through fal). It is behind Vercel's login: open it in a browser signed in to Vercel, or roll production back to it.
- **Finals roster:** every role on Opus 5.5 at xhigh, max only for the reviewer's last read before production, set per dispatch (CLAUDE.md, DECISIONS 245).
- **Claude plan (Ultra):** the weekly limit (all models) is 29% used and resets 11 Dec 2026, 21:30 IST; usage credits are off.

## Next

- The thinking partner's finals brief (flow, look, words, infographics, the presentation).
- If the voice must be faster on stage: ElevenLabs credits back, then unset `SAATHI_ELEVEN_VIA` (one setting, no code).

## Founder asks

- Sign in to the Claude Console (platform.claude.com) in Chrome, so the Anthropic credit balance can be read.
- claude.ai Settings > Usage: Claude in Chrome is not allowed to open claude.ai's Settings pages, so whether a limit reset is offered and whether a billing notice is open are unread; a glance there settles it.

## Blockers

- None.
