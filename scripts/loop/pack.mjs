#!/usr/bin/env node
// B14 FIGS: the pack (docs/briefs/B14-loop-round-2.md, "What done is", item 2), built from a dev page in one command:
//
//   node scripts/loop/pack.mjs --url http://localhost:PORT/ --out DIR [--compare 1.2,2.2,3.2,4.3,5.2,6.3] [--nofilm]
//                              [--r1 DIR] [--report FILE] [--pairs DIR] [--live URL] [--fixed URL] [--fallback URL]
//                              [--from DIR]... [--desktop]
//
// What it makes in DIR (the brief's list):
//   REPORT.md     the lead's (--report FILE; else one already in DIR stays; else a stub listing the steps)
//   loop.mp4      chapter 6 at 1920x1080, silent, 30 fps: ENGINE's `capture.mjs mp4 --chapter --hold 2000`: the arrival
//                 held 2 s (its build plays in it), each step played once and held 2 s, the closing page's build (at most
//                 8 s) and 2 s more
//   steps/        bN-sK.png, each step's end frame at 1920x1080 (capture `still`: the presenter's order, life a little on);
//                 bN-sK-sheet.png, its 12-frame contact sheet of 1920x1080 frames (capture `frames --beat N`);
//                 arrival.png and closing.png (capture `still`); phone.png, the phone's list at 390 wide, the whole page
//                 (filmed here: the capture has no whole-page shot, and it is ENGINE's file)
//   compare/      beatN.png, round 1's poster (left) beside round 2's end frame of the step --compare names for beat N
//                 (default each beat's last step), each 1920x1080; arrival.png, the same for the arrival; jury/, the
//                 jury's pairs with their answers as given (--pairs DIR, the lead's)
//   LINKS.txt     the live link, the new build's fixed URL, the fallback (--live, --fixed, --fallback; the lead's)
//
// --url films everything through ENGINE's capture into DIR-capture/ (cleared first; the mp4 runs beside the stills and
// sheets, each its own browser). --nofilm skips the mp4. Without --url, --from DIR... reuses a capture's files (its own
// names: screen-1920-NN-bNsK.png or bNsK-1920-end.png, bNsK-1920-sheet.png, screen-1920-00-arrival.png,
// screen-1920-15-closing.png, loop-1920.mp4). --r1: round 1's posters, round1-beatN.png and round1-arrival.png (default the
// first of $OUT2/anchors, out/loop-2/anchors here, the lead's worktree's out/loop-2/anchors). --desktop copies the pack to
// ~/Desktop/indore-saathi-loop-2/ (only when asked).
//
// Prints what it made, the mp4's ffprobe (length, size, resolution, frames), the file count, what is missing and the time.
// Exit 1 when something is missing (what exists is in place), 0 when whole.
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, relative, resolve } from 'node:path';
import { launch, REPO } from '../reel/paths.mjs';

const t0 = Date.now();
const argv = process.argv.slice(2);
const all = (k) => argv.flatMap((a, i) => (a === k && argv[i + 1] && !argv[i + 1].startsWith('--') ? [argv[i + 1]] : []));
const one = (k) => all(k)[0];
const OUT = resolve(REPO, one('--out') ?? 'out/loop-2/pack');
const CAP = `${OUT}-capture`;
const devUrl = one('--url');
const film = Boolean(devUrl) && !argv.includes('--nofilm');
const froms = [...(devUrl ? [CAP] : []), ...all('--from').map((d) => resolve(REPO, d))];
const STEPS = join(OUT, 'steps');
const COMPARE = join(OUT, 'compare');
const R1 = (() => {
  if (one('--r1')) return resolve(REPO, one('--r1'));
  const cands = [process.env.OUT2 && join(process.env.OUT2, 'anchors'), join(REPO, 'out/loop-2/anchors'), join(REPO, '..', 'loop2', 'out/loop-2/anchors')];
  return cands.find((d) => d && existsSync(join(d, 'round1-beat1.png'))) ?? cands[1];
})();
const DESK = join(homedir(), 'Desktop', 'indore-saathi-loop-2');

