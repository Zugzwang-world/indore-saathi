// Gate F extra (brief ch.1): "Do it all for me" runs chapters 3 to 6 with nothing typed; afterwards every chapter it passed shows as visited on the rail. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, overflow, ROOM, pointsScan, phone } from './b10-prod-full-desk-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'doall');
const rail = () => page.evaluate(() => [...document.querySelectorAll('button[aria-label^="Chapter"]')].map((b) => b.getAttribute('aria-label') + (b.className ? ' [' + b.className + ']' : '')));
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(3000);
  res.rail_before = await rail();
  await page.evaluate(() => document.getElementById('ch-1').scrollIntoView({ block: 'start', behavior: 'instant' }));
  const t0 = Date.now();
  await page.getByRole('button', { name: /Do it all for me/ }).first().click();
  await page.locator('.s-auto').waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  await sleep(2000);
  await shot(page, 'DOALL', 'running');
  for (let i = 0; i < 240; i++) { if (!(await page.locator('.s-auto').isVisible().catch(() => false))) break; await sleep(500); }
  const total = Date.now() - t0;
  await sleep(3000);
  res.timings.do_it_all_ms = total;
  res.rail_after = await rail();
  await shot(page, 'DOALL', 'finished');
  const srv = await (await import('./b10-prod-full-desk-lib.mjs')).pj(`/api/map?room=${ROOM}`);
  const mine = ((srv.body || {}).pins || []).filter((p) => !p.simulated).map((p) => ({ kind: p.kind, place: p.place_name, count: p.count, status: p.status, verified: p.verified }));
  res.server_pins = mine;
  const unvisited = res.rail_after.filter((l) => /^Chapter [2-6]/.test(l) && !/done|visited|complete/i.test(l));
  check('DOALL', '"Do it all for me" runs through chapter 6 with nothing typed', ok(total < 150000 && mine.some((p) => p.status === 'closed')), `${Math.round(total / 100) / 10} s; pins ${JSON.stringify(mine)}`);
  check('DOALL', 'every chapter it passed shows as visited on the rail (chapters 2 to 6)', ok(unvisited.length === 0), `rail after: ${JSON.stringify(res.rail_after)}`);
  const pts = await pointsScan(page, 'doall');
  check('DOALL', 'no points or coins on the finished story', ok(pts.length === 0), JSON.stringify(pts));
  await overflow(page, 'doall-finished');
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 700)); await shot(page, 'DOALL', 'error').catch(() => {}); }
finally { await finish(browser); }
