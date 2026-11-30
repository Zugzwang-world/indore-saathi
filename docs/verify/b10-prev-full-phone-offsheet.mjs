// F2 on a phone: a typed off-sheet question in the guide sheet ("Who designed the metro?") gets "I don't know" (live, not at the cap).
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, ROOM } from './b10-prev-full-phone-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage(); watch(page, 'offsheet');
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2000);
  await page.evaluate(() => document.getElementById('ch-2').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await sleep(1500);
  await page.getByRole('button', { name: /Ask Saathi about Rajwada/ }).click();
  await page.locator('.gp').waitFor({ state: 'visible', timeout: 8000 });
  await sleep(800);
  await page.locator('.gp-ask input').fill('Who designed the metro?');
  const t = Date.now();
  await page.locator('.gp-send').click();
  await page.waitForFunction(() => { const b = [...document.querySelectorAll('.gp-b.saathi')].pop(); return b && !b.classList.contains('wait') && b.innerText.length > 5; }, null, { timeout: 25000 }).catch(() => {});
  const ms = Date.now() - t;
  await sleep(800);
  const ans = (await page.locator('.gp-b.saathi').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(page, 'F2', 'guide-offsheet');
  check('F2', '(phone) an off-sheet typed question gets "I don\'t know"', ok(/(don.t know|do not know)/i.test(ans)), `${ms} ms: ${ans.slice(0, 200)}`);
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 600)); }
finally { await finish(browser); }
