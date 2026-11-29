// Gate S part B recheck on b4d4b8a: chapters 4 and 6 of the FINISHED live rooms (t-sb3d02 desktop, t-sb8p07 phone) on the new build: page loads only, no paid call (every POST to /api is listed).
import { existsSync, arg, BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, overflow, join, ROOM, W, H, phone, stateFile } from './gateSB-lib.mjs';
res.spend_before = await spend();
// Guard: a `t-` room opened with no saved browser state is reset by the story, and an emptied room makes City Ops generate its posts (paid). Only run on an intact finished room with its saved state.
import { pj as _pj } from './gateSB-lib.mjs';
const sf = stateFile();
const intact = await (async () => { const m = await _pj(`/api/map?room=${ROOM}`); const o = await _pj(`/api/ops/state?room=${ROOM}`); const live = ((m.body && m.body.pins) || []).filter((p) => !p.simulated).length; return { live, group: ((o.body && o.body.group) || []).length }; })();
if (!existsSync(sf) || intact.live < 1 || intact.group < 8) { console.log('ABORT: room not intact or no saved state', sf, JSON.stringify(intact)); process.exit(3); }

const browser = await startBrowser({ gl: true });
const ctx = await newCtx(browser, { storageState: stateFile() });
const page = await ctx.newPage();
watch(page, 'live');
const api = [];
page.on('request', (r) => { const u = r.url(); if (u.includes('/api/') && r.method() !== 'GET') api.push(`${r.method()} ${u.replace(BASE, '').split('?')[0]}`); });
const hide = (v) => page.evaluate((v) => { const r = document.querySelector('.s-rail'); if (r) r.style.visibility = v; }, v);
const P = async (t, n) => { if (phone) await hide('hidden'); await sleep(150); const r = await pack(t, n); if (phone) await hide(''); return r; };
const SZ = phone ? '390' : '1440';
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(2500);
  await page.getByRole('button', { name: /^Chapter 4/ }).click(); await sleep(3000);
  if (!(await page.locator('#ch-4 .s-issue .issue-sheet').count())) { await page.locator('#ch-4 .s-map-chip').click(); await sleep(3000); }
  const cats = await page.locator('#ch-4 .s-counts li').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ')));
  check('S4L', `${SZ}: live finished room on the new build: counts show Garbage, Safety, Traffic (0), Water, Roads`, ok(['Garbage', 'Safety', 'Traffic', 'Water', 'Roads'].every((n) => cats.some((c) => c.startsWith(n))) && cats.some((c) => /^Traffic\s*0/.test(c))), JSON.stringify(cats));
  const tl = await page.locator('#ch-4 .s-issue .is-time li').evaluateAll((els) => els.map((e) => e.className));
  const watchBtn = (await page.locator('#ch-4 .s-do-btn').innerText()).trim();
  const btnStyle = await page.evaluate(() => { const b = document.querySelector('#ch-4 .s-do-btn'); const cs = getComputedStyle(b); return { color: cs.color, bg: cs.backgroundColor, border: cs.borderTopColor }; });
  check('S4L', `${SZ}: issue page timeline done to Fixed; the finished Watch button reads "${watchBtn}" with a transparent background (contrast)`, ok(tl.length === 7 && tl.every((c) => /done/.test(c)) && /transparent|rgba\(0, 0, 0, 0\)/.test(btnStyle.bg)), JSON.stringify({ tl: tl.join(','), btnStyle }));
  await P(page.locator('#ch-4'), phone ? '10-ch4-together-390-live' : '09-ch4-together-1440-live');
  await page.getByRole('button', { name: /^Chapter 6/ }).click();
  await page.locator('#ch-6 .md-card').first().waitFor({ state: 'visible', timeout: 25000 });
  await sleep(3500);
  const m = await page.evaluate(() => {
    const row = document.querySelector('#ch-6 .s-learn-row'); const panel = document.querySelector('#ch-6 .s-learn');
    const out = { panelW: Math.round(panel.getBoundingClientRect().width), cols: getComputedStyle(row).gridTemplateColumns, over: [], overlaps: [] };
    for (const k of row.children) { const kr = k.getBoundingClientRect(); let mx = 0; for (const el of k.querySelectorAll('*')) { const r = el.getBoundingClientRect(); if (r.width > 1 && r.height > 1) mx = Math.max(mx, r.right - kr.right); } out.over.push({ w: Math.round(kr.width), scrollW: k.scrollWidth, clientW: k.clientWidth, past: Math.round(mx) }); }
    const leaves = [...row.querySelectorAll('*')].filter((e) => !e.children.length && (e.textContent || '').trim()).map((e) => ({ e, r: e.getBoundingClientRect() })).filter((x) => x.r.width > 1 && x.r.height > 1);
    for (let i = 0; i < leaves.length; i++) for (let j = i + 1; j < leaves.length; j++) { const a = leaves[i].r, b = leaves[j].r; const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (w > 2 && h > 2) out.overlaps.push(`${leaves[i].e.textContent.trim().slice(0, 20)} x ${leaves[j].e.textContent.trim().slice(0, 20)}`); }
    out.cutLabels = [...document.querySelectorAll('#ch-6 .md-backtest svg text')].filter((t) => t.getBoundingClientRect().right > document.querySelector('#ch-6 .md-backtest').getBoundingClientRect().right + 1).map((t) => t.textContent);
    const lab = document.querySelector('#ch-6 .md-learned .md-delta-label'); out.labelW = lab && Math.round(lab.getBoundingClientRect().width);
    return out;
  });
  check('S6L', `${SZ}: live finished room, chapter 6 bottom row on the new build: nothing cut, nothing overlapping`, ok(m.over.every((o) => o.past <= 1 && o.scrollW <= o.clientW + 1) && m.overlaps.length === 0 && m.cutLabels.length === 0 && m.labelW >= 150), JSON.stringify(m));
  const cards = await page.locator('#ch-6 .md-card').evaluateAll((els) => els.map((e) => !!e.querySelector('.md-done')));
  await P(page.locator('#ch-6 .s-grid'), phone ? '14-ch6-learns-390-live' : '13-ch6-learns-1440-live');
  await overflow(page, 'live', W);
  check('S6L', `${SZ}: no sideways scroll`, ok(res.timings['overflow:live'] === 'none'), res.timings['overflow:live']);
  const sp = await spend();
check('S6L', `${SZ}: no paid call: the only non-GET request is City Ops opening on an intact room (POST /api/ops/open), and the ledger did not move`, ok(api.every((a) => a === 'POST /api/ops/open') && JSON.stringify(sp) === JSON.stringify(res.spend_before)), `non-GET requests ${JSON.stringify([...new Set(api)])}; spend ${JSON.stringify(res.spend_before)} -> ${JSON.stringify(sp)}; card approved states ${cards}`);
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 'live-error').catch(() => {}); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
