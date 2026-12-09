// Film the d3 trial at 1920x1080. Usage (from the repo root, with the page running on 5423):
//   node web/src/components/story/loop/trial/d3/page/capture.mjs OUT_DIR [shots|film|all] [aT] [bT]
// shots: a.png (frame a at aT), b.png (frame b at bT), a-sheet.png (12 frames of a, 0 to 4000 ms, 1280x720 each).
// film: a-motion.mp4, frame a from t 0 to 4000 ms at 30 fps, assembled with ffmpeg.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { launch } from '../../../../../../../../scripts/reel/paths.mjs';

const out = resolve(process.argv[2] || 'out/d3');
const what = process.argv[3] || 'all';
const aT = Number(process.argv[4] || 3950);
const bT = Number(process.argv[5] || 2050);
mkdirSync(out, { recursive: true });
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto('http://localhost:5423/?frame=a&t=0');
await page.waitForSelector('body[data-ready="1"]', { timeout: 20000 });
await page.waitForTimeout(400);
const at = async (f, t) => page.evaluate(([f, t]) => window.__d3(f, t), [f, t]);
if (what === 'shots' || what === 'all') {
  await at('a', aT); await page.screenshot({ path: join(out, 'a.png') });
  await at('b', bT); await page.screenshot({ path: join(out, 'b.png') });
  const tmp = join(out, 'sheet-tmp'); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp);
  for (let i = 0; i < 12; i++) { await at('a', Math.round((i * 4000) / 11)); await page.screenshot({ path: join(tmp, `s${String(i).padStart(2, '0')}.png`) }); }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', join(tmp, 's*.png'), '-vf', 'scale=640:360,tile=4x3', '-frames:v', '1', join(out, 'a-sheet.png')]);
  rmSync(tmp, { recursive: true, force: true });
}
if (what === 'film' || what === 'all') {
  const tmp = join(out, 'film-tmp'); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp);
  const t0 = Date.now();
  for (let i = 0; i <= 120; i++) { await at('a', Math.round((i * 1000) / 30)); await page.screenshot({ path: join(tmp, `f${String(i).padStart(4, '0')}.png`) }); }
  console.log(`121 frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', join(tmp, 'f%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', join(out, 'a-motion.mp4')]);
  rmSync(tmp, { recursive: true, force: true });
}
await browser.close();
console.log('done', out);
