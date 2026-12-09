#!/usr/bin/env node
// Gate M's M8 (B14, loop2; docs/loop2/DEMO-M.md), adapted from round 1's loop-rc-timed.mjs, on fixtures (free):
//   1. The timed run, as the presenter steps it on the site: the fourteen steps by → and PageDown, a press at each hold,
//      real time. At most 115 s of motion at rate 1 (read two ways: the wall time from each press to its hold, and the
//      steps' own lengths from the stage's registry, window.__scene). Then the closing page: built within 8 s of the press
//      (its finite CSS build animations, until none runs). The real-time gaps between animation frames per step are
//      reported for the eye; they are not the budget.
//   2. The frame budget, KIT's measure, by calling `scripts/loop/capture.mjs perf --gpu` at 1920x1080 on the loop's dev
//      page (each step's work per frame on the capture clock: median at most 12 ms and no frame over 33 ms). The dev page is
//      started from this worktree on --dev-port (default 5430) unless --dev-url names one already running; --no-perf skips.
//      By default the dev page is a production build (the lead's call, 10 Dec 03:40: React's development build under
//      `vite dev` in StrictMode runs 2 to 3 times slower than what ships): `vite build` of the dev page's config into
//      out/loop/dev-dist, served by `vite preview`. --dev measures the old way, on `vite dev`.
//   node docs/verify/loop2-timed.mjs --base http://localhost:5831 --size 1920x1080 [--tag freeze] [--dev-url URL | --dev-port 5430 | --dev | --no-perf]
// (--size defaults to 1440x900 in loop2-lib.mjs: pass 1920x1080, M8's size. The budget part is always 1920x1080.)
// Writes docs/verify/loop2-timed-<tag>-<size>.json.
import { spawn, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { WT, LOOP, open, BASE, W, H, TAG, check, note, save, sleep, snap, scene, shot, waitFor, arg, flag, res } from './loop2-lib.mjs';

const LIMIT_MS = 115000, CLOSING_MS = 8000, MEDIAN_MS = 12, WORST_MS = 33;
const NAME = `${TAG}-${W}x${H}`;

// ---------------------------------------------------------------- 1. the timed run on the site
const { browser, page } = await open();
await page.goto(`${BASE}/?mock=1&chapter=6`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 45000 });
await sleep(4500);
await page.evaluate(() => { window.__fr.gaps = []; window.__fr.on = true; });
const order = [];
for (let b = 1; b <= 6; b++) for (let k = 0; k < (LOOP.beats?.[b - 1]?.steps?.length || 0); k++) order.push([b, k]);
const per = [];
let wall = 0, planned = 0, atRate1 = 0;
for (let i = 0; i < order.length; i++) {
  const [b, k] = order[i];
  const g0 = await page.evaluate(() => window.__fr.gaps.length);
  const t0 = Date.now();
  await page.keyboard.press(i % 2 ? 'PageDown' : 'ArrowRight');
  const held = await waitFor(page, async () => { const s = await snap(page); return s && ((s.state === 'held' && (s.at > b || (s.at === b && s.step >= k))) || s.at >= 7) ? s : null; }, 40000, 30);
  const ms = Date.now() - t0;
  const sc = await scene(page);
  const start = k > 0 ? sc?.steps?.[k - 1]?.end ?? 0 : 0, end = sc?.steps?.[k]?.end ?? 0;
  const rate = Number(LOOP.beats[b - 1].steps[k].rate ?? LOOP.beats[b - 1].rate ?? 1) || 1;
  const gaps = (await page.evaluate((j) => window.__fr.gaps.slice(j), g0)).slice(3);
  const sorted = [...gaps].sort((x, y) => x - y);
  per.push({ step: `${b}.${k + 1}`, wall_ms: ms, length_ms: end - start, rate, on_stage_ms: Math.round((end - start) / rate), held: Boolean(held), frames: gaps.length,
    gap_median: sorted.length ? Math.round(sorted[Math.floor(sorted.length / 2)] * 10) / 10 : null, gap_worst: sorted.length ? Math.round(sorted[sorted.length - 1]) : null, over33: gaps.filter((x) => x > 33.4).length });
  wall += ms; planned += (end - start) / rate; atRate1 += end - start;
  if (!held) note(`step ${b}.${k + 1} did not hold within 40 s`);
}
check('M8', `the fourteen steps, a press at each hold, at most ${LIMIT_MS / 1000} s of motion at rate 1 (the steps' own lengths, window.__scene)`, per.length === 14 && atRate1 <= LIMIT_MS,
  `${per.length} steps, ${(atRate1 / 1000).toFixed(1)} s at rate 1 (on stage at loop.json's rates: ${(planned / 1000).toFixed(1)} s): ${per.map((p) => `${p.step} ${(p.length_ms / 1000).toFixed(1)}`).join(', ')}`);
