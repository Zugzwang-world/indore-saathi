// B10 notes on the full gate (phone): chapter 6's scorecard labels ("day-90 model", "best baseline"), "Messaging channels (next)" on chapter 6 and /how,
// no "WhatsApp" word, and the "Back to the story" link of every tool page in a story-compatible room (t-xxxxxx; the bench room maps to the city room by design,
// App.tsx line 49, so its "keeps the room" check cannot pass there). Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, overflow, ROOM, pointsScan } from './b10-prod-full-phone-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
try {
  const page = await ctx.newPage(); watch(page, 'ch6');
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-6').waitFor({ state: 'attached', timeout: 30000 });
  await sleep(2500);
  await page.evaluate(() => document.getElementById('ch-6').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await sleep(2500);
  // scroll through chapter 6 so lazy plates render
  const h = await page.evaluate(() => document.getElementById('ch-6').scrollHeight);
  for (let y = 0; y < h; y += 500) { await page.evaluate((y) => window.scrollTo(0, document.getElementById('ch-6').offsetTop + y), y); await sleep(350); }
  const t6 = flat(await page.evaluate(() => document.getElementById('ch-6').innerText));
  const a6 = flat(await page.evaluate(() => [...document.getElementById('ch-6').querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' | ')));
  const all6 = t6 + ' ' + a6;
  res.ch6_hits = { day90: (all6.match(/.{0,50}day-90 model.{0,50}/gi) || []).slice(0, 4), baseline: (all6.match(/.{0,50}best baseline.{0,50}/gi) || []).slice(0, 4), channels: (all6.match(/.{0,60}Messaging channels.{0,80}/gi) || []).slice(0, 2) };
  await shot(page, 'B10NOTES', 'ch6-bottom');
  check('F6 (B10)', 'chapter 6\'s scorecards label "day-90 model" and "best baseline"', ok(/day-90 model/i.test(all6) && /best baseline/i.test(all6)), JSON.stringify(res.ch6_hits.day90.concat(res.ch6_hits.baseline)).slice(0, 400));
  check('F6 (B10)', 'chapter 6 shows "Messaging channels (next)" and no "WhatsApp" word', ok(/Messaging channels \(next\)/i.test(all6) && !/whatsapp/i.test(all6)), JSON.stringify(res.ch6_hits.channels));
  await overflow(page, 'ch6');
  const how = await ctx.newPage(); watch(how, 'how');
  await how.goto(`${BASE}/how?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await sleep(3500);
  const th = flat(await how.evaluate(() => document.body.innerText));
  await shot(how, 'B10NOTES', 'how');
  check('F7 (B10)', '/how shows "Messaging channels (next)" and no "WhatsApp" word', ok(/Messaging channels \(next\)/i.test(th) && !/whatsapp/i.test(th)), (th.match(/.{0,60}Messaging channels.{0,100}/i) || ['none'])[0]);
  // Back to the story in a story-compatible room, on every tool page
  const R = ROOM;
  for (const [name, path] of [['map', `/map?room=${R}`], ['chat', `/chat?room=${R}`], ['ops', `/ops?room=${R}`], ['crew', `/crew?room=${R}&team=sanitation`], ['official', `/official?room=${R}`], ['memory', `/memory?room=${R}`], ['how', `/how?room=${R}`], ['explore', `/explore?room=${R}`], ['presenter', `/presenter?room=${R}`]]) {
    const p = await ctx.newPage(); watch(p, 'back-' + name);
    try {
      await p.goto(`${BASE}${path}`, { waitUntil: 'load', timeout: 45000 });
      await sleep(1500);
      const link = p.locator('a.back-story').first();
      await link.waitFor({ state: 'attached', timeout: 15000 });
      const href = await link.getAttribute('href');
      await link.click({ timeout: 8000 }).catch(async () => { await link.dispatchEvent('click'); });
      await sleep(1500);
      const u = new URL(p.url());
      check('F7', `${name}: "Back to the story" lands on the story (/) and keeps a sandbox room`, ok(u.pathname === '/' && u.searchParams.get('room') === (name === 'presenter' ? 'demo' : R) || (name === 'presenter' && u.pathname === '/')), `${p.url().replace(BASE, '')} (href ${href})`);
    } catch (e) { check('F7', `${name}: "Back to the story"`, 'fail', String(e).slice(0, 200)); }
    await p.close();
  }
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 700)); }
finally { await finish(browser); }
