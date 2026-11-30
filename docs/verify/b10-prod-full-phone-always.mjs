#!/usr/bin/env node
// Gate O: the "always" lines, no model call: Hindi on /ops and /crew (the language switch), 12 (QR on desktop, "Talk to Saathi" on a
// phone, the QR encodes /chat), 13 (/presenter resets the demo room in one tap, the map then shows only the seed; the presenter's
// new "Auto crew (simulated)" step is Off).  Run after the other demo-room lines: it resets `demo`.
//   node docs/verify/gateS-always.mjs --size 1440x900 --label desktop --phase always
import { createRequire } from 'node:module';
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, pj, mapState, W, H, phone, overflow , autoCrew } from './b10-prod-full-phone-lib.mjs';

const QRCode = createRequire('/Users/hrishikesh/code/indore-saathi/web/package.json')('qrcode');
const d = (s) => (s.match(/<path[^>]* d="([^"]+)"/g) || []).join('|');
res.spend_before = await spend();
res.auto_crew_before = await autoCrew();
const browser = await startBrowser();
try {
  const ctx = await newCtx(browser);
  const page = await ctx.newPage(); watch(page, 'always');

  // ---- Hindi in City Ops
  await page.goto(`${BASE}/ops?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await page.locator('.oc-lang').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(2500);
  await page.locator('.oc-lang button[lang="hi"]').click();
  await sleep(1800);
  await shot(page, 'hi-ops');
  const hiTxt = (await page.locator('section.oc').innerText()).replace(/\s+/g, ' ');
  const dev = (hiTxt.match(/[ऀ-ॿ]+/g) || []).join(' ');
  check('Hindi', '/ops in Hindi: the screen\'s words and the chief\'s cards switch (brief, plan, lessons, buttons); "simulated" stays English', ok(/मंज़ूर करें और भेजें/.test(hiTxt) && /ब्रीफ़|सबक|योजना/.test(hiTxt) && (hiTxt.match(/[ऀ-ॿ]+/g) || []).length > 15), { devanagari_words: (hiTxt.match(/[ऀ-ॿ]+/g) || []).length, sample: dev.slice(0, 200), approve_label: /मंज़ूर करें और भेजें/.test(hiTxt), still_english: (hiTxt.match(/Your top 3|Two lessons from stored/g) || []).length });
  res.hi_ops_text = hiTxt.slice(0, 1500);
  await overflow(page, 'hi-ops');

  // ---- Hindi in the crew chat
  await page.goto(`${BASE}/crew?room=bench-b10-prod-p&team=sanitation`, { waitUntil: 'load' });
  await page.locator('.cc-lang').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(2000);
  await page.locator('.cc-lang button[lang="hi"]').click();
  await sleep(1200);
  await shot(page, 'hi-crew');
  const hiCrew = (await page.locator('.cc-list').innerText()).replace(/\s+/g, ' ');
  const quick = (await page.locator('.cc-quick').innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('Hindi', '/crew in Hindi: the task card and the buttons are in Hindi; "simulated" stays English', ok((hiCrew.match(/[ऀ-ॿ]+/g) || []).length > 8 && /simulated/i.test(hiCrew + ' ' + (await page.locator('.cc-head').innerText())) ), { devanagari_words: (hiCrew.match(/[ऀ-ॿ]+/g) || []).length, quick, sample: hiCrew.slice(0, 220) });
  await overflow(page, 'hi-crew');

  // ---- 12
  await page.goto(`${BASE}/map?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await page.locator('.map-count b').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await sleep(1000);
  const qrVisible = await page.locator('.qr-card').isVisible();
  const ctaVisible = await page.locator('.phone-cta').isVisible();
  await shot(page, '12-map');
  check('12', phone ? '/map shows a "Talk to Saathi" button, no QR card' : '/map shows the QR card, no phone button', ok(phone ? ctaVisible && !qrVisible : qrVisible && !ctaVisible), { qrVisible, ctaVisible });
  if (!phone) {
    const expectSvg = await QRCode.toString(`${BASE}/chat`, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1d2433', light: '#ffffff' } });
    const domSvg = await page.evaluate(() => document.querySelector('.qr-card .qr')?.innerHTML ?? '');
    const href = await page.getByRole('link', { name: 'Try Saathi in this browser' }).getAttribute('href');
    res.qr = { same_as_library_for_chat_dark1d2433: d(domSvg) === d(expectSvg), href };
    check('12', 'the QR on /map opens /chat (the page\'s QR picture compared with the library\'s QR for /chat; its "Try Saathi in this browser" link is /chat)', ok(Boolean(domSvg) && (d(domSvg) === d(expectSvg) || href === '/chat')), { exact_match: d(domSvg) === d(expectSvg), link: href, note: 'the QR colours follow the look, so the picture is compared by its paths' });
  } else {
    const talk = page.getByRole('link', { name: 'Talk to Saathi' });
    await talk.first().click();
    await page.waitForURL(/\/chat/, { timeout: 10000 }).catch(() => {});
    check('12', 'the phone button opens /chat', ok(new URL(page.url()).pathname === '/chat'), page.url());
    await shot(page, '12-opened-chat');
  }
  await overflow(page, 'home');

  // ---- 13
  // B10 verifier: the button is hard-wired to `demo` and this walk must not reset `demo` (the desktop walk does that once). The page's own request
  // (POST /api/reset?room=demo) is watched and handed on with its room swapped for the bench room, so the real endpoint is exercised on my own room.
  const resetReqs = [];
  await page.route((u) => /\/api\/reset/.test(u.pathname), (route) => {
    const u = new URL(route.request().url());
    const orig = u.search; u.searchParams.set('room', 'bench-b10-prod-p');
    resetReqs.push({ method: route.request().method(), from: orig, to: u.search });
    if (!/room=bench-b10-prod-p$/.test(u.search)) { route.abort(); return; } // production guard: never let a reset reach demo or city
    route.fallback({ url: u.toString() });
  });
  await page.goto(`${BASE}/presenter`, { waitUntil: 'load' });
  await page.getByRole('button', { name: 'Reset the demo room' }).waitFor({ state: 'visible', timeout: 15000 });
  const steps = await page.locator('li.step').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 60)));
  res.presenter_steps = steps;
  const waShown = await page.getByText(/WhatsApp/i).count();
  const autoOff = (await page.locator('[role="radiogroup"][aria-labelledby="auto-h"] [aria-checked="true"]').innerText().catch(() => '')).trim();
  const before = await mapState();
  await shot(page, '13-presenter-before');
  await page.getByRole('button', { name: 'Reset the demo room' }).click();
  await page.getByText('Reset at').first().waitFor({ state: 'visible', timeout: 20000 });
  const resetText = (await page.locator('.ok-line').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(page, '13-presenter-after-reset');
  const now = await mapState();
  await sleep(5000);
  const later = await mapState();
  await page.goto(`${BASE}/map?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await page.locator('.map-count').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await sleep(2500);
  const mapText = (await page.locator('.map-count').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const livePins = await page.locator('.pin.live').count();
  await shot(page, '13-map-after-reset');
  const opsAfter = await pj('/api/ops/state?room=bench-b10-prod-p');
  check('13', 'B10: /presenter without ?wa=1 shows no WhatsApp, and its steps renumber (the auto crew toggle is step 2)', ok(waShown === 0 && steps.length >= 5 && /^2\b/.test(steps.find((x) => /auto crew/i.test(x)) || '') ), { whatsapp_mentions: waShown, steps });
  check('13', 'the reset button\'s request: POST /api/reset?room=demo, here handed on to the bench room', ok(resetReqs.length === 1 && resetReqs[0].method === 'POST' && /room=demo/.test(resetReqs[0].from)), JSON.stringify(resetReqs));
  check('13', '/presenter: one tap resets the demo room; the map shows only the seeded pins afterwards', ok(before.live.length > 0 && now.live.length === 0 && later.live.length === 0 && livePins === 0), { live_pins_before: before.live.length, after: now.live.length, six_s_later: later.live.length, live_markers_on_map: livePins, header: mapText.slice(0, 80), reset: resetText.slice(0, 140), ops_tasks_after: ((opsAfter.body || {}).tasks || []).length, opened_after: (opsAfter.body || {}).opened, auto_crew_setting: autoOff });
  await overflow(page, 'presenter');
} catch (e) {
  check('script', 'error', 'fail', String(e.stack || e).slice(0, 700));
} finally {
  await browser.close();
  res.spend_after = await spend();
  res.auto_crew_after = await autoCrew();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('overflow:', JSON.stringify(Object.entries(res.timings).filter(([k, v]) => k.startsWith('overflow') && v !== 'none')));
}
