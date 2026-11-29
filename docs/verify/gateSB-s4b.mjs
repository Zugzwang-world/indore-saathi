// Gate S part B, S4 follow-up: why "Send the rest" left the Hinglish note "Not placed" after a mid-Watch reload.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, pj, note, join, ROOM, stateFile } from './gateSB-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser();
const ctx = await newCtx(browser, { storageState: stateFile() });
const page = await ctx.newPage();
watch(page, 's4b');
page.on('request', (r) => { if (/api\/turn/.test(r.url())) console.log('REQ', r.method(), r.url().replace(BASE, ''), (r.postData() || '').slice(0, 0)); });
page.on('response', async (r) => { if (/api\/turn/.test(r.url())) console.log('RESP', r.status(), r.headers()['content-type']); });
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.getByRole('button', { name: /^Chapter 4: Together/ }).click();
  await sleep(3000);
  const st = await page.evaluate((r) => JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}'), ROOM);
  console.log('watch state', JSON.stringify(st.watch && st.watch.notes.map((n) => ({ lang: n.lang, status: n.status, err: n.error, user: n.user }))));
  const t0 = Date.now();
  await page.locator('#ch-4 .s-do-btn').click();
  await sleep(14000);
  const ev = await page.evaluate((t) => window.__ev.filter((e) => e.t >= t), t0);
  console.log('events', JSON.stringify(ev.map((e) => ({ dt: e.t - t0, type: e.type, step: e.step, url: e.url, status: e.status, text: e.text, count: e.count }))));
  const feed = await page.locator('#ch-4 .s-feed li').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ')));
  console.log('feed', JSON.stringify(feed));
  console.log('notes', JSON.stringify(await page.locator('#ch-4 .s-note').allInnerTexts()));
  const m = await pj(`/api/map?room=${ROOM}&cb=${Date.now()}`);
  console.log('server live pins', JSON.stringify(((m.body && m.body.pins) || []).filter((p) => !p.simulated).map((p) => ({ id: p.id, count: p.count }))));
  await shot(page, 's4b-after-resend');
  await ctx.storageState({ path: stateFile() });
} catch (e) { console.log('ERR', String(e.stack || e).slice(0, 600)); }
finally { await browser.close(); console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(await spend())); console.log(JSON.stringify(res.issues)); }