check('M8', `the same, measured: wall time from each press to its hold, real time at ${W}x${H}`, per.every((p) => p.held) && wall <= LIMIT_MS,
  `${(wall / 1000).toFixed(1)} s in all (each includes up to ~60 ms of polling): ${per.map((p) => `${p.step} ${(p.wall_ms / 1000).toFixed(1)}`).join(', ')}`);
check('M8', 'real-time animation-frame gaps per step on the site (this Mac, headless Chromium; for the eye: the budget is the next part)', null,
  per.map((p) => `${p.step}: ${p.frames} frames, gap median ${p.gap_median} ms, worst ${p.gap_worst} ms, ${p.over33} over 33 ms`).join('; '));

// the closing page: a press, then until every finite animation in it has finished
const tf = Date.now();
await page.keyboard.press('ArrowRight');
await sleep(200);
const built = await page.evaluate(async () => {
  const mine = () => document.getAnimations().filter((a) => { const el = a.effect?.target; return el && document.querySelector('#ch-6 .lp-futurebox')?.contains(el) && Number.isFinite(a.effect.getComputedTiming().endTime); });
  const seen = mine().length;
  const end = mine().reduce((m, a) => Math.max(m, Number(a.effect.getComputedTiming().endTime)), 0);
  const t0 = performance.now();
  while (performance.now() - t0 < 15000) {
    if (!mine().some((a) => a.playState === 'running' || a.playState === 'pending')) return { seen, end: Math.round(end), settled: Math.round(performance.now() - t0) };
    await new Promise((r) => setTimeout(r, 50));
  }
  return { seen, end: Math.round(end), settled: null };
});
const sF = await snap(page);
const closingMs = built.settled === null ? null : built.settled + 200;
check('M8', `the closing page has built within ${CLOSING_MS / 1000} s of the press`, sF?.at === 7 && closingMs !== null && Math.max(closingMs, built.end) <= CLOSING_MS,
  `${built.seen} build animations; the last one ends at ${(built.end / 1000).toFixed(1)} s; none running ${closingMs === null ? 'never (15 s)' : `${(closingMs / 1000).toFixed(1)} s after the press`}; ${JSON.stringify(sF)}`);
await sleep(1000);
const loops = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && document.querySelector('#ch-6 .lp-futurebox')?.contains(a.effect?.target) && a.effect.getComputedTiming().iterations === Infinity).map((a) => `${a.animationName}@${a.effect.target.getAttribute?.('class') || a.effect.target.tagName}`));
note(`closing page: never-ending animations still running after the build: ${loops.join(', ') || 'none'} (${((Date.now() - tf) / 1000).toFixed(1)} s after the press)`);
await shot(page, `timed-${NAME}-closing`);
check('-', 'page errors on the timed run', res.errors.length === 0, res.errors.slice(0, 4).join(' || ') || 'none');
await browser.close();

