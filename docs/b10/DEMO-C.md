# Gate C: the core code freeze

<!-- From docs/briefs/B10-core-freeze.md, written by the B10 lead (30 Nov 2026). The verifier walks gate C on the `b10` preview, then on production after the merge, at 1440x900 and 390x844 with voice, together with the full gate in docs/thinking-partner/DEMO.md (F1 to F9, G1 to G3, lines 5 to 7, O1 to O6 and lines 12 to 14). Reports go to docs/verify/. Folded into DEMO.md at the production step. -->

Preview: https://indore-saathi-git-b10-hrizzup.vercel.app (protected: `vercel curl`, or the OIDC header route of `docs/verify/gateF-lib.mjs`). Production: https://indore-saathi.vercel.app. Walk in a fresh sandbox room (`/?room=t-xxxxxx`, reset first) unless a line says otherwise. **No WhatsApp, coins or reward points** on any page walked.

**C1 No WhatsApp on the site.** No route shows the word "WhatsApp" in its rendered text at either size: `/`, `/map`, `/chat`, `/ops`, `/crew`, `/official`, `/memory`, `/how`, `/explore`, `/presenter`, `/privacy`, an issue page. `/how` and chapter 6's stack show "Messaging channels (next)", "thin adapters on the same core", marked not live. `/presenter` shows no room switch and no outbox without `?wa=1` (with it, both show). `/privacy` loads, its first line is the site's own line, and it speaks of a messaging channel only "when a messaging channel is connected".

**C2 Chapter 3 on a phone.** At 390x844: the pin, the voice note and the photo in one go, with the chat sheet open throughout. Closing it by hand works, and "Your pin is on the map" reopens it. At 1440x900 the layout is as before.

**C3 The reel.** On a phone the whole picture is visible (the portrait cut, or the landscape frame contained on the dusk backdrop) and the captions can be read. At 1440 the player's chapter chip is clear of the recorded page's own heading. It plays muted, with one tap for sound.

**C4 Hinglish by voice.** Pick the Hinglish sample line, speak it, and run the Sanitation flow: "Fixed" comes in Latin script. Pick the Hindi line and speak it: Devanagari, as today. (A turn with no hint behaves as before; English stays English.)

**C5 The spoken approve.** "Approve, but send 3" makes a sound within 1.5 s of the tap (the neutral filler, labelled synthetic), and the chief's first word comes sooner than before. The time to the chief's first word, before and after, is in the report. O2 still passes.

**C6 The adapter, in dry-run** (`bench-*` room, nothing sent to Meta; API's `selftest.ts` and the outbox). "hi" gets the greeting alone. A report gets the quick line, then the confirmation. A failed status shows in the outbox with its code and title.

**C7 The clean clone.** In a fresh folder:
- `npm ci`, the build and the `api` type-check pass;
- `npm run dev` shows the story on fixtures with no keys; if a chapter can't run on fixtures, the README says so plainly;
- `uv run model/run.py all` leaves `git status` empty, and `uv run model/run.py check` passes.

**C8 The repo.**
- The secrets scan is clean (`docs/verify/b10-secrets-scan.md`).
- The audit's list (`docs/verify/b10-audit.md`) is closed or logged.
- Every link in the README answers.
- The README says nothing false: no `/tour`, no map at `/`, no live WhatsApp, no points. Its numbers equal `web/content/numbers.json`.

**C9 The share preview.** `web/index.html` carries the Open Graph and Twitter card tags (title, description, image, address), and the image (1200x630, under 300 KB) answers on production.

**C10 CI,** if kept: green on the pushed commit.