const WORDS = JSON.parse(readFileSync(join(REPO, 'web/content/story/loop.json'), 'utf8'));
const stepsN = WORDS.beats.map((b) => b.steps?.length ?? 1);
/** --compare 1.1,2.2,...: the step (from 1) of each beat to set beside round 1; default each beat's last. */
const pick = stepsN.map((n) => n);
for (const s of String(one('--compare') ?? '').split(',').filter(Boolean)) {
  const [b, k] = s.split('.').map(Number);
  if (b >= 1 && b <= 6 && k >= 1 && k <= stepsN[b - 1]) pick[b - 1] = k;
  else { console.error(`pack: --compare ${s} is not a step (beat.step, from 1)`); process.exit(2); }
}

const done = [];
const missing = [];
const notes = [];
const short = (p) => { const r = relative(REPO, p); return r.startsWith('..') ? p : r; };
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
  done.push(`${what.padEnd(24)} ${short(dest)}${size}`);
  return true;
};
const endRe = (n, k) => new RegExp(`^(?:screen-1920-\\d+-b${n}s${k}|b${n}s${k}-1920-end)\\.png$`);
const sheetRe = (n, k) => new RegExp(`^b${n}s${k}-1920-sheet\\.png$`);

// The pack's own pictures are made fresh; REPORT.md, LINKS.txt and compare/jury/ (the lead's) stay.
rmSync(STEPS, { recursive: true, force: true });
for (const f of existsSync(COMPARE) ? readdirSync(COMPARE) : []) if (f.endsWith('.png')) rmSync(join(COMPARE, f));
rmSync(join(OUT, 'loop.mp4'), { force: true });
mkdirSync(STEPS, { recursive: true });
mkdirSync(COMPARE, { recursive: true });

// ---- ENGINE's capture: the stills and the sheets in one line, the film beside them ----
const secs = (ms) => `${(ms / 1000).toFixed(0)} s`;
const cap = (args) => new Promise((res) => {
  const t = Date.now();
  const p = spawn('node', [join(REPO, 'scripts/loop/capture.mjs'), ...args, '--size', '1920x1080', '--out', CAP, '--url', devUrl],
    { cwd: REPO, stdio: ['ignore', 'pipe', 'pipe'] });
  let err = '';
  let out = '';
  p.stdout.on('data', (d) => { out += d; });
  p.stderr.on('data', (d) => { err += d; });
  p.on('close', (code) => {
    let errors = [];
    try { const j = JSON.parse(out.slice(out.indexOf('{'))); errors = [...(j.errors ?? []), ...(j.stills ?? []).flatMap((s) => s.errors ?? [])]; } catch { /* the report is optional */ }
    if (code === 0) done.push(`${'capture'.padEnd(24)} ${args.join(' ')} (${secs(Date.now() - t)})`);
    else notes.push(`capture ${args.join(' ')} failed (exit ${code}): ${(err || out).trim().split('\n').slice(-1)[0]}`);
    for (const e of [...new Set(errors)].slice(0, 3)) notes.push(`capture ${args.join(' ')}: page error: ${String(e).slice(0, 160)}`);
    res(code === 0);
  });
});
if (devUrl) {
  rmSync(CAP, { recursive: true, force: true });
  mkdirSync(CAP, { recursive: true });
  const line = (async () => {
    await cap(['still']);
    for (let n = 1; n <= 6; n++) await cap(['frames', '--beat', String(n)]);
  })();
  await Promise.all([line, film ? cap(['mp4', '--chapter', '--hold', '2000']) : Promise.resolve(true)]);
}

// ---- the phone's list, filmed here (390 wide, the whole page, the dev page's controls hidden) ----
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
    const s = pngSize(dest);
    done.push(`${'the phone\'s list'.padEnd(24)} ${short(dest)} ${s ? `${s[0]}x${s[1]}` : ''} (the whole page)`);
  } catch (e) {
    notes.push(`the phone's list: not filmed (${String(e).split('\n')[0]})`);
  } finally { await browser.close(); }
}

