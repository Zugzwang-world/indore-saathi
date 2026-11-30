// Gate C4 (stored lang): /how in the browser state a walk left, to read the last turn's trace (language and the hint). Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, ok, finish, sleep, spend, ROOM, stateFile, existsSync, note } from './b10-prod-gateC-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser, { storageState: existsSync(stateFile()) ? stateFile() : undefined });
const page = await ctx.newPage(); watch(page, 'how');
try {
  await page.goto(`${BASE}/how?room=${ROOM}`, { waitUntil: 'load' }); await sleep(6000);
  const t = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
  await shot(page, 'C4', 'how');
  const i = t.search(/lang/i);
  res.timings.how_text = t.slice(0, 2500);
  note(`how: ${t.length} chars; lang mentions: ${[...t.matchAll(/.{0,60}(lang|hint|Hinglish|Hindi).{0,80}/gi)].slice(0, 8).map((m) => m[0]).join(' || ')}`);
} catch (e) { note('ERR ' + String(e).slice(0, 200)); }
finally { await finish(browser); }
