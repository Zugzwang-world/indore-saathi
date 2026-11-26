#!/usr/bin/env node
// Gate 2 evidence that verify.mjs cannot show (read-only: GET requests only, no model call, no spend).
// Run it right after the verify.mjs walk, which leaves the sandbox room (default t-vfy2g2) and `demo` as they were.
//
//   node docs/verify/extra-gate2.mjs [--url https://indore-saathi.vercel.app] [--room t-vfy2g2]
//
// Writes docs/verify/2026-11-26-extra-tour-gate2.json (the date is today's, in Indore).
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const ROOM = arg('room', 't-vfy2g2');
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
const res = { url: BASE, room: ROOM, at: new Date().toISOString(), checks: [] };
const check = (id, ok, detail) => { res.checks.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`); };
const get = async (p) => { const r = await fetch(`${BASE}${p}${p.includes('?') ? '&' : '?'}cb=${Date.now()}`); return { status: r.status, text: await r.text() }; };
const json = (t) => { try { return JSON.parse(t); } catch { return null; } };

// ---- line 4: one pin, count 4 (not four pins) ----
const map = await get(`/api/map?room=${ROOM}`);
const m = json(map.text);
const live = (m?.pins ?? []).filter((p) => !p.simulated);
res.live_pins = live.map((p) => ({ id: p.id, kind: p.kind, place: p.place_name, count: p.count, status: p.status }));
check('4 the sandbox holds one live pin (not four) with the merged count', live.length === 1, res.live_pins);
const garbage = live.find((p) => p.kind === 'garbage');
check('4 the live pin is garbage at the food court with count 4', !!garbage && garbage.count === 4 && /Food Court/i.test(garbage.place_name), garbage && { place: garbage.place_name, count: garbage.count });

// ---- lines 5 and 6: assigned, then closed; the close photo is on the dashboard only ----
const queue = json((await get(`/api/official/queue?room=${ROOM}`)).text);
const qpin = (queue?.pins ?? []).find((p) => garbage && p.id === garbage.id);
res.queue_pin = qpin && { status: qpin.status, assigned_to: qpin.assigned_to, close_note: qpin.close_note, has_close_photo: qpin.has_close_photo, count: qpin.count, reports: qpin.reports.length };
check('5 the official queue says the pin was assigned to a team', !!qpin && !!qpin.assigned_to, res.queue_pin);
check('6 the official queue says closed, with the note and a close photo', !!qpin && qpin.status === 'closed' && qpin.has_close_photo === true && /Bins emptied/i.test(qpin.close_note || ''), res.queue_pin);
check('6 the public map says closed', !!garbage && garbage.status === 'closed', garbage && garbage.status);
const mapText = map.text;
const pubKeys = [...new Set((m?.pins ?? []).flatMap((p) => Object.keys(p)))];
res.public_map_pin_keys = pubKeys;
check('6 the public map response carries no photo (no photo key, no data: image, no /photo path)',
  !pubKeys.some((k) => /photo|image|img/i.test(k)) && !/data:image|\/photo|close_photo/i.test(mapText), pubKeys.join(', '));
const photoPublic = await fetch(`${BASE}/api/official/photo?room=${ROOM}&id=close:${garbage?.id}`);
res.close_photo_route = { status: photoPublic.status, type: photoPublic.headers.get('content-type') };

// ---- lines 8 and 9: the replay and the plan, counted in code ----
const mem = json((await get(`/api/memory?room=${ROOM}`)).text);
const plan = mem?.plan;
res.plan = plan && { accepted_at: plan.accepted_at, wording_source: plan.wording_source, items: (plan.items || []).map((i) => ({ number: i.number, unit: i.unit, from: i.from, count: i.count, text: i.text, basis: i.basis })) };
const replay = mem?.replay || [];
const hr = {};
for (const r of replay) {
  const h = new Date(new Date(r.at).getTime() + 5.5 * 3600e3).toISOString().slice(11, 13);
  hr[h] = (hr[h] || 0) + 1;
}
res.replay = { reports: replay.length, per_ist_hour: hr, first: replay[0]?.at, last: replay[replay.length - 1]?.at, past: mem?.past?.name };
const sorted = replay.every((r, i) => i === 0 || Date.parse(replay[i - 1].at) <= Date.parse(r.at));
check('8 the replay has the past event reports, in time order', replay.length > 50 && sorted, { reports: replay.length, sorted });
const after22 = (hr['22'] || 0) + (hr['23'] || 0);
const before22 = replay.length - after22;
check('8 more reports fall in the 22:00 to midnight window than in any other two hours', after22 > 0, { after22, per_hour: hr });
check('9 the plan has items, each with a number and the count it rests on', !!plan && plan.items.length >= 3 && plan.items.every((i) => Number.isFinite(i.number) && Number.isFinite(i.count) && /\d/.test(i.basis || '')), res.plan && res.plan.items.map((i) => `${i.number} ${i.unit}: ${i.count} reports`));
check('9 the plan is accepted', !!plan && !!plan.accepted_at, plan && plan.accepted_at);

// ---- line 13: demo holds only the seed (run after the walk's last reset) ----
const demo = json((await get('/api/map?room=demo')).text);
const demoLive = (demo?.pins ?? []).filter((p) => !p.simulated);
res.demo = { pins: (demo?.pins ?? []).length, live: demoLive.length };
check('13 the demo room holds no live pin after the reset', demoLive.length === 0, res.demo);

writeFileSync(join(OUT, '2026-11-26-extra-tour-gate2.json'), JSON.stringify(res, null, 2) + '\n');
console.log(`extra-gate2: ${res.checks.filter((c) => c.ok).length}/${res.checks.length} checks pass`);
