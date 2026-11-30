// Gate F recheck (F4): in the room chapter 3 left (pin, then voice note, then the sample photo), the own pin's thumbnail must show the photo: on chapter 3's map after a
// fresh load, on chapter 4's map (before and after "Do it for me"), and again after a reload, with no 404 on /api/issue/photo. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pj, ROOM, stateFile, existsSync, arg } from './b10-prod-full-phone-lib.mjs';
res.spend_before = await spend();
const RUN = arg('run', '1') === '1';
const browser = await startBrowser();
const ctx = await newCtx(browser, { storageState: existsSync(stateFile()) ? stateFile() : undefined });
const page = await ctx.newPage();
watch(page, 'r4');
const thumbs = (n) => page.evaluate((n) => [...document.querySelectorAll(`#ch-${n} .lm-pin.mine .lm-dot img`)].map((i) => ({ complete: i.complete, w: i.naturalWidth, h: i.naturalHeight, src: (i.currentSrc || i.src).replace(location.origin, '').slice(0, 90) })), n);
const waitThumb = async (n, ms = 12000) => { const t = Date.now(); for (;;) { const a = await thumbs(n); if (a.some((x) => x.complete && x.w > 0)) return a; if (Date.now() - t > ms) return a; await sleep(400); } };
const photo404 = () => res.issues.failed.filter((f) => /issue\/photo/.test(f));
const open = async (n) => { await page.getByRole('button', { name: new RegExp(`^Chapter ${n}:`) }).click(); await sleep(1500); };
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2500);
  // the server's side: which report holds the photo
  const m = await pj(`/api/map?room=${ROOM}`);
  const mine = ((m.body || {}).pins || []).filter((p) => !p.simulated)[0];
  const issue = mine ? await pj(`/api/issue/pin?room=${ROOM}&id=${mine.id}`) : null;
  res.issue_photos = issue && issue.body && (issue.body.photos || []).map((p) => ({ badge: p.badge, url: p.url }));
  const story0 = await page.evaluate((r) => JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}'), ROOM);
  res.story_report = story0.report && { report_id: story0.report.report_id, photo_report_id: story0.report.photo && story0.report.photo.report_id, photo_public: story0.report.photo && story0.report.photo.public };
  console.log('issue photos', JSON.stringify(res.issue_photos), 'story', JSON.stringify(res.story_report));
  check('F4r', 'the photo joined a later report than the first (the gate order), so the old bug would have bitten', ok(!!res.story_report && !!res.story_report.photo_report_id && res.story_report.photo_report_id !== res.story_report.report_id), JSON.stringify(res.story_report));
  // chapter 3 after a fresh load
  await open(3);
  if (await page.locator('.cz-status').isVisible().catch(() => false) && W_IS_PHONE()) {}
  const t3 = await waitThumb(3);
  await page.evaluate(() => document.getElementById('ch-3').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await sleep(800);
  await shot(page, 'F4R', 'ch3-after-load');
  check('F3r', "chapter 3's map shows the photo pin's thumbnail after a fresh load", ok(t3.some((x) => x.complete && x.w > 0)), JSON.stringify(t3));
  // chapter 4
  await open(4);
  await page.locator('.cz-feed-screen').waitFor({ state: 'visible', timeout: 30000 });
  await page.locator('#ch-4 .lm canvas').first().waitFor({ state: 'attached', timeout: 25000 }).catch(() => {});
  const t4a = await waitThumb(4);
  await shot(page, 'F4R', 'ch4-before-run');
  check('F4r', "chapter 4's map shows the own pin's photo thumbnail (before Do it for me)", ok(t4a.some((x) => x.complete && x.w > 0)), JSON.stringify(t4a));
  if (RUN) {
    await page.locator('#ch-4 .s-do-btn').click();
    for (let i = 0; i < 160; i++) { if (await page.locator('#ch-4 .s-do-btn.done').count()) break; await sleep(500); }
    await sleep(2500);
    const t4b = await waitThumb(4);
    await shot(page, 'F4R', 'ch4-after-run');
    check('F4r', "chapter 4's map still shows the photo thumbnail after the others join and the dark lane (5 reports)", ok(t4b.some((x) => x.complete && x.w > 0)), JSON.stringify(t4b));
  }
  // reload
  await page.reload({ waitUntil: 'load' });
  await sleep(2500);
  await open(4);
  await page.locator('.cz-feed-screen').waitFor({ state: 'visible', timeout: 30000 });
  const t4c = await waitThumb(4);
  await shot(page, 'F4R', 'ch4-after-reload');
  check('F4r', "after a reload, chapter 4's map shows the photo thumbnail", ok(t4c.some((x) => x.complete && x.w > 0)), JSON.stringify(t4c));
  await open(3);
  const t3b = await waitThumb(3);
  await page.evaluate(() => document.getElementById('ch-3').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await sleep(800);
  await shot(page, 'F4R', 'ch3-after-reload');
  check('F3r', "after a reload, chapter 3's map shows the photo thumbnail", ok(t3b.some((x) => x.complete && x.w > 0)), JSON.stringify(t3b));
  check('F4r', 'no 404 (or any failed request) on /api/issue/photo through the whole walk, reload included', ok(photo404().length === 0), JSON.stringify(photo404()) + ' | all failed: ' + JSON.stringify(res.issues.failed));
  await ctx.storageState({ path: stateFile() });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 700)); await shot(page, 'F4R', 'error').catch(() => {}); }
finally { await finish(browser); }
function W_IS_PHONE() { return false; }
