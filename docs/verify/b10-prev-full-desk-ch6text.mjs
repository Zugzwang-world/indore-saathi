// B10 preview: chapter 6's full text, grep for the DEMO.md B10 notes (day-90 model / best baseline / Messaging channels (next)) and the architecture legend. Free. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, ROOM, writeFileSync, join, OUT } from './b10-prev-full-desk-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage(); watch(page, 'ch6');
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-6').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(3000);
  await page.getByRole('button', { name: /^Chapter 6:/ }).click().catch(() => {});
  await sleep(3000);
  const all = (await page.evaluate(() => document.getElementById('ch-6').innerText)).replace(/\s+/g, ' ');
  writeFileSync(join(OUT, 'b10-prev-full-desk-ch6-text.txt'), all);
  const g = (re) => (all.match(re) || []).slice(0, 3);
  check('B10', 'chapter 6 shows "Messaging channels (next)", marked not live, and no "WhatsApp"', ok(/Messaging channels \(next\)/i.test(all) && !/WhatsApp/i.test(all)), JSON.stringify(g(/.{0,40}Messaging channels.{0,90}/gi)));
  check('B10', 'chapter 6\'s scorecards label "day-90 model" and "best baseline"', ok(/day-90 model/i.test(all) && /best baseline/i.test(all)), JSON.stringify(g(/\d+ day-90 model vs \d+ best baseline/gi)));
  check('B10', 'chapter 6 architecture legend: AI step / code step', ok(/AI steps?/i.test(all) && /code steps?/i.test(all)), JSON.stringify({ ai_steps_plural: /AI steps\b/i.test(all), code_steps_plural: /code steps\b/i.test(all), snippet: g(/.{0,30}AI step.{0,40}/gi) }));
  await shot(page, 'B10', 'ch6-top');
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 700)); }
finally { await finish(browser); }
