import { startBrowser, newCtx, BASE, sleep } from './gateSB-lib.mjs';
const b = await startBrowser(); const c = await newCtx(b, { w: 1440, h: 900, mobile: false }); const p = await c.newPage();
await p.goto(`${BASE}/official?room=t-sb7d16`, { waitUntil: 'load' }); await sleep(4000);
console.log(await p.evaluate(() => { const e = document.elementFromPoint(1133, 481); const chain = []; for (let x = e; x && chain.length < 6; x = x.parentElement) chain.push(`${x.tagName.toLowerCase()}.${String(x.className.baseVal ?? x.className).split(' ').slice(0, 2).join('.')}`); return chain.join(' < '); }));
console.log(await p.evaluate(() => [...document.querySelectorAll('.rm-map *')].map((e) => String(e.className.baseVal ?? e.className)).filter((c) => /pin|marker|mk/i.test(c)).slice(0, 12).join(' | ')));
await b.close();
