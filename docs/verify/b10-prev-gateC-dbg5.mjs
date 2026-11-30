// Debug probe for C5: after chapter 3's text line only, when does chapter 5 offer the one-tap "Approve, but send 3"? Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pj, ROOM, phone } from './b10-prev-gateC-lib.mjs';
res.spend_before = await spend();
await pj(`/api/reset?room=${ROOM}`, { method: 'POST' });
const browser = await startBrowser();
const ctx = await newCtx(browser);
const page = await ctx.newPage(); watch(page, 'dbg');
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 }); await sleep(2500);
  await page.getByRole('button', { name: /^Chapter 3: Report/ }).click(); await sleep(1500);
  if (phone) { await page.locator('.cz-status').waitFor({ state: 'visible', timeout: 90000 }); await page.locator('.cz-status').click(); }
  await page.locator('#ch-3 .chat .composer').waitFor({ state: 'visible', timeout: 90000 }); await sleep(2500);
  const tA = Date.now();
  await page.locator('#ch-3 .suggest .sg').first().click();
  await page.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tA, { timeout: 60000 }).catch(() => {});
  await sleep(2000);
  await page.getByRole('button', { name: /^Chapter 5: The city acts/ }).click().catch(async () => { await page.locator('.s-sheet-close').click(); await sleep(800); await page.getByRole('button', { name: /^Chapter 5: The city acts/ }).click(); });
  const t0 = Date.now();
  for (let i = 0; i < 40; i++) {
    await sleep(2500);
    const st = await pj(`/api/ops/state?room=${ROOM}`);
    const tasks = ((st.body || {}).tasks || []).map((t) => `${t.agent}:${t.status}`);
    const say = await page.locator('.fs-say').isVisible().catch(() => false);
    const items = await page.evaluate(() => [...document.querySelectorAll('.fs-items li')].map((l) => l.className + ':' + l.innerText.replace(/\s+/g, ' ').slice(0, 30)));
    console.log(`${Math.round((Date.now() - t0) / 1000)}s say=${say} tasks=${JSON.stringify(tasks)} msgs=${((st.body || {}).messages || []).length} items=${JSON.stringify(items).slice(0, 200)}`);
    if (say) { await shot(page, 'C5', 'dbg-say-visible'); break; }
  }
} catch (e) { console.log('ERR', String(e).slice(0, 300)); }
finally { await finish(browser); }
