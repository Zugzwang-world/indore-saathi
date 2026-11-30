// B10 note: the one-tap approve plays a filler at once, then the chief in two clips. Fresh room t-b1pp03: a typed report in chapter 3, then chapter 5's "Approve, but send 3",
// every audio 'playing' event for 40 s after the tap. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, ROOM, W, H } from './b10-prod-full-phone-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage(); watch(page, 'approve');
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2500);
  await page.getByRole('button', { name: /^Chapter 3: Report/ }).click();
  await sleep(1500);
  await page.locator('.cz-status').waitFor({ state: 'visible', timeout: 25000 });
  await page.locator('.cz-status').click();
  await page.locator('#ch-3 .chat .composer').waitFor({ state: 'visible', timeout: 25000 });
  await sleep(3000);
  const tA = Date.now();
  await page.locator('#ch-3 .suggest .sg').first().click();
  await page.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tA, { timeout: 45000 }).catch(() => {});
  await sleep(2500);
  await page.reload({ waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2500);
  await page.getByRole('button', { name: /^Chapter 5: The city acts/ }).click();
  await page.locator('.cg-flow').first().waitFor({ state: 'visible', timeout: 40000 });
  await sleep(4000);
  await page.getByRole('button', { name: /Open City Ops/ }).click();
  await page.locator('.oc-agents').waitFor({ state: 'visible', timeout: 20000 });
  await sleep(4000);
  await page.getByRole('button', { name: /Close City Ops/ }).click().catch(() => {});
  await sleep(1500);
  await page.locator('#ch-5').scrollIntoViewIfNeeded().catch(() => {});
  await page.locator('.cg-flow').first().scrollIntoViewIfNeeded();
  const say = page.locator('.fs-say');
  await say.waitFor({ state: 'visible', timeout: 25000 }).catch(() => {});
  const visible = await say.isVisible().catch(() => false);
  res.dbg = { items: await page.locator('.fs-items').first().innerText().catch(() => ''), title: await page.locator('.fs-title').first().innerText().catch(() => ''), story: await page.evaluate((r) => localStorage.getItem(`saathi.story.state.${r}`), ROOM) };
  await shot(page, 'APPROVE', 'state');
  let au = [];
  if (visible) {
    await shot(page, 'APPROVE', 'before');
    const tSay = Date.now();
    await say.click();
    await sleep(30000);
    au = await page.evaluate((t) => window.__aud.filter((a) => a.t >= t).map((a) => ({ ...a, after_ms: a.t - t })), tSay);
    await shot(page, 'APPROVE', 'after');
  }
  res.audio = au;
  const plays = au.filter((a) => a.ev === 'playing');
  const filler = plays.filter((a) => /fillers/.test(a.src));
  const real = plays.filter((a) => !/fillers/.test(a.src));
  check('F7', 'the one-tap "Approve, but send 3" plays a filler at once, then the chief in two clips', ok(visible && filler.length >= 1 && filler[0].after_ms < 1500 && real.length >= 2), JSON.stringify({ visible, plays: plays.map((a) => ({ src: a.src.slice(0, 40), dur: a.dur, after_ms: a.after_ms })) }));
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 600)); }
finally { await finish(browser); }
