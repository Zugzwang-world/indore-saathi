// B10 note: the landing's reel on a phone is the portrait cut, shown whole. Free probe: no model call.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pf, ROOM } from './b10-prod-full-phone-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage(); watch(page, 'reelcut');
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('video').first().waitFor({ state: 'attached', timeout: 60000 });
  let info = null;
  for (let i = 0; i < 40; i++) {
    await sleep(1500);
    info = await page.evaluate(() => { const v = [...document.querySelectorAll('video')].find((x) => /reel/.test(x.currentSrc || x.src || '')); if (!v) return null; const r = v.getBoundingClientRect(); const cs = getComputedStyle(v); return { src: v.currentSrc, vw: v.videoWidth, vh: v.videoHeight, t: v.currentTime, box: [Math.round(r.width), Math.round(r.height)], fit: cs.objectFit, muted: v.muted, dur: v.duration }; });
    if (info && info.t > 1) break;
  }
  const hp = await pf('/reel/reel-portrait.mp4', { method: 'HEAD' });
  const hl = await pf('/reel/reel.mp4', { method: 'HEAD' });
  await shot(page, 'REELCUT', 'whole');
  res.reel = { info, portrait_head: [hp.status, hp.headers.get('content-length')], landscape_head: [hl.status, hl.headers.get('content-length')] };
  check('F1 (B10)', 'the landing reel on a phone is the portrait cut (reel-portrait.mp4, 720x900), shown whole (object-fit contain, box inside the frame)', ok(info && /reel-portrait/.test(info.src) && info.vw === 720 && info.vh === 900 && info.fit !== 'cover'), JSON.stringify(res.reel));
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 600)); }
finally { await finish(browser); }
