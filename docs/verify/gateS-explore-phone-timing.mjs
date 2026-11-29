#!/usr/bin/env node
// Gate S part A, S7 extra: /explore at 390x844 took 36 s to reach the `load` event in gateS-tools. Where does the time go? DOMContentLoaded, the first visible
// "Start the mission", and which requests are slow (the loop video goes through the header route, which may hold `load`).
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep } from './gateS-lib.mjs';
const browser = await startBrowser();
const ctx = await newCtx(browser);
try {
  const page = await ctx.newPage(); watch(page, 'explore');
  const reqs = [];
  page.on('requestfinished', async (r) => { const t = r.timing(); reqs.push({ url: r.url().replace(BASE, '').slice(0, 70), ms: Math.round(t.responseEnd), type: r.resourceType() }); });
  const t0 = Date.now();
  await page.goto(`${BASE}/explore?room=demo`, { waitUntil: 'domcontentloaded' });
  const dcl = Date.now() - t0;
  await page.getByText(/Start the mission/i).first().waitFor({ state: 'visible', timeout: 60000 });
  const visible = Date.now() - t0;
  await page.waitForLoadState('load', { timeout: 90000 }).catch(() => {});
  const load = Date.now() - t0;
  await shot(page, 'explore-timing');
  const slow = reqs.sort((a, b) => b.ms - a.ms).slice(0, 5);
  check('S7', '/explore on a phone: first useful paint ("Start the mission" visible) vs the load event', ok(visible < 8000), { domcontentloaded_ms: dcl, start_the_mission_visible_ms: visible, load_event_ms: load, slowest_requests: slow });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 400)); }
finally { await browser.close(); save(); }
