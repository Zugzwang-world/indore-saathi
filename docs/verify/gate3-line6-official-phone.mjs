#!/usr/bin/env node
// Gate 3, supplemental: DEMO line 6 on the phone (390x844) on the standalone dashboard /official?room=demo, room `demo`, ONE typed Hinglish report (n01, one Anthropic turn).
// The main walk (gate2-walk.mjs) typed n01 and n02 (Hinglish, Hindi), whose closing notice is Hindi, and on the phone its waits ran long
// because the closed card leaves the top of the queue. This run measures (a) when the notice and the official's photo reach the
// reporter's open thread after the close response, (b) whether the notice says "Fixed" for an English reporter, and (c) where the
// confirmation sits on a phone after Close. It does not reset `demo` (the plan stays stored); reset it afterwards.
//
//   node gate3-line6-official-phone.mjs --stamp 20261127-0400   (run after demo has been reset; reset demo afterwards)
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = 'https://indore-saathi.vercel.app';
const STAMP = arg('stamp', '20261127-0400');
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const res = { stamp: STAMP, size: '390x844', room: 'demo', started: new Date().toISOString(), checks: [], issues: [] };
const check = (id, ok, detail) => { res.checks.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${JSON.stringify(detail).slice(0, 420)}`); };
const shot = async (page, name) => { try { await page.screenshot({ path: join(OUT, `img/gate3-${STAMP}-phone-line6-official-${name}.jpg`), type: 'jpeg', quality: 70 }); } catch (e) { console.log('shot failed', name); } };
const TEXT = 'Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain';

const browser = await launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const mk = () => browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const cctx = await mk(), octx = await mk();
  await cctx.addInitScript(() => {
    window.__arr = { official: [], img: null };
    setInterval(() => {
      const n = document.querySelectorAll('.row.official').length;
      const last = window.__arr.official[window.__arr.official.length - 1];
      if (!last || last.n !== n) window.__arr.official.push({ t: Date.now(), n });
      if (!window.__arr.img && document.querySelector('img[alt="Photo of the fix"]')) window.__arr.img = Date.now();
    }, 50);
  });
  const chat = await cctx.newPage();
  chat.on('console', (m) => { if (m.type() === 'error') res.issues.push('chat: ' + m.text().slice(0, 160)); });
  await chat.goto(`${BASE}/chat?room=demo`, { waitUntil: 'load' });
  const box = chat.getByPlaceholder('Type what you see');
  await box.waitFor({ state: 'visible', timeout: 15000 });
  await box.fill(TEXT); await box.press('Enter');
  await chat.locator('.pin-card').first().waitFor({ state: 'visible', timeout: 45000 });
  await sleep(1500);
  const card = (await chat.locator('.pin-card').last().innerText()).replace(/\s+/g, ' ');
  console.log('card:', card);

  const op = await octx.newPage();
  op.on('console', (m) => { if (m.type() === 'error') res.issues.push('official: ' + m.text().slice(0, 160)); });
  const acts = [];
  op.on('response', async (r) => {
    if (r.url().includes('/api/official/action') && r.request().method() === 'POST') {
      let body = null; try { body = await r.json(); } catch { /* none */ }
      acts.push({ t: Date.now(), status: r.status(), action: (r.request().postData() || '').includes('"close"') ? 'close' : 'assign', notified: body && body.notified });
    }
  });
  await op.goto(`${BASE}/official?room=demo`, { waitUntil: 'load' });
  await op.locator('.queue-list .qc-li').first().waitFor({ state: 'visible', timeout: 20000 });
  await sleep(1200);
  const first = (await op.locator('.queue-list .qc-li').first().innerText()).replace(/\s+/g, ' ');
  check('the new live pin (bins at the BCC Food Court) is the first card in the queue', /Food Court|dustbin|bins/i.test(first) && !/simulated/i.test(first), first.slice(0, 200));
  await op.locator('.queue-list .qc-li:first-child .qc').first().click();
  await op.locator('.pd-assign').first().waitFor({ state: 'visible', timeout: 10000 });
  const team = await op.locator('.pd-select').first().inputValue();
  await op.locator('.pd-assign').first().click();
  await op.getByText('Assigned to', { exact: false }).first().waitFor({ state: 'visible', timeout: 20000 });
  await sleep(1500);
  await op.getByRole('button', { name: 'Use sample photo' }).scrollIntoViewIfNeeded();
  await op.getByRole('button', { name: 'Use sample photo' }).click();
  await op.locator('img[alt="Sample close photo"]').first().waitFor({ state: 'visible', timeout: 15000 });
  await op.getByPlaceholder('Bins emptied and the area swept').fill('Bins emptied and the area swept');
  await shot(op, '0-close-form');
  const before = await op.evaluate(() => ({ y: scrollY, h: document.documentElement.scrollHeight }));
  const tClick = Date.now();
  await op.locator('.pd-close').first().click();
  await sleep(2500); // what a judge sees right after pressing Close, without scrolling
  const view = await op.evaluate(() => {
    const vis = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), inViewport: r.bottom > 0 && r.top < innerHeight }; };
    return { scrollY: Math.round(scrollY), pageH: document.documentElement.scrollHeight, vh: innerHeight,
      done: vis(document.querySelector('.pd-done')), closePhoto: vis(document.querySelector('img[alt="The official’s close photo"]')), closedState: vis(document.querySelector('.pd-closed')),
      selectedCard: vis(document.querySelector('.qc-li.sel')), closedHeading: [...document.querySelectorAll('.queue-h')].map((h) => h.innerText.replace(/\s+/g, ' ')) };
  });
  await shot(op, '1-right-after-close-no-scroll');
  await op.locator('img[alt="The official’s close photo"]').first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(500);
  await shot(op, '2-scrolled-to-close-photo');
  const closeResp = acts.find((a) => a.action === 'close');
  const assignResp = acts.find((a) => a.action === 'assign');
  check('Assign and Close both answered 200', !!closeResp && closeResp.status === 200 && !!assignResp && assignResp.status === 200, { assign: assignResp && { status: assignResp.status, notified: assignResp.notified }, close: closeResp && { status: closeResp.status, notified: closeResp.notified }, team_prefilled: team });

  // when did the notice reach the reporter's open thread (no reload)?
  await chat.bringToFront();
  await chat.waitForFunction(() => !!window.__arr.img, null, { timeout: 25000 }).catch(() => {});
  const arr = await chat.evaluate(() => window.__arr);
  const thread = await chat.evaluate(() => [...document.querySelectorAll('.row.official')].map((r) => r.innerText.replace(/\s+/g, ' ')));
  await chat.evaluate(() => { const i = document.querySelector('img[alt="Photo of the fix"]'); if (i) i.scrollIntoView({ block: 'center' }); });
  await sleep(400);
  await shot(chat, '3-reporter-thread');
  const lat = arr.img && closeResp ? arr.img - closeResp.t : null;
  const latAssign = arr.official.find((o) => o.n >= 1) && assignResp ? arr.official.find((o) => o.n >= 1).t - assignResp.t : null;
  res.results = { card, first_card: first, view_after_close: view, scroll_before: before, thread, ms_from_close_response_to_photo_in_open_thread: lat, ms_from_assign_response_to_first_notice: latAssign, thread_reloaded: false };
  check('the notice and the official\'s photo reach the reporter\'s open thread within one poll (3 s) of the close response', lat !== null && lat <= 4500, { ms_from_close_response: lat, ms_assign_notice: latAssign });
  check('the Hinglish reporter\'s closing notice reads "Fixed" (then Hindi)', thread.some((t) => /Fixed/.test(t)), thread);
  check('on a phone the confirmation ("Told the person", the photo) is in view right after Close, without scrolling', !!(view.done && view.done.inViewport) || !!(view.closePhoto && view.closePhoto.inViewport), view);
} catch (e) {
  check('script error', false, String(e.stack || e).slice(0, 500));
} finally {
  await browser.close().catch(() => {});
  res.finished = new Date().toISOString();
  writeFileSync(join(OUT, `gate3-${STAMP}-phone-line6-official.json`), JSON.stringify(res, null, 2) + '\n');
  console.log('done', res.checks.filter((c) => c.ok).length + '/' + res.checks.length, 'issues:', JSON.stringify(res.issues));
}
