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
