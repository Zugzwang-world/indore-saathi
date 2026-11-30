import { pj } from './b10-prod-full-phone-lib.mjs';
const h = await pj('/api/health');
console.log(h.status, JSON.stringify(h.body).slice(0, 1200));
