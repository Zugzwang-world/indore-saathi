// Gate F, F4 (rerun piece): after chapter 5 closed the pin, the issue's conversation (chapter 4's Conversation tab) reads Locked and has no composer. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, ROOM, stateFile, existsSync } from './b10-prev-full-phone-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser, { storageState: existsSync(stateFile()) ? stateFile() : undefined });
const page = await ctx.newPage();
watch(page, 'lock');
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2500);
  await page.getByRole('button', { name: /^Chapter 4:/ }).click();
  await page.locator('.cz-feed-screen').waitFor({ state: 'visible', timeout: 30000 });
  await sleep(2000);
  await page.getByRole('tab', { name: 'Conversation' }).click();
  await page.locator('.ic').first().waitFor({ state: 'visible', timeout: 20000 });
  await sleep(2500);
  const st = (await page.locator('.ic-state').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const locked = await page.locator('.ic.locked').count();
  const inputs = await page.locator('.ic input, .ic textarea').count();
  const txt = (await page.locator('.ic').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(page, 'F4', 'conversation-locked');
  check('F4', "the issue's conversation is Locked once the pin is closed (state reads Locked, no composer)", ok(/Locked/i.test(st) && locked === 1 && inputs === 0), `state "${st}"; .ic.locked ${locked}; inputs ${inputs}; text: ${txt.slice(0, 240)}`);
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 700)); await shot(page, 'F4', 'lock-error').catch(() => {}); }
finally { await finish(browser); }
