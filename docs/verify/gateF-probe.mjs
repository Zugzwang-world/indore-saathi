// Exploratory probe: open a path, dump headings, buttons and text, take a screenshot. node gateF-probe.mjs --path /x --step name
import { BASE, startBrowser, newCtx, watch, shot, res, sleep, ROOM, arg } from './gateF-lib.mjs';
const path = arg('path', `/?room=${ROOM}`);
const browser = await startBrowser();
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'probe');
await page.goto(`${BASE}${path}`, { waitUntil: 'load' });
await sleep(Number(arg('wait', '2500')));
const info = await page.evaluate(() => ({
  title: document.title,
  h: [...document.querySelectorAll('h1,h2,h3')].map((e) => e.tagName + ':' + e.innerText.replace(/\s+/g, ' ').slice(0, 80)),
  btn: [...document.querySelectorAll('button,a')].map((e) => (e.getAttribute('aria-label') || e.innerText || '').replace(/\s+/g, ' ').slice(0, 60)).filter(Boolean).slice(0, 60),
  text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 2500),
  sw: document.documentElement.scrollWidth,
}));
console.log(JSON.stringify(info, null, 1));
await shot(page, 'probe', arg('step', 'p'));
console.log(JSON.stringify(res.issues));
await browser.close();
