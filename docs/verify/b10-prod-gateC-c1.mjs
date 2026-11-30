// Gate C1 (B10 core freeze): the look, live, at one size. Every route's rendered text (and aria-labels, titles, alts) is scanned for "WhatsApp"; /how and chapter 6's stack
// show "Messaging channels (next)" and say not live; /presenter has no room switch and no outbox without ?wa=1, and both with it; /privacy's first line and its
// "a messaging channel, when one is connected"; /official has no WhatsApp badge; an issue page. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pj, overflow, note, ROOM, phone, SZ } from './b10-prod-gateC-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'c1');
const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
const WA = /whats\s*app/i;
const texts = async () => page.evaluate(() => {
  const t = document.body.innerText;
  const attrs = [...document.querySelectorAll('[aria-label],[title],[alt],[placeholder]')].map((e) => [e.getAttribute('aria-label'), e.getAttribute('title'), e.getAttribute('alt'), e.getAttribute('placeholder')].filter(Boolean).join(' | ')).join(' || ');
  return { t, attrs };
});
const pinId = process.argv.includes('--pin') ? process.argv[process.argv.indexOf('--pin') + 1] : '';
const routes = ['/', '/map', '/chat', '/ops', '/crew', '/official', '/memory', '/how', '/explore', '/presenter', '/privacy'];
if (pinId) routes.push(`/map?issue=${pinId}`);
try {
  const found = {};
  for (const r of routes) {
    const url = `${BASE}${r}${r.includes('?') ? '&' : '?'}room=${ROOM}`;
    try {
      await page.goto(url, { waitUntil: 'load', timeout: 45000 });
      await sleep(r === '/' || r.startsWith('/map') ? 6000 : 3500);
      const { t, attrs } = await texts();
      const hit = (t.match(WA) || attrs.match(WA)) ? flat(t + ' ' + attrs).slice(Math.max(0, flat(t + ' ' + attrs).search(WA) - 60), flat(t + ' ' + attrs).search(WA) + 60) : null;
      found[r] = { len: t.length, wa: hit };
      await overflow(page, r);
      if (r === '/how' || r === '/privacy' || r === '/official' || r === '/presenter' || r.startsWith('/map?issue') || r === '/') await shot(page, 'C1', 'route' + r.replace(/[^a-z0-9]/gi, '_'));
      check('C1', `${r}${r.includes('issue') ? ' (an issue page)' : ''}: no "WhatsApp" in rendered text, labels, titles or alts`, ok(!hit && t.length > 200), hit ? `FOUND: ...${hit}...` : `none (${t.length} chars of text)`);
      if (r === '/how') {
        check('C1', '/how shows "Messaging channels (next)", "thin adapters on the same core", marked not live', ok(/Messaging channels \(next\)/.test(t) && /thin adapters on the same core/i.test(t) && /not live/i.test(t)), flat(t.slice(Math.max(0, t.indexOf('Messaging channels') - 100), t.indexOf('Messaging channels') + 220)));
      }
      if (r === '/privacy') {
        const lede = flat(await page.locator('.privacy .lede').first().innerText().catch(() => ''));
        res.timings.privacy_lede = lede;
        check('C1', '/privacy loads, its first line is the site\'s own line', ok(/Indore.s AI companion for visitors, citizens and the city/i.test(lede)), `first line: "${lede}"; h1: ${flat(await page.locator('.privacy h1').first().innerText().catch(() => ''))}`);
        check('C1', '/privacy speaks of "a messaging channel, when one is connected"', ok(/a messaging channel, when one is connected/i.test(t)), flat(t.slice(Math.max(0, t.search(/messaging channel/i) - 60), t.search(/messaging channel/i) + 120)));
      }
      if (r === '/official') {
        const badge = await page.evaluate(() => [...document.querySelectorAll('[class*=wa-],[class*=whatsapp],[class*=badge]')].map((e) => e.className + ':' + e.innerText.slice(0, 30)).slice(0, 8));
        res.timings.official_badges = badge;
        check('C1', '/official: no "WhatsApp" badge', ok(!hit), `badges/classes seen: ${JSON.stringify(badge)}`);
      }
    } catch (e) { check('C1', `${r}`, 'fail', String(e).slice(0, 200)); }
  }
  // presenter with and without ?wa=1
  await page.goto(`${BASE}/presenter?room=${ROOM}`, { waitUntil: 'load' }); await sleep(3500);
  const p0 = flat((await texts()).t);
  const hasSwitch0 = /room switch|switch the room|WhatsApp room|2\.?\s*(Choose|Switch|Point)/i.test(p0); const hasOutbox0 = /outbox/i.test(p0);
  await shot(page, 'C1', 'presenter-plain');
  check('C1', '/presenter without ?wa=1: no room switch and no outbox', ok(!hasSwitch0 && !hasOutbox0 && !WA.test(p0)), `switch:${hasSwitch0} outbox:${hasOutbox0}; steps: ${p0.slice(0, 260)}`);
  const reqs = []; page.on('request', (rq) => { if (/wa-outbox|state\?room=_config/.test(rq.url())) reqs.push(rq.url().replace(BASE, '')); });
  await page.goto(`${BASE}/presenter?room=${ROOM}&wa=1`, { waitUntil: 'load' }); await sleep(5000);
  const p1 = flat((await texts()).t);
  const hasSwitch1 = /room switch|switch the room|WhatsApp room|2\.?\s*(Choose|Switch|Point)/i.test(p1) || /whatsapp/i.test(p1); const hasOutbox1 = /outbox/i.test(p1);
  await shot(page, 'C1', 'presenter-wa1');
  res.timings.presenter_wa1 = { text: p1.slice(0, 900), reqs };
  check('C1', '/presenter with ?wa=1: the room switch and the outbox show', ok(hasSwitch1 && hasOutbox1), `switch:${hasSwitch1} outbox:${hasOutbox1}; requests: ${reqs.join(', ')}; text: ${p1.slice(0, 220)}`);
  // chapter 6's stack
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' }); await sleep(3500);
  await page.getByRole('button', { name: /^Chapter 6/ }).click(); await sleep(2500);
  const stack = page.locator('#ch-6 .ln-box.off').first();
  await stack.scrollIntoViewIfNeeded({ timeout: 40000 }).catch(() => {});
  await sleep(1200);
  const ch6 = flat(await page.evaluate(() => document.getElementById('ch-6').innerText));
  const box = flat(await stack.innerText().catch(() => ''));
  await shot(page, 'C1', 'ch6-stack');
  check('C1', 'chapter 6\'s stack: "Messaging channels (next)", "thin adapters on the same core", marked not live', ok(/Messaging channels \(next\)/.test(ch6) && /thin adapters on the same core/i.test(ch6) && /not live/i.test(box || ch6) && !WA.test(ch6)), `box: ${box}`);
  await overflow(page, 'ch6');
  note('overflow: ' + JSON.stringify(Object.fromEntries(Object.entries(res.timings).filter(([k]) => k.startsWith('overflow:')))));
  res.timings.found = found;
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 900)); }
finally { await finish(browser); }
