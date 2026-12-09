#!/usr/bin/env node
// B14 FIGS: the pack (the brief's "What done is", item 2). Films only end frames (from the dev page, when --url is given),
// copies the rest from where the capture wrote, and writes no words but a REPORT.md stub (when the lead gives none) and
// LINKS.txt from the URLs it is given.
//
//   node scripts/loop/pack.mjs [--url DEV] [--from DIR]... [--out DIR] [--report FILE] [--r1 DIR] [--pairs DIR]
//                              [--live URL] [--fixed URL] [--fallback URL] [--desktop]
//
//   --url DEV     the loop's dev page (http://localhost:5403/): each step's end frame is filmed at 1920x1080 from
//                 ?beat=N&step=K&still, the arrival and the closing page from ?chapter (window.__loop.go(0) and go(7), the
//                 closing page after 9 s of its build), and the phone's list from ?chapter at 390x844.
//   --from DIR    where the capture wrote (scripts/loop/capture.mjs); more than once to look in several, the first that has
//                 a file wins. Names it looks for (N the beat 1..6, K the step from 1, "1920" in the name):
//                   *chapter*1920*.mp4 or loop-1920.mp4                 -> loop.mp4
//                   b{N}-s{K}-1920*(still|end).png (or beat{N}-step{K}…) -> steps/b{N}-s{K}.png   (when --url did not film it)
//                   b{N}-s{K}-1920*sheet.png (or beat{N}-step{K}…)      -> steps/b{N}-s{K}-sheet.png
//                   arrival-1920*.png, (closing|future)-1920*.png, *phone*.png or *-390-*.png
//   --out DIR     the pack's folder (default out/loop-2/pack/ of this checkout; the lead's: its out/loop-2/pack/)
//   --report FILE the lead's REPORT.md (else an existing one in --out stays, else a stub is written)
//   --r1 DIR      round 1's posters (default ~/Desktop/indore-saathi-loop-1/beats/): compare/beatN.png is round 1's
//                 beatN-poster.png beside round 2's last step of beat N, at 1920x1080 each (ffmpeg hstack, scaled to 1080 high)
//   --pairs DIR   the jury's pairs with their answers, copied as they are into compare/jury/
//   --live, --fixed, --fallback   the three links for LINKS.txt (an existing LINKS.txt is kept if none is given)
//   --desktop     also copy the whole pack to ~/Desktop/indore-saathi-loop-2/
//
// Prints what it made, copied and lacks; exit 1 when something is missing (what exists is still in place), 0 when whole.
import { spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { launch, REPO } from '../reel/paths.mjs';

const argv = process.argv.slice(2);
const all = (k) => argv.flatMap((a, i) => (a === k && argv[i + 1] ? [argv[i + 1]] : []));
const one = (k) => all(k)[0];
const froms = all('--from').map((d) => resolve(REPO, d));
const OUT = resolve(REPO, one('--out') ?? 'out/loop-2/pack');
const STEPS = join(OUT, 'steps');
const COMPARE = join(OUT, 'compare');
const R1 = resolve(one('--r1') ?? join(homedir(), 'Desktop', 'indore-saathi-loop-1', 'beats'));
const DESK = join(homedir(), 'Desktop', 'indore-saathi-loop-2');
const devUrl = one('--url');
mkdirSync(STEPS, { recursive: true });
mkdirSync(COMPARE, { recursive: true });

const WORDS = JSON.parse(readFileSync(join(REPO, 'web/content/story/loop.json'), 'utf8'));
const stepsN = WORDS.beats.map((b) => b.steps?.length ?? 1);

const done = [];
const missing = [];
const notes = [];
const short = (p) => p.replace(REPO + '/', '');
const pngSize = (p) => {
  const b = readFileSync(p);
  return b.length > 24 && b.toString('ascii', 1, 4) === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null;
};
const mb = (p) => `${(statSync(p).size / 1048576).toFixed(1)} MB`;
const findLike = (re) => {
  for (const d of froms) {
    if (!existsSync(d)) continue;
    const f = readdirSync(d).filter((n) => re.test(n)).sort()[0];
    if (f) return join(d, f);
  }
  return undefined;
};
const put = (src, dest, what, wide = 0) => {
  if (!src) { missing.push(what); return false; }
  copyFileSync(src, dest);
  let size = '';
  if (dest.endsWith('.png')) {
    const s = pngSize(dest);
    size = s ? ` ${s[0]}x${s[1]}` : '';
    if (wide && s && s[0] !== wide) notes.push(`${basename(dest)} is ${s[0]} wide, not ${wide}`);
  } else size = ` ${mb(dest)}`;
  done.push(`${what.padEnd(24)} ${short(dest)}${size}  (from ${short(src)})`);
  return true;
};
const stepRe = (n, k, tail) => new RegExp(`^(?:b|beat)${n}[-_]?(?:s|step)${k}[-_].*1920.*${tail}\\.png$`);

// ---- end frames, filmed from the dev page ----
const filmed = new Set();
if (devUrl) {
  const base = new URL(devUrl);
  const urlFor = (q) => { const u = new URL(base); for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v); return u.toString().replace(/=(?=&|$)/g, ''); };
  const browser = await launch({ headless: true });
  const shoot = async (url, dest, what, size, act) => {
    const page = await browser.newPage({ viewport: size, reducedMotion: 'no-preference' });
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 30000 });
      await page.evaluate(() => (document.fonts ? document.fonts.ready : null));
      await page.addStyleTag({ content: '.dv-bar, .dv-note, [data-dev] { display: none !important; }' }); // the dev page's own controls
      if (act) await act(page);
      else await page.waitForTimeout(700);
      await page.screenshot({ path: dest });
      filmed.add(dest);
      done.push(`${what.padEnd(24)} ${short(dest)} ${size.width}x${size.height}  (filmed from ${url})`);
    } catch (e) {
      notes.push(`${what}: not filmed (${String(e).split('\n')[0]})`);
    } finally { await page.close(); }
  };
  const go = (at, step) => (page) => page.evaluate(([a, s]) => (window.__loop.go.length >= 3 ? window.__loop.go(a, s, false) : window.__loop.go(a, false)), [at, step]);
  const full = { width: 1920, height: 1080 };
  for (let n = 1; n <= 6; n++) for (let k = 1; k <= stepsN[n - 1]; k++) {
    await shoot(urlFor({ beat: String(n), step: String(k - 1), still: '' }), join(STEPS, `b${n}-s${k}.png`), `beat ${n} step ${k} end`, full,
      async (page) => { await page.waitForTimeout(700); });
  }
  await shoot(urlFor({ chapter: '' }), join(STEPS, 'arrival.png'), 'the arrival', full, async (page) => { await go(0, 0)(page); await page.waitForTimeout(1500); });
  await shoot(urlFor({ chapter: '' }), join(STEPS, 'closing.png'), 'the closing page', full, async (page) => { await go(7, 0)(page); await page.waitForTimeout(9000); });
  await shoot(urlFor({ chapter: '' }), join(STEPS, 'phone.png'), 'the phone\'s list', { width: 390, height: 844 }, async (page) => { await page.waitForTimeout(1200); });
  await browser.close();
}