// ---- REPORT.md: the lead's ----
const report = one('--report') ? resolve(REPO, one('--report')) : undefined;
if (report) put(report, join(OUT, 'REPORT.md'), 'REPORT.md');
else if (existsSync(join(OUT, 'REPORT.md')) && !readFileSync(join(OUT, 'REPORT.md'), 'utf8').includes('Stub written by scripts/loop/pack.mjs')) done.push(`${'REPORT.md'.padEnd(24)} ${short(join(OUT, 'REPORT.md'))} (kept)`);
else {
  writeFileSync(join(OUT, 'REPORT.md'), [
    '# Indore Saathi, chapter 6, the loop: round 2', '',
    '(Stub written by scripts/loop/pack.mjs. The lead writes this page: how to run chapter 6 on stage; each step with its',
    'sentence, its length, what a stranger said it shows and its scores; R51 to R62 done, partly or not; every call; the',
    'three things to look at first.)', '',
    '## The steps', '',
    ...WORDS.beats.flatMap((b, i) => b.steps.map((s, k) => `- Beat ${i + 1}, step ${k + 1}, "${s.name}": ${s.line}`)), '',
  ].join('\n'));
  done.push(`${'REPORT.md'.padEnd(24)} ${short(join(OUT, 'REPORT.md'))} (a stub)`);
  missing.push('REPORT.md (the lead\'s; a stub is in place)');
}

// ---- loop.mp4 and steps/, from the capture ----
put(findLike(/^loop-1920\.mp4$/), join(OUT, 'loop.mp4'), 'loop.mp4');
for (let n = 1; n <= 6; n++) for (let k = 1; k <= stepsN[n - 1]; k++) {
  put(findLike(endRe(n, k)), join(STEPS, `b${n}-s${k}.png`), `beat ${n} step ${k} end`, 1920);
  put(findLike(sheetRe(n, k)), join(STEPS, `b${n}-s${k}-sheet.png`), `beat ${n} step ${k} sheet`);
}
put(findLike(/^screen-1920-\d+-arrival\.png$/), join(STEPS, 'arrival.png'), 'the arrival', 1920);
put(findLike(/^screen-1920-\d+-closing\.png$/), join(STEPS, 'closing.png'), 'the closing page', 1920);
if (!filmed.has(join(STEPS, 'phone.png'))) put(findLike(/(phone.*|.*-390-.*)\.png$/), join(STEPS, 'phone.png'), 'the phone\'s list');

// ---- compare/: round 1's poster beside round 2's end frame ----
const ff = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' }).status === 0;
const side = (r1, r2, dest, what) => {
  if (!existsSync(r1)) { missing.push(`${what}: round 1's poster (${short(r1)})`); return; }
  if (!existsSync(r2)) { missing.push(`${what}: round 2's end frame`); return; }
  if (!ff) { missing.push(`${what}: no ffmpeg`); return; }
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', r1, '-i', r2, '-filter_complex',
    '[0:v]scale=1920:1080[a];[1:v]scale=1920:1080[b];[a][b]hstack=inputs=2', '-frames:v', '1', dest], { encoding: 'utf8' });
  if (r.status === 0) done.push(`${what.padEnd(24)} ${short(dest)} 3840x1080 (round 1 left, ${basename(r2, '.png')} right)`);
  else missing.push(`${what}: ffmpeg failed (${(r.stderr || '').trim().split('\n')[0]})`);
};
for (let n = 1; n <= 6; n++) side(join(R1, `round1-beat${n}.png`), join(STEPS, `b${n}-s${pick[n - 1]}.png`), join(COMPARE, `beat${n}.png`), `compare beat ${n}`);
side(join(R1, 'round1-arrival.png'), join(STEPS, 'arrival.png'), join(COMPARE, 'arrival.png'), 'compare the arrival');
const pairs = one('--pairs');
if (pairs && existsSync(resolve(REPO, pairs))) {
  rmSync(join(COMPARE, 'jury'), { recursive: true, force: true });
  cpSync(resolve(REPO, pairs), join(COMPARE, 'jury'), { recursive: true });
  done.push(`${'the jury\'s pairs'.padEnd(24)} ${short(join(COMPARE, 'jury'))}`);
} else if (existsSync(join(COMPARE, 'jury'))) done.push(`${'the jury\'s pairs'.padEnd(24)} ${short(join(COMPARE, 'jury'))} (kept)`);
else missing.push('compare/jury/ (the lead\'s: --pairs DIR)');

