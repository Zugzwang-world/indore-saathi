#!/usr/bin/env node
// B14 FIGS: the number check (gate M5), by step; and the words gate M6 forbids, and any {{KEY}} left unfilled. Opens chapter 6's arrival, every step's end frame (held) and the closing
// page, collects every number on screen (HTML and SVG text, visible, inside the window) and fails on one that is not in
// numbers.json or loop.figs.json. A number inside one of `summit`'s own strings (a time, a place's name, a decision's
// words) counts as held; a chance of tonight's may be written as a percent beside its ten evenings. Free: no paid call.
//
//   node scripts/loop/check.mjs URL [--size 1920x1080] [--shots DIR] [--wait MS] [--json]
//
//   URL  the loop's dev page (http://localhost:5403/): each step is opened as ?beat=N&step=K&still (K from 1; the
//        bar is not read), the arrival and the
//        closing page as ?chapter (the closing page through window.__loop.go(7)); or the site (https://…vercel.app,
//        http://localhost:5173): chapter 6 is opened with ?chapter=6 and every screen is reached through window.__loop.go.
//   --size     the window (default 1920x1080).   --shots DIR   a PNG of each screen checked (arrival.png, b1-s1.png …, closing.png).
//   --wait MS  how long the closing page builds before it is read (default 9000).   --json   the full report as JSON.
// A protected preview: `vercel env run -- node scripts/loop/check.mjs URL` (the bypass header, as the smoke does).
// Exit 0: every number is from a file. Exit 1: the strays, each with its screen and its text. Exit 2: no stage.
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, REPO } from '../reel/paths.mjs';

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const url0 = args.find((a) => /^https?:\/\//.test(a));
if (!url0) { console.error('usage: node scripts/loop/check.mjs URL [--size WxH] [--shots DIR] [--wait MS] [--json]'); process.exit(2); }
const [W, H] = opt('--size', '1920x1080').split('x').map(Number);
const shots = opt('--shots', '');
const closingWait = Number(opt('--wait', '9000'));
const asJson = args.includes('--json');

// ---- what may never be on screen (gate M6, B10's smoke list, B14's "Leave alone") ----
const BANNED = [/whats\s*app/i, /\bcoins?\b/i, /reward points?/i, /\bretrain(s|ed|ing)?\b/i, /\baccura(te|cy)\b/i, /\bcorrect(ly)?\b(?! the| the ones| the last)/i,
  /\bright\b(?! now)/i, /trained on citizens/i, /\bMAE\b/, /chief's answer/i, /chief’s answer/i, /TiE 2027/i, /cleanest city (since|today)/i, /Rang Panchami/i,
  /\b\d+ of 560\b/, /nights kept for the test/i, /hidden from the models/i, /time to fix/i, /Built for/i];

// ---- what the files allow ----
const read = (p) => JSON.parse(readFileSync(join(REPO, p), 'utf8'));
const NUM = /\d[\d,]*(?:\.\d+)?/g;
const canon = (tok) => { const v = Number(String(tok).replace(/,/g, '')); return Number.isFinite(v) ? String(Math.round(v * 1e4) / 1e4) : null; };
const allowed = new Map(); // canonical value -> where it comes from
const allow = (v, from) => { const c = canon(v); if (c !== null && !allowed.has(c)) allowed.set(c, from); };
// Geometry and machinery never drawn as digits: the map's positions, the tree's raw thresholds and leaf sizes, made_at.
const SKIP = new Set(['x', 'y', 'u', 'v', 'at', 'leaf', 'made_at', 'id', 'yes', 'no', 'index', 'lat', 'lon', 'read', 'share', 'still_wrong']);
/** pct: a chance (0 to 1) may be written as a percent. */
const walk = (o, from, pct = false) => {
  if (typeof o === 'number') {
    allow(o, from); allow(Math.round(o * 10) / 10, from);
    if (pct && o > 0 && o < 1) allow(Math.round(o * 100), `${from} (percent)`);
    return;
  }
  if (typeof o === 'string') { for (const t of o.match(NUM) ?? []) allow(t, from); return; }
  if (Array.isArray(o)) { o.forEach((x) => walk(x, from, pct)); return; }
  if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) {
    if (SKIP.has(k) && typeof x === 'number') continue;
    if (SKIP.has(k) && k !== 'at' && typeof x === 'object') continue;
    walk(x, from, pct);
  }
};
for (const v of Object.values(read('web/content/numbers.json'))) walk(String(v), 'numbers.json');
const FIGS = read('web/content/story/loop.figs.json');
const { summit, ...rest } = FIGS;
walk(rest, 'loop.figs.json');
for (const r of FIGS.history?.rows ?? []) { walk(r.x, 'loop.figs.json history.rows'); if (r.y !== null) walk(r.y, 'loop.figs.json history.rows'); }
if (summit) {
  const { tonight, ...s } = summit;
  walk(s, 'loop.figs.json summit');
  walk(tonight, 'loop.figs.json summit.tonight', true);
  for (const r of summit.reports ?? []) walk(r.at, 'loop.figs.json summit.reports'); // the times, "19:10"
}
const WORDS = read('web/content/story/loop.json');
const stepsN = WORDS.beats.map((b) => b.steps?.length ?? 1);

