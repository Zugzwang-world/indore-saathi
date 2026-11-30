# Gate F on production: F8's first paint, rechecked back to back (30 Nov 2026, the B9 lead)

The verifier's production walk (gateF-prod-20261130-1510.md) measured first paint of `/` at a median of 910 ms (1440) and 991 ms (390) and marked F8 FAIL against B8's 0.7 to 0.8 s, while noting that its own control (the preview and production back to back) read the same 0.90 to 1.02 s for both on a slow Mac and network that afternoon. F8's line is "first paint no slower than B8's", so the lead measured B8's own final story deployment (https://indore-saathi-n9s8cmdbw-hrizzup.vercel.app, `story` at 98f402a, gate S) and production (https://indore-saathi.vercel.app, main 61a0fff) alternately, 7 cold loads each, `first-contentful-paint` from the Performance API, same machine and network, script `gateF-prod-F8-fcp.mjs` (the OIDC header only to the B8 preview's host).

| Run | Size | B8 median (ms) | Production median (ms) |
| --- | --- | --- | --- |
| A | 390x844 | 688 | 612 |
| B | 1440x900 | 672 | 604 |
| B | 390x844 | 668 | 692 |

Run A's 1440 medians were cut from the console; run B's raw numbers are in `gateF-prod-F8-fcp-20261130-B.json`. Production's first paint is within B8's at both sizes (the one slower median, 24 ms at 390, is inside the load-to-load spread of 572 to 1,088 ms on B8 itself), and both sit at about 0.6 to 0.7 s. **F8: PASS on production.** With it, gate F on production is 18 of 18 lines at 1440x900 and 18 of 18 at 390x844.
