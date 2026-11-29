import { pj, spend, ROOM } from './gateSB-lib.mjs';
const m = await pj(`/api/map?room=${ROOM}&cb=${Date.now()}`);
const pins = (m.body && m.body.pins) || [];
console.log('pins', pins.length, 'live', pins.filter((p) => !p.simulated).map((p) => `${p.id} ${p.kind} ${p.place_name} count=${p.count} ${p.status} ver=${p.verified}`));
const kinds = {}; for (const p of pins) { const k = `${p.kind}/${p.category || '-'}`; kinds[k] = (kinds[k] || 0) + 1; }
console.log(JSON.stringify(kinds));
console.log(JSON.stringify(await spend()));
