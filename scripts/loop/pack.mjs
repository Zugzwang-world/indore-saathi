#!/usr/bin/env node
// B13 FIGS: the pack (the brief's "What done is", item 2). Copies files only: it films nothing and writes no words but
// LINKS.txt from the URLs it is given. REPORT.md is the lead's.
//
//   node scripts/loop/pack.mjs [--from DIR]... [--report FILE] [--live URL] [--fixed URL] [--fallback URL] [--desktop]
//
//   --from DIR    where the capture wrote (scripts/loop/capture.mjs, default out/loop/lead/); give it more than once to
//                 look in several, the first that has a file wins. Names it looks for, at 1920 wide:
//                   loop-1920.mp4                                  -> loop.mp4
//                   beat{1..6}-1920-poster.png, beat{N}-1920-sheet.png -> beats/beatN-poster.png, beats/beatN-sheet.png
//                   arrival-1920-still.png (else arrival-1920-sheet.png) -> beats/arrival.png (beats/arrival-sheet.png)
//                   future-1920-still.png                          -> beats/future.png
//                   any *phone*.png or *-390-*.png                 -> beats/phone.png
//   --report FILE the lead's REPORT.md (default: out/loop-1/REPORT.md as it stands, else docs/loop/REPORT.md)
//   --live, --fixed, --fallback   the three links for LINKS.txt (an existing out/loop-1/LINKS.txt is kept if none is given)
//   --desktop     also copy the whole pack to ~/Desktop/indore-saathi-loop-1/
//
// Always writes out/loop-1/. Prints what it copied and what is missing; exit 1 when something is missing (what exists is
// still copied), 0 when the pack is whole. A poster or sheet that is not 1920 wide is named in the output.
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { REPO } from '../reel/paths.mjs';

const argv = process.argv.slice(2);
const all = (k) => argv.flatMap((a, i) => (a === k && argv[i + 1] ? [argv[i + 1]] : []));
const one = (k) => all(k)[0];
const froms = (all('--from').length ? all('--from') : ['out/loop/lead']).map((d) => resolve(REPO, d));
const OUT = join(REPO, 'out', 'loop-1');
const BEATS = join(OUT, 'beats');
const DESK = join(homedir(), 'Desktop', 'indore-saathi-loop-1');
mkdirSync(BEATS, { recursive: true });

const done = [];
const missing = [];
const notes = [];

const find = (name) => froms.map((d) => join(d, name)).find((p) => existsSync(p));
const findLike = (re) => {
  for (const d of froms) {
    if (!existsSync(d)) continue;
    const f = readdirSync(d).filter((n) => re.test(n)).sort()[0];
    if (f) return join(d, f);
  }
  return undefined;
};
/** A PNG's width and height, from its header. */
const pngSize = (p) => {
  const b = readFileSync(p);
  return b.length > 24 && b.toString('ascii', 1, 4) === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null;
};
const mb = (p) => `${(statSync(p).size / 1048576).toFixed(1)} MB`;
const put = (src, dest, what, wide = 0) => {
  if (!src) { missing.push(what); return false; }
  copyFileSync(src, dest);
  let size = '';
  if (dest.endsWith('.png')) {
    const s = pngSize(dest);
    size = s ? ` ${s[0]}x${s[1]}` : '';
    if (wide && s && s[0] !== wide && !(dest.includes('sheet'))) notes.push(`${basename(dest)} is ${s[0]} wide, not ${wide}`);
  } else size = ` ${mb(dest)}`;
  done.push(`${what.padEnd(22)} ${dest.replace(REPO + '/', '')}${size}  (from ${src.replace(REPO + '/', '')})`);
  return true;
};

// REPORT.md: the lead's, copied as it is.
const report = one('--report') ? resolve(REPO, one('--report')) : [join(OUT, 'REPORT.md'), join(REPO, 'docs', 'loop', 'REPORT.md')].find((p) => existsSync(p));
if (report && resolve(report) !== join(OUT, 'REPORT.md')) put(report, join(OUT, 'REPORT.md'), 'REPORT.md');
else if (report) done.push(`${'REPORT.md'.padEnd(22)} out/loop-1/REPORT.md (already in place)`);
else missing.push('REPORT.md (the lead\'s)');

put(find('loop-1920.mp4'), join(OUT, 'loop.mp4'), 'loop.mp4');
for (let n = 1; n <= 6; n++) {
  put(find(`beat${n}-1920-poster.png`), join(BEATS, `beat${n}-poster.png`), `beat ${n} poster`, 1920);
  put(find(`beat${n}-1920-sheet.png`), join(BEATS, `beat${n}-sheet.png`), `beat ${n} contact sheet`);
}
const arrival = find('arrival-1920-still.png');
if (arrival) put(arrival, join(BEATS, 'arrival.png'), 'the arrival', 1920);
else put(find('arrival-1920-sheet.png'), join(BEATS, 'arrival-sheet.png'), 'the arrival');
put(find('future-1920-still.png'), join(BEATS, 'future.png'), 'the future page', 1920);
put(findLike(/(phone.*|.*-390-.*)\.png$/), join(BEATS, 'phone.png'), 'the phone\'s list');

// LINKS.txt from the URLs given; an existing one stays when none is given.
const links = [['The live link', one('--live')], ['The new build, fixed URL', one('--fixed')], ['The fallback', one('--fallback')]];
const linksFile = join(OUT, 'LINKS.txt');
if (links.some(([, u]) => u)) {
  writeFileSync(linksFile, links.map(([k, u]) => `${k}: ${u ?? '(none given)'}`).join('\n') + '\n');
  done.push(`${'LINKS.txt'.padEnd(22)} out/loop-1/LINKS.txt (written from the URLs given)`);
  for (const [k, u] of links) if (!u) missing.push(`LINKS.txt: ${k}`);
} else if (existsSync(linksFile)) done.push(`${'LINKS.txt'.padEnd(22)} out/loop-1/LINKS.txt (kept)`);
else missing.push('LINKS.txt (--live, --fixed, --fallback)');

if (argv.includes('--desktop')) {
  mkdirSync(DESK, { recursive: true });
  cpSync(OUT, DESK, { recursive: true });
  done.push(`${'the Desktop'.padEnd(22)} ${DESK}`);
}

console.log(`pack: out/loop-1/ from ${froms.map((d) => d.replace(REPO + '/', '')).join(', ')}`);
for (const d of done) console.log(`  ok       ${d}`);
for (const n of notes) console.log(`  note     ${n}`);
for (const m of missing) console.log(`  MISSING  ${m}`);
console.log(missing.length ? `pack: ${missing.length} missing; what exists is copied` : 'pack: whole');
process.exit(missing.length ? 1 : 0);
