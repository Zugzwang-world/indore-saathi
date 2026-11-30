import { pj } from './gateF-lib.mjs';
const h = await pj('/api/health');
console.log(h.status, JSON.stringify(h.body).slice(0, 1200));
