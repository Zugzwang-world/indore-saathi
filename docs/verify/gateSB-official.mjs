// Gate S part B, recheck 2 (717f9cf): /official at 1440x900 and 390x844: "Back to the story" covers no queue card or text. Read-only: uses my own sandbox room (a finished run: it has a live pin in the queue) and the city-seeded background.
import { BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, overflow, note, join, ROOM } from './gateSB-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: true });
const SIZES = [{ w: 1440, h: 900, mobile: false, tag: '1440' }, { w: 390, h: 844, mobile: true, tag: '390' }];
try {
  for (const S of SIZES) {
    const ctx = await newCtx(browser, { w: S.w, h: S.h, mobile: S.mobile });
    const page = await ctx.newPage();
    watch(page, `official-${S.tag}`);
    await page.goto(`${BASE}/official?room=${ROOM}`, { waitUntil: 'load' });
    await page.locator('a.back-story').waitFor({ state: 'visible', timeout: 15000 });
    await sleep(3500); // the queue and the map settle
    const m = await page.evaluate(() => {
      const link = document.querySelector('a.back-story');
      const lr = link.getBoundingClientRect();
      const inter = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      const hits = [];
      const all = [...document.body.querySelectorAll('*')];
      for (const el of all) {
        if (el === link || link.contains(el) || el.contains(link)) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        const isMedia = /^(IMG|SVG|CANVAS|BUTTON|INPUT|VIDEO)$/i.test(el.tagName);
        const card = /card|queue|qc|pin-row|official|detail/i.test(el.className && el.className.baseVal === undefined ? el.className : String(el.className.baseVal || ''));
        const a = inter(lr, r);
        if (a > 4 && (own || isMedia || card)) hits.push({ tag: el.tagName.toLowerCase(), cls: String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className).slice(0, 60), text: (el.innerText || '').replace(/\s+/g, ' ').slice(0, 50), area: Math.round(a), z: cs.zIndex, pos: cs.position });
      }
      // what is topmost at the link's centre and corners (elementsFromPoint, minus the link)
      const pts = [[lr.left + 2, lr.top + 2], [lr.right - 2, lr.top + 2], [lr.left + 2, lr.bottom - 2], [lr.right - 2, lr.bottom - 2], [lr.left + lr.width / 2, lr.top + lr.height / 2]];
      const under = pts.map(([x, y]) => document.elementsFromPoint(x, y).filter((e) => e !== link && !link.contains(e)).slice(0, 2).map((e) => `${e.tagName.toLowerCase()}.${String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).split(' ')[0]}`).join(' > '));
      const queue = document.querySelector('.queue, .of-queue, [class*="queue"], aside, .officials-list');
      const q = queue ? queue.getBoundingClientRect() : null;
      return { link: { x: Math.round(lr.x), y: Math.round(lr.y), w: Math.round(lr.width), h: Math.round(lr.height), pos: getComputedStyle(link).position, cls: link.className }, queue: q && { x: Math.round(q.x), w: Math.round(q.width), right: Math.round(q.right), cls: String(queue.className).slice(0, 50) }, hits, under, vw: innerWidth, vh: innerHeight };
    });
    res.timings[`official-${S.tag}`] = m;
    const queueRight = m.queue ? m.queue.right : null;
    const textHits = m.hits.filter((h) => h.text && !/^$/.test(h.text));
    check('official', `${S.tag}: "Back to the story" covers no queue card or text`, ok(textHits.length === 0), `link at (${m.link.x}, ${m.link.y}) ${m.link.w}x${m.link.h} ${m.link.pos}; queue ${JSON.stringify(m.queue)}; overlapping text/media elements: ${JSON.stringify(m.hits)}; topmost under link at its corners and centre: ${JSON.stringify(m.under)}`);
    await overflow(page, `official-${S.tag}`, S.w);
    await shot(page, `official-${S.tag}`);
    await shot(page, `official-${S.tag}-link-crop`, { clip: { x: Math.max(0, m.link.x - 140), y: Math.max(0, m.link.y - 120), width: Math.min(S.w - Math.max(0, m.link.x - 140), 460), height: Math.min(S.h - Math.max(0, m.link.y - 120), 260) } });
    await ctx.close();
  }
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
