// B10 preview, DEMO line 13 at 1440x900: /presenter step 1 resets the demo room in one tap. Two parts:
//   --part bench : the reset request the button makes (POST /api/reset?room=<room>) against my own bench room: the map then shows only the seeded pins (0 live), the ops state is back to its seed. No button, no `demo`.
//   --part button: press the real "Reset the demo room" button ONCE on `demo` (the lead resets demo again at the production step), watching its request and answer; the map of `demo` then shows no live pin.
// Also reads the auto crew radio (Off) and the step number of the auto crew toggle. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pj, mapState, overflow, arg, autoCrew } from './b10-prev-full-desk-lib.mjs';
const PART = arg('part', 'bench');
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
try {
  if (PART === 'bench') {
    const before = await mapState('bench-b10d');
    const r = await pj('/api/reset?room=bench-b10d', { method: 'POST' });
    await sleep(1500);
    const now = await mapState('bench-b10d');
    const ops = await pj('/api/ops/state?room=bench-b10d');
    check('13', 'the reset request (what the presenter button sends) puts a bench room back to its seed: the map shows only the seeded pins', ok(r.status === 200 && before.live.length > 0 && now.live.length === 0 && now.simulated > 0), JSON.stringify({ status: r.status, live_before: before.live.length, live_after: now.live.length, simulated_after: now.simulated, ops_tasks_after: ((ops.body || {}).tasks || []).length, body: r.body }).slice(0, 400));
  } else {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage(); watch(page, 'presenter');
    const reqs = [];
    page.on('request', (rq) => { if (/\/api\/reset/.test(rq.url())) reqs.push({ method: rq.method(), url: rq.url().replace(BASE, '') }); });
    const resps = [];
    page.on('response', (rp) => { if (/\/api\/reset/.test(rp.url())) resps.push({ status: rp.status(), url: rp.url().replace(BASE, '') }); });
    await page.goto(`${BASE}/presenter`, { waitUntil: 'load' });
    await page.getByRole('button', { name: 'Reset the demo room' }).waitFor({ state: 'visible', timeout: 20000 });
    await sleep(1500);
    const steps = await page.locator('li.step').evaluateAll((els) => els.map((e) => ({ no: (e.querySelector('.step-no') || {}).innerText, h: (e.querySelector('h2') || {}).innerText })));
    const autoOff = (await page.locator('[role="radiogroup"][aria-labelledby="auto-h"] [aria-checked="true"]').innerText().catch(() => '')).trim();
    const before = await mapState('demo');
    await shot(page, '13', 'presenter-before');
    await page.getByRole('button', { name: 'Reset the demo room' }).click();
    await page.getByText('Reset at').first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => {});
    await sleep(1500);
    const resetText = (await page.locator('.ok-line').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    await shot(page, '13', 'presenter-after-reset');
    const now = await mapState('demo');
    await sleep(4000);
    const later = await mapState('demo');
    await page.goto(`${BASE}/map?room=demo`, { waitUntil: 'load' });
    await page.locator('.map-count').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
    await sleep(2500);
    const livePins = await page.locator('.pin.live').count();
    await shot(page, '13', 'map-after-reset');
    check('13', '/presenter step 1: one tap sends POST /api/reset?room=demo (200) and says "Reset at ..."', ok(reqs.some((q) => q.method === 'POST' && /room=demo/.test(q.url)) && resps.some((p) => p.status === 200) && /Reset at/i.test(resetText)), JSON.stringify({ reqs, resps, resetText: resetText.slice(0, 140), steps: steps.map((s) => `${s.no}:${s.h}`), auto_crew_radio: autoOff }));
    check('13', 'afterwards the demo room\'s map shows only the seeded pins (no live pin)', ok(now.live.length === 0 && later.live.length === 0 && livePins === 0), JSON.stringify({ live_before: before.live.length, after: now.live.length, four_s_later: later.live.length, live_markers_on_map: livePins }));
    check('13', 'the auto crew toggle is step 2 and is Off', ok(autoOff === 'Off' && steps.some((s) => /auto crew/i.test(s.h || '') && /^2$/.test((s.no || '').trim()))), JSON.stringify({ autoOff, steps: steps.map((s) => `${s.no}:${s.h}`) }));
    await overflow(page, 'presenter');
  }
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 700)); }
finally { await finish(browser); }
