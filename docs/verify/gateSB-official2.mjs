// Gate S part B recheck on b4d4b8a: /official at 1440x900 and 390x844, live room, no paid call (page loads and a click on a pin; nothing is asked or written).
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, overflow, pj, ROOM } from './gateSB-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: true });
const SIZES = [{ w: 1440, h: 900, mobile: false, tag: '1440' }, { w: 390, h: 844, mobile: true, tag: '390' }];
const api = [];
const measure = (page) => page.evaluate(() => {
  const link = document.querySelector('a.back-story'); const lr = link.getBoundingClientRect();
  const cn = (el) => String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className);
  const cat = (el) => el.closest('.ov-drawer, [class*="drawer"]') ? 'drawer' : el.closest('.queue') ? 'queue' : el.closest('header, .pbar') ? 'header' : el.closest('.rm-map, .maplibregl-map') ? 'map' : 'other';
  const ov = (r) => ({ w: Math.min(lr.right, r.right) - Math.max(lr.left, r.left), h: Math.min(lr.bottom, r.bottom) - Math.max(lr.top, r.top) });
  // is `el` really painted at the middle of the overlap (not scrolled out or clipped under another element)?
  const painted = (el, r) => { const o = ov(r); const x = Math.max(lr.left, r.left) + o.w / 2, y = Math.max(lr.top, r.top) + o.h / 2; return document.elementsFromPoint(x, y).filter((e) => e !== link && !link.contains(e)).slice(0, 1).some((e) => e === el || el.contains(e) || e.contains(el)); };
  const textHits = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim() || link.contains(n.parentElement)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n);
    for (const r of rg.getClientRects()) { const o = ov(r); if (o.w > 1 && o.h > 1 && painted(n.parentElement, r)) { textHits.push({ cat: cat(n.parentElement), text: n.textContent.trim().slice(0, 36), w: Math.round(o.w), h: Math.round(o.h) }); break; } }
  }
  const cardHits = [];
  for (const el of document.querySelectorAll('.qc, .plan, .plan-fold, .pd-card, .pd-block, .ov-drawer, .queue > *, header a, header button, .pbar a, .pbar button, .pbar span')) {
    if (link.contains(el) || el.contains(link)) continue;
    const r = el.getBoundingClientRect(); const o = ov(r); if (o.w > 0.5 && o.h > 0.5 && painted(el, r)) cardHits.push({ cat: cat(el), cls: cn(el).slice(0, 30), text: (el.innerText || '').replace(/\s+/g, ' ').slice(0, 30), overlapW: Math.round(o.w * 10) / 10, overlapH: Math.round(o.h) });
  }
  return { link: { x: Math.round(lr.x), y: Math.round(lr.y), w: Math.round(lr.width), h: Math.round(lr.height), pos: getComputedStyle(link).position }, textHits, cardHits, drawer: !!document.querySelector('.ov-drawer'), drawerText: ((document.querySelector('.ov-drawer') || {}).innerText || '').replace(/\s+/g, ' ').slice(0, 80) };
});
try {
  for (const S of SIZES) {
    const ctx = await newCtx(browser, { w: S.w, h: S.h, mobile: S.mobile });
    const page = await ctx.newPage();
    watch(page, `official-${S.tag}`);
    page.on('request', (r) => { if (r.url().includes('/api/') && r.method() !== 'GET') api.push(`${r.method()} ${r.url().replace(BASE, '').split('?')[0]}`); });
    await page.goto(`${BASE}/official?room=${ROOM}`, { waitUntil: 'load' });
    await page.locator('a.back-story').waitFor({ state: 'visible', timeout: 15000 });
    await sleep(3500);
    // click a pin on the map so the drawer opens on it
    const dots = await page.locator('.rm-map button.rm-dot').evaluateAll((els) => els.map((e, i) => { const r = e.getBoundingClientRect(); return { i, x: r.x + r.width / 2, y: r.y + r.height / 2 }; }));
    const vis = dots.filter((d) => d.x > (S.mobile ? 30 : 480) && d.x < S.w - 80 && d.y > (S.mobile ? 160 : 120) && d.y < (S.mobile ? 560 : S.h - 100));
    let clicked = null;
    if (!S.mobile && vis.length) { const d = vis.find((x) => true) && vis[Math.floor(vis.length / 2)]; clicked = { pin: { x: Math.round(d.x), y: Math.round(d.y) }, candidates: vis.length }; await page.mouse.click(d.x, d.y); await sleep(2200); }
    if (S.mobile) { const qc = page.locator('.qc').first(); await qc.scrollIntoViewIfNeeded(); await qc.click(); clicked = { card: 'first queue card' }; await sleep(2200); }
    const m = await measure(page);
    res.timings[`official2-${S.tag}`] = { clicked, ...m };
    const bad = m.textHits.filter((h) => h.cat !== 'map'); const edge = m.cardHits.filter((h) => h.overlapW > 4);
    check('official', `${S.tag}: after clicking a pin (drawer ${m.drawer ? 'open: "' + m.drawerText.slice(0, 36) + '..."' : 'NOT open'}), "Back to the story" covers no queue card, drawer line or header link`, ok(bad.length === 0 && edge.length === 0), `${clicked ? JSON.stringify(clicked) : 'nothing to click'}; link at (${m.link.x}, ${m.link.y}) ${m.link.w}x${m.link.h} ${m.link.pos}; painted text covered: ${JSON.stringify(bad)}; cards, drawer or header links overlapped by more than 4 px: ${JSON.stringify(edge)}; any overlap at all with a card or link: ${JSON.stringify(m.cardHits)}`);
    await shot(page, `official2-${S.tag}-pin-open`);
    await shot(page, `official2-${S.tag}-link-crop`, { clip: { x: Math.max(0, m.link.x - 160), y: Math.max(0, m.link.y - 100), width: Math.min(S.w - Math.max(0, m.link.x - 160), 480), height: Math.min(S.h - Math.max(0, m.link.y - 100), 240) } });
    // scroll the queue and the drawer to their ends, then measure again (the link is fixed)
    await page.evaluate(() => { for (const el of document.querySelectorAll('.queue, .ov-drawer, .ov-side, aside')) el.scrollTop = el.scrollHeight; scrollTo(0, document.body.scrollHeight); });
    await sleep(700);
    const m2 = await measure(page); const bad2 = m2.textHits.filter((h) => h.cat !== 'map').concat(m2.cardHits.filter((h) => h.overlapW > 4));
    check('official', `${S.tag}: same after scrolling the queue, the drawer and the page to their ends`, ok(bad2.length === 0), `link at (${m2.link.x}, ${m2.link.y}); painted text covered or card overlap above 4 px: ${JSON.stringify(bad2)}; any overlap: ${JSON.stringify(m2.cardHits)}`);
    await shot(page, `official2-${S.tag}-scrolled`);
    await overflow(page, `official2-${S.tag}`, S.w);
    await ctx.close();
  }
  check('official', 'no paid call: only page loads and a pin click', ok(api.length === 0), `non-GET /api requests: ${JSON.stringify(api)}`);
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