// ---- copied from the capture ----
const report = one('--report') ? resolve(REPO, one('--report')) : undefined;
if (report) put(report, join(OUT, 'REPORT.md'), 'REPORT.md');
else if (existsSync(join(OUT, 'REPORT.md'))) done.push(`${'REPORT.md'.padEnd(24)} ${short(join(OUT, 'REPORT.md'))} (kept)`);
else {
  writeFileSync(join(OUT, 'REPORT.md'), [
    '# Indore Saathi, chapter 6, the loop: round 2', '',
    '(Stub written by scripts/loop/pack.mjs. The lead writes this page: how to run chapter 6 on stage; each step with its',
    'sentence, its length, what a stranger said it shows and its scores; R51 to R62 done, partly or not; every call; the',
    'three things to look at first.)', '',
    '## The steps', '',
    ...WORDS.beats.flatMap((b, i) => b.steps.map((s, k) => `- Beat ${i + 1}, step ${k + 1}, "${s.name}": ${s.line}`)), '',
  ].join('\n'));
  done.push(`${'REPORT.md'.padEnd(24)} ${short(join(OUT, 'REPORT.md'))} (a stub: the lead's to write)`);
  missing.push('REPORT.md (the lead\'s; a stub is in place)');
}
put(findLike(/(chapter.*1920.*|loop-1920)\.mp4$/), join(OUT, 'loop.mp4'), 'loop.mp4');
for (let n = 1; n <= 6; n++) for (let k = 1; k <= stepsN[n - 1]; k++) {
  const end = join(STEPS, `b${n}-s${k}.png`);
  if (!filmed.has(end)) put(findLike(stepRe(n, k, '(?:still|end)')), end, `beat ${n} step ${k} end`, 1920);
  put(findLike(stepRe(n, k, 'sheet')), join(STEPS, `b${n}-s${k}-sheet.png`), `beat ${n} step ${k} sheet`);
}
if (!filmed.has(join(STEPS, 'arrival.png'))) put(findLike(/^arrival.*1920.*\.png$/), join(STEPS, 'arrival.png'), 'the arrival', 1920);
if (!filmed.has(join(STEPS, 'closing.png'))) put(findLike(/^(closing|future).*1920.*\.png$/), join(STEPS, 'closing.png'), 'the closing page', 1920);
if (!filmed.has(join(STEPS, 'phone.png'))) put(findLike(/(phone.*|.*-390-.*)\.png$/), join(STEPS, 'phone.png'), 'the phone\'s list');

