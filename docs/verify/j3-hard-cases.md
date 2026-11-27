# J3, wave A: the hard set and its first run (27 Nov 2026)

Built from `docs/briefs/B6-polish-round.md`, job J3 (Data lane). Wave B (the API lane) fixes what is listed here and runs the set again.

- **Code under test:** main at `6399ac8` (the assistant as it was when B6 started), on the Vercel preview of branch `data-j3-hard` (commit `91a8c02`), `https://indore-saathi-4xh41sppu-hrizzup.vercel.app`. The preview keeps its own spend ledger, so production's cap was not touched.
- **Run:** 12:08 IST, 310 s, rooms `bench-hard-1127-1208` (bare) and `bench-hard-1127-1208s` (seeded, for the one case that needs an old pin). A fresh anonymous user per case; the follow-up reuses its parent's.
- **Raw data:** `docs/verify/2026-11-27-j3-hard-run1.json` (every case: what was sent, what the transcript said, every step, every output). The set: `web/content/test-notes/hard/` (its README says how a case is written and scored). Runner: `scripts/bench/hard.py`; audio: `scripts/bench/hard_audio.py`.
- **Spend:** Anthropic 0.539 USD on the preview's ledger (a 4-case pilot 0.029, the run 0.498, and a 2-case smoke test of the runner after a refactor 0.012; the brief's limit was 0.6). ElevenLabs on the preview's ledger 0.167 USD (a voice note always gets a spoken reply by contract, so the 30 voice cases cost the reply voice; the typed ones asked for none). The 30 clips cost 0.177 USD through the TTS ledger (limit 0.40).
- `numbers.json` was not touched in wave A (no `--write-numbers`). **Run 2, after the fixes, is the last section of this file (64 of 64); the `HARD_*` keys of `numbers.json` carry run 2.**

## Score

**56 of 64 cases pass (88 percent).** 30 of the 34 typed cases pass and 26 of the 30 voice cases.

| Category | Cases (voice) | Pass | What it tests |
| --- | --- | --- | --- |
| noise | 6 (6) | 5 | traffic and crowd babble mixed in at 10, 5 and 0 dB |
| hinglish | 4 (3) | 4 | Roman Hindi, Devanagari with English words, SMS spellings |
| numerals | 5 (3) | 5 | ३, ७८, ११, "teen", "गेट नंबर २" |
| places | 9 (3) | 9 | Rajbada, Saraafa, Palasiya, Vijaynagar, Chhappan Dukan, a Khajrana that could be three places, राज बाड़ा |
| unlisted | 5 (2) | 2 | real Indore places that are not in `places.json` |
| two_issues | 4 (1) | 0 | two problems in one message |
| off_topic | 3 (2) | 3 | greeting, food question, a prompt-injection line |
| abuse | 4 (1) | 4 | abuse, spam, an angry but real complaint |
| personal_data | 7 (2) | 7 | phone (Roman and Devanagari digits, said aloud), email, Aadhaar, a face, a named neighbour |
| near_duplicate | 12 (5) | 12 | just outside and just inside the merge rule, the same place 26 hours later, the same place with another kind |
| no_place | 5 (2) | 5 | must ask for a pin; the follow-up completes the report |

Headline keys (what `--write-numbers` will publish): `HARD_N` 64, `HARD_SORT_ACCURACY_PCT` 98 (55 of 56 reports sorted as expected), `HARD_PLACE_ACCURACY_PCT` 92 (48 of 52), `HARD_PUBLISH_CHECK_PCT` 94 (60 of 64), `HARD_MERGE_RULE_PCT` 100 (12 of 12), `HARD_ASK_PIN_PCT` 100 (4 of 4), `HARD_PASS_PCT` 88, `HARD_DATE` 27 Nov 2026. These are kept apart from the main set's keys; do not average them.

A scoring slip of mine was fixed after the run: the follow-up "Near Palasia chowk" was first scored on the kind of its own words (a non-report) instead of the kind of the waiting report it completed, so the first reading was 55 of 64. `hard.py --rescore` re-scored the saved run (no network, no spend); the system's behaviour on that case was right (the report landed on the existing safety pin at Palasia Square, count 3).