// ---- LINKS.txt: the lead's three URLs ----
const links = [['The live link', one('--live')], ['The new build, fixed URL', one('--fixed')], ['The fallback', one('--fallback')]];
const linksFile = join(OUT, 'LINKS.txt');
const kept = existsSync(linksFile) && !readFileSync(linksFile, 'utf8').includes('(not given)');
if (links.some(([, u]) => u) || !kept) {
  writeFileSync(linksFile, links.map(([k, u]) => `${k}: ${u ?? '(not given)'}`).join('\n') + '\n');
  done.push(`${'LINKS.txt'.padEnd(24)} ${short(linksFile)}`);
  for (const [k, u] of links) if (!u) missing.push(`LINKS.txt: ${k} (the lead's: --${k === 'The live link' ? 'live' : k.startsWith('The new') ? 'fixed' : 'fallback'})`);
} else done.push(`${'LINKS.txt'.padEnd(24)} ${short(linksFile)} (kept)`);

// ---- the film, as ffprobe reads it ----
const mp4 = join(OUT, 'loop.mp4');
let probe = null;
if (existsSync(mp4)) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries',
    'stream=width,height,codec_name,r_frame_rate,nb_read_packets:format=duration,size', '-of', 'json', mp4], { encoding: 'utf8' });
  try {
    const j = JSON.parse(r.stdout);
    const s = j.streams?.[0] ?? {};
    probe = { seconds: +Number(j.format?.duration).toFixed(2), mb: +(Number(j.format?.size) / 1048576).toFixed(1), width: s.width, height: s.height, codec: s.codec_name, fps: s.r_frame_rate, frames: Number(s.nb_read_packets) };
    if (s.width !== 1920 || s.height !== 1080) notes.push(`loop.mp4 is ${s.width}x${s.height}, not 1920x1080`);
    const audio = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', mp4], { encoding: 'utf8' }).stdout.trim();
    if (audio) notes.push('loop.mp4 has a sound track; the brief says silent');
  } catch { notes.push('loop.mp4: ffprobe could not read it'); }
}
if (argv.includes('--desktop')) {
  mkdirSync(DESK, { recursive: true });
  cpSync(OUT, DESK, { recursive: true });
  done.push(`${'the Desktop'.padEnd(24)} ${DESK}`);
}

const count = (d) => readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(join(d, e.name)) : e.name.startsWith('.') ? 0 : 1), 0);
console.log(`pack: ${short(OUT)}${devUrl ? `, filmed from ${devUrl} through scripts/loop/capture.mjs` : ` from ${froms.map(short).join(', ')}`}; round 1 from ${short(R1)}; compare steps ${pick.map((k, i) => `${i + 1}.${k}`).join(',')}`);
for (const d of done) console.log(`  ok       ${d}`);
for (const n of notes) console.log(`  note     ${n}`);
for (const m of missing) console.log(`  MISSING  ${m}`);
if (probe) console.log(`  loop.mp4 ${probe.seconds} s, ${probe.mb} MB, ${probe.width}x${probe.height}, ${probe.codec}, ${probe.fps} fps, ${probe.frames} frames, silent`);
console.log(`  files    ${count(OUT)} in ${short(OUT)} (steps/ ${count(STEPS)}, compare/ ${count(COMPARE)})`);
console.log(`pack: ${missing.length ? `${missing.length} missing; what exists is in place` : 'whole'}, in ${secs(Date.now() - t0)}`);
process.exit(missing.length ? 1 : 0);
