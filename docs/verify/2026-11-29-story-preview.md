# Verify: The story preview (branch story, 303391a): access probe, then S1 as the first judge line, 2026-11-29

- URL: https://indore-saathi-7khvfwbqe-hrizzup.vercel.app
- Sizes: 1440x900, 390x844
- Result: **FAIL**, 0 of 2 demo-path lines pass
- Raw results: 2026-11-29-story-preview.json

| Line | Demo path | 1440x900 | 390x844 | Owner | Evidence |
| --- | --- | --- | --- | --- | --- |
| access | Charter: a judge opens the story preview at / with no login. S1: within 2 seconds the one line (Indore's living map: explore the city, report in your own voice, and a city that learns to fix things before you complain), "Today vs Saathi", the two sourced facts and the six-chapter rail. | FAIL: step 2 expect: locator.waitFor: Timeout 4000ms exceeded. | FAIL: step 2 expect: locator.waitFor: Timeout 4000ms exceeded. | ? | [1440x900](img/2026-11-29-story-preview-1440x900-02.jpg) [390x844](img/2026-11-29-story-preview-390x844-02.jpg) |
| S1 | Open / at 1440x900 and 390x844. Within 2 seconds: the one line, Today vs Saathi, the two sourced facts and the six-chapter rail (DEMO-S.md S1) | FAIL: step 3 expect: locator.waitFor: Timeout 4000ms exceeded. | FAIL: step 3 expect: locator.waitFor: Timeout 4000ms exceeded. | ? | [1440x900](img/2026-11-29-story-preview-1440x900-03.jpg) [390x844](img/2026-11-29-story-preview-390x844-03.jpg) |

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

Verifier: fill Owner for every FAIL from the lanes table in CLAUDE.md, and add one line per finding a judge would notice.