// ---- compare/: round 1's poster beside round 2's end frame, beat by beat ----
const ff = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' }).status === 0;
for (let n = 1; n <= 6; n++) {
  const r1 = join(R1, `beat${n}-poster.png`);
  const r2 = join(STEPS, `b${n}-s${stepsN[n - 1]}.png`);
  const dest = join(COMPARE, `beat${n}.png`);
  if (!existsSync(r1)) { missing.push(`compare beat ${n}: round 1's poster (${r1})`); continue; }
  if (!existsSync(r2)) { missing.push(`compare beat ${n}: round 2's end frame`); continue; }
  if (!ff) { copyFileSync(r1, join(COMPARE, `beat${n}-round1.png`)); copyFileSync(r2, join(COMPARE, `beat${n}-round2.png`)); notes.push('no ffmpeg: compare/ holds the two pictures apart'); continue; }
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', r1, '-i', r2, '-filter_complex',
    '[0:v]scale=-2:1080[a];[1:v]scale=-2:1080[b];[a][b]hstack=inputs=2', '-frames:v', '1', dest], { encoding: 'utf8' });
  if (r.status === 0) done.push(`${`compare beat ${n}`.padEnd(24)} ${short(dest)} (round 1 left, round 2 right)`);
  else missing.push(`compare beat ${n}: ffmpeg failed (${(r.stderr || '').trim().split('\n')[0]})`);
}
const pairs = one('--pairs');
if (pairs && existsSync(resolve(REPO, pairs))) {
  cpSync(resolve(REPO, pairs), join(COMPARE, 'jury'), { recursive: true });
  done.push(`${'the jury\'s pairs'.padEnd(24)} ${short(join(COMPARE, 'jury'))}`);
} else missing.push('compare/jury (--pairs DIR)');

// ---- LINKS.txt ----
const links = [['The live link', one('--live')], ['The new build, fixed URL', one('--fixed')], ['The fallback', one('--fallback')]];
const linksFile = join(OUT, 'LINKS.txt');
if (links.some(([, u]) => u)) {
  writeFileSync(linksFile, links.map(([k, u]) => `${k}: ${u ?? '(none given)'}`).join('\n') + '\n');
  done.push(`${'LINKS.txt'.padEnd(24)} ${short(linksFile)} (written from the URLs given)`);
  for (const [k, u] of links) if (!u) missing.push(`LINKS.txt: ${k}`);
} else if (existsSync(linksFile)) done.push(`${'LINKS.txt'.padEnd(24)} ${short(linksFile)} (kept)`);
else missing.push('LINKS.txt (--live, --fixed, --fallback)');

if (argv.includes('--desktop')) {
  mkdirSync(DESK, { recursive: true });
  cpSync(OUT, DESK, { recursive: true });
  done.push(`${'the Desktop'.padEnd(24)} ${DESK}`);
}

console.log(`pack: ${short(OUT)}${froms.length ? ` from ${froms.map(short).join(', ')}` : ''}${devUrl ? `, end frames filmed from ${devUrl}` : ''}`);
for (const d of done) console.log(`  ok       ${d}`);
for (const n of notes) console.log(`  note     ${n}`);
for (const m of missing) console.log(`  MISSING  ${m}`);
console.log(missing.length ? `pack: ${missing.length} missing; what exists is in place` : 'pack: whole');
process.exit(missing.length ? 1 : 0);