// ---------------------------------------------------------------- 2. the frame budget: capture.mjs perf --gpu at 1920x1080
if (!flag('no-perf')) {
  const port = Number(arg('dev-port', '5430'));
  let devUrl = arg('dev-url', '');
  let vite = null;
  const CFG = 'src/components/story/loop/dev/vite.config.ts';
  const DIST = join(WT, 'out', 'loop', 'dev-dist');
  const mode = devUrl ? `the page at ${devUrl}` : flag('dev') ? 'vite dev (React development build)' : 'a production build (vite build + vite preview)';
  if (!devUrl) {
    devUrl = `http://localhost:${port}/`;
    if (!flag('dev')) {
      const b = spawnSync('npx', ['vite', 'build', '--config', CFG, '--outDir', DIST, '--emptyOutDir'], { cwd: join(WT, 'web'), encoding: 'utf8', timeout: 300000 });
      if (b.status !== 0) note(`the dev page's production build failed (exit ${b.status}): ${String(b.stderr || b.stdout || '').trim().split('\n').slice(-3).join(' / ').slice(0, 300)}`);
    }
    vite = spawn('npx', flag('dev') ? ['vite', '--config', CFG, '--port', String(port), '--strictPort'] : ['vite', 'preview', '--config', CFG, '--outDir', DIST, '--port', String(port), '--strictPort'], { cwd: join(WT, 'web'), stdio: ['ignore', 'pipe', 'pipe'], detached: true });
    vite.stdout.on('data', () => {}); vite.stderr.on('data', () => {});
    const up = await (async () => { for (let i = 0; i < 120; i++) { try { const r = await fetch(devUrl); if (r.ok) return true; } catch { /* not yet */ } await sleep(500); } return false; })();
    if (!up) note(`the dev page did not answer on ${devUrl} within 60 s`);
  }
  const out = join(WT, 'docs', 'verify', 'img', 'loop2', 'perf'); // gitignored, with the pictures
  const run = spawnSync('node', ['scripts/loop/capture.mjs', 'perf', '--gpu', '--size', '1920x1080', '--url', devUrl, '--out', out], { cwd: WT, encoding: 'utf8', timeout: 900000 });
  let perf = [];
  try { perf = JSON.parse(readFileSync(join(out, 'capture-perf.json'), 'utf8')).perf || []; } catch { /* below */ }
  // A step the pass did not reach (the dev server reloading as it optimises a beat's modules on first use stops capture
  // mid-run): each missing step once more on its own.
  const missing = order.filter(([b, k]) => !perf.some((p) => p.beat === b && p.step === k + 1));
  if (missing.length && perf.length) note(`capture perf stopped after ${perf.length} steps (exit ${run.status}: ${String(run.stderr || '').trim().split('\n').slice(-2).join(' / ').slice(0, 300)}); retrying ${missing.map(([b, k]) => `${b}.${k + 1}`).join(', ')} one by one`);
  for (const [b, k] of perf.length ? missing : []) {
    const o = join(out, `retry-${b}.${k + 1}`);
    const r = spawnSync('node', ['scripts/loop/capture.mjs', 'perf', '--gpu', '--size', '1920x1080', '--beat', String(b), '--step', String(k + 1), '--url', devUrl, '--out', o], { cwd: WT, encoding: 'utf8', timeout: 300000 });
    try { perf.push(...(JSON.parse(readFileSync(join(o, 'capture-perf.json'), 'utf8')).perf || [])); } catch { note(`perf ${b}.${k + 1}: no result (exit ${r.status}: ${String(r.stderr || '').trim().split('\n').slice(-2).join(' / ').slice(0, 200)})`); }
  }
  if (vite) { try { process.kill(-vite.pid, 'SIGTERM'); } catch { /* gone */ } }
  if (!perf.length) {
    check('M8', `the frame budget at 1920x1080 (capture.mjs perf --gpu on ${devUrl})`, false, `no result: exit ${run.status}; ${String(run.stderr || run.stdout || '').trim().split('\n').slice(-3).join(' / ').slice(0, 400)}`);
  } else {
    perf.sort((a, b) => a.beat - b.beat || a.step - b.step);
    const over = perf.filter((p) => !(p.work.median <= MEDIAN_MS && p.work.worst <= WORST_MS));
    check('M8', `every step inside the frame budget at 1920x1080: work median at most ${MEDIAN_MS} ms, no frame over ${WORST_MS} ms (capture.mjs perf --gpu, KIT's measure, ${perf.length} steps, on ${mode})`, perf.length === 14 && over.length === 0,
      `${over.length ? `OVER: ${over.map((p) => `${p.beat}.${p.step} median ${p.work.median} ms, worst ${p.work.worst} ms`).join('; ')}. ` : ''}All: ${perf.map((p) => `${p.beat}.${p.step} ${p.work.median}/${p.work.worst} ms`).join(', ')}`);
    const dropped = perf.filter((p) => p.over33 > 0);
    check('M8', 'frame gaps over 33 ms during the perf pass (raster included; for the eye)', null, dropped.map((p) => `${p.beat}.${p.step}: ${p.over33} of ${p.frames}, worst gap ${p.gaps.worst} ms`).join('; ') || 'none');
    const errs = perf.flatMap((p) => p.errors || []);
    if (errs.length) check('M8', 'page errors on the dev page during perf', false, errs.slice(0, 3).join(' || '));
    res.perf = perf.map(({ errors, ...p }) => p);
  }
}
res.timed = per;
save(`loop2-timed-${NAME}`);
