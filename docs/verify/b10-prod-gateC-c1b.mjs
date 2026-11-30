// Gate C1, recheck of two pages the first pass could not judge: /explore (a 3D page, slow text) and an issue page for an OPEN pin. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pj, overflow, ROOM } from './b10-prod-gateC-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser();
const ctx = await newCtx(browser);
const page = await ctx.newPage(); watch(page, 'c1b');
const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
const WA = /whats\s*app/i;
const scan = async () => page.evaluate(() => ({ t: document.body.innerText, a: [...document.querySelectorAll('[aria-label],[title],[alt],[placeholder]')].map((e) => [e.getAttribute('aria-label'), e.getAttribute('title'), e.getAttribute('alt'), e.getAttribute('placeholder')].filter(Boolean).join(' | ')).join(' || ') }));
try {
  await page.goto(`${BASE}/explore?room=${ROOM}`, { waitUntil: 'load' });
  await sleep(14000);
  const e = await scan();
  await shot(page, 'C1', 'explore-recheck');
  await overflow(page, 'explore');
  check('C1', '/explore (after the 3D scene loads): no "WhatsApp"; the honest label shows', ok(!WA.test(e.t + e.a) && /not to scale/i.test(e.t) && e.t.length > 100), `${e.t.length} chars: ${flat(e.t).slice(0, 220)}; overflow ${res.timings['overflow:explore']}`);
  const pins = (await pj(`/api/map?room=${ROOM}`)).body;
  const mine = ((pins && pins.pins) || []).filter((p) => !p.simulated);
  const pid = process.argv.includes('--pin') ? process.argv[process.argv.indexOf('--pin') + 1] : (mine[0] && mine[0].id);
  const api = await pj(`/api/issue/pin?room=${ROOM}&id=${pid}`);
  await page.goto(`${BASE}/map?room=${ROOM}&issue=${pid}`, { waitUntil: 'load' });
  await sleep(9000);
  const i = await scan();
  await shot(page, 'C1', 'issue-open-pin');
  check('C1', `an issue page for an open pin (${pid}): loads (API ${api.status}), no "WhatsApp"`, ok(api.status === 200 && !WA.test(i.t + i.a) && /Sanitation|garbage|Rajwada|issue/i.test(i.t)), `${flat(i.t).slice(0, 300)}`);
  await overflow(page, 'issue');
  res.timings.issue_overflow = res.timings['overflow:issue'];
} catch (er) { check('script', 'error', 'fail', String(er.stack || er).slice(0, 600)); }
finally { await finish(browser); }
