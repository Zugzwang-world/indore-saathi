# B9 DATA lane log

Branch `b9-data`, from `story`. Written 30 Nov 2026 by the DATA lane (builder-fast). Sections: Decisions, Spec changes, Outside my folders, Done / Not done, Spend.

## Decisions

1. **The dark lane uses the existing place `rajwada`, not a new one.** MODEL-SPEC.md fixes the model to the 56 places in `places.json`; a 57th would be unknown to the exported bundle. Rajwada's point (22.71802, 75.85476) is about 95 m from the stalls' pin (the stalls sit east, in front of the palace), so the two pins stay apart on the map. The resolver's text "lane behind Rajwada" contains the whole-word alias `rajwada` (no other place's alias matches), so it resolves to `rajwada`.
2. **Flow places** (all in places.json): sanitation `rajwada-stalls`, sanitation_2 `bcc-food-court`, women_safety `rajwada`, traffic `vijay-nagar-square`, emergency `bhawarkua-square`, roads `ab-road`, water `choithram-mandi`, event_ops `holkar-stadium`. The stories are simulated and labelled so; only the places are real.
3. **`by_flow` stores `rejected` and `verified` for every flow with photos, and `before` only for sanitation** (the visitor's bins photo). The display pair is `before` (else `rejected`) and `after` (= `verified`), the same pictures, so no image is stored twice (storing all four roles would have doubled the file to 1.97 MB; it is 1.49 MB).
4. **Flow sample photos are 640 px, quality 70** (21 to 52 KB each); the two Sanitation pairs are re-encoded the same way from the existing JPEGs. All ten `rejected`/`verified` photos were run through the live photo check's own prompt (Sonnet 5.5, medium effort) before use: every rejected one came back `not_fixed`, every verified one `fixed`.

5. **The fact sheet leaves out the palace's daily opening hours and today's entry fee, and says so in "When is it open?".** No official page gives them (MP Tourism's two Rajwada pages and the Indore district page, read 30 Nov 2026, state neither; IMC's tourism page has none), and the travel sites disagree with each other (10 to 17 or 11 to 19 hours, closed Monday or Sunday, Rs 10 to 30 for Indians, Rs 100 to 400 for foreigners). The answer gives only what a dated report confirms: reopened to the public on 1 March 2023, Rs 20 for Indians and Rs 400 for foreigners as reported in March 2023 (labelled "not confirmed today"), the evening sound and light show, Sarafa's stalls after 8 PM; the OpenStreetMap tag (`Mo-Sa 11:00-19:00; PH closed`) was not used because it is community data and conflicts with the sites above.
6. **1747, not 1749.** One MP Tourism page says the palace was built in 1749; MP Tourism's own Rajwada page and Wikipedia say it was begun in 1747. The sheet uses 1747 (two sources) and says so in the fact's source.
7. **Wikipedia is cited only where an official page is silent** (the 1811 to 1833 rebuilding, the 2017 to 2023 renovation, Sarafa's 8 PM rule), and each such fact says "Wikipedia" in its source. Sarafa's distance from Rajwada is left out: MP Tourism says "just behind", Wikipedia says 2 km, and the OSM points in places.json put it about 300 m west.
8. **The dark-lane notes use three female premade voices on eleven_v4** (Bella for English, Jessica for Hinglish, Lily for Hindi), different from the bins reporter's Watch voices and from Saathi's own (Sarah), so the second report sounds like a second citizen. A Hindi note is added to the asked-for English and Hinglish ones (about 0.01 USD) in case a Hindi visitor's walk needs it; its text carries the Hindi signal words too.
9. **The owner's offer files are overwritten under the same names**, not renamed: Vercel serves static files with revalidation, so a new deploy delivers the new audio, and no file that mentions points is left behind. `make_story_audio.py` now also makes the dark-lane notes (`--force --only <stems>` re-makes any).
10. **The slider and hook copy are short on purpose** (slider: title at most 8 words and line at most 14, checked; captions carry no numbers, which would have to come from numbers.json). The hook's portal and bot are generic, in our own words; the bot's last line ("Your complaint has been noted") is invented for the redrawing.
11. **Tonight's events are three invented, simulated lines** (the stall's jalebi offer, a folk-music evening, a heritage walk), each `simulated: true`; no real event is claimed for tonight.

## Spec changes

- **`FlowFixture.crew_lines[]` gains two optional fields in the JSON** (additive; the lead may add them to `web/shared/types.ts`, and OPS can follow the fallback rule in brackets if it does not):
  - `agent?: AgentId`: whose crew speaks, for a joint flow. Only Women safety uses it: its Streetlights lines (the lamp) carry `"agent": "streetlights"`; the others are the flow's own `agent`. (Fallback: in a flow with `with`, the lines before `visit` that carry a photo or fix the lamp are the `with` agent's, and `visit` is always the primary agent's patrol.)
  - `photo?: 'rejected' | 'verified'`: which sample photo a `done` line sends. Sanitation sends `rejected` first (the check does not accept it), then `verified`. Every other photo flow sends `verified` once. (Fallback: the n-th `done` sends the n-th of [rejected, verified] when `photos.rejected` is used in that flow, else `verified`.)
- `close: 'ack'` flows (Traffic, Event operations) end with a `done` line that carries **no photo**; the close note is the marshal's or steward's acknowledgement. `close: 'tracked'` (Emergency) has no `done` line at all.
- `crew-samples.json` gains `by_flow` and `_note_by_flow` (see decision 3); the existing keys are untouched.

## Outside my folders

None.

## Done / Not done

All seven pieces are pushed to `origin b9-data`; `uv run scripts/seed/check_b9.py` and `uv run scripts/seed/check.py` both pass, and `cd web && npx tsc --noEmit -p api && npm run build` pass.

1. **Flow fixtures for every agent: done.** `web/content/flows.json` (eight `FlowFixture`s: four full, four short), `web/public/samples/flows/*.jpg` (six sample photos), `web/content/crew-samples.json` `by_flow`, `web/public/samples/README.md`, `scripts/seed/flow_samples.py`. All five photo flows' rejected and verified photos were confirmed with the live photo check's prompt.
2. **The Rajwada fact sheet and the guide: done.** `web/content/story/guide.json`: 21 facts (each with source, URL and the date read, 30 Nov 2026), the five tappable questions with grounded answers in English and Hindi (every number in an answer is checked against its cited facts by `check_b9.py`), three simulated events for tonight. Opening hours and today's fee are left out and the answer says so (decision 5).
3. **The dark-lane report: done.** `web/content/story/darklane.json` (the report, three notes: English, Hinglish, Hindi), `web/public/audio/story/dark-en.mp3`, `dark-hinglish.mp3`, `dark-hi.mp3` (Bella, Jessica, Lily; each transcribed back with Scribe and matched). The English and Hinglish lines carry the signal words for Women safety and dark spot (`agents.json` `signal_words`), so code routing alone gives Women safety first and Streetlights second.
4. **The owner's offer line: done.** `owner-offer.mp3` and `owner-offer-en.mp3` re-recorded in Brian's voice without points and overwritten in place (so the old files are gone); `stall.json`'s two offer lines have their `audio` back.
5. **The slider's copy: done.** `web/content/story/slider.json`, four items.
6. **The hook's text: done.** `web/content/story/hook.json`: the generic portal (title, nav, four blocks), the helpline bot's menu flow (ten steps), the founder's bold line, five captions, plus an additive `labels` object for the two honesty labels. No city name, logo or copied text (`check_b9.py` rejects "IMC", "Indore Municipal" and "311").
7. **No points or coins: done.** The brief's grep over `web/content` and `web/public` finds nothing but one base64 coincidence inside `crew-samples.json`; the audio that spoke of points is replaced. `check_b9.py` keeps scanning for it.

**Not done / limits**

- The palace's daily opening hours and today's entry fee are unconfirmed, so they are not in the fact sheet (decision 5).
- The guide's Hindi answers were written by the lane, not by a native reviewer.
- The Hinglish voice note is spoken by a premade voice on eleven_v4; Scribe heard the right words, but accent and pace were not judged by ear.
- The two new optional fields on `crew_lines` (`agent`, `photo`) are not in `web/shared/types.ts`.

## Spend

- **fal:** 18 calls, 0.324 USD on the ledger (13.256 to 13.580 of the cap 24; my share was 3.5, the stop 16.8).
- **ElevenLabs (TTS ledger, `KIT_ELEVENLABS_CAP_USD=5.77`):** 0.027 USD for five files (340 characters; ledger 0.8000 to 0.8272; my share was 2). The Scribe read-backs cost cents off the ledger.
- **Anthropic:** under 0.1 USD (twelve photo checks run by hand, about 1,300 input tokens each, outside the preview ledger).
- **Web reading:** about 25 page fetches and 6 searches (no paid API).
