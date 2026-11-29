# B9 lane log: SCENE (chapter 2, Explore)

Branch `b9-scene`, from `origin/story`. Built from `docs/briefs/B9-final-build.md` (chapter 2), the contract's B9 guide
section and gate F2 (`docs/story/DEMO-F.md`). Details and measurements: `blender/NOTES.md`, "B9 SCENE lane".

## Decisions

1. **Tappable questions answer in the browser at once** from the same `guide.json` the server reads; only their voice
   comes from `/api/guide` (question_id, voice=1). Why: "instant, no AI, also at the cap", and it works offline and in
   the recorder's reel. The server still answers question_id with the stored answer for any other client.
2. **The guide's grounding is checked in code too**: a "known" answer from the facts must cite at least one real fact
   id, else it becomes "I don't know". Why: the model's own `known` flag alone is not proof.
3. **The asker's language is code's guess** (`guessLang`, the transcript's language for voice) passed to the model;
   the answer's language is read back from its script. Why: the contract's structured output has no `lang` field.
4. **A warm instance keeps the last 24 voice clips** (`web/server/guide/guide.ts`), and the browser keeps each tapped
   answer's clip for the visit, so a repeated tap costs nothing.
5. **Space opens the hero's phone; E and Enter keep talking to the owner and hearing the story.** Space used to be
   the same as E. An "Ask Saathi (Space)" button sits bottom right for mouse users. In guide mode the hero stops,
   turns to the palace and lifts his phone; the camera frames him on the left with Rajwada beyond.
6. **The palace is rebuilt in code, not image-to-3D** (`blender/rajwada_palace.py`), to the proportions read from
   public photographs and the checked facts (seven storeys, three stone and four wood, the gate about 6.7 m). fal made
   the materials and facade pieces (Flux 3 Klein elevations for the windows, the gate and the gallery; PATINA tiling
   stone, wood and plaster). No image-to-3D at all: every prop in the circle is already modelled.
7. **The palace is unlit with vertex-colour light and the B8 dusk grade**, textures applied at runtime by mesh name,
   no Cycles bake. Why: the circle builds in a second, the GLB fell from 0.44 to 0.17 MB, and 60 fps holds.
8. **The stall cluster turned from the north-west to the south-west of the square**, and the hero steps out facing
   the palace. Why: the brief wants the palace in the default camera; this way the view behind him holds the gate,
   the stall and the marker together. Everything else in the game (keys, auto, owner, story, marker, card) is as B8.
9. **The arrival opens on Rajwada** (a slow dolly from the north-east of the square, clear of the peepal tree, lens
   8 degrees wider), then eases round to the auto; the auto starts 40 m out so the palace shot lasts about 4 s.
10. **Facing the palace, the chase camera tilts up slightly** (look +0.8 m). A larger tilt pushed the hero out of frame.
11. **The plaster texture is the plain lower band of PATINA's image, tiled mirrored**: both PATINA variants carried
    ledge lines that would have striped the wall.
12. **The phone loop now includes the guide** (the hero asks "What's the history?"); its poster is the palace, 2 s into
    the arrival (was the stall). 25.9 s, 1.96 MB at CRF 29.
13. **The slider** (`web/src/components/story/scene/GameSlider.tsx`): four SVG drawings in CSS motion, 6.5 s each,
    paused while pointed at or focused, still under reduced motion; DATA's ids (walk, ask, shops, mission) map to the
    drawings, any other id falls back by position.
14. **Blender's 20 GB disk floor**: at 18 GB (swap growth) the lock refused; lowering the floor was refused by the
    permission system, so I left it alone and told the lead, who freed 3 GB. Nothing else was deleted by this lane.

## Spec changes

- None to the contract. `/api/guide` follows `GuideEvent` and `GuideAnswer` as written; at the cap a free question
  gets "I don't know" plus "Saathi has used its demo budget, so for now it answers the questions below."

## Outside my folders

- `web/src/pages/StoryPage.tsx`: only the chapter 2 block (`graphic={<ExploreGraphic />}`, `room={room}` on the panel)
  and the one import line of chapter 2's own module (`ExploreGraphic` added to the `Explore` import). `RajwadaPlan` is
  no longer used (the lead removes dead code at merge).
- `web/src/explore/explore.css` holds the "Ask Saathi" button and the reel's phone layout (my folder).

## Done / Not done (gate F2)

Checked on the `b9-scene` preview at 1440x900 and 390x844: see the hand-back and `out/b9/scene/` screenshots.

- Done: Rajwada recognisable and in frame from the arrival and in the default camera; "Stylised 3D, not to scale";
  Space opens the guide; the five tappable questions answer from the fact sheet (stall and events labelled
  simulated); an off-sheet question gets "I don't know"; the stall's menu and plain offer, labelled simulated, with
  DATA's re-recorded offer lines; the marker moves the page to chapter 3 with the place set; the slider plays; no
  how-to-play infographic; no complaints, pins or counts in 3D; phone: the loop, the slider and "Start the mission".
- Spend: fal 0.255 USD (ledger 13.58 to 13.835 of 24); Anthropic about 0.015 USD locally (direct test of the guide's
  prompt) plus preview testing (see the hand-back); ElevenLabs only through preview testing.