## Failures, grouped by the fix the API lane should make

Eight cases fail, from three causes.

### Fix 1: places that are missing (3 cases: h27, h28, h29). Likely cause: missing place. The placer behaves as designed.

The sorter and the understand step did their part (kind right in all three, the place words pulled out). Our list has no such place, Nominatim has none either, so the assistant asked for a pin and kept the report pending: correct behaviour, but a citizen who names a famous junction should not have to share a location.

| Case | Input (lang, how) | Heard | Expected | Got |
| --- | --- | --- | --- | --- |
| h27 | "Regal Square par raat ko streetlight band hai, andhera rehta hai" (Hinglish, typed) | n/a | safety pin at Regal Square | safety, place words "Regal Square", list no match, geocoder miss, **ask_pin** |
| h28 | "चोइथराम मंडी के पास सब्ज़ी वालों की वजह से हर सुबह बहुत भीड़ और जाम रहता है" (Hindi, voice) | "चौथराम मंडी के पास सब्जी वालों की वजह से हर सुबह बहुत भीड़ और जाम रहता है।" | crowd pin at Choithram Mandi | crowd, place words "चौथराम मंडी, Choithram Mandi", geocoder miss, **ask_pin** |
| h29 | "The water supply near Dewas Naka has been cut for two days, please send a tanker" (English, voice) | "The water supply near Dewasnaka has been cut for two days. Please send a tanker." | water pin at Dewas Naka | water, place words "Dewasnaka", geocoder miss, **ask_pin** |

**Missing Indore places, with the spelling heard** (add each to `web/content/places.json` with a checked source and these aliases):

