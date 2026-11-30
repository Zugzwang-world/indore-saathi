// Gate C2, extra evidence at 390: in a room whose report is made (state kept by an earlier walk), chapter 3 with the sheet closed shows the "Your pin is on the map" status button; one tap reopens the sheet; no spend. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, ROOM, stateFile, existsSync } from './b10-prod-gateC-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser();
const ctx = await newCtx(browser, { storageState: existsSync(stateFile()) ? stateFile() : undefined });
const page = await ctx.newPage(); watch(page, 'c2b');
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' }); await sleep(3000);
  await page.getByRole('button', { name: /^Chapter 3: Report/ }).click(); await sleep(2500);
  const st = page.locator('.cz-status');
  await st.waitFor({ state: 'visible', timeout: 60000 });
  const txt = (await st.innerText()).replace(/\s+/g, ' ');
  await st.scrollIntoViewIfNeeded(); await sleep(800);
  const bb = await st.boundingBox();
  await shot(page, 'C2', 'status-button-sheet-closed');
  const closed = !(await page.locator('#ch-3 .chat .composer').isVisible().catch(() => false));
  await st.click(); await sleep(1800);
  const open = await page.locator('#ch-3 .chat .composer').isVisible().catch(() => false);
  await shot(page, 'C2', 'status-button-reopened');
  check('C2', '"Your pin is on the map" is a button on the closed chapter and reopens the sheet', ok(closed && open && /Your pin is on the map/i.test(txt)), `status "${txt}" box ${JSON.stringify(bb)}; closed before tap ${closed}; open after ${open}`);
} catch (e) { check('script', 'error', 'fail', String(e).slice(0, 400)); }
finally { await finish(browser); }
