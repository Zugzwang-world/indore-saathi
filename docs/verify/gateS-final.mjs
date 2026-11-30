#!/usr/bin/env node
// Gate S part A, the last step: reset `demo` to its seed (the call /presenter's button makes), confirm it holds only the seeded pins, no ops tasks and the
// auto crew OFF, read the spend, and read `city` (GET only) for its signature. Report-only.
import { createHash } from 'node:crypto';
import { res, check, ok, save, spend, autoCrew, pj, mapState } from './gateS-lib.mjs';
res.spend_before = await spend();
const r = await pj('/api/reset?room=demo', { method: 'POST' });
const m = await mapState('demo');
const st = await pj('/api/ops/state?room=demo');
const health = await pj('/api/health');
const city = await pj(`/api/map?room=city&cb=${Date.now()}`);
const pins = ((city.body && city.body.pins) || []).map((p) => [p.id, p.count, p.status, p.last_at, p.kind, !!p.simulated]).sort((a, b) => String(a[0]).localeCompare(String(b[0])));
const sig = createHash('sha1').update(JSON.stringify(pins)).digest('hex').slice(0, 12);
res.final = { reset_status: r.status, demo_pins: m.total, demo_simulated: m.simulated, demo_live: m.live.length, ops_tasks: ((st.body || {}).tasks || []).length, ops_opened: (st.body || {}).opened, auto_crew: (st.body || {}).auto_crew, capped: health.body && health.body.capped, city_pins: pins.length, city_live: pins.filter((p) => !p[5]).length, city_sig: sig };
check('final', 'demo reset to its seed: only the 52 seeded pins, no live pin, no ops task, the auto crew is OFF', ok(r.status === 200 && m.live.length === 0 && m.total === 52 && res.final.ops_tasks === 0 && res.final.auto_crew === false), res.final);
check('final', 'city untouched: same pin signature as gate P (28 Nov 01:30 IST, f3a2147504cf)', ok(sig === 'f3a2147504cf'), { sig, pins: pins.length, live: res.final.city_live });
res.spend_after = await spend();
save();
console.log('spend', JSON.stringify(res.spend_before));
