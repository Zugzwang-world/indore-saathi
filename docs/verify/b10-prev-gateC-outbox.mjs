// Gate C6 (outbox view): the presenter with ?wa=1, scrolled to the outbox, to see the failed dry-run entry with its code and title. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, ROOM } from './b10-prev-gateC-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser); const page = await ctx.newPage(); watch(page, 'ob');
try {
  await page.goto(`${BASE}/presenter?room=${ROOM}&wa=1`, { waitUntil: 'load' }); await sleep(6000);
  const loc = page.getByText(/outbox/i).first();
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  await sleep(1000);
  const txt = await page.evaluate(() => { const all = [...document.querySelectorAll('section, div, li')].filter((e) => /131031|Business Account locked/.test(e.innerText || '') && e.innerText.length < 1500); return all.length ? all[all.length - 1].innerText.replace(/\s+/g, ' ').slice(0, 400) : ''; });
  await shot(page, 'C6', 'presenter-outbox');
  check('C6', 'the presenter\'s outbox (?wa=1) lists the failed dry-run message with its code and title', ok(/131031/.test(txt) && /Business Account locked/.test(txt)), txt || 'no 131031 text found in the page');
} catch (e) { check('script', 'error', 'fail', String(e).slice(0, 300)); }
finally { await finish(browser); }
