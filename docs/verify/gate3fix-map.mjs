#!/usr/bin/env node
// Re-walk of the gate 3 fixes, item 4 (the map): the story landmarks on `/` are 44x44 px tap targets, their name shows from zoom 13,
// and a live pin is still on top of them. Report-only. Resets only `demo`; 1 TEXT turn (n01 typed into the chat, desktop).
//   Part 1 (no turn, both sizes): the landmarks' size, that the button is what is hit at its centre, the name hidden at the city zoom (12.5),
//          shown after one zoom step (desktop), the popup of a tapped landmark offers "Hear its story" (phone: tapped).
//   Part 2: reset demo, type n01 in the chat, then at both sizes: the live pin is filled, on screen where the page puts it, the top
//          element at its centre, and the landmarks sit below it (z-index 450 against live 500 and up).
//
//   node gate3fix-map.mjs --stamp 20261127-0400
// Writes docs/verify/gate3fix-map-<stamp>.json and JPGs docs/verify/img/gate3fix-map-<stamp>-*.jpg
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const STAMP = arg('stamp', '20261127-0400');
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
mkdirSync(join(OUT, 'img'), { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const res = { url: BASE, started: new Date().toISOString(), checks: [], issues: { console: [], failed: [] }, sampleDataNote: [] };
const check = (id, ok, detail) => { res.checks.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`); };
const shot = async (page, name, opts = {}) => {
  const rel = `img/gate3fix-map-${STAMP}-${name}.jpg`;
  try { await page.screenshot({ path: join(OUT, rel), type: 'jpeg', quality: 70, ...opts }); } catch (e) { console.log('shot failed', name, String(e).slice(0, 100)); }
  return rel;
};
const watch = (page, tag) => {
  page.on('console', (m) => { if (m.type() === 'error') res.issues.console.push(`${tag}: ${m.text().slice(0, 200)}`); });
  page.on('pageerror', (e) => res.issues.console.push(`${tag} uncaught: ${String(e.message).slice(0, 200)}`));
  page.on('response', (r) => { if (r.status() >= 400) res.issues.failed.push(`${tag}: HTTP ${r.status()} ${r.url().slice(0, 140)}`); });
};
const sampleNote = async (page, tag) => {
  const txt = await page.evaluate(() => document.body.innerText);
  const hit = /Sample data|played from sample data|No turn from this browser yet/i.exec(txt);
  res.sampleDataNote.push({ page: tag, hit: hit ? hit[0] : null });
};
const spend = async () => { try { const j = await (await fetch(`${BASE}/api/health`)).json(); return Object.fromEntries(j.spend.map((s) => [s.provider, s.today_usd])); } catch { return null; } };
const SIZES = [['desktop', 1440, 900, false], ['phone', 390, 844, true]];
const marksProbe = () => ({
  far: !!document.querySelector('.map-page.far, .far'),
  marks: [...document.querySelectorAll('.story-mark .sm-btn')].map((b) => {
    const r = b.getBoundingClientRect(); const n = b.querySelector('.sm-name'); const pill = b.querySelector('.sm-pill'); const pr = pill ? pill.getBoundingClientRect() : null;
    const cx = r.x + r.width / 2, cy = r.y + r.height / 2; const top = document.elementFromPoint(cx, cy);
    const mk = b.closest('.maplibregl-marker');
    return { label: b.getAttribute('aria-label'), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, x: Math.round(r.x), y: Math.round(r.y), in_view: r.x >= 0 && r.y >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
      hit_at_centre_is_this_button: !!(top && (top === b || b.contains(top))), name_display: n ? getComputedStyle(n).display : null, name_visible: !!(n && n.getBoundingClientRect().width > 0),
      pill_w: pr ? Math.round(pr.width) : null, pill_h: pr ? Math.round(pr.height) : null, z: mk ? getComputedStyle(mk).zIndex : null };
  }),
});

res.spend_start = await spend();
const citySig0 = JSON.stringify(((await (await fetch(`${BASE}/api/map?room=city&cb=${Date.now()}`)).json()).pins || []).map((p) => [p.id, p.count, p.status, p.last_at]));
const browser = await launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  // =============================================================== Part 1: the landmarks (no turn)
  for (const [label, W, H, mobile] of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
    const pg = await ctx.newPage(); watch(pg, `${label}-map`);
    await pg.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
    await pg.locator('.story-mark .sm-btn').first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => {});
    await sleep(3000);
    const p1 = await pg.evaluate(marksProbe);
    await shot(pg, `${label}-1-landmarks-city-zoom`);
    res[`landmarks_${label}`] = { city_zoom: p1 };
    check(`item 4 ${label}: both story landmarks (Rajwada, Sarafa Bazaar) are on the map and are 44x44 px tap targets`, p1.marks.length >= 2 && p1.marks.every((m) => m.w >= 44 && m.h >= 44), p1.marks.map((m) => `${m.label}: ${m.w}x${m.h}`));
    check(`item 4 ${label}: the tap target is what is hit at its centre, and it is on screen at the city view`, p1.marks.every((m) => m.hit_at_centre_is_this_button && m.in_view), p1.marks.map((m) => ({ label: m.label, hit: m.hit_at_centre_is_this_button, in_view: m.in_view, x: m.x, y: m.y })));
    check(`item 4 ${label}: at the city zoom (12.5) the name is hidden (icon only)`, p1.far === true && p1.marks.every((m) => !m.name_visible), { far_class: p1.far, names: p1.marks.map((m) => m.name_display) });
    if (!mobile) {
      // one zoom step in with the map's own + button: 13.5, past 13
      await pg.locator('.maplibregl-ctrl-zoom-in').first().click();
      await sleep(1800);
      const p2 = await pg.evaluate(marksProbe);
      await shot(pg, `${label}-2-landmarks-zoomed`);
      res[`landmarks_${label}`].after_zoom_in = p2;
      check(`item 4 ${label}: after zooming in (past 13) the name shows beside the icon, and the target is still 44 px`, p2.far === false && p2.marks.some((m) => m.name_visible) && p2.marks.every((m) => m.w >= 44 && m.h >= 44), p2.marks.map((m) => `${m.label}: name ${m.name_display}, ${m.w}x${m.h}, pill ${m.pill_w}x${m.pill_h}`));
    } else {
      // a tap on the landmark opens its popup with "Hear its story" (the button is NOT pressed: no turn)
      const raj = pg.locator('.story-mark .sm-btn', { hasText: 'Rajwada' }).first();
      let note = 'tap';
      try { await raj.tap({ timeout: 6000 }); } catch (e) { note = 'tap failed: ' + String(e).split('\n')[0].slice(0, 100); }
      await pg.locator('.pp-story').first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
      await sleep(900);
      const pop = await pg.evaluate(() => { const b = document.querySelector('.pp-story'); if (!b) return null; const r = b.getBoundingClientRect(); return { text: b.innerText.trim(), w: Math.round(r.width), h: Math.round(r.height), in_view: r.x >= 0 && r.y >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, popup: norm0(document.querySelector('.story-popup') && document.querySelector('.story-popup').innerText) }; function norm0(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 160); } });
      await shot(pg, `${label}-3-popup-tapped`);
      res[`landmarks_${label}`].popup = pop;
      check(`item 4 ${label}: a tap on the Rajwada landmark opens its popup with "Hear its story" in view`, Boolean(pop) && /Hear its story/i.test(pop.text) && pop.in_view, { note, pop });
    }
    check(`item 4 ${label}: no horizontal scroll on /`, await pg.evaluate((W) => document.documentElement.scrollWidth <= W + 1 && document.body.scrollWidth <= W + 1, W), await pg.evaluate((W) => ({ sw: document.documentElement.scrollWidth, set_width: W }), W));
    await sampleNote(pg, `${label}-map`);
    await ctx.close();
  }

  // =============================================================== Part 2: a live pin from n01 typed (1 text turn), then the live pin vs the landmarks
  const r0 = await fetch(`${BASE}/api/reset?room=demo`, { method: 'POST' });
  res.reset = { status: r0.status, body: await r0.json().catch(() => null) };
  console.log('reset', r0.status);
  const dctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const chat = await dctx.newPage(); watch(chat, 'chat');
  await chat.goto(`${BASE}/chat?room=demo`, { waitUntil: 'load' });
  const inp = chat.getByPlaceholder('Type what you see');
  await inp.waitFor({ state: 'visible', timeout: 15000 });
  const N01 = 'Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain';
  await inp.fill(N01);
  const t0 = Date.now();
  await inp.press('Enter');
  await chat.locator('.pin-card').first().waitFor({ state: 'visible', timeout: 45000 }).catch(() => {});
  const cardMs = Date.now() - t0;
  await sleep(1500);
  const card = norm(await chat.locator('.pin-card').last().innerText().catch(() => ''));
  await shot(chat, '4-typed-n01-chat');
  res.typed_n01 = { card_ms: cardMs, card };
  check('G1 typed n01: the pin card says "first to report" (garbage, BCC Food Court)', /first to report/i.test(card) && /Garbage/i.test(card) && /Food Court/i.test(card), { card, ms: cardMs });
  await sleep(3500); // let the first spoken reply play out a little; the map is read by the next pages
  const live = ((await (await fetch(`${BASE}/api/map?room=demo&cb=${Date.now()}`)).json()).pins || []).filter((p) => !p.simulated);
  res.live_pins = live.map((p) => ({ id: p.id, place: p.place_name, count: p.count, kind: p.kind, status: p.status }));
  check('typed n01: the server holds one live pin (garbage, BCC Food Court, count 1)', live.length === 1 && /Food Court/i.test(live[0].place_name) && live[0].count === 1, res.live_pins);
  await dctx.close();

  for (const [label, W, H, mobile] of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
    const pg = await ctx.newPage(); watch(pg, `${label}-map2`);
    await pg.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
    await pg.locator('.pin.live .pin-dot').first().waitFor({ state: 'attached', timeout: 25000 }).catch(() => {});
    await sleep(3200);
    const PROBE = () => {
      const el = document.querySelector('.pin.live'); if (!el) return null;
      const dot = el.querySelector('.pin-dot'); const r = dot.getBoundingClientRect(); const cs = getComputedStyle(dot);
      const cx = r.x + r.width / 2, cy = r.y + r.height / 2; const top = document.elementFromPoint(cx, cy); const topPin = top && top.closest('.pin');
      const zi = (e) => getComputedStyle(e.closest('.maplibregl-marker') || e).zIndex;
      const story = [...document.querySelectorAll('.story-mark')].map((s) => ({ z: zi(s) }));
      const overlapStory = [...document.querySelectorAll('.story-mark .sm-btn')].filter((b) => { const q = b.getBoundingClientRect(); return !(q.right < r.left || q.left > r.right || q.bottom < r.top || q.top > r.bottom); }).length;
      return { cls: el.className, label: dot.getAttribute('aria-label'), bg: cs.backgroundColor, border: cs.borderTopWidth + ' ' + cs.borderTopStyle, centre: { x: Math.round(cx), y: Math.round(cy) }, on_screen: cx > 0 && cy > 0 && cx < innerWidth && cy < innerHeight, live_is_top: topPin === el, live_z: zi(el), story_z: story.map((s) => s.z), story_boxes_overlapping_live: overlapStory };
    };
    const lv = await pg.evaluate(PROBE);
    await shot(pg, `${label}-5-live-pin-default-view`);
    // the chat card's "See it on the live map" link focuses the pin: ?pin=<id>
    await pg.goto(`${BASE}/?room=demo&pin=${live[0].id}`, { waitUntil: 'load' });
    await pg.locator('.pin.live .pin-dot').first().waitFor({ state: 'attached', timeout: 25000 }).catch(() => {});
    await sleep(5500);
    const lf = await pg.evaluate(PROBE);
    await shot(pg, `${label}-6-live-pin-focus-link`);
    res[`live_pin_${label}`] = { default_view: lv, focus_link: lf };
    check(`item 4 ${label}: the live pin is drawn filled (not hollow) and its layer is above the story landmarks (live z ${lv && lv.live_z} against ${lv && lv.story_z.join('/')})`, Boolean(lv) && /live/.test(lv.cls) && !/sim/.test(lv.cls) && /rgb\(183, 121, 31\)/.test(lv.bg) && lv.story_z.every((z) => Number(z) < Number(lv.live_z)), lv);
    check(`item 4 ${label}: where the live pin is on screen, it is the top element at its centre (default view on screen: ${lv && lv.on_screen}; focus link on screen: ${lf && lf.on_screen})`, Boolean(lv) && Boolean(lf) && (!lv.on_screen || lv.live_is_top) && (!lf.on_screen || lf.live_is_top) && (lv.on_screen || lf.on_screen), { default_view: lv && { on_screen: lv.on_screen, top: lv.live_is_top, centre: lv.centre }, focus_link: lf && { on_screen: lf.on_screen, top: lf.live_is_top, centre: lf.centre } });
    await sampleNote(pg, `${label}-map2`);
    await ctx.close();
  }
  const city1 = JSON.stringify(((await (await fetch(`${BASE}/api/map?room=city&cb=${Date.now()}`)).json()).pins || []).map((p) => [p.id, p.count, p.status, p.last_at]));
  check('city untouched: same pins, counts and statuses before and after', city1 === citySig0, { same: city1 === citySig0 });
} catch (e) {
  check('script error', false, String(e.stack || e).slice(0, 700));
} finally {
  res.spend_end = await spend();
  await browser.close();
  res.finished = new Date().toISOString();
  res.issues.console = [...new Set(res.issues.console)];
  res.issues.failed = [...new Set(res.issues.failed)];
  const p = join(OUT, `gate3fix-map-${STAMP}.json`);
  writeFileSync(p, JSON.stringify(res, null, 2) + '\n');
  console.log(`gate3fix-map: ${res.checks.filter((c) => c.ok).length}/${res.checks.length} checks pass; data ${p}`);
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'sample note:', JSON.stringify(res.sampleDataNote.filter((s) => s.hit)));
  console.log('spend start/end:', JSON.stringify(res.spend_start), JSON.stringify(res.spend_end));
}
