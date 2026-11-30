import { pj, mapState } from './gateF-lib.mjs';
const r = await pj('/api/reset?room=demo', { method: 'POST' });
const m = await mapState('demo');
console.log('reset demo on the preview:', r.status, 'live pins', m.live.length, 'simulated', m.simulated);
