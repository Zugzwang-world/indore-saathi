#!/usr/bin/env node
// L7, the timed run, and the frame check: the six beats with a press at each poster, then the future page; real time, on
// fixtures (free). Counts the gaps between animation frames (>50 ms = a dropped run of frames) beat by beat.
//   node docs/verify/loop-rc-timed.mjs --size 1920x1080 [--base http://localhost:5811]
import { open, BASE, W, H, check, note, save, sleep, snap, shot, waitHeld, res, TAG } from './loop-rc-lib.mjs';

const { browser, page } = await open();
await page.goto(`${BASE}/?mock=1&chapter=6`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 45000 });
await sleep(3500);
await page.evaluate(() => { window.__fr.gaps = []; window.__fr.on = true; });
const per = [];
let total = 0;
for (let b = 1; b <= 6; b++) {
  const g0 = await page.evaluate(() => window.__fr.gaps.length);
  const t0 = Date.now();
  await page.keyboard.press('ArrowRight');
  const held = await waitHeld(page, b, 30000);
  const ms = Date.now() - t0;
  const gaps = await page.evaluate((i) => window.__fr.gaps.slice(i), g0);
  const over = gaps.filter((x) => x > 50);
  per.push({ beat: b, ms, frames: gaps.length, over50: over.length, worst: Math.round(Math.max(0, ...gaps)) });
  total += ms;
  if (!held) note(`beat ${b} did not hold within 30 s`);
}
check('L7', 'the six beats, a press at each poster, take at most 95 s', total <= 95000, `${(total / 1000).toFixed(1)} s in all (${per.map((p) => `${p.beat}: ${(p.ms / 1000).toFixed(1)} s`).join(', ')})`);
const bad = per.filter((p) => p.over50 > 0);
check('L7', `no frame over 50 ms at ${W}x${H} (animation-frame gaps, real time, this Mac, headless Chromium)`, bad.length === 0, per.map((p) => `beat ${p.beat}: ${p.frames} frames, ${p.over50} over 50 ms, worst ${p.worst} ms`).join('; '));
// the future page: a press, then until every animation in it has finished
const g1 = await page.evaluate(() => window.__fr.gaps.length);
const tf = Date.now();
await page.keyboard.press('ArrowRight');
await sleep(300);
const seen = await page.evaluate(() => document.getAnimations().filter((a) => document.querySelector('.lp-future')?.contains(a.effect?.target)).length);
const done = await (async () => {
  for (let i = 0; i < 200; i++) {
    const n = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && document.querySelector('.lp-future')?.contains(a.effect?.target) && a.effect.getComputedTiming().iterations !== Infinity).length);
    if (n === 0) return Date.now() - tf;
    await sleep(100);
  }
  return null;
})();
const fgaps = await page.evaluate((i) => window.__fr.gaps.slice(i), g1);
check('L7', 'the future page has built within 8 s of the press', done !== null && done <= 8000, `${seen} animations began; the last finished ${done === null ? 'never' : (done / 1000).toFixed(1) + ' s'} after the press`);
const loops = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && document.querySelector('.lp-future')?.contains(a.effect?.target) && a.effect.getComputedTiming().iterations === Infinity).map((a) => `${a.animationName}@${a.effect.target.getAttribute?.('class') || a.effect.target.tagName}`));
note(`future page: looping (never-ending) animations still running after the build: ${loops.join(', ') || 'none'}`);
check('L7', 'no frame over 50 ms while the future page builds', fgaps.filter((x) => x > 50).length === 0, `${fgaps.length} frames, ${fgaps.filter((x) => x > 50).length} over 50 ms, worst ${Math.round(Math.max(0, ...fgaps))} ms`);
await shot(page, `timed-${W}x${H}-future`);
check('-', 'page errors', res.errors.length === 0, res.errors.slice(0, 4));
await browser.close();
save(`loop-rc-timed-${TAG}-${W}x${H}`);
