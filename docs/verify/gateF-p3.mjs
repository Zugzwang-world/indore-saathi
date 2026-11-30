// probe chapter 3 initial state
import { BASE, startBrowser, newCtx, watch, shot, res, sleep, ROOM, W, H, arg } from './gateF-lib.mjs';
const browser = await startBrowser({ gl: true });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'p3');
await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
await page.locator('#ch-1').waitFor({ state: 'attached' });
await sleep(2500);
await page.getByRole('button', { name: /^Chapter 3: Report/ }).click();
await page.locator('.chat .composer').waitFor({ state: 'visible', timeout: 25000 }).catch(() => console.log('no composer'));
await sleep(3500);
const info = await page.evaluate(() => ({
  chip: (document.querySelector('.place-chip') || {}).innerText,
  sugg: [...document.querySelectorAll('.suggest .sg')].map((e) => e.innerText),
  trail: [...document.querySelectorAll('.cz-trail li')].map((e) => e.innerText.replace(/\s+/g, ' ')),
  dots: [...document.querySelectorAll('.lm-dot')].length,
  sims: document.querySelectorAll('.lm-sim').length,
  mapchips: [...document.querySelectorAll('.cz-map-chip, .cz-map-foot')].map((e) => e.innerText.replace(/\s+/g, ' ')),
  btns: [...document.querySelectorAll('#ch-3 button')].map((e) => (e.getAttribute('aria-label') || e.innerText).replace(/\s+/g, ' ').slice(0, 50)),
  text: document.getElementById('ch-3').innerText.replace(/\s+/g, ' ').slice(0, 1500),
}));
console.log(JSON.stringify(info, null, 1));
await shot(page, 'p3', 'initial');
await browser.close();
