#!/usr/bin/env node
// Gate 3, the no-turn checks the main walks left out. Report-only; no /api/turn call and no paid call at all.
//   Line 13: /presenter at both sizes: the three lights (spend, store, last keep-alive) with their numbers and tone; one tap on
//            "Reset the demo room" (POST /api/reset?room=demo, the same call as before); the map then shows only seeded pins;
//            the QR full screen opens (a dialog, its QR is the library's QR for /chat?room=demo) and closes (Escape, and a tap).
//            The run-sheet's five steps are listed in order. The WhatsApp room switch is NOT touched (it is a standing config).
//   Tour:    the chapter controls (six progress dots, Back, Next, Skip) and the end card (links, the QR for the sandbox chat,
//            the Start over button) at both sizes, reached with the chapter 6 dot, so chapter 5 (an AI call) is never opened.
//
//   node gate3-presenter-endcard.mjs --stamp 20261127-0400
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const QRCode = createRequire('/Users/hrishikesh/code/indore-saathi/web/package.json')('qrcode');
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const STAMP = arg('stamp', '20261127-0400');
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
mkdirSync(join(OUT, 'img'), { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const res = { url: BASE, started: new Date().toISOString(), checks: [], issues: { console: [], failed: [] }, sampleDataNote: [], overflow: {} };
const check = (id, ok, detail) => { res.checks.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`); };
const shot = async (page, name, opts = {}) => {
  const rel = `img/gate3p-${STAMP}-${name}.jpg`;
  try { await page.screenshot({ path: join(OUT, rel), type: 'jpeg', quality: 70, ...opts }); } catch (e) { console.log('shot failed', name, String(e).slice(0, 100)); }
  return rel;
};
const watch = (page, tag) => {
  page.on('console', (m) => { if (m.type() === 'error') res.issues.console.push(`${tag}: ${m.text().slice(0, 200)}`); });
  page.on('pageerror', (e) => res.issues.console.push(`${tag} uncaught: ${String(e.message).slice(0, 200)}`));
  page.on('response', (r) => { if (r.status() >= 400) res.issues.failed.push(`${tag}: HTTP ${r.status()} ${r.url().slice(0, 140)}`); });
};
const noteSample = async (page, tag) => {
  const txt = await page.evaluate(() => document.body.innerText);
  const hit = /Sample data|played from sample data|No turn from this browser yet/i.exec(txt);
  res.sampleDataNote.push({ page: tag, hit: hit ? hit[0] : null });
  return hit ? hit[0] : null;
};
const noOverflow = async (page, tag, W) => {
  // On a phone the layout viewport grows when something is wider than the screen, so innerWidth is compared to the real width W.
  const o = await page.evaluate((W) => {
    const off = [...document.querySelectorAll('body *')].map((e) => { const r = e.getBoundingClientRect(); return { e, r }; }).filter(({ r }) => r.width > 0 && r.right > W + 1).slice(0, 6)
      .map(({ e, r }) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.split(' ').join('.') : ''} right=${Math.round(r.right)}`);
    return { sw: document.documentElement.scrollWidth, iw: window.innerWidth, cw: document.documentElement.clientWidth, W, offenders: off };
  }, W);
  res.overflow[tag] = o;
  return o.sw <= W + 1 && o.iw <= W + 1;
};
const mapJson = async (room) => {
  const j = await (await fetch(`${BASE}/api/map?room=${room}&cb=${Date.now()}`)).json();
  const pins = j.pins || [];
  return { total: pins.length, live: pins.filter((p) => !p.simulated).length };
};
const d = (s) => (String(s).match(/<path[^>]* d="([^"]+)"/g) || []).join('|');

