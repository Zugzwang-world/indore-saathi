#!/usr/bin/env node
// B14 FIGS: the pack (the brief's "What done is", item 2). Films through ENGINE's capture (scripts/loop/capture.mjs) when
// asked, copies what the capture wrote, films the phone's list itself, and writes no words but a REPORT.md stub (when the
// lead gives none) and LINKS.txt from the URLs it is given.
//
//   node scripts/loop/pack.mjs [--url DEV] [--capture] [--film] [--from DIR]... [--out DIR] [--report FILE] [--r1 DIR]
//                              [--pairs DIR] [--live URL] [--fixed URL] [--fallback URL] [--desktop]
//
//   --url DEV     the loop's dev page (http://localhost:5403/): the capture films it, and the phone's list is filmed from
//                 ?chapter at 390x844 with the dev page's controls hidden.
//   --capture     run ENGINE's capture at 1920x1080 into <out>/../pack-capture/ first: `still` (all 16 screens: the arrival,
//                 the 14 steps' end frames, the closing page) and `frames --beat N` for N 1..6 (a 12-frame sheet per step).
//   --film        with --capture, also `mp4 --chapter --hold 2000` (the whole chapter at 30 fps: minutes, not seconds).
//   --from DIR    where the capture wrote, if not filmed here; more than once to look in several, the first that has a file
//                 wins. The capture's own names, at 1920 wide (N the beat, K the step from 1):
//                   loop-1920.mp4                                           -> loop.mp4
//                   screen-1920-NN-bNsK.png or bNsK-1920-end.png             -> steps/bN-sK.png
//                   bNsK-1920-sheet.png                                     -> steps/bN-sK-sheet.png
//                   screen-1920-00-arrival.png, screen-1920-15-closing.png  -> steps/arrival.png, steps/closing.png
//                   *phone*.png or *-390-*.png (when --url did not film it) -> steps/phone.png
//   --out DIR     the pack's folder (default out/loop-2/pack/ of this checkout; the lead's: its out/loop-2/pack/)
//   --report FILE the lead's REPORT.md (else an existing one in --out stays, else a stub is written)
//   --r1 DIR      round 1's posters (default ~/Desktop/indore-saathi-loop-1/beats/): compare/beatN.png is round 1's
//                 beatN-poster.png beside round 2's last step of beat N (ffmpeg hstack, each scaled to 1080 high)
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
const OUT = resolve(REPO, one('--out') ?? 'out/loop-2/pack');
const CAP = join(OUT, '..', 'pack-capture');
const froms = [...(argv.includes('--capture') ? [CAP] : []), ...all('--from').map((d) => resolve(REPO, d))];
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
const endRe = (n, k) => new RegExp(`^(?:screen-1920-\\d+-b${n}s${k}|b${n}s${k}-1920-end)\\.png$`);
const sheetRe = (n, k) => new RegExp(`^b${n}s${k}-1920-sheet\\.png$`);

// ---- ENGINE's capture, when asked ----
if (argv.includes('--capture')) {
  mkdirSync(CAP, { recursive: true });
  const cap = (args) => {
    const r = spawnSync('node', [join(REPO, 'scripts/loop/capture.mjs'), ...args, '--size', '1920x1080', '--out', CAP, ...(devUrl ? ['--url', devUrl] : [])],
      { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    if (r.status === 0) done.push(`${'capture'.padEnd(24)} ${args.join(' ')} -> ${short(CAP)}`);
    else notes.push(`capture ${args.join(' ')} failed: ${(r.stderr || r.stdout || '').trim().split('\n').slice(-1)[0]}`);
  };
  cap(['still']);
  for (let n = 1; n <= 6; n++) cap(['frames', '--beat', String(n)]);
  if (argv.includes('--film')) cap(['mp4', '--chapter', '--hold', '2000']);
}

// ---- the phone's list, filmed here ----
const filmed = new Set();
if (devUrl) {
  const u = new URL(devUrl);
  u.searchParams.set('chapter', '');
  const url = u.toString().replace(/=(?=&|$)/g, '');
  const dest = join(STEPS, 'phone.png');
  const browser = await launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 30000 });
    await page.evaluate(() => (document.fonts ? document.fonts.ready : null));
    await page.addStyleTag({ content: '.dv-bar, .dv-note, .dv-steps, .dv-links, [data-dev] { display: none !important; }' });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: dest, fullPage: true });
    filmed.add(dest);
    done.push(`${'the phone\'s list'.padEnd(24)} ${short(dest)} 390 wide, the whole page  (filmed from ${url})`);
  } catch (e) {
    notes.push(`the phone's list: not filmed (${String(e).split('\n')[0]})`);
  } finally { await browser.close(); }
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
put(findLike(/^loop-1920\.mp4$/), join(OUT, 'loop.mp4'), 'loop.mp4');
for (let n = 1; n <= 6; n++) for (let k = 1; k <= stepsN[n - 1]; k++) {
  const end = join(STEPS, `b${n}-s${k}.png`);
  put(findLike(endRe(n, k)), end, `beat ${n} step ${k} end`, 1920);
  put(findLike(sheetRe(n, k)), join(STEPS, `b${n}-s${k}-sheet.png`), `beat ${n} step ${k} sheet`);
}
put(findLike(/^screen-1920-\d+-arrival\.png$/), join(STEPS, 'arrival.png'), 'the arrival', 1920);
put(findLike(/^screen-1920-\d+-closing\.png$/), join(STEPS, 'closing.png'), 'the closing page', 1920);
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
