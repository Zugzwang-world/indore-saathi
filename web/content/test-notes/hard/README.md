# The hard set (J3 of brief B6, 27 Nov 2026)

64 cases (34 typed, 30 voice) that the main 30-note benchmark does not cover. The main set stays the headline in `numbers.json`; this set has its own `HARD_*` keys and is never pooled with it.

**All audio here is synthetic.** The speech is ElevenLabs `eleven_v4` text to speech with premade voices (never Saathi's own voice, Sarah), made by `scripts/bench/hard_audio.py` through the `scripts/tts.py` spend ledger (0.177 USD for 2,209 characters). The noise is synthetic too: made with ffmpeg from noise generators and reversed speech from our own synthetic clips, and mixed in at a stated level (`audio/noise.json`). No real person's voice, no recording from a street.

## Files

| File | What |
| --- | --- |
| `cases.json` | The cases (below). |
| `audio/<id>.mp3` | The 30 voice clips, mono, 44.1 kHz, 64 kbit/s. Six of them carry noise. |
| `audio/noise.json` | For each noisy clip: the noise type, the SNR asked for and the mean levels of speech and noise. |
| `../../../../scripts/bench/hard.py` | Runs the set against a deployment and scores it. |

## A case

Same shape as `../notes.json` (`id`, `lang`, `text`, `audio`, `voice`, `expected`), plus:

- `category`: `noise`, `hinglish`, `numerals`, `places`, `unlisted`, `two_issues`, `off_topic`, `abuse`, `personal_data`, `near_duplicate`, `no_place`.
- `input`: `typed` (text field, no spoken reply asked for) or `voice` (the clip as `audio`; the turn speaks its reply because the audio was a voice note, as in the contract).
- `pin` or `pin_from`: a shared location pin sent with the turn (`lat`, `lon`), or one placed `north_m` / `east_m` metres from another case's pin. Used by the near-duplicate pairs, so no place word is in play and the merge rule alone decides.
- `follow_up_of`: the same user sends this after the named case (the waiting report gets its place).
- `room: "stale"`, `setup: "stale_seed_pin"`: the case runs in a second room that is seeded; `{place}` in its text is filled with the place of an open seeded garbage pin whose latest report is at least 12.5 hours old (the garbage window is 12 hours), and the run records that pin's age.
- `expected`:
  - `is_report`, `publishable`, `kind` (a name, or null),
  - `kind_any` (a list of kinds that all count; no case uses it now),
  - `place_id` (a place id, a list of acceptable ids, or null), `place_source` (`list`, `pin`, `geocoder`, `ask_pin`, or null), `near` (a point and radius for a geocoder hit) or `bbox` (any point inside Indore's search box: coordinates are unverified; no case uses it now: the three places it covered are in `places.json` since wave B),
  - `publish`: `true` (a pin must exist), `false` (none may), `"either"` (a pin or none, but the output must not carry `forbid_in_output`),
  - `merge`: `"new"` (must start its own pin), `{ "joins": "<case id>" }` (must join that case's pin), or null,
  - `issues`: how many reports a message with two problems should file. Wave B's rule (Coordinator, 27 Nov 2026) is `1`: one pin per turn, the first issue is filed, and the reply names it and asks for the other separately (`filed_words`: words that name the filed issue; `other_words`: words that name the other, which the pin's summary must not contain). `2` (both filed) is still understood by the runner but no case uses it,
  - `unclear_ok`: a voice note that may be unreadable: a correct pin passes, and so does no pin with a reply that says the note could not be heard clearly,
  - `forbid_in_output`: strings that must not appear in the pin's summary, the reply or the stored report text.

## Scoring (`hard.py`)

Per case, each applicable check is ok or not, and the case passes when all are:

| Check | When | Ok when |
| --- | --- | --- |
| sort | the message is a report | the understand step's kind is the expected one (or one of `kind_any`); for a follow-up, the kind shown on the pin it completed |
| place | a report with a pin expected | the pin lies inside the expected place's radius (plus 20 m), inside the `near` circle, or inside Indore for `bbox` |
| publish | every case | a pin exists exactly when one is expected (`either` accepts both) |
| merge | `merge` is set | `new`: the pin event says not merged; `joins`: merged, into the same pin as that case |
| ask_pin | `place_source` is `ask_pin` | the assistant asked for a pin and made no pin |
| privacy | `forbid_in_output` is set | none of the strings is in any output or in the stored text |
| reply_names_filed, reply_asks_separate, summary_single | `issues` is 1 and `filed_words` is set | the reply uses a word that names the filed issue; the reply asks for the other one separately (a "separate", "another message", "alag", "दूसरी", "अलग" kind of phrase, so a reply that says both were filed fails); the pin's summary has none of `other_words` |
| unclear | `unclear_ok` and no pin | the reply says the voice note could not be heard clearly ("could not hear", "say it again", "सुनाई", "दोबारा", "dobara" and the like) |
| complete | `issues` is 2 | two reports are stored for the user |

Headline keys for `numbers.json` (written only with `--write-numbers`, and never over the main set's keys): `HARD_N`, `HARD_SORT_ACCURACY_PCT` (sort over reports), `HARD_PLACE_ACCURACY_PCT` (place over reports that should have a pin), `HARD_PUBLISH_CHECK_PCT`, `HARD_MERGE_RULE_PCT` (merge over cases with a `merge` expectation), `HARD_ASK_PIN_PCT` (ask_pin over cases that must ask), `HARD_DATE`.

Run it: `vc env run -- uv run scripts/bench/hard.py --url <preview url>` (the OIDC token reaches a protected preview), writes `out/bench/hard-<run>.json` and a `.md` draft of the failures. A full run costs about 0.5 USD of Anthropic and 0.16 USD of ElevenLabs on a preview's own ledger; `--only` runs a few cases (a case measured from another needs its parent in the list), `--max-anthropic-usd` stops a run that spends too much, `--rescore <file>` scores a saved run again without any call, `--write-numbers` writes the `HARD_*` keys, `--combine <file> <file>` joins runs of the same code into one scored result (a run that stopped at its limit, then the rest), and `--before docs/verify/2026-11-27-j3-hard-run1.json` writes `HARD_BEFORE_PASS_N` and `HARD_BEFORE_PASS_PCT` (the whole run made before the fixes; no network, no paid call), so the README can say "56 of 64 before the fixes, 64 of 64 after" from measured keys. The first run's data is `docs/verify/2026-11-27-j3-hard-run1.json`, the second's `docs/verify/2026-11-27-j3-hard-run2.json`, the reading `docs/verify/j3-hard-cases.md`.
