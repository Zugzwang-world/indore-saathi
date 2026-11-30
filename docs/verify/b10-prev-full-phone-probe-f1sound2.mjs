// F1 sound probe: what does the hook's one tap for sound do (audio elements, muted, currentTime, played events)?
import { BASE, startBrowser, newCtx, watch, res, sleep, ROOM, finish, check, ok, shot } from './b10-prev-full-phone-lib.mjs';
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage(); watch(page, 'p');
await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
await page.locator('.pt-sound').waitFor({ state: 'visible', timeout: 20000 });
await sleep(26000);
await page.getByRole('button', { name: /Watch again|Jump to/ }).first().click({ timeout: 3000 }).catch((e) => console.log('watch-again click:', String(e).slice(0, 80)));
await page.locator('.pt-progress button').first().click().catch(() => {});
await sleep(1500);
const snap = (tag) => page.evaluate((tag) => ({ tag, auds: [...document.querySelectorAll('audio, video')].map((a) => ({ tag: a.tagName, src: (a.currentSrc || a.getAttribute('src') || '').slice(-60), muted: a.muted, paused: a.paused, t: Math.round(a.currentTime * 10) / 10, vol: a.volume })), aud_events: window.__aud, scene: (document.querySelector('.pt-cap, .pt-caption') || {}).innerText }), tag);
console.log(JSON.stringify(await snap('before')));
const t0 = Date.now();
await page.locator('.pt-sound').click();
for (const ms of [500, 1500, 3000, 6000]) { await sleep(ms === 500 ? 500 : ms - 500 > 0 ? 1000 : 500); console.log(JSON.stringify(await snap('after ' + ms))); }
await shot(page, 'F1PROBE', 'after-tap');
await finish(browser);
