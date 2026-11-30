// Gate S part B, S1: `/` at 1440x900, 390x844 and 360x800 in a fresh room each; /tour lands on / with the room kept. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, pj, overflow, note, join } from './gateSB-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser();
const SIZES = [
  { w: 1440, h: 900, mobile: false, room: 't-sb1d01', tag: '1440' },
  { w: 390, h: 844, mobile: true, room: 't-sb1p02', tag: '390' },
  { w: 360, h: 800, mobile: true, room: 't-sb1s03', tag: '360' },
];
try {
  for (const S of SIZES) {
    const ctx = await newCtx(browser, { w: S.w, h: S.h, mobile: S.mobile });
    const page = await ctx.newPage();
    watch(page, `s1-${S.tag}`);
    const t0 = Date.now();
    await page.goto(`${BASE}/?room=${S.room}`, { waitUntil: 'commit' });
    const want = {
      h1: page.getByRole('heading', { level: 1 }),
      oneline: page.locator('.s-oneline'),
      versus: page.locator('.sg-versus'),
      facts: page.locator('.sg-facts'),
      rail: page.locator('nav.s-rail'),
    };
    const seen = {};
    const deadline = Date.now() + 15000;
    while (Date.now() < deadline && Object.keys(seen).length < 5) {
      for (const [k, loc] of Object.entries(want)) if (!(k in seen) && await loc.first().isVisible().catch(() => false)) seen[k] = Date.now() - t0;
      await sleep(40);
    }
    const allMs = Math.max(...Object.values(seen).concat([0]));
    const h1 = (await want.h1.first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const one = (await want.oneline.first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const versusTxt = (await want.versus.first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const factsTxt = (await want.facts.first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const railNames = await page.locator('nav.s-rail ol li button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
    res.timings[`s1-${S.tag}-visible-ms`] = seen;
    check('S1', `${S.tag}: everything visible within 2 s`, ok(Object.keys(seen).length === 5 && allMs <= 2000), `${JSON.stringify(seen)} (all at ${allMs} ms from navigation commit, through the OIDC route)`);
    check('S1', `${S.tag}: the one line`, ok(/Indore.s living map/.test(h1) && /Explore the city, report in your own voice, and a city that learns to fix things before you complain/.test(one)), `headline "${h1}"; sentence "${one}"`);
    check('S1', `${S.tag}: Today vs Saathi both lanes`, ok(/Today/.test(versusTxt) && /Saathi/.test(versusTxt)), versusTxt.slice(0, 300));
    check('S1', `${S.tag}: two facts with source lines`, ok(/cleanest city since 2016/i.test(factsTxt) && /9\.7 lakh/i.test(factsTxt) && /Tourism page/i.test(factsTxt) && /311/i.test(factsTxt) && /read 29 Nov 2026/.test(factsTxt)), factsTxt);
    check('S1', `${S.tag}: six-chapter rail`, ok(railNames.length === 6), railNames.join(' | '));
    await sleep(2500); // let fonts and lazy images settle, and see what loads on its own
    const resources = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => ({ n: e.name.replace(location.origin, '').slice(0, 80), kb: Math.round((e.transferSize || 0) / 1024) })));
    const heavy = resources.filter((r) => /circle-|three|\.glb|\.mp4|\.hdr|draco|basis/i.test(r.n));
    check('S1', `${S.tag}: no 3D code, model or loop at first open`, ok(heavy.length === 0), heavy.length ? heavy : `${resources.length} requests, none of circle-*.js, three, *.glb, *.mp4; scripts: ${resources.filter((r) => /\.js/.test(r.n)).map((r) => r.n.split('/').pop()).join(', ')}`);
    const over = await overflow(page, `s1-${S.tag}`, S.w);
    check('S1', `${S.tag}: no sideways scroll`, ok(over === false), res.timings[`overflow:s1-${S.tag}`]);
    if (S.mobile && S.w === 390) {
      const pos = await page.evaluate(() => {
        const r = (sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom) }; };
        return { h1: r('h1'), one: r('.s-oneline'), today: r('.sv-lane.today .sv-name'), saathi: r('.sv-lane.saathi .sv-name'), vh: innerHeight };
      });
      check('S1', '390: first screen shows the one line and the start of both lanes', ok(pos.h1 && pos.one && pos.today && pos.saathi && pos.saathi.top < pos.vh && pos.one.bottom < pos.vh), JSON.stringify(pos));
    }
    await shot(page, `s1-${S.tag}-first-screen`);
    await shot(page, `s1-${S.tag}-full`, { fullPage: true });
    if (S.tag === '1440' || S.tag === '390') await pack(page.locator('#ch-1'), S.tag === '1440' ? '01-ch1-land-1440' : '02-ch1-land-390');
    await ctx.close();
  }
  // /tour lands on / with the room kept
  const ctx = await newCtx(browser, { w: 1440, h: 900, mobile: false });
  const page = await ctx.newPage();
  watch(page, 's1-tour');
  await page.goto(`${BASE}/tour?room=t-sb1t04&x=1`, { waitUntil: 'load' });
  await sleep(1200);
  const u = new URL(page.url());
  const h1 = (await page.getByRole('heading', { level: 1 }).first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const roomText = (await page.locator('.s-setup').innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('S1', '/tour lands on / with the room kept', ok(u.pathname === '/' && u.searchParams.get('room') === 't-sb1t04' && /living map/i.test(h1)), `landed on ${u.pathname}${u.search}; headline "${h1}"; setup line "${roomText}"`);
  await shot(page, 's1-tour-redirect');
  await ctx.close();
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 600)); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
