# Sample photos

`close-1.jpg`, `close-2.jpg` and `close-3.jpg` are **AI-generated sample photos for the demo**. They show no real place, no real person and no real event. The officials' dashboard labels each one "sample photo" wherever it is offered ("Use sample photo") or shown, so nobody takes it for evidence from the field.

| File | Shows |
| --- | --- |
| `close-1.jpg` | A cleared bin area outside a convention centre's food court at night (the food-court garbage pin of the demo) |
| `close-2.jpg` | A newly lit road to a parking lot at dusk (the dark parking road, safety pin) |
| `close-3.jpg` | A cleaned street corner in an Indian city, early morning (a general garbage or road pin) |

- Model: `blackforestlabs/flux-3/klein/text-to-image` (FLUX.3 Klein, fal.ai), generated 26 Nov 2026, 1280 x 720, prompt expansion off, safety checker on. `close-3.jpg` is the second take (seed 7), because the first had garbled shop signs.
- Price: 0.009 USD per image at about 1 megapixel (fal pricing API and the model page, checked 26 Nov 2026). Four images were made (three photos and one retake), 0.036 USD, all through the spend ledger of `scripts/fal_call.py`.
- Each file is a JPEG, 1280 px on the long side, at most 300 KB (made by `scripts/seed/sample_photo.py` from fal's raw output).
- The prompts asked for a documentary phone photograph, no people close up, no text. Re-making a photo: write a payload like `{"prompt": "...", "image_size": {"width": 1280, "height": 720}, "output_format": "jpeg", "enable_prompt_expansion": false}`, run `uv run scripts/fal_call.py run blackforestlabs/flux-3/klein/text-to-image --input @payload.json --est-usd auto --out out/fal`, then `uv run scripts/seed/sample_photo.py RAW.jpg web/public/samples/close-N.jpg`.

## Crew sample photos (B7 City Ops)

The crew's chat (`/crew`) offers two sample photos for "Done", each labelled "sample photo": the AI photo check verifies one and rejects the other.

| File | Shows |
| --- | --- |
| `crew-cleared.jpg` | The same image as `close-1.jpg` (a cleared bin area outside a convention centre's food court at night; AI-generated, 26 Nov 2026, as above), reused so no new image was made |
| `crew-overflowing.jpg` | The same spot and framing as `close-1.jpg`, with the bins overflowing and litter on the ground: an AI edit of `close-1.jpg` |

The server reads its own copies, resized to 1024 px, from `web/content/crew-samples.json`.

- `crew-overflowing.jpg`: `blackforestlabs/flux-3/klein/edit-image` (FLUX.3 Klein edit, fal.ai), 27 Nov 2026, with `close-1.jpg` as the reference image, seed 11, prompt expansion off, safety checker on. Prompt: "Edit this photograph: make every waste bin overflowing with rubbish, crushed paper cups, paper plates, food wrappers and plastic bags piled high and spilling out, with litter scattered across the ground around the bins. Keep everything else exactly as it is: the same place, camera angle, framing, building, lights and evening light. Photo-real documentary phone photograph. No people, no text, no logos." One call, 0.009 USD, through the spend ledger of `scripts/fal_call.py` (the founder allowed the 20 USD ledger cap for it). Sample photo, AI-generated.

## Story sample photos (B8, the one example: bins overflowing by the food stalls at Rajwada, at night)

Three **sample photos**, AI-generated on 29 Nov 2026, labelled "sample photo" wherever they are shown. They show no real place and no real person (the street and the heritage building are invented), no readable text, no brand and no logo. All three are the same spot and framing: `story-bins.jpg` is the base and the crew's pair is two edits of it.

| File | Shows | Used by |
| --- | --- | --- |
| `story-bins.jpg` | Two dark-green public dustbins overflowing with paper cups, leaf plates, food scraps and plastic bags, beside a street-food handcart on an empty old-city street at night, a lit heritage building behind (1280 x 960, 267 KB) | The visitor's live-photo sample in chapter 3 ("Sample photo" button on a laptop) |
| `story-crew-overflowing.jpg` | The same spot and framing, the bins still overflowing (1280 x 960, 271 KB) | The crew's first photo, which the photo check rejects (chapter 5) |
| `story-crew-cleared.jpg` | The same spot and framing, bins empty and lidded, the ground swept clean (1280 x 960, 238 KB) | The crew's second photo, which the photo check verifies (chapter 5) |

The server reads its own copies, resized to 1024 px, from `web/content/crew-samples.json`, under `by_place["rajwada-stalls"]` (`cleared`, `overflowing`); made by `scripts/seed/story_crew_samples.py`. The JPEGs themselves come from `scripts/seed/sample_photo.py` (no metadata).

- Models: `blackforestlabs/flux-3/klein/text-to-image` and `blackforestlabs/flux-3/klein/edit-image` (FLUX.3 Klein, fal.ai). Both ids were live (`fal_call.py verify`, status active, updated 19 Nov 2026) and priced at 0.009 USD per megapixel (fal pricing API) when checked on 29 Nov 2026. Prompt expansion off, safety checker on, output JPEG, 1280 x 960.
- `story-bins.jpg`: text-to-image, seed 23 (seeds 21 and 22 were retakes: the first had garbled logos on the bins, the second had small people in the background), prompt: "A candid smartphone photograph taken late at night on a deserted street in the old city of an Indian town, with nobody in sight anywhere. Two large plain dark-green plastic public dustbins with no markings, no embossing and no printing stand beside a parked plain street-food handcart whose canvas cover is pulled down for the night, and both dustbins are overflowing: plain white paper cups, leaf plates, food scraps and plastic bags piled high and spilling across the paved ground. Warm yellow street lamps light the scene, and a heritage stone palace with arched windows is softly lit far in the background, its street empty. Handheld phone camera look, slightly noisy, natural night colours, documentary and unposed. Every surface is blank and unmarked: an empty street with no people, no figures, no shop signboards, no banners, no text, no letters, no numbers, no logos, no brand names, no printing on any cup or packet." Then one edit of that image (seed 31) to remove the few small distant figures it still had (the citizen photo check must see no people for the photo to go public): "Edit this photograph: remove every person from it, including the small distant figures on the street and by the buildings, so the street is completely empty and nobody is visible anywhere. Keep everything else exactly as it is ..." The result is `story-bins.jpg`.
- `story-crew-cleared.jpg`: edit of `story-bins.jpg`, seed 41. Prompt: "Edit this photograph: show the same spot after the sanitation crew has cleaned it. Both dark-green dustbins are now empty with their lids closed, the handcart is empty and tidy, and the paved ground is completely clear of litter, with no cups, plates or bags anywhere, swept clean. Keep everything else exactly as it is: the same two dustbins in the same positions, the same handcart, the same buildings, lamps, framing, camera angle and night lighting. Photo-real documentary phone photograph. No people, no text, no logos."
- `story-crew-overflowing.jpg`: edit of `story-bins.jpg`, seed 42: "show the same spot a little later, with the dustbins still overflowing ... with a few more plastic bags and cups added around the bins". The model kept almost everything, so it looks like the visitor's photo a little later, which is the story: the crew's first photo still shows the mess.
- Cost: six fal calls (three text-to-image, three edits), 0.108 USD on the ledger of `scripts/fal_call.py` (its estimate is 0.018 USD a call; the model's list price for 1.2 megapixels is about 0.011), all with `KIT_FAL_CAP_USD=20`. Nothing else was spent on images.

## Flow sample photos (B9, chapter 5: the lamp lit at night, water logging cleared, a pothole filled)

Six **sample photos**, AI-generated on 30 Nov 2026, labelled "sample photo" wherever they are shown. They show no real place and no person (no figure, no face, no shadow of one), no readable text, no brand and no logo. Each pair is the same spot and framing: the first is text-to-image, the second an edit of it. They live in `web/public/samples/flows/`, 640 px on the long side, JPEG quality 70 (21 to 52 KB), no metadata. The server reads its own copies as data URLs from `web/content/crew-samples.json` under `by_flow` (below); the paths each flow uses are in `web/content/flows.json` (`photos`).

| File | Shows | Used by |
| --- | --- | --- |
| `flows/women-safety-lamp-off.jpg` | A narrow old-city lane at night with one streetlight pole whose lamp is off, very dark | Women safety with Streetlights: the lamp before the fix (the crew's first photo, which the photo check does not accept) |
| `flows/women-safety-lamp-lit.jpg` | The same lane, the lamp on and a warm pool of light on the paving and walls | The crew's photo that the check accepts, shown beside the patrol's logged visit |
| `flows/water-before.jpg` | A street after monsoon rain with a wide pool of muddy standing water and a drain grating blocked with silt and plastic | Water: the reported problem |
| `flows/water-after.jpg` | The same street, the road dry and the drain grating open and clean | Water: the crew's photo, accepted |
| `flows/roads-before.jpg` | A large pothole with loose stones and muddy water in an asphalt road | Roads: the reported problem |
| `flows/roads-after.jpg` | The same road, the pothole filled with fresh black asphalt, level | Roads: the crew's photo, accepted |

The two Sanitation flows reuse the existing pairs: `sanitation` (the Rajwada stalls) uses `story-crew-overflowing.jpg` (rejected) then `story-crew-cleared.jpg` (verified), with `story-bins.jpg` as the visitor's photo; `sanitation_2` (the BCC food court) uses `crew-overflowing.jpg` and `crew-cleared.jpg`. Traffic, Emergency and Event operations close without a photo (the marshal's or steward's acknowledgement; the 112 reply, tracked), so they have none.

`crew-samples.json` gains `by_flow[flow id] = { rejected?, verified?, before? }` (JPEG data URLs, 640 px): `rejected` is the crew's first photo (the check does not accept it), `verified` the one it accepts, and `before` is stored only where it differs from `rejected` (the Sanitation flow's visitor photo); the display pair is `before` (else `rejected`) and `after` (= `verified`). Existing keys (`cleared`, `overflowing`, `by_place`) are untouched. Made by `scripts/seed/flow_samples.py` (`list`, `gen`, `choose`, `build`).

- Models: `blackforestlabs/flux-3/klein/text-to-image` and `.../edit-image` (FLUX.3 Klein, fal.ai), both active (`fal_call.py verify`, 30 Nov 2026), 0.009 USD per megapixel (`fal_call.py price`, 30 Nov 2026), 1024 x 768, prompt expansion off, safety checker on, JPEG. The edit input field is `image_urls` (fal's API page, 30 Nov 2026).
- Takes: the first take of each text-to-image scene had a distant figure or readable shop signs (water, pothole) or a lit-looking lamp (lamp), so each scene was retaken with a prompt that keeps the street empty and the walls blank; the chosen takes are lamp-off seed 2, water-before seed 2, pothole-before seed 2; edits lamp-lit seed 1, water-after seed 3 (seed 1 left the road wet, which the photo check called "unsure", and seed 2 stayed muddy), pothole-after seed 1. The prompts are in `scripts/seed/flow_samples.py` (`SPECS`).
- Checked with the live photo check's own prompt (`web/server/crew/check.ts`, `claude-sonnet-5-5`, medium effort, the 640 px data URLs, 30 Nov 2026): each "rejected" photo came back `not_fixed` and each "verified" photo `fixed` (Sanitation both pairs, Women safety lamp, Water, Roads).
- Cost: 18 fal calls (the ledger charges 0.018 USD each, its estimate), 0.324 USD in all (ledger 13.256 to 13.580 USD), all with `KIT_FAL_CAP_USD=24`.
