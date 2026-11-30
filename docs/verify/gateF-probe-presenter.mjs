import { BASE, startBrowser, newCtx, sleep, shot } from './gateF-lib.mjs';
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
await page.goto(`${BASE}/presenter?room=demo`, { waitUntil: 'load' });
await sleep(2500);
const steps = await page.locator('li.step').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ')));
console.log(JSON.stringify(steps, null, 1));
await browser.close();
