// Gate S part B recheck on b4d4b8a: S6's layout after a full "Do it all for me" on the sample-data (mock) path, no paid call; then the retaken whiteboard shots of chapters 4 and 6 (1440 and 390 only).
import { arg, BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, overflow, note, join, ROOM, W, H, LABEL, phone } from './gateSB-lib.mjs';
res.spend_before = await spend();
const RETAKE = arg('retake', '0') === '1';
const browser = await startBrowser({ gl: true });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'm6');
const api = [];
page.on('request', (r) => { const u = r.url(); if (u.includes('/api/')) api.push(`${r.method()} ${u.replace(BASE, '').split('?')[0]}`); });
const story = () => page.evaluate((r) => JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}'), ROOM);
const hide = (v) => page.evaluate((v) => { const r = document.querySelector('.s-rail'); if (r) r.style.visibility = v; }, v);
const P = async (t, n) => { if (phone) await hide('hidden'); await sleep(150); const r = await pack(t, n); if (phone) await hide(''); return r; };
const SZ = `${W}`;
try {
  await page.goto(`${BASE}/?mock=1&room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForFunction(() => !/Setting up/.test((document.querySelector('.s-setup') || {}).innerText || ''), null, { timeout: 20000 });
  const t0 = Date.now();
  await page.getByRole('button', { name: /Do it all for me/ }).click();
  const stages = {};
  for (let i = 0; i < 600; i++) {
    await sleep(400);
    const s = await story(); const t = Math.round((Date.now() - t0) / 100) / 10;
    const stg = { report: !!s.report, watch: !!(s.watch && s.watch.done), closed: !!s.closed, decided: !!(s.decided && s.decided.length) };
    for (const [k, v] of Object.entries(stg)) if (v && !(k in stages)) stages[k] = t;
    const running = await page.locator('.s-auto').count();
    if (stg.report && stg.watch && stg.closed && stg.decided && !running) break;
    if (t > 200) break;
  }
  res.timings.do_it_all_mock_s = Math.round((Date.now() - t0) / 100) / 10; res.timings.stages = stages;
  check('S6m', `${SZ}: "Do it all for me" ran to the end on sample data`, ok(stages.report !== undefined && stages.watch !== undefined && stages.closed !== undefined && stages.decided !== undefined), `${res.timings.do_it_all_mock_s} s; stages ${JSON.stringify(stages)}`);
  await sleep(2000);
  await page.getByRole('button', { name: /^Chapter 6/ }).click();
  await page.locator('#ch-6 .md-card').first().waitFor({ state: 'visible', timeout: 20000 });
  await sleep(3500);
  await page.locator('#ch-6 .s-learn-row').scrollIntoViewIfNeeded(); await sleep(900);
  const m = await page.evaluate(() => {
    const R = (e) => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), right: Math.round(b.right), bottom: Math.round(b.bottom) }; };
    const row = document.querySelector('#ch-6 .s-learn-row'); const panel = document.querySelector('#ch-6 .s-learn');
    const kids = [...row.children];
    const out = { vw: innerWidth, panelW: Math.round(panel.getBoundingClientRect().width), cols: getComputedStyle(row).gridTemplateColumns, kids: [] };
    for (const k of kids) {
      const kr = k.getBoundingClientRect(); let maxOver = 0; let worst = '';
      for (const el of k.querySelectorAll('*')) {
        const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
        const over = r.right - kr.right; if (over > maxOver) { maxOver = over; worst = `${el.tagName.toLowerCase()}.${String(el.className.baseVal ?? el.className).split(' ')[0]}`; }
      }
      out.kids.push({ ...R(k), cls: k.className || k.firstElementChild?.className || '', scrollW: k.scrollWidth, clientW: k.clientWidth, maxOverflowPx: Math.round(maxOver), worst });
    }
    // overlaps between text-bearing leaf elements in the row
    const leaves = [...row.querySelectorAll('*')].filter((e) => !e.children.length && (e.textContent || '').trim() && getComputedStyle(e).visibility !== 'hidden');
    const rects = leaves.map((e) => ({ e, r: e.getBoundingClientRect() })).filter((x) => x.r.width > 1 && x.r.height > 1);
    const overlaps = [];
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i].r, b = rects[j].r; const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 2 && h > 2) overlaps.push(`${rects[i].e.textContent.trim().slice(0, 24)} x ${rects[j].e.textContent.trim().slice(0, 24)} (${Math.round(w)}x${Math.round(h)})`);
    }
    out.overlaps = overlaps;
    const lab = document.querySelector('#ch-6 .md-learned .md-delta-label'); out.labelW = lab ? Math.round(lab.getBoundingClientRect().width) : null; out.labelH = lab ? Math.round(lab.getBoundingClientRect().height) : null;
    const slow = document.querySelector('#ch-6 .md-slow'); out.slow = slow ? { w: Math.round(slow.getBoundingClientRect().width), h: Math.round(slow.getBoundingClientRect().height), text: slow.textContent } : null;
    const svgs = [...document.querySelectorAll('#ch-6 .md-backtest svg')].map((s) => { const sr = s.getBoundingClientRect(); const bt = document.querySelector('#ch-6 .md-backtest').getBoundingClientRect(); return { w: Math.round(sr.width), right: Math.round(sr.right), cardRight: Math.round(bt.right) }; });
    out.svgs = svgs;
    // text of the labels inside the charts that sit beyond the svg box
    const texts = [...document.querySelectorAll('#ch-6 .md-backtest svg text')].map((t) => { const b = t.getBoundingClientRect(); const bt = document.querySelector('#ch-6 .md-backtest').getBoundingClientRect(); return { t: t.textContent, cut: b.right > bt.right + 1 }; }).filter((x) => x.cut);
    out.chartTextCut = texts;
    // cards above the row
    out.cards = [...document.querySelectorAll('#ch-6 .md-card')].map((c) => ({ over: c.scrollWidth > c.clientWidth + 1 }));
    out.pageOverflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth + 1;
    return out;
  });
  res.layout = m;
  const bad = m.kids.filter((k) => k.maxOverflowPx > 1 || k.scrollW > k.clientW + 1);
  check('S6m', `${SZ}: bottom row, nothing is cut: no element runs past its card, no chart label is cut`, ok(bad.length === 0 && m.chartTextCut.length === 0 && m.svgs.every((s) => s.right <= s.cardRight + 1)), `panel ${m.panelW}px, columns ${m.cols}; cards ${JSON.stringify(m.kids.map((k) => ({ w: k.w, scrollW: k.scrollW, clientW: k.clientW, over: k.maxOverflowPx, worst: k.worst })))}; chart svgs ${JSON.stringify(m.svgs)}; cut chart labels ${JSON.stringify(m.chartTextCut)}`);
  check('S6m', `${SZ}: bottom row, nothing overlaps`, ok(m.overlaps.length === 0), m.overlaps.length ? JSON.stringify(m.overlaps) : `0 overlapping text pairs among ${m.kids.length} cards`);
  check('S6m', `${SZ}: bottom row is readable (learned label ${m.labelW}px wide, "SLOW" ${m.slow ? m.slow.w + 'x' + m.slow.h : 'n/a'})`, ok(m.labelW >= 150 && m.labelH <= 70 && (!m.slow || m.slow.h <= 26)), JSON.stringify({ labelW: m.labelW, labelH: m.labelH, slow: m.slow, cards: m.cards.filter((c) => c.over).length + ' cards wider than their box' }));
  check('S6m', `${SZ}: no sideways scroll on the page`, ok(!m.pageOverflow), String(m.pageOverflow));
  const rowBox = await page.locator('#ch-6 .s-learn-row').boundingBox();
  await shot(page, 'm6-bottom-row-view');
  await shot(page, 'm6-bottom-row-clip', { clip: { x: Math.max(0, Math.round(rowBox.x) - 12), y: Math.max(0, Math.round(rowBox.y) - 12), width: Math.min(W - Math.max(0, Math.round(rowBox.x) - 12), Math.round(rowBox.width) + 24), height: Math.min(H - Math.max(0, Math.round(rowBox.y) - 12), Math.round(rowBox.height) + 24) } });
  const api2 = api.filter((a) => a.startsWith('POST'));
  check('S6m', `${SZ}: no paid or server write call during the whole run`, ok(api2.length === 0), `${api.length} /api requests, POSTs ${JSON.stringify(api2)}`);

  if (RETAKE) {
    // chapter 4's done state (issue page open) and chapter 6, as the whiteboard shots
    await page.getByRole('button', { name: /^Chapter 4/ }).click(); await sleep(2500);
    if (!(await page.locator('#ch-4 .s-issue .issue-sheet').count())) { await page.locator('#ch-4 .s-map-chip').click(); await sleep(3000); }
    await P(page.locator('#ch-4'), phone ? '10-ch4-together-390' : '09-ch4-together-1440');
    await page.getByRole('button', { name: /^Chapter 6/ }).click(); await sleep(3500);
    await P(page.locator('#ch-6 .s-grid'), phone ? '14-ch6-learns-390' : '13-ch6-learns-1440');
  }
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 'm6-error').catch(() => {}); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
