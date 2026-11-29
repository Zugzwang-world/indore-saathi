# Verify: The story preview (branch story, 303391a): access probe, then S1 as the first judge line, 2026-11-29

- URL: https://indore-saathi-7khvfwbqe-hrizzup.vercel.app
- Sizes: 1440x900, 390x844
- Result: **FAIL**, 0 of 2 demo-path lines pass
- Raw results: 2026-11-29-story-preview.json

| Line | Demo path | 1440x900 | 390x844 | Owner | Evidence |
| --- | --- | --- | --- | --- | --- |
| access | Charter: a judge opens the story preview at / with no login. S1: within 2 seconds the one line (Indore's living map: explore the city, report in your own voice, and a city that learns to fix things before you complain), "Today vs Saathi", the two sourced facts and the six-chapter rail. | FAIL: step 2 expect: locator.waitFor: Timeout 4000ms exceeded. | FAIL: step 2 expect: locator.waitFor: Timeout 4000ms exceeded. | Coordinator (the Vercel project's Deployment Protection; the setting is in the Vercel dashboard, `web/vercel.json` is the Coordinator's file) | [1440x900](img/2026-11-29-story-preview-1440x900-02.jpg) [390x844](img/2026-11-29-story-preview-390x844-02.jpg) |
| S1 | Open / at 1440x900 and 390x844. Within 2 seconds: the one line, Today vs Saathi, the two sourced facts and the six-chapter rail (DEMO-S.md S1) | FAIL: step 3 expect: locator.waitFor: Timeout 4000ms exceeded. | FAIL: step 3 expect: locator.waitFor: Timeout 4000ms exceeded. | Coordinator (same cause) | [1440x900](img/2026-11-29-story-preview-1440x900-03.jpg) [390x844](img/2026-11-29-story-preview-390x844-03.jpg) |

## Console errors

- 1440x900: Failed to load resource: the server responded with a status of 403 ()
- 1440x900: Provider's accounts list is empty.
- 1440x900: [GSI_LOGGER]: FedCM get() rejects with NetworkError: Error retrieving a token.
- 1440x900: Failed to load resource: the server responded with a status of 429 ()
- 390x844: Failed to load resource: the server responded with a status of 403 ()
- 390x844: Provider's accounts list is empty.

## Failed requests

- 1440x900: HTTP 403 https://vercel.com/api/jwt
- 1440x900: HTTP 429 https://o205439.ingest.sentry.io/api/1323670/envelope/?sentry_key=d00780d432ac4ccf882f60dd02062e14&sentry_version=7&sentry_client=sentry.javascript.browser%2F7.111.0
- 390x844: HTTP 403 https://vercel.com/api/jwt

## Broken images (naturalWidth 0)

None.

## Slow loads (over 3 s)

None.

## Notes

**First failure: the story preview is protected, so nothing of it could be walked.**

- Target: the preview of branch `story` at 303391a (= origin/story, created 18:48 IST, Ready): https://indore-saathi-7khvfwbqe-hrizzup.vercel.app. The stable alias https://indore-saathi-git-story-hrizzup.vercel.app answers the same way (origin/story has moved on since, to 717f9cf; the alias follows the newest commit, the hashed address does not). Both give `302` to `https://vercel.com/sso-api?url=...`, and a browser lands on "Log in to Vercel" ([1440x900](img/2026-11-29-story-preview-1440x900-02.jpg), [390x844](img/2026-11-29-story-preview-390x844-02.jpg)). Neither "Today vs Saathi" nor the one line ever appears. The console errors above (403 on `vercel.com/api/jwt`, the Google sign-in notices) are Vercel's login page, not Saathi.
- I did not sign in, and I did not use the OIDC token header, `vercel curl`, a share link or the Vercel MCP's access link, because the verify skill says to report a protected preview and never to try to get past it, and nothing in my request says yes to it. (DECISIONS 109 records the OIDC header from `vercel env run` as the way earlier gates reached protected previews; that was done with a yes in chat, which I do not have for this run.)
- Judge-visible if it stayed on: anyone opening the preview address sees only the Vercel login. Production is not protected (`curl` 200), so the judges' link is fine; this affects only previews.

**One-line fix, either of these:**

1. Turn off Vercel Authentication for Preview deployments on the `indore-saathi` project (Settings, Deployment Protection), then rerun the command below. Switch it back on afterwards if you want it on.
2. Or say yes, in chat, to a walk that sends the project's own OIDC token as the `x-vercel-trusted-oidc-idp-token` header through `vercel env run`, set only for the preview's own host (the way `docs/verify/gateO-lib.mjs` does). `verify.mjs` cannot add a header, so that walk runs through a script of mine under `docs/verify/` with DEMO-S.md as its charter.

Rerun, once the preview opens (the full S1 to S7 charter is not written yet: I will write it from DEMO-S.md against the real pages once I can see them; this steps file is only the access probe plus S1's first words):

`node /Users/hrishikesh/code/indore-saathi/.claude/skills/kit/skills/verify/scripts/verify.mjs --url https://indore-saathi-7khvfwbqe-hrizzup.vercel.app --steps docs/verify/steps-story-preview.json --slug story-preview`

**What I did instead.** The skill's other option is to verify production. DEMO.md describes production (the tour at `/tour`), and the story branch changes those lines, so the walk of DEMO.md on production is in `docs/verify/gate-prod-20261129-1900.md`: 22 of 24 lines pass on production at both sizes, 1 passes on a local run, 1 was not pressed. It says nothing about the story branch.

**Not verified at all, for the story preview:** S1 to S7, and G1 to G3 and O1 to O6 as the story changes them (G2 on `/map`, "2 reports" instead of "2 people reported this", `/tour` redirecting to `/`, the "Back to the story" link on the nine tool pages, the cap notice wording "has used its demo budget").
