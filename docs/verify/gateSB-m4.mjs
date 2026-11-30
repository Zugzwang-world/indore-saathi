// Gate S part B recheck on b4d4b8a: S4 on the sample-data (mock) path, no paid call. Report with Do it for me (chapter 3), tap Watch, reload while the second note is in flight, "Send the rest" must reach 4; the counts show Garbage, Safety, Traffic (0), Water, Roads.
import { arg, BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, overflow, note, join, ROOM, W, H, LABEL, phone } from './gateSB-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'm4');
const api = [];
page.on('request', (r) => { const u = r.url(); if (u.includes('/api/')) api.push(`${r.method()} ${u.replace(BASE, '').split('?')[0]}`); });
const story = () => page.evaluate((r) => JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}'), ROOM);
const chip = async () => { const t = (await page.locator('#ch-4 .s-map-chip').first().innerText({ timeout: 1500 }).catch(() => '')).replace(/\s+/g, ' '); const m = t.match(/(\d+) reports?/); return { text: t, n: m ? Number(m[1]) : null }; };
const feed = () => page.locator('#ch-4 .s-feed li').evaluateAll((els) => els.map((e) => ({ lang: (e.querySelector('.fd-meta') || {}).innerText.replace(/\s+/g, ' '), state: (e.querySelector('.fd-state') || {}).innerText.replace(/\s+/g, ' ') })));
const SZ = phone ? '390' : '1440';
try {
  await page.goto(`${BASE}/?mock=1&room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForFunction(() => !/Setting up/.test((document.querySelector('.s-setup') || {}).innerText || ''), null, { timeout: 20000 });
  const setup = (await page.locator('.s-setup').innerText()).replace(/\s+/g, ' ');
  check('S4m', `${SZ}: the story opens on the sample-data sandbox`, ok(/sample data/i.test(setup)), setup);
  // the report, by Do it for me in chapter 3
  await page.getByRole('button', { name: /^Chapter 3: Report/ }).click(); await sleep(1500);
  await page.locator('#ch-3 .s-do-btn').click();
  for (let i = 0; i < 100; i++) { const s = await story(); if (s.report) break; await sleep(300); }
  await sleep(2500);
  await page.getByRole('button', { name: /^Chapter 4: Together/ }).click();
  await page.locator('#ch-4 .s-mapbox').waitFor({ state: 'visible', timeout: 20000 });
  await sleep(2500);
  const c0 = await chip();
  const btn = page.locator('#ch-4 .s-do-btn');
  check('S4m', `${SZ}: chapter 4 open, count 1, button "Watch"`, ok(c0.n === 1 && /Watch/.test(await btn.innerText())), `${c0.text}; "${(await btn.innerText()).trim()}"`);
  await btn.click();
  let reloaded = false, mid = null; const series = [{ ms: 0, n: 1 }]; const t0 = Date.now();
  for (let i = 0; i < 400; i++) {
    await sleep(80);
    const f = await feed();
    if (f.length === 3 && /Joined|New pin/.test(f[0].state) && /Sorting/.test(f[1].state)) { mid = f; await shot(page, 'm4-mid-watch'); await page.reload({ waitUntil: 'load' }); reloaded = true; break; }
  }
  check('S4m', `${SZ}: reloaded while the second note was in flight`, ok(reloaded), JSON.stringify(mid));
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  await page.getByRole('button', { name: /^Chapter 4: Together/ }).click();
  await page.locator('#ch-4 .s-mapbox').waitFor({ state: 'visible', timeout: 20000 });
  await sleep(3500);
  const bLbl = (await btn.innerText()).trim(); const f1 = await feed(); const c1 = await chip(); const st1 = await story();
  res.after_reload = { button: bLbl, feed: f1, chip: c1, watch: st1.watch && st1.watch.notes.map((n) => `${n.lang}:${n.status}`) };
  check('S4m', `${SZ}: after the reload: "Send the rest", the landed note kept, the in-flight one waiting again (not "Sent")`, ok(/Send the rest/.test(bLbl) && f1.length === 3 && !/^Sent$/.test(f1[1].state)), JSON.stringify(res.after_reload));
  await shot(page, 'm4-after-reload');
  await btn.click();
  for (let i = 0; i < 300; i++) {
    await sleep(200);
    const c = await chip(); if (c.n !== null && c.n !== series[series.length - 1].n) series.push({ ms: Date.now() - t0, n: c.n });
    const f = await feed(); if (f.length === 3 && f.every((x) => /Joined|New pin/.test(x.state))) break;
  }
  await sleep(2500);
  const cE = await chip(); const fE = await feed(); const lblE = (await btn.innerText()).trim();
  check('S4m', `${SZ}: "Send the rest" reaches count 4`, ok(cE.n === 4 && fE.every((x) => /Joined|New pin/.test(x.state))), `chip "${cE.text}"; feed ${JSON.stringify(fE)}; button now "${lblE}"; counts seen ${JSON.stringify(series)}`);
  const cats = await page.locator('#ch-4 .s-counts li').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ')));
  const need = ['Garbage', 'Safety', 'Traffic', 'Water', 'Roads'];
  check('S4m', `${SZ}: counts show Garbage, Safety, Traffic (0), Water and Roads`, ok(need.every((n) => cats.some((c) => c.startsWith(n))) && cats.some((c) => /^Traffic\s*0/.test(c))), JSON.stringify(cats));
  const issue = (await page.locator('#ch-4 .s-issue').innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('S4m', `${SZ}: the issue page opened by itself at the end of Watch, "4 people reported this"`, ok(/4 people reported this/.test(issue)), issue.slice(0, 220));
  await shot(page, 'm4-final');
  await overflow(page, 'm4', phone ? 390 : 1440);
  // No paid call on this path
  const posts = api.filter((a) => a.startsWith('POST'));
  check('S4m', `${SZ}: no paid or server write call (every POST to /api)`, ok(posts.length === 0), `${api.length} /api requests, POSTs: ${JSON.stringify(posts)}; all: ${JSON.stringify([...new Set(api)])}`);
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 'm4-error').catch(() => {}); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