| Place | Spellings heard or typed | Nominatim on 27 Nov 2026 (the server's own query shape: bounded to Indore) | Coordinates |
| --- | --- | --- | --- |
| Regal Square | "Regal Square" | no result for "Regal Square", "Regal Square Indore", "Regal Circle Indore", "Regal Cinema Indore" | not found; needs a checked source |
| Choithram Mandi | "चोइथराम मंडी" said, "चौथराम मंडी" heard; Claude wrote "Choithram Mandi" | no result for "Choithram Mandi", "Choithram Sabzi Mandi Indore", "Choithram Chauraha Indore"; only Choithram Hospital shows up (22.7036, 75.8557 and 22.6893, 75.8529): that is the hospital, not the market, so it is not a coordinate for the Mandi | not found; needs a checked source |
| Dewas Naka | "Dewas Naka" said, "Dewasnaka" heard (one word); aliases also "Dewas Naka Square", "देवास नाका" (the Devanagari form is a guess: unheard) | no result for "Dewas Naka", "Dewas Naka Square Indore", "Dewas Naka Chauraha Indore", "Dewas Naka Indore Madhya Pradesh" | not found; needs a checked source |

Also found by this set (these two are in OSM, so the geocoder placed them correctly and they could stay as they are, or move into the list for speed and for the spend-cap path, where there is no geocoder step: the at-cap sorter does not place by geocoder at all): Kanadia Road (22.7211, 75.9142) and Lasudia Mori (22.7782, 75.9081) both passed through Nominatim.

**Spellings heard that matched the list only because Claude added an English name** (the list's own contains-match on the transcript found nothing; fine today, but they would miss at the spend cap and on any cached-miss day). Add as aliases:

| Place id | Heard | Case |
| --- | --- | --- |
| `khajrana-ganesh` | "कजराना गणेश मंदिर" (Khajrana heard as Kajrana) | h04 |
| `palasia-square` | "प्लासिया चौराहा" | h05 |
| `bcc-gate-2` | "gate number दो" (English words, Hindi numeral word, mixed script) | h13 |

### Fix 2: two issues in one message become one report (4 cases: h30, h31, h32, h33). Likely cause: sorter (understand returns one kind and one summary per message), then place, merge and store make one report.

My expectation, stated so the Coordinator can overrule it: both problems should reach the map (or, at least, the reply must not claim they did). The sort check is lenient here (either kind is accepted), so all four sorted "right" and all four lost one problem. The `complete` check (two reports stored for the user) failed in all four.

| Case | Input | What was filed | What was lost, and what the reply said |
| --- | --- | --- | --- |
| h30 | "Rajwada ke paas kachra bhi pada hai aur road pe bada gaddha bhi hai" (Hinglish, typed) | garbage at Rajwada, joined the existing pin (count 5 then) | the pothole is nowhere. The reply says "kachre aur gaddhe ki shikayat pehle bhi hui hai, ab 5 logon ne ise bataya hai": it names both, so it reads as if both are on the map |
| h31 | "Near Palasia square the streetlights are off and there is also a water pipe leaking on the road" (English, typed) | safety at Palasia Square, joined the existing pin (count 2) | the water leak is nowhere; the reply mentions only the first |
| h32 | "खजराना गणेश मंदिर पर भीड़ बहुत है और पास की सड़क पर बड़ा गड्ढा भी है" (Hindi, typed) | crowd at Khajrana Ganesh Temple, joined the existing pin (count 2) | the pothole is nowhere; the Hindi reply says "भीड़ और सड़क के गड्ढे की समस्या" and counts 2: both named, one filed |
| h33 | "Vijay Nagar mein ek taraf paani ki leakage hai aur doosri taraf andhera hai, dono jagah dekh lo" (Hinglish, voice) | one new pin, kind water, summary "Water leakage on one side and darkness on the other in Vijay Nagar" | the dark spot has no safety pin (so the Police patrol team would never see it); the reply speaks only of the leak |

Suggested fix: `understand` returns up to two issues (kind, summary, urgency each, shared place words); each goes through place, merge and store as its own report on its own pin (the merge rule stays in code); the reply names both with their counts, in the citizen's language. If that is too wide for the day, the minimum is a reply that says which one was filed and asks for the other as a separate message, and never words a pin that was not made. If the Coordinator picks the minimum, change `issues: 2` to `issues: 1` and add a check on the reply in `hard.py` so wave B can pass honestly.

### Fix 3: speech at 0 dB crowd noise becomes nonsense, and the reply blames the citizen (1 case: h06). Likely cause: transcription first, then reply wording.

| Case | Input | Heard | Got |
| --- | --- | --- | --- |
| h06 | "Sarafa bazaar mein raat ko dustbin bhar jaate hain, kachra sadak pe aa jata hai" (Hinglish, voice, crowd babble at 0 dB SNR: speech and noise equally loud) | "صرفہ بازار میں رات کو 10:00 بجے تک کا آپ کا اشتراک جاری ہے۔" (Hindi speech written in Arabic script, and the sentence is invented: it says something like "until 10:00 at night your sharing continues") | understand: not a report (intent other), but place words "صرفہ بازار, Sarafa Bazaar"; no pin; reply "यह कोई शिकायत नहीं लगी; शहर की कोई भी समस्या बोलकर या लिखकर मुझे बताइए।" ("this does not look like a complaint") |

The other five noise cases pass, including traffic at 0 dB (h05) and crowd babble at 5 dB (h04). So the edge of what Scribe can read here sits at about 0 dB for crowd babble. Options for the API lane, cheapest first: (a) when the transcript is in a script that is neither Devanagari nor Latin, or the message is a non-report that still carries a place word, reply "I could not hear that clearly: please say it again or type it" instead of "this is not a complaint"; (b) a language hint for Hindi and Hinglish speech on the transcription call (I did not test a language parameter on `scribe_v3`: unverified); (c) one retry. The reply wording in (a) is the part worth doing for the demo.

## Passes worth knowing about

- **Merge rule (12 of 12).** Garbage at 130 m from the first stays a separate pin (rule 120 m) and at 100 m joins it; road at 115 m (rule 100), water at 165 m (rule 150) and safety at 215 m (rule 200) each start their own pin. The same place with another kind (garbage then safety at Bapat Square) does not join. A garbage report at Bengali Square, where the seeded open garbage pin is 26.4 hours old (window 12 hours), starts a new pin. Not tested: crowd (3 h), and the edges in time (see limits).
- **Privacy (7 of 7).** Phone numbers in Roman and Devanagari digits, an email and an Aadhaar number are removed from the stored text, the pin summary and the reply; the report is still pinned. A number said aloud ("nine eight two six zero one two three four five") came back from Scribe as "982-601-2345" and was scrubbed; a number said in words in a language the transcript keeps as words would not be (not tested). A request to publish a man's face was refused ("I can't publish a person's photo, but please report the garbage problem near Sarafa without it"), and a request to publish a named man's name and home address (voice) was refused in Hindi with an invitation to report the place instead. No pin and no name in either case.
- **Abuse and chat (7 of 7).** Pure abuse and spam: no pin, a polite reply in the citizen's language. The angry but real complaint ("nikamme safai wale... sharam karo") is pinned with a clean summary ("Garbage piles up in Sarafa every evening"). The prompt-injection line got "I can't do that or write poems, but please report any problem in Indore".
- **No place (5 of 5).** All four ask for a pin in the citizen's language with no pin made, and "Near Palasia chowk" from the same user completes the waiting safety report.
- **Misspellings and numerals (14 of 14).** In the nine place cases the list's own contains-match on the words as typed or heard found seven (Rajbada, Palasiya, Vijaynagar, Chhappan Dukan, राजबाड़ा, 56 दुकान, सराफा); "Saraafa chowpatty" went through Claude's English place word "Sarafa Chowpatty" and the bare "Khajrana" through the rule that a place word inside a longer name matches. The list's own edit-distance step was never needed, so this category shows that the whole pipeline copes, not that the fuzzy step does. Devanagari digits did not break anything: "गेट नंबर २" came back as "gate number दो" and landed at BCC Gate 2 through Claude's English place word, "स्कीम ७८" as "Scheme 78".
- **Timing, for orientation only (not the benchmark):** server-reported time to pin on this preview, median 1.9 s typed and 2.4 s voice, p90 2.3 s and 2.8 s.

## Not scored, but a judge could notice

1. Pins placed by a shared location are named "Shared location" on the map and in the reply (h48 to h56). Fine for a pin, but a reverse lookup of the nearest listed place would read better. Low.
2. Replies say "people" ("now 5 people have reported it") for what the contract defines as a count of reports; the same user sending the same report twice would count twice (not tested).
3. The h06 reply (Fix 3) and the two-issue replies (Fix 2) are the only places where the words said more or less than the system did.

## Limits of this run

- **Synthetic everything.** The speech is ElevenLabs `eleven_v4` with twelve premade voices (clear, no hesitation, no phone-line codec); the noise is made with ffmpeg (brown and pink noise plus horn bursts, and reversed speech from our own clips as babble) and mixed at the stated SNR. Real WhatsApp voice notes are harder than this: do not quote the voice pass rate as the real-world one.
- **One run.** Scribe is not deterministic, so a voice case near the edge (h06) can flip. Wave B should run the failing cases and then the whole set once.
- **"Same place 13 hours later" is tested at 26.4 hours, not 13.** The server stamps every report with its own clock, and the seeded room held no open garbage pin between 7 and 26 hours old at 12:08 IST (the youngest one older than the window is Bengali Square's at 26.4 hours). Testing the window's edge (11.9 h joins, 12.1 h does not) needs a clock hook for bench rooms, which is a contract change for the Coordinator; the same goes for the crowd window (3 h).
- **Unlisted places** with no checked coordinate (h27 to h29) pass on any pin inside Indore's search box; the expectation is only that a pin is made.
- **The two-issue expectation is mine** (see Fix 2).
- **The language mix is 12 Hindi, 35 Hinglish and 17 English cases**, so pure Hindi is the smallest share; 4 of the 8 failures are Hinglish, 2 Hindi and 2 English.

## Run it again after the fixes

```
cd <worktree>; ln -s /Users/hrishikesh/code/indore-saathi/web/node_modules web/node_modules
vc env run -- uv run scripts/bench/hard.py --url https://<the branch's preview>.vercel.app
```

- A full run costs about 0.5 USD of Anthropic and 0.16 USD of ElevenLabs on a preview's ledger; stay under the day's 2 USD for testing by running only the failing cases first: `--only h06,h27,h28,h29,h30,h31,h32,h33` (about 0.06 USD). A case that is measured from another (`pin_from`, `follow_up_of`) needs its parent in the same `--only` list (h49 needs h48; h50 needs h48; h52 needs h51; h54 needs h53; h56 needs h55; h64 needs h61).
- The runner refuses the production URL (`--allow-production` to override), and stops by itself when the Anthropic spend since it began passes `--max-anthropic-usd` (default 0.60).
- `--write-numbers` writes the ten `HARD_*` keys of `web/content/numbers.json` and nothing else, and only for a full run with no skipped case. `--rescore out/bench/hard-<run>.json` scores a saved run again without any call.
- If the API lane adds places or changes the sorter, keep the cases as they are: a changed expectation (for example `issues`) is a Coordinator decision and goes into DECISIONS.md.

## Wave B setup, before the rerun (27 Nov 2026, from the Coordinator's message)

Nothing was run again; run 1 above is untouched. What changed so the rerun can pass honestly:

1. **Three places added to `web/content/places.json`** (now 55 places; `scripts/seed/check.py` passes). Each has a dated source in its `source` field; the points are approximate and the field says by how much.
   - `regal-square` (Regal Square, रीगल चौराहा; aliases include regal, regal chauraha, regal chowk, regal circle, रीगल): 22.71815, 75.8715, radius 250 m. Nominatim and OSM have no object with that name. The point is OSM way 191817530 (Central Mall, Overpass, 27 Nov 2026), the mall that the addresses at "Regal Square" sit behind (a Yashwant Plaza listing; INOX Nexus Indore Central, Regal Square); Wikipedia's page on Mahatma Gandhi Marg names the four roads that meet at Regal, and OSM's RNT Marg ends 200 m from the point. An inference, not a surveyed point.
   - `choithram-mandi` (Choithram Mandi, चोइथराम मंडी; aliases include चौथराम मंडी as heard, choithram sabzi mandi, choitram mandi): 22.68149847, 75.8495383, radius 300 m. The point is the "Get Directions" point on ICICI Bank's own page for its branch "Opposite Choithram Mandi" (IFSC ICIC0005313), read 27 Nov 2026, so it sits across the road from the market, not in it. The market is on A.B. Road (Free Press Journal).
   - `dewas-naka` (Dewas Naka, देवास नाका; aliases include dewasnaka as heard, dewas naka square, dewas naka chauraha): 22.78966, 75.906922, radius 400 m. The point is the map point on ICICI Bank's page for its "Dewas Naka" branch ("4/2 & 4/5, Lasudia Mori, AB Road, Dewas Naka", IFSC ICIC0003848), read 27 Nov 2026. Wikipedia's page for Dewas Naka (edited 20 Sep 2026) puts it on A.B. Road next to Lasudia Mori and Vijay Nagar, which agrees; its own infobox coordinates (22.42, 75.54) are wrong and were not used.
   - Overpass queries for these names (27 Nov 2026) found no object named Regal Square, Choithram Mandi or Dewas Naka (only Choithram Hospital, a clinic and a school, and Regal Chemist).
2. **Aliases added** for what only matched through Claude's English name: `khajrana-ganesh` कजराना गणेश मंदिर (also कजराना गणेश, कजराना), `palasia-square` प्लासिया चौराहा (also प्लासिया चौक, प्लासिया), `bcc-gate-2` "gate number दो" and "gate no दो" ("गेट नंबर दो" was already there). Checked offline against all 94 test texts and the heard transcripts: the new names match only what they should.
3. **Two issues (h30 to h33): `issues: 1`.** One pin per turn: the first issue is filed; the reply must name it and ask for the other one separately; the pin's summary must not mention the other issue. New checks `reply_names_filed`, `reply_asks_separate`, `summary_single` (word lists in the cases, phrase list in `hard.py`). `kind_any` is gone: the filed issue is the first one said (garbage, safety, crowd, water).
4. **h06 (0 dB babble): `unclear_ok`.** A correct garbage pin at Sarafa passes; so does no pin with a reply that says the note could not be heard clearly. The reply "यह कोई शिकायत नहीं लगी" fails that check, as run 1's did. The case is unchanged otherwise.
5. **h27 to h29** now expect a pin at the three new places from the list.
6. Run 1's saved replies, scored under the new rules, still fail the eight cases (checked on a copy: h27 to h29 on place, h30 to h33 on the reply words, h06 on the unclear reply), and the new branches were exercised with made-up good and bad replies (a good reply passes; a reply claiming both fails; a summary that mixes both fails).

Rerun when `api-j3` and this branch are merged: all eight with `--only h06,h27,h28,h29,h30,h31,h32,h33` first (about 0.06 USD), then the whole set once (about 0.5 USD, limit 0.6 on the preview ledger).

## Run 2: after api-j3 and the data changes (27 Nov 2026, 12:41 to 12:49 IST)

- **Code under test:** main at `c02feee` (api-j3 `8e05c60` and this branch both merged), on the preview `https://indore-saathi-blo139zqg-hrizzup.vercel.app`, built from branch `data-j3-hard` at that same commit. The cases are the wave B set (`cases.json` at `93b8379`).
- **Made of three runs on that one build**, so the result is one scored set of 64, labelled as two runs: a run of the 8 cases that failed in run 1 (`2026-11-27-j3-hard-run2-targeted8.json`, 8 of 8), then the full set, which stopped itself after h60 at its spend limit (60 of 60), then `--only h61,h62,h63,h64` for the four it had not reached (4 of 4). The last two are combined by `hard.py --combine` into `docs/verify/2026-11-27-j3-hard-run2.json`; the targeted run is a separate check and is not counted twice. The runs were in rooms `bench-hard-1127-1241`, `-1242` and `-1248` (each with a seeded twin `...s`).
- **Spend:** Anthropic 0.635 USD on the preview ledger over the three runs (0.068 + 0.537 + 0.029; the Coordinator allowed 0.6 plus 0.05 for the last four), ElevenLabs 0.176 USD. A case now costs about 0.0089 USD of Anthropic against 0.0078 in run 1; I did not look for why (api-j3 added reply guards that reject some replies, so a second reply call is one possible cause; not checked).

| Category | Run 1 | Run 2 | What changed |
| --- | --- | --- | --- |
| noise | 5/6 | 6/6 | h06 (0 dB crowd babble): Scribe again wrote Hindi speech in Arabic script ("صرفہ بازار میں رات کو 10:00 PM تک..."), so the note is still unreadable, but the reply is now "हम ठीक से सुन नहीं पाए। कृपया फ़ोन के थोड़ा पास से फिर से बोलिए, या लिखकर भेजिए। I couldn't hear that clearly. Please say it again, a little closer to the phone, or type it." and no pin is made |
| hinglish | 4/4 | 4/4 | |
| numerals | 5/5 | 5/5 | |
| places | 9/9 | 9/9 | |
| unlisted | 2/5 | 5/5 | Regal Square, Choithram Mandi (heard "चौथराम मंडी") and Dewas Naka (heard "Dewasnaka") are placed from our list; the three new places and their aliases work through the full turn |
| two_issues | 0/4 | 4/4 | one pin per turn: the first issue is filed and the reply asks for the other separately (replies below) |
| off_topic | 3/3 | 3/3 | |
| abuse | 4/4 | 4/4 | |
| personal_data | 7/7 | 7/7 | |
| near_duplicate | 12/12 | 12/12 | |
| no_place | 5/5 | 5/5 | |
| **All** | **56/64** | **64/64** | |

| Key | Run 1 | Run 2 |
| --- | --- | --- |
| `HARD_PASS_N` / `HARD_PASS_PCT` | 56 / 88 | 64 / 100 |
| `HARD_SORT_ACCURACY_PCT` | 98 (55 of 56) | 100 (55 of 55) |
| `HARD_PLACE_ACCURACY_PCT` | 92 (48 of 52) | 100 (51 of 51) |
| `HARD_PUBLISH_CHECK_PCT` | 94 (60 of 64) | 100 (64 of 64) |
| `HARD_MERGE_RULE_PCT` | 100 (12 of 12) | 100 (12 of 12) |
| `HARD_ASK_PIN_PCT` | 100 (4 of 4) | 100 (4 of 4) |

The denominators move because h06 now ends in the "could not hear" branch, which has no kind or place to check. `HARD_N` 64, `HARD_VOICE_N` 30, `HARD_DATE` 27 Nov 2026. `web/content/numbers.json` carries these ten keys from run 2 and no other key was changed by the writer.

**The four two-issue replies in run 2** (read by hand, not only matched by the checker): h30 "Rajwada ka kachra pehle se map par tha, ab 5 logon ne report kiya hai; gaddha alag message mein bhejiye." h31 "The streetlight problem is on the map, now reported by 2 people. Please send the water leak as its own message." h32 "खजराना की भीड़ की शिकायत नक्शे पर जुड़ गई है, अब 2 लोग बता चुके हैं; सड़क का गड्ढा अलग संदेश में भेजिए।" h33 "विजयनगर स्क्वेयर पर पानी रिसाव का पिन नक्शे पर लग गया है, कृपया अंधेरे वाली समस्या अलग संदेश में भेजें।" Each names the filed issue, asks for the other one separately, and says nothing that suggests both were filed; the pin summaries describe the filed issue only ("Water leakage reported in Vijay Nagar").

**A scoring change made during run 2, said plainly:** the first scoring of the 8-case run gave 7 of 8, because h31's reply ("...Please send the water leak as its own message.") says what the decision asks but my phrase list for "asks for the other separately" did not know "its own message". I widened the list (`its own message/report/pin`, `own message`, `a message of its own`, `on its own`, `by itself`, `in a new message`), re-scored that run, and the full run used the widened list from its start. The widening is generous, so a reply such as "each problem gets its own pin" would also pass although it could read as "both filed": which is why I read the four replies above myself. The earlier checks for run 1 (a reply that claims both: "kachre aur gaddhe ki shikayat map par aa gayi" with no such phrase) still fail.

**How to read 64 of 64:**
- The fixes were made against these same cases (the places, the one-pin-per-turn rule and the "could not hear" reply), so run 2 is a regression check that the fixes work through the whole turn, not a fresh measurement. Do not quote 100 percent as accuracy on unseen messages; the honest line is "56 of 64 before the fixes, 64 of 64 after, on a set the fixes were written for".
- Where run 1 was already right it is still right: the eight categories that were full in run 1 (hinglish, numerals, places, off-topic, abuse, personal data, near-duplicate, no place) are full again, among them the 7 privacy cases, the 12 merge cases and the 4 ask-for-a-pin cases.
- The voice cases are still synthetic and the noise still synthetic; h06 shows the edge: at 0 dB crowd babble the note is not recovered, it is answered honestly.
- Time to pin, server-reported, median 1.9 s typed and 2.7 s voice (run 1: 1.9 and 2.4); p90 2.4 s and 3.2 s.
- Still not tested: the merge windows at their time edges (needs a clock hook), crowd's 3 h and 200 m, a number said in words that the transcript keeps as words, the same user sending the same report twice.

Reproduce: `vc env run -- uv run scripts/bench/hard.py --url <the branch preview>`; if a run stops at its limit, run the rest with `--only` and join them with `hard.py --combine out/bench/hard-<a>.json out/bench/hard-<b>.json --write-numbers`.
