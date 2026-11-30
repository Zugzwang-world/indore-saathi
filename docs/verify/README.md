# docs/verify: the walks and the checks

Every time a build was walked on a live preview or on production like a judge, the verifier agent (Claude Sonnet 5.5) wrote a report here, with its scripts and the raw results beside it. **Read the final gates below; the rest is the working record.**

## The final gates

| Report | What it is |
| --- | --- |
| [gateF-A-20261130-1345.md](gateF-A-20261130-1345.md) | **Gate F on the preview** (30 Nov 2026): the story's nine lines F1 to F9, the chat and map lines G1 to G3 and the City Ops lines O1 to O6, at 1440x900 and 390x844 with voice. Two small failures were found, fixed and rechecked in the report's last section; the result is 18 of 18 at both sizes |
| [gateF-prod-20261130-1510.md](gateF-prod-20261130-1510.md) | **Gate F on production** (30 Nov 2026): the same 18 lines on https://indore-saathi.vercel.app. One line, first paint, was marked failed on a slow afternoon network |
| [gateF-prod-F8-recheck-20261130.md](gateF-prod-F8-recheck-20261130.md) | That one line rechecked back to back against the earlier build's own deployment: it passes, so production is 18 of 18 at both sizes |
| [b10-secrets-scan.md](b10-secrets-scan.md) | **The secrets scan** (30 Nov 2026): gitleaks over every branch, tag and commit and over the tree; no leak |
| [b10-prev-gateC-20261130.md](b10-prev-gateC-20261130.md), [b10-prev-full-desk-20261130.md](b10-prev-full-desk-20261130.md), [b10-prev-full-phone-20261130.md](b10-prev-full-phone-20261130.md) | **B10, the core code freeze, on the preview** (30 Nov 2026): gate C ([../b10/DEMO-C.md](../b10/DEMO-C.md)) at both sizes, and the full gate 24 of 24 lines at 1440x900 and 24 of 24 at 390x844, with voice |
| [b10-prod-gateC-20261130.md](b10-prod-gateC-20261130.md), [b10-prod-full-desk-20261130.md](b10-prod-full-desk-20261130.md), [b10-prod-full-phone-20261130.md](b10-prod-full-phone-20261130.md) | **B10 on production** (30 Nov 2026): gate C 12 of 12 at both sizes; the full gate at both sizes, every line walked there passing (the forced-cap lines F9 and 14 were walked on the same build locally) |
| [b10-audit.md](b10-audit.md) | The B10 audit: unused files, stale lines and what a stranger would trip on, with what was closed |

The lines each gate walks are in [../thinking-partner/DEMO.md](../thinking-partner/DEMO.md).

## The working record

Everything else is how we got here, kept so a reader can check the history of a claim. It is not maintained as documentation.

- **Reports of earlier gates** (`gate1-`, `gate2-`, `gate3-`, `gateO-`, `gateS-`, `gate-prod-`, `gate-ops-prod-`, `2026-11-2*-*.md`): the first walks of the judges' tour (which is now the story at `/`), the City Ops build, the story site. A report marked `superseded` was replaced by the one after it.
- **Other reports:** `j1-evaluator-read.md`, `j3-hard-cases.md` and `b7-hard-h65-h68-20261127.md` (the hard cases), `b5-*.md` (the 3D layer).
- **Results** (`*.json`, `*.txt`): the raw numbers behind a report, one file for each run, named by line and date.
- **Scripts** (`*.mjs`, `*.sh`, `*.swift`): the Playwright walks and helpers the reports were made with (`gateF-lib.mjs` is the shared one).

**The older gate scripts ran on the builder's machine, with the builder's private kit, and are not meant to run from a clean clone.** Many carry the builder's home paths (`/Users/...`, which are the record of where they ran) and import the kit's browser launcher through `.claude/skills/kit`, a link to a folder that is not in this repository; they reach protected previews with a Vercel token and spend on the preview's budget. They are here as the record of how each report was made, not as a test suite.

**The screenshots the reports mention are local only.** They were written to `docs/verify/img/`, which is gitignored (the builder keeps them outside the repository), so the image names in a report point at files you will not find here. The reports' words and the `*.json` results are the evidence that is kept.
