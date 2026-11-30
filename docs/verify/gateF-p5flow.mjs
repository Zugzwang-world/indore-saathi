// probe: when does a short flow end (tile class, "Running" badge) after its last tick?
import { BASE, startBrowser, newCtx, watch, res, sleep, ROOM, stateFile, existsSync, finish } from './gateF-lib.mjs';
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser, { storageState: existsSync(stateFile()) ? stateFile() : undefined });
const page = await ctx.newPage();
await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
await sleep(2500);
await page.getByRole('button', { name: /^Chapter 5: The city acts/ }).click();
await page.locator('.cg-flow').first().waitFor({ state: 'visible', timeout: 40000 });
await sleep(3000);
const idx = Number(process.argv[process.argv.indexOf('--idx') + 1] || 4);
await page.locator('.cg-flow').nth(idx).click();
const t0 = Date.now();
let last = '';
for (let i = 0; i < 90; i++) {
  const s = await page.evaluate((i) => ({ cls: document.querySelectorAll('.cg-flow')[i].className, running: !!document.querySelector('.fs-running'), done: document.querySelectorAll('.fs-items li.done').length, of: document.querySelectorAll('.fs-items li').length, btn: (document.querySelector('.fs-run') || {}).innerText }), idx);
  const sig = JSON.stringify(s);
  if (sig !== last) { console.log(String(Math.round((Date.now() - t0) / 100) / 10).padStart(5), sig); last = sig; }
  if (/\bdone\b/.test(s.cls) && !s.running) { console.log('ENDED at', Date.now() - t0, 'ms'); break; }
  await sleep(1000);
}
await browser.close();
