import { startBrowser, newCtx, BASE, sleep } from './gateSB-lib.mjs';
for (const [w, h, m] of [[390, 844, true], [1440, 900, false]]) {
  const b = await startBrowser({ gl: false }); const c = await newCtx(b, { w, h, mobile: m }); const p = await c.newPage();
  await p.goto(`${BASE}/?room=t-sb9r${w === 390 ? '01' : '02'}`, { waitUntil: 'load' }); await sleep(3000);
  const r = await p.evaluate(() => performance.getEntriesByType('resource').map((e) => `${e.name.replace(location.origin, '').split('/').pop().slice(0, 40)}:${Math.round((e.transferSize || 0) / 1024)}kb`));
  console.log(w, r.length, 'requests;', 'media/3d:', r.filter((x) => /loop|\.glb|\.mp4|\.jpg|\.png|circle/.test(x)).join(', ') || 'none');
  const bytes = await p.evaluate(() => Math.round(performance.getEntriesByType('resource').reduce((a, e) => a + (e.transferSize || 0), 0) / 1024));
  console.log('  transferred on first open:', bytes, 'kb (resource entries)');
  await b.close();
}