// ---- the page ----
const base = new URL(url0);
const dev = !/vercel\.app$/.test(base.hostname) && !base.searchParams.has('chapter') && base.port !== '5173' && base.port !== '3000';
const urlFor = (q) => { const u = new URL(base); for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v); return u.toString().replace(/=(?=&|$)/g, ''); };
const headers = process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET } : {};
const browser = await launch({ headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H }, extraHTTPHeaders: headers, reducedMotion: 'no-preference' });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
const open = async (u) => {
  await page.goto(u, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 30000 }).catch(() => {});
  return page.evaluate(() => Boolean(window.__loop));
};
/** window.__loop.go(at, step, play): step from 0; play false lands on its end frame, held. */
const go = (at, step) => page.evaluate(([a, s]) => window.__loop.go(a, s, false), [at, step]);

/** Every visible text on screen: its numbers, with the text they sit in. */
const onScreen = () => page.evaluate(() => {
  const out = [];
  const vis = (el) => {
    let k = 1;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      k *= Number(cs.opacity || 1);
      const fo = e.getAttribute && e.getAttribute('fill-opacity');
      if (fo !== null && fo !== undefined && e.tagName.toLowerCase() === 'text') k *= Number(fo);
      if (k < 0.05) return false;
    }
    return true;
  };
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const s = n.textContent?.trim();
    if (!s) continue;
    const el = n.parentElement;
    if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TITLE', 'title'].includes(el.tagName)) continue;
    if (el.closest('[data-dev], .dv-bar, .dv-note, .dv-steps, .dv-links, .dv-t')) continue; // the dev page's own controls (scrub bar, beat and step picker)
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) continue;
    if (!vis(el)) continue;
    out.push(s);
  }
  return out;
});

const report = [];
let bad = 0;
if (shots) mkdirSync(shots, { recursive: true });
const look = async (name) => {
  const texts = await onScreen();
  const strays = [];
  const seen = [];
  const words = [];
  for (const s of texts) {
    for (const b of BANNED) { const m = s.match(b); if (m) words.push({ word: m[0], text: s.slice(0, 120) }); }
    if (/\{\{\s*\w*\s*\}\}|\{\{|\}\}/.test(s)) words.push({ word: 'an unfilled {{KEY}}', text: s.slice(0, 120) });
    for (const tok of s.match(NUM) ?? []) {
      const c = canon(tok);
      seen.push(tok);
      if (c !== null && !allowed.has(c)) strays.push({ number: tok, text: s.slice(0, 120) });
    }
  }
  if (shots) await page.screenshot({ path: join(shots, `${name}.png`) });
  bad += strays.length + words.length;
  report.push({ screen: name, numbers: seen.length, strays, words });
};

const chapterUrl = dev ? urlFor({ chapter: '' }) : urlFor({ chapter: '6' });
if (!(await open(chapterUrl))) {
  console.error(`check: no stage on ${chapterUrl} (window.__loop is missing)`);
  await browser.close();
  process.exit(2);
}
await go(0, 0);
await page.waitForTimeout(900);
await look('arrival');
for (let b = 1; b <= 6; b++) {
  for (let k = 0; k < stepsN[b - 1]; k++) {
    if (dev) {
      if (!(await open(urlFor({ beat: String(b), step: String(k + 1), still: '' })))) { report.push({ screen: `b${b}-s${k + 1}`, numbers: 0, strays: [], missing: true }); continue; }
    } else await go(b, k);
    await page.waitForTimeout(dev ? 600 : 900);
    await look(`b${b}-s${k + 1}`);
  }
}
if (dev) await open(chapterUrl);
await go(7, 0);
await page.waitForTimeout(closingWait);
await look('closing');
const snap = await page.evaluate(() => window.__loop.snap());
await browser.close();

const missing = report.filter((r) => r.missing).length;
if (asJson) console.log(JSON.stringify({ url: base.toString(), dev, size: `${W}x${H}`, errors, report }, null, 1));
else {
  console.log(`check: ${base} (${dev ? 'the dev page, by step' : 'the site, chapter 6'}) at ${W}x${H}`);
  for (const r of report) {
    console.log(`  ${r.screen.padEnd(9)} ${r.missing ? 'NOT OPENED' : `${String(r.numbers).padStart(3)} numbers${r.strays.length ? `, ${r.strays.length} not from a file:` : ', all from the files'}${r.words?.length ? `; ${r.words.length} banned or unfilled` : '; no banned word'}`}`);
    for (const s of r.strays) console.log(`            ${s.number}  in "${s.text}"`);
    for (const w of r.words ?? []) console.log(`            WORD ${w.word}  in "${w.text}"`);
  }
  if (errors.length) console.log(`  page errors: ${errors.length}: ${errors.slice(0, 3).join(' | ')}`);
  console.log(`  ended on screen ${snap.at} (${snap.state})${shots ? `; shots in ${shots}` : ''}`);
}
process.exit(bad || missing ? 1 : 0);
