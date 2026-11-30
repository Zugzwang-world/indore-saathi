// Gate S part B, S4 (desktop): chapter 4 Watch in the room S2 and S3 used; reloads once in the middle of Watch and finishes it with "Send the rest".
import { arg, BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, pj, overflow, note, join, ROOM, W, H, LABEL, REPO, stateFile, since } from './gateSB-lib.mjs';
const DO_RELOAD = arg('reload', '1') === '1';
res.spend_before = await spend();
const browser = await startBrowser();
const ctx = await newCtx(browser, { storageState: stateFile() });
const page = await ctx.newPage();
watch(page, 's4');
const chipCount = async () => { const t = (await page.locator('#ch-4 .s-map-chip').first().innerText().catch(() => '')).replace(/\s+/g, ' '); const m = t.match(/(\d+) reports?/); return { text: t, n: m ? Number(m[1]) : null }; };
const feed = async () => page.locator('#ch-4 .s-feed li').evaluateAll((els) => els.map((e) => ({ lang: (e.querySelector('.fd-meta') || {}).innerText, tag: (e.querySelector('.fd-tag') || {}).innerText, state: (e.querySelector('.fd-state') || {}).innerText })));
const story = () => page.evaluate((r) => JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}'), ROOM);
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  await page.getByRole('button', { name: /^Chapter 4: Together/ }).click();
  await page.locator('#ch-4 .s-mapbox').waitFor({ state: 'visible', timeout: 20000 });
  await sleep(2500);
  const c0 = await chipCount();
  const watchBtn = page.locator('#ch-4 .s-do-btn');
  check('S4', 'chapter 4 is open (not locked) after the report, count starts at 1', ok(c0.n === 1 && /Watch/.test(await watchBtn.innerText())), `${c0.text}; button "${(await watchBtn.innerText()).trim()}"`);
  await shot(page, 's4-before-watch');
  const t0 = Date.now();
  await watchBtn.click();
  const series = [{ ms: 0, n: c0.n }];
  let reloaded = false, midFeed = null, midChip = null;
  for (let i = 0; i < 400; i++) {
    await sleep(250);
    const c = await chipCount();
    if (c.n !== null && c.n !== series[series.length - 1].n) series.push({ ms: Date.now() - t0, n: c.n });
    const f = await feed();
    if (DO_RELOAD && !reloaded && f.length === 3 && /Joined|New pin/.test(f[0].state || '') && /Sorting/.test(f[1].state || '')) {
      midFeed = f; midChip = c;
      await shot(page, 's4-mid-watch-before-reload');
      await page.reload({ waitUntil: 'load' });
      reloaded = true;
      break;
    }
    if (f.length === 3 && f.every((x) => /Joined|New pin/.test(x.state || ''))) break;
  }
  check('S4', DO_RELOAD ? 'count rose while Watch ran (before the reload)' : 'count rose while Watch ran', ok(series.length >= 2), `series ${JSON.stringify(series)}; at reload: ${JSON.stringify(midChip)} feed ${JSON.stringify(midFeed)}`);
  if (reloaded) {
    await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
    await page.getByRole('button', { name: /^Chapter 4: Together/ }).click();
    await page.locator('#ch-4 .s-mapbox').waitFor({ state: 'visible', timeout: 20000 });
    await sleep(3000);
    const btn = (await watchBtn.innerText()).trim();
    const f1 = await feed(); const c1 = await chipCount(); const st1 = await story();
    res.after_reload = { button: btn, feed: f1, chip: c1, watch: st1.watch && st1.watch.notes.map((n) => `${n.lang}:${n.status}`) };
    check('S4', 'after a reload mid-Watch the button reads "Send the rest" and the sent notes stay', ok(/Send the rest/.test(btn) && f1.length === 3), JSON.stringify(res.after_reload));
    await shot(page, 's4-after-reload');
    const t1 = Date.now();
    await watchBtn.click();
    for (let i = 0; i < 400; i++) {
      await sleep(250);
      const c = await chipCount();
      if (c.n !== null && c.n !== series[series.length - 1].n) series.push({ ms: Date.now() - t0, n: c.n });
      const f = await feed();
      if (f.length === 3 && f.every((x) => /Joined|New pin/.test(x.state || ''))) break;
    }
    res.timings.send_rest_ms = Date.now() - t1;
  }
  await sleep(4000); // the issue page opens by itself at the end; counts and points refresh
  const cEnd = await chipCount(); const fEnd = await feed(); const stEnd = await story();
  const srv = await pj(`/api/issue/pin?room=${ROOM}&id=${stEnd.report.pin.id}`);
  const finalLabel = (await watchBtn.innerText()).trim();
  res.timings.series = series;
  check('S4', 'Watch: the count goes 1, 2, 3, 4 on one pin', ok(cEnd.n === 4 && srv.body && srv.body.pin && srv.body.pin.count === 4), `series ${JSON.stringify(series)}; chip "${cEnd.text}"; server count ${srv.body && srv.body.pin && srv.body.pin.count}, people ${srv.body && srv.body.people}; button now "${finalLabel}"`);
  check('S4', 'the three notes are labelled synthetic voices, Hindi, English, Hinglish', ok(fEnd.length === 3 && fEnd.every((x) => /synthetic voice/i.test(x.tag || '')) && /Hindi/.test(fEnd[0].lang) && /English/.test(fEnd[1].lang) && /Hinglish/.test(fEnd[2].lang)), JSON.stringify(fEnd));
  // The issue page
  const issueTxt = (await page.locator('#ch-4 .s-issue').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const issueShown = await page.locator('#ch-4 .s-issue .issue-sheet').count();
  if (!issueShown) { await page.locator('#ch-4 .s-map-chip').click(); await sleep(2500); }
  const issue2 = (await page.locator('#ch-4 .s-issue').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const photos = await page.locator('#ch-4 .s-issue .is-photo').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ')));
  check('S4', 'the issue page: summary, verified, the count of people, the timeline', ok(/Dustbins overflowing/i.test(issue2) && /Verified/.test(issue2) && /4 people reported this/.test(issue2) && /Reported/.test(issue2) && /Confirmed/.test(issue2) && /Assigned/.test(issue2)), `opened by itself: ${issueShown > 0}; ${issue2.slice(0, 480)}`);
  check('S4', 'the issue page: photos with their "taken live" times', ok(photos.length >= 1 && photos.some((p) => /taken live, \d\d:\d\d/.test(p))), JSON.stringify(photos));
  const cats = await page.locator('#ch-4 .s-counts li').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ')));
  const catHead = (await page.locator('#ch-4 .s-counts').innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('S4', 'live counts by category (garbage ours; a traffic category is there)', ok(cats.length >= 4 && cats.some((c) => /^Garbage/.test(c)) && cats.some((c) => /^Traffic/.test(c))), `${JSON.stringify(cats)}; ${catHead.slice(-60)}`);
  const pts = (await page.locator('#ch-4 .s-points').innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('S4', 'your points: +10, simulated', ok(/10 Saathi points/.test(pts) && /simulated/i.test(pts)), pts);
  const fourTxt = (await page.locator('#ch-4 .sg-four').innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('S4', 'the infographic: four reports become one pin (120 m, 12 hours), verified vs unconfirmed', ok(/120 m/.test(fourTxt) && /12 h/.test(fourTxt) && /verified/i.test(fourTxt) && /unconfirmed/i.test(fourTxt)), fourTxt.slice(0, 400));
  await shot(page, 's4-final-viewport');
  await overflow(page, 's4');
  await ctx.storageState({ path: stateFile() });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 's4-error').catch(() => {}); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
