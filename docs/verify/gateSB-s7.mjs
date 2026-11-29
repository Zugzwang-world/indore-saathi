// Gate S part B, S7: "Do it all for me" in a fresh room runs chapters 3 to 6 end to end without typing (timed). Clicks only; no key is pressed, nothing is typed.
import { arg, BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, pj, overflow, note, join, ROOM, W, H, LABEL, REPO, stateFile, phone } from './gateSB-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser();
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 's7');
const story = () => page.evaluate((r) => JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}'), ROOM);
const opsState = async () => (await pj(`/api/ops/state?room=${ROOM}`)).body;
let keys = 0;
page.on('console', () => {});
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForFunction(() => !/Setting up/.test((document.querySelector('.s-setup') || {}).innerText || ''), null, { timeout: 30000 });
  await page.evaluate(() => { window.__keys = 0; addEventListener('keydown', () => { window.__keys++; }, true); addEventListener('input', () => { window.__keys++; }, true); });
  await shot(page, 's7-start');
  const btn = page.getByRole('button', { name: /Do it all for me/ });
  const t0 = Date.now();
  await btn.click();
  const stages = {}; const ticks = [];
  let status = '';
  for (let i = 0; i < 700; i++) {
    await sleep(400);
    const s = await story();
    const t = Date.now() - t0;
    const now = (await page.locator('.s-auto').count()) ? (await page.locator('.s-auto').innerText({ timeout: 1500 }).catch(() => '')).replace(/\s+/g, ' ') : '';
    if (now && now !== status) { status = now; ticks.push({ s: Math.round(t / 100) / 10, now }); }
    const stg = { report: Boolean(s.report), photo: Boolean(s.report && s.report.photo), watch: Boolean(s.watch && s.watch.done), closed: Boolean(s.closed), decided: Boolean(s.decided && s.decided.length) };
    for (const [k, v] of Object.entries(stg)) if (v && !(k in stages)) stages[k] = Math.round(t / 100) / 10;
    if (stg.report && stg.photo && stg.watch && stg.closed && stg.decided && !now) break;
    if (t > 240000) break;
  }
  const total = Date.now() - t0;
  res.timings.do_it_all_s = Math.round(total / 100) / 10;
  res.timings.stages_s = stages; res.timings.ticks = ticks;
  await sleep(2500);
  const s = await story();
  const sOps = await opsState();
  const pin = s.report && s.report.pin;
  const issue = pin ? (await pj(`/api/issue/pin?room=${ROOM}&id=${pin.id}`)).body : null;
  const modelTasks = ((sOps && sOps.tasks) || []).filter((t) => t.source === 'model').length;
  const keysPressed = await page.evaluate(() => window.__keys);
  check('S7', `Do it all for me runs chapters 3 to 6 end to end (${phone ? 'phone' : 'desktop'})`, ok(stages.report !== undefined && stages.photo !== undefined && stages.watch !== undefined && stages.closed !== undefined && stages.decided !== undefined), `total ${res.timings.do_it_all_s} s; stages (s): ${JSON.stringify(stages)}`);
  check('S7', 'no typing: no key pressed and nothing typed during the run', ok(keysPressed === 0), `keydown/input events seen: ${keysPressed}`);
  check('S7', 'end state on the server: the pin has 4 reports, 4 people, verified, closed; one decision task in City Ops', ok(issue && issue.pin && issue.pin.count === 4 && issue.people === 4 && issue.pin.verified && issue.pin.status === 'closed' && modelTasks >= 1), issue ? `count ${issue.pin.count}, people ${issue.people}, verified ${issue.pin.verified}, ${issue.pin.status}; stages ${issue.timeline.filter((x) => x.done).map((x) => x.stage).join(',')}; model tasks ${modelTasks}` : 'no issue');
  await overflow(page, 's7-end');
  check('S7', 'no sideways scroll during/after the run', ok(res.timings['overflow:s7-end'] === 'none'), res.timings['overflow:s7-end']);
  await shot(page, 's7-end-viewport');
  await ctx.storageState({ path: stateFile() });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 's7-error').catch(() => {}); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('timings', JSON.stringify(res.timings.stages_s), res.timings.do_it_all_s);
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
