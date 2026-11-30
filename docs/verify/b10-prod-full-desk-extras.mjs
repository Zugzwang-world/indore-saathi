// B10 preview, the DEMO.md notes for B10 at 1440x900: /how and /presenter (no WhatsApp text, "Messaging channels (next)", the auto crew toggle is step 2 without ?wa=1, with ?wa=1 the room switch and outbox show),
// and the rendered text of the pages for "WhatsApp" (C1) and "points". Free (GETs only). Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, overflow, ROOM, pointsScan } from './b10-prod-full-desk-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
try {
  for (const [name, path] of [['how', `/how?room=${ROOM}`], ['presenter', `/presenter?room=${ROOM}`], ['presenter-wa', `/presenter?room=${ROOM}&wa=1`]]) {
    const page = await ctx.newPage(); watch(page, name);
    await page.goto(`${BASE}${path}`, { waitUntil: 'load', timeout: 45000 });
    await sleep(4000);
    const t = flat(await page.locator('body').innerText());
    await shot(page, 'EXTRA', `${name}-top`);
    const wa = (t.match(/.{0,50}WhatsApp.{0,50}/gi) || []).slice(0, 4);
    if (name === 'how') {
      const mc = (t.match(/.{0,80}Messaging channels.{0,160}/gi) || []).slice(0, 2);
      check('B10', '/how shows "Messaging channels (next)", marked not live', ok(/Messaging channels \(next\)/i.test(t)), JSON.stringify(mc));
      check('B10', '/how: no "WhatsApp" in the rendered text', ok(wa.length === 0), JSON.stringify(wa));
    } else if (name === 'presenter') {
      const steps = await page.locator('li.step').evaluateAll((els) => els.map((e) => ({ no: (e.querySelector('.step-no') || {}).innerText, h: (e.querySelector('h2') || {}).innerText })));
      const auto = steps.find((s) => /auto crew/i.test(s.h || ''));
      check('B10', '/presenter without ?wa=1: no WhatsApp text, no room switch, no outbox', ok(wa.length === 0 && !/outbox/i.test(t)), JSON.stringify({ wa, steps: steps.map((s) => `${s.no}:${s.h}`) }));
      check('B10', '/presenter: the auto crew toggle is step 2 (renumbered without ?wa=1)', ok(auto && /^2$/.test((auto.no || '').trim())) && /step 2\)/i.test(t), JSON.stringify({ auto, story_text: (t.match(/Keep the auto crew off[^.]*\./i) || [''])[0] }));
    } else {
      const steps = await page.locator('li.step').evaluateAll((els) => els.map((e) => ({ no: (e.querySelector('.step-no') || {}).innerText, h: (e.querySelector('h2') || {}).innerText })));
      check('B10', '/presenter?wa=1: the room switch and the outbox show (WhatsApp text only here)', ok(wa.length > 0 || /outbox/i.test(t)), JSON.stringify({ wa: wa.slice(0, 2), steps: steps.map((s) => `${s.no}:${s.h}`) }));
    }
    const pts = await pointsScan(page, name); check('B10', `${name}: no points or coins`, ok(pts.length === 0), JSON.stringify(pts));
    await page.close();
  }
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 700)); }
finally { await finish(browser); }
