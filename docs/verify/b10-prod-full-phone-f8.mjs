// Gate F, F8: first paint of `/` (median of 5 cold loads, a fresh browser context each: no cache) against B8's 0.7 to 0.8 s (S1), measured the way gate S did:
// time from navigation start until the header, its line and the QR are all visible; also first-contentful-paint and what loads. Then no sideways scroll on every
// chapter of a fresh room (scrolled through one by one) and on the finished page. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, overflow, note, W, H, phone, ROOM, SZ } from './b10-prod-full-phone-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
try {
  const runs = [];
  for (let i = 0; i < 5; i++) {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    watch(page, `f8-${i}`);
    const t0 = Date.now();
    await page.goto(`${BASE}/?room=t-f8${phone ? 'p' : 'd'}0${i}a`, { waitUntil: 'commit' });
    await page.waitForFunction(() => {
      const h = document.querySelector('#ch-1-h'); const l = document.querySelector('.ld-line'); const q = document.querySelector('.ld-qr canvas, .ld-qr svg, .ld-qr img');
      const vis = (e) => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      return vis(h) && vis(l) && vis(q);
    }, null, { timeout: 20000, polling: 'raf' });
    const allVisible = Date.now() - t0;
    const m = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      const res = performance.getEntriesByType('resource');
      return { fcp: fcp ? Math.round(fcp.startTime) : null, resp_start: Math.round(nav.responseStart), dcl: Math.round(nav.domContentLoadedEventEnd), requests: res.length, kb: Math.round(res.reduce((a, r) => a + (r.transferSize || 0), 0) / 1024), js: res.filter((r) => /\.js/.test(r.name)).length };
    });
    runs.push({ i, all_visible_ms_from_commit: allVisible, ...m });
    await ctx.close();
  }
  res.timings.first_paint_runs = runs;
  const mAll = med(runs.map((r) => r.all_visible_ms_from_commit));
  const mFcp = med(runs.filter((r) => r.fcp != null).map((r) => r.fcp));
  res.timings.first_paint_median_ms = { header_line_qr_visible: mAll, fcp: mFcp };
  note(`5 cold loads: header+line+QR visible ${runs.map((r) => r.all_visible_ms_from_commit).join(', ')} ms (median ${mAll}); FCP ${runs.map((r) => r.fcp).join(', ')} ms (median ${mFcp}); first-screen transfer ${runs.map((r) => r.kb).join(', ')} KB, ${runs[0].requests} requests`);
  check('F8', 'first paint of `/` (header, line and QR visible; median of 5 cold loads) is no slower than B8\'s 0.7 to 0.8 s', ok(mAll <= 850), `median ${mAll} ms (runs ${runs.map((r) => r.all_visible_ms_from_commit).join(', ')}); FCP median ${mFcp} ms; first-screen transfer ${runs.map((r) => r.kb).join('/')} KB`);

  // Every chapter: no sideways scroll
  const ctx = await newCtx(browser);
  const page = await ctx.newPage();
  watch(page, 'f8-ch');
  await page.goto(`${BASE}/?room=t-f8${phone ? 'p' : 'd'}00z`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached' });
  await sleep(2500);
  const per = {};
  for (let n = 1; n <= 6; n++) {
    await page.evaluate((n) => document.getElementById(`ch-${n}`).scrollIntoView({ block: 'start', behavior: 'instant' }), n);
    await sleep(2200);
    const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth, iw: window.innerWidth, over: [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > window.innerWidth + 2 && getComputedStyle(e).position !== 'fixed' && !e.closest('.pt-progress, .oc-agents, .gs-stage, [class*=scroll]'); }).slice(0, 4).map((e) => `${e.tagName.toLowerCase()}.${String(e.className).slice(0, 40)} right=${Math.round(e.getBoundingClientRect().right)}`) }));
    per[n] = o;
    await shot(page, 'F8', `chapter-${n}`);
  }
  res.timings.chapter_scrollwidth = per;
  for (let n = 1; n <= 6; n++) {
    const o = per[n];
    check('F8', `chapter ${n} at ${W}px: no sideways scroll (scrollWidth <= innerWidth)`, ok(Math.max(o.sw, o.bw) <= o.iw), `scrollWidth ${o.sw}, body ${o.bw}, innerWidth ${o.iw}${o.over.length ? '; wide elements: ' + o.over.join(', ') : ''}`);
  }
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 900)); }
finally { await finish(browser); }
