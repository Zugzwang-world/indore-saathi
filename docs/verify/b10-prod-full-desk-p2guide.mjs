// probe: does the guide phone's x close it on the first click, and does "Click to play" cover the guide's input while it is open?
import { BASE, startBrowser, newCtx, watch, shot, res, sleep, ROOM, pj, spend, finish, check, ok } from './b10-prod-full-desk-lib.mjs';
const browser = await startBrowser();
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'pg');
await page.goto(`${BASE}/?room=${ROOM}&debug`, { waitUntil: 'load' });
await page.locator('#ch-1').waitFor({ state: 'attached' });
await sleep(2000);
await page.evaluate(() => document.getElementById('ch-2').scrollIntoView({ block: 'start', behavior: 'instant' }));
await page.waitForFunction(() => !!window.__rajwada, null, { timeout: 60000 });
for (let i = 0; i < 20; i++) { const m = await page.evaluate(() => window.__rajwada.state().mode); if (m === 'free') break; await sleep(500); }
const pill = () => page.getByRole('button', { name: 'Click to play' }).isVisible().catch(() => false);
console.log('pill at start', await pill());
await page.getByRole('button', { name: 'Click to play' }).click();
await sleep(500);
console.log('pill after click', await pill());
await page.keyboard.press('Space');
await page.locator('.gp').waitFor({ state: 'visible', timeout: 8000 });
await sleep(800);
console.log('guide open; pill', await pill());
const geo = await page.evaluate(() => { const i = document.querySelector('.gp-ask input'); const p = document.querySelector('.rz-play'); const a = i && i.getBoundingClientRect(); const b = p && p.getBoundingClientRect(); const hit = a && document.elementFromPoint(a.left + 14, a.top + a.height / 2); return { input: a && [Math.round(a.left), Math.round(a.top), Math.round(a.right), Math.round(a.bottom)], pill: b && [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)], hit: hit && (hit.className || hit.tagName) }; });
console.log('input vs pill', JSON.stringify(geo));
await shot(page, 'F2', 'guide-pill-over-input');
await page.getByRole('button', { name: 'Voice on' }).click(); // no TTS spend in this probe
await page.locator('.gp-chip').nth(3).click();
await sleep(800);
console.log('after tapping a question chip: pill', await pill());
await page.getByLabel('Ask Saathi anything about Rajwada').fill('Who designed the metro?');
await page.locator('.gp-send').click();
await sleep(4000);
console.log('after typing a question and clicking the send arrow: pill', await pill());
await shot(page, 'F2', 'guide-pill-after-send');
const g2 = await page.evaluate(() => { const i = document.querySelector('.gp-ask input'); const a = i && i.getBoundingClientRect(); const hit = a && document.elementFromPoint(a.left + 14, a.top + a.height / 2); return { hit: hit && (hit.className || hit.tagName) }; });
console.log('what is on top of the input now', JSON.stringify(g2));
await page.keyboard.press('Escape'); await sleep(600);
console.log('Escape closes the guide? guide count', await page.locator('.gp').count());
await browser.close();
