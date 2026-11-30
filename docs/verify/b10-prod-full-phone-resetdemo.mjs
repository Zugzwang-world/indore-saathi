import { pj, mapState } from './b10-prod-full-phone-lib.mjs';
const r = await pj('/api/reset?room=bench-b10-prod-p', { method: 'POST' });
const m = await mapState('demo');
console.log('reset demo on the preview:', r.status, 'live pins', m.live.length, 'simulated', m.simulated);
