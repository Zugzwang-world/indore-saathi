// Gate C6 (B10 core freeze): the adapter self-tests, run LOCALLY in dry-run against room bench-b10-prod-c (the preview holds the live WhatsApp keys, so its ?test= hooks refuse by design).
// How it was run (the compiled copy lives outside the repo, in a temp folder; nothing was written into web/):
//   cd web && npx tsc -p api --noEmit false --allowImportingTsExtensions false --rootDir . --outDir /private/tmp/claude-501/gateC-wa   (then this file beside the output, node_modules linked)
//   for k in greeting report status; do WHATSAPP_DRY_RUN=1 node --env-file=<repo>/.env run-c6.mjs $k; done      (no WHATSAPP_TOKEN in that env; nothing goes to Meta)
import { adapterSelfTest } from './server/whatsapp/selftest.js';
const kind = process.argv[2];
console.log('WHATSAPP_DRY_RUN=', process.env.WHATSAPP_DRY_RUN, 'token set:', !!process.env.WHATSAPP_TOKEN);
const out = await adapterSelfTest(kind, 'bench-b10-prod-c');
console.log(JSON.stringify(out, null, 1));