const browser = await launch({});
try {
  for (const [label, W, H, mobile] of [['desktop', 1440, 900, false], ['phone', 390, 844, true]]) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });

    // =================================================================== /presenter (line 13)
    const pr = await ctx.newPage(); watch(pr, `${label}-presenter`);
    await pr.goto(`${BASE}/presenter`, { waitUntil: 'load' });
    await pr.locator('.lights .light').first().waitFor({ state: 'visible', timeout: 15000 });
    await sleep(1800);
    const lights = await pr.evaluate(() => [...document.querySelectorAll('.lights .light')].map((l) => { const lamp = l.querySelector('.lamp'); const cs = lamp ? getComputedStyle(lamp) : null; return { name: (l.querySelector('.light-head b') || {}).textContent, word: (l.querySelector('.light-head span') || {}).textContent, detail: ((l.querySelector('.light-detail') || {}).textContent || '').trim(), tone: l.className.replace('light', '').trim(), lamp: cs ? cs.backgroundColor : null }; }));
    res[`presenter_${label}`] = { lights };
    await shot(pr, `${label}-presenter-lights`);
    const names = lights.map((l) => l.name);
    check(`13 ${label}: three lights, spend, the store and the last keep-alive, each with a word and a number`,
      lights.length === 3 && /spend/i.test(names[0]) && /store/i.test(names[1]) && /keep-alive/i.test(names[2]) && lights.every((l) => l.word && /\d/.test(l.detail || '') || /store/i.test(l.name)),
      lights);
    check(`13 ${label}: no light is red (each is green or amber)`, lights.every((l) => !/bad|red|err|down/i.test(l.tone)) && lights.every((l) => l.tone), lights.map((l) => `${l.name}: ${l.tone || '(none)'} ${l.word}`));
    const stepHeads = await pr.evaluate(() => [...document.querySelectorAll('.steps > li .step-body h2, .steps > li .step-body h3, .steps > li .step-body > :first-child')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).slice(0, 8));
    res[`presenter_${label}`].run_sheet = stepHeads;
    check(`13 ${label}: the run-sheet lists the five Demo Day steps in order (reset demo, WhatsApp room, QR, the tour, the fallback video)`, stepHeads.length >= 5 && /reset/i.test(stepHeads[0]) && /whatsapp/i.test(stepHeads[1]) && /qr/i.test(stepHeads[2]) && /tour|path/i.test(stepHeads[3]) && /video|fallback/i.test(stepHeads[4]), stepHeads);

    // one tap on reset
    const t0 = Date.now();
    await pr.getByRole('button', { name: /Reset the demo room/ }).click();
    await pr.locator('.ok-line').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
    const resetMs = Date.now() - t0;
    const okLine = norm(await pr.locator('.ok-line').first().innerText().catch(() => ''));
    const api = await mapJson('demo');
    await sleep(2000);
    await shot(pr, `${label}-presenter-after-reset`);
    check(`13 ${label}: one tap on "Reset the demo room" reseeds demo (the page says so; the API holds only simulated pins)`, /Reset at/.test(okLine) && api.live === 0 && api.total >= 50, { ms: resetMs, text: okLine, api });
    const mp = await ctx.newPage(); watch(mp, `${label}-map`);
    await mp.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
    await mp.locator('.map-count').first().waitFor({ timeout: 15000 }).catch(() => {});
    await sleep(2500);
    const liveMarkers = await mp.locator('.pin.live').count();
    const simMarkers = await mp.locator('.pin.sim').count();
    await shot(mp, `${label}-map-after-reset`);
    check(`13 ${label}: the demo map shows only the seeded pins (no live marker)`, liveMarkers === 0, { live_markers: liveMarkers, simulated_markers: simMarkers, header: norm(await mp.locator('.map-count').first().innerText().catch(() => '')) });
    await mp.close();

    // QR full screen opens and closes
    await pr.getByRole('button', { name: /Show the QR code full screen/ }).click();
    const dlg = pr.locator('.qr-full');
    await dlg.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    await sleep(700);
    const dlgInfo = await pr.evaluate(() => { const e = document.querySelector('.qr-full'); if (!e) return null; const r = e.getBoundingClientRect(); const q = e.querySelector('.qr'); const qr = q ? q.getBoundingClientRect() : null; return { box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, qr: qr ? { w: Math.round(qr.width), h: Math.round(qr.height) } : null, text: e.innerText.replace(/\s+/g, ' ').trim(), svg: q ? q.innerHTML : '', role: e.getAttribute('role'), label: e.getAttribute('aria-label') }; });
    await shot(pr, `${label}-presenter-qr-full-open`);
    const expectSvg = await QRCode.toString(`${BASE}/chat?room=demo`, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1d2433', light: '#ffffff' } });
    const covers = dlgInfo && dlgInfo.box.w >= W - 2 && dlgInfo.box.h >= H - 2;
    check(`13 ${label}: the QR opens full screen (a dialog over the whole window, the QR big)`, Boolean(dlgInfo) && covers && dlgInfo.qr && dlgInfo.qr.w >= Math.min(W, H) * 0.4, { box: dlgInfo && dlgInfo.box, qr: dlgInfo && dlgInfo.qr, text: dlgInfo && dlgInfo.text.slice(0, 200) });
    check(`13 ${label}: the full-screen QR is the library's QR for /chat?room=demo (compared, not scanned)`, Boolean(dlgInfo) && d(dlgInfo.svg) === d(expectSvg), { expected: `${BASE}/chat?room=demo` });
    await pr.keyboard.press('Escape');
    await sleep(500);
    const closedEsc = (await pr.locator('.qr-full').count()) === 0;
    // and again, closed by a tap
    await pr.getByRole('button', { name: /Show the QR code full screen/ }).click();
    await pr.locator('.qr-full').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    await sleep(400);
    if (mobile) await pr.locator('.qr-full').tap(); else await pr.locator('.qr-full').click({ position: { x: 20, y: 20 } });
    await sleep(500);
    const closedTap = (await pr.locator('.qr-full').count()) === 0;
    check(`13 ${label}: the QR full screen closes (Esc, and a tap)`, closedEsc && closedTap, { escape: closedEsc, tap: closedTap });
    await noteSample(pr, `${label}-presenter`);
    check(`13 ${label}: no horizontal scroll on /presenter`, await noOverflow(pr, `${label}-presenter`, W), res.overflow[`${label}-presenter`]);
    await pr.close();

    // =================================================================== the tour's controls and end card
    const tp = await ctx.newPage(); watch(tp, `${label}-tour`);
    const resets = [];
    tp.on('request', (r) => { if (r.method() === 'POST' && /\/api\/(turn|memory|official\/ask)/.test(r.url())) resets.push(r.url()); });
    await tp.goto(`${BASE}/tour`, { waitUntil: 'commit' });
    const nextBtn = () => tp.locator('.tc-nav').getByRole('button', { name: /^Next/ }).first();
    await nextBtn().waitFor({ state: 'visible', timeout: 20000 });
    await sleep(1200);
    const room = JSON.parse(await tp.evaluate(() => localStorage.getItem('saathi.tour.room')) || 'null');
    const c1 = await tp.evaluate(() => ({ dots: document.querySelectorAll('.tour-card .route li').length, current: document.querySelector('.tour-card .route li.current button')?.getAttribute('aria-label'), buttons: [...document.querySelectorAll('.tour-card .tc-nav button, .tour-card .tc-skip')].map((b) => ({ t: b.innerText.replace(/\s+/g, ' ').trim(), disabled: b.disabled })) }));
    res[`tour_${label}`] = { room, chapter1: c1 };
    await shot(tp, `${label}-tour-ch1-controls`);
    check(`tour ${label}: chapter 1 has six progress dots, Back (disabled on the first), Next and Skip`, c1.dots === 6 && c1.buttons.some((b) => /^Back/.test(b.t) && b.disabled) && c1.buttons.some((b) => /^Next/.test(b.t) && !b.disabled) && c1.buttons.some((b) => /^Skip/.test(b.t) && !b.disabled), c1);
    // chapter 2: Back, Next and Skip, six dots
    await nextBtn().click(); await sleep(1500);
    const c2 = await tp.evaluate(() => ({ dots: document.querySelectorAll('.tour-card .route li').length, current: document.querySelector('.tour-card .route li.current button')?.getAttribute('aria-label'), buttons: [...document.querySelectorAll('.tour-card .tc-nav button, .tour-card .tc-skip')].map((b) => ({ t: b.innerText.replace(/\s+/g, ' ').trim(), disabled: b.disabled })) }));
    res[`tour_${label}`].chapter2 = c2;
    check(`tour ${label}: chapter 2 has Back, Next and Skip and the six dots (Next is not blocked before a report)`, c2.dots === 6 && /Chapter 2/.test(c2.current || '') && c2.buttons.some((b) => /^Back/.test(b.t) && !b.disabled) && c2.buttons.some((b) => /^Next/.test(b.t)) && c2.buttons.some((b) => /^Skip/.test(b.t) && !b.disabled), c2);
    // jump to chapter 6 with its dot
    // the dot a judge can actually tap: the one on top at its own centre (on a phone the chat's own bar covers the card's)
    const idx = await tp.evaluate(() => [...document.querySelectorAll('button[aria-label^="Chapter 6"]')].findIndex((e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t === e || e.contains(t); }));
    res[`tour_${label}`].chapter6_dot_index = idx;
    await tp.locator('button[aria-label^="Chapter 6"]').nth(Math.max(idx, 0)).click();
    await sleep(2500);
    const hoodText = norm(await tp.locator('body').innerText());
    await shot(tp, `${label}-tour-ch6-skipped-ahead`);
    res[`tour_${label}`].chapter6_without_report = hoodText.slice(0, 900);
    res[`tour_${label}`].chapter6_sample_word = /sample data|from sample|sample/i.exec(hoodText) ? /sample data|from sample|sample/i.exec(hoodText)[0] : null;
    const fin = tp.getByRole('button', { name: /Finish|^Next/ });
    // The last chapter's forward button ends the tour
    const finBtn = tp.locator('.tc-nav').getByRole('button', { name: /Finish|^Next/ }).first();
    if (await finBtn.isVisible().catch(() => false)) await finBtn.click(); else await fin.first().click();
    await sleep(1500);
    await tp.locator('.end-links').first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    const end = await tp.evaluate(() => ({
      text: document.querySelector('.tour-card')?.innerText.replace(/\s+/g, ' ').trim(),
      links: [...document.querySelectorAll('.end-links a')].map((a) => ({ t: a.innerText.trim(), href: a.href, target: a.target })),
      qrSvg: document.querySelector('.end-qr .qr')?.innerHTML || '',
      qrBox: (() => { const q = document.querySelector('.end-qr .qr'); if (!q) return null; const r = q.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), inView: r.bottom <= window.innerHeight + 2 && r.top >= 0 }; })(),
      qrLabel: document.querySelector('.end-qr .qr')?.getAttribute('aria-label'),
      startOver: [...document.querySelectorAll('button')].some((b) => /Start over/.test(b.innerText)),
    }));
    res[`tour_${label}`].end_card = { text: end.text, links: end.links, qrBox: end.qrBox, qrLabel: end.qrLabel, startOver: end.startOver };
    await shot(tp, `${label}-tour-end-card`);
    const expectChat = await QRCode.toString(`${BASE}/chat?room=${room}`, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1d2433', light: '#ffffff' } });
    check(`tour ${label}: the end card links to the live map and the repo`, end.links.some((l) => /live city map/i.test(l.t) && new URL(l.href).pathname === '/' && !/room=/.test(l.href)) && end.links.some((l) => /github\.com\/Zugzwang-world\/indore-saathi/.test(l.href)), end.links);
    check(`tour ${label}: the end card has the "Try it on your phone" QR, and it is the library's QR for this sandbox's chat (compared, not scanned)`, /Try it on your phone/.test(end.text) && Boolean(end.qrSvg) && d(end.qrSvg) === d(expectChat), { room, expected: `${BASE}/chat?room=${room}`, qrBox: end.qrBox });
    check(`tour ${label}: the end card has a way back (Back) and Start over; no horizontal scroll`, /Back/.test(end.text) && end.startOver && (await noOverflow(tp, `${label}-tour-end`, W)), { startOver: end.startOver, overflow: res.overflow[`${label}-tour-end`] });
    check(`tour ${label}: this no-turn walk made no turn, memory or ask call`, resets.length === 0, resets);
    await noteSample(tp, `${label}-tour-end`);
    await tp.close();
    await ctx.close();
  }
} catch (e) {
  check('script error', false, String(e.stack || e).slice(0, 700));
} finally {
  await browser.close();
  res.finished = new Date().toISOString();
  res.issues.console = [...new Set(res.issues.console)];
  res.issues.failed = [...new Set(res.issues.failed)];
  const p = join(OUT, `gate3p-${STAMP}.json`);
  writeFileSync(p, JSON.stringify(res, null, 2) + '\n');
  console.log(`gate3p: ${res.checks.filter((c) => c.ok).length}/${res.checks.length} checks pass; data ${p}`);
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'sample word:', JSON.stringify(res.sampleDataNote));
}
