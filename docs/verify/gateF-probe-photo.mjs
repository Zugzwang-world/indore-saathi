import { pj, pf, ROOM } from './gateF-lib.mjs';
const m = await pj(`/api/map?room=${ROOM}`);
const mine = ((m.body || {}).pins || []).filter((p) => !p.simulated);
console.log('pins', JSON.stringify(mine.map((p) => ({ id: p.id, count: p.count, verified: p.verified }))));
for (const p of mine) {
  const i = await pj(`/api/issue/pin?room=${ROOM}&id=${p.id}`);
  const b = i.body || {};
  console.log('issue', i.status, 'photos', JSON.stringify((b.photos || []).map((x) => ({ id: x.id, report_id: x.report_id, badge: x.badge, url: x.url }))), 'keys', Object.keys(b).join(','));
  for (const ph of (b.photos || [])) {
    const u = ph.url || `/api/issue/photo?room=${ROOM}&id=${ph.id || ph.report_id}`;
    const r = await pf(u); console.log('photo', u.slice(0, 90), r.status, r.headers.get('content-type'));
  }
}
const st = await (await import('node:fs')).promises.readFile(`/Users/hrishikesh/code/indore-saathi/out/gateF-desktop-${ROOM}-state.json`, 'utf8').catch(() => null);
if (st) { const j = JSON.parse(st); for (const o of j.origins || []) for (const l of o.localStorage || []) if (l.name.startsWith('saathi.story.state')) { const s = JSON.parse(l.value); console.log('story report', JSON.stringify(s.report && { report_id: s.report.report_id, photo: s.report.photo, pin: s.report.pin && s.report.pin.id })); } }
