#!/usr/bin/env node
// B13 FIGS: the number check (gate L4). Opens chapter 6 on a URL, shows each beat's poster and the future page through the
// stage's own window.__loop, collects every number on screen (HTML and SVG text, visible, inside the window) and fails
// on one that is not in numbers.json, loop.figs.json, the thread (the live forecast's update, read off the page's own
// /api/model/forecast response) or, on fixtures, the forecast fixture. Free: no paid call.
//
//   node scripts/loop/check.mjs URL [--size 1920x1080] [--shots DIR] [--wait MS] [--json]
//
//   URL  the site (https://…vercel.app, http://localhost:5173): chapter 6 is opened with ?chapter=6 (add &mock=1 yourself
//        for fixtures); or the loop's dev page (http://localhost:5302/?chapter): used as given.
//   --size     the window (default 1920x1080).   --shots DIR   a PNG of each screen checked (poster-1.png … future.png).
//   --wait MS  how long the future page builds before it is read (default 9000).   --json   the full report as JSON.
// A protected preview: `vercel env run -- node scripts/loop/check.mjs URL` (the bypass header, as the smoke does).
// Exit 0: every number is from a file. Exit 1: the strays, each with its screen and its text.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, REPO } from '../reel/paths.mjs';

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const url0 = args.find((a) => /^https?:\/\//.test(a));
if (!url0) { console.error('usage: node scripts/loop/check.mjs URL [--size WxH] [--shots DIR] [--wait MS] [--json]'); process.exit(2); }
const [W, H] = opt('--size', '1920x1080').split('x').map(Number);
const shots = opt('--shots', '');
const futureWait = Number(opt('--wait', '9000'));
const asJson = args.includes('--json');

// ---- what the files allow ----
const read = (p) => JSON.parse(readFileSync(join(REPO, p), 'utf8'));
const NUM = /\d[\d,]*(?:\.\d+)?/g;
const canon = (tok) => { const v = Number(String(tok).replace(/,/g, '')); return Number.isFinite(v) ? String(Math.round(v * 1e4) / 1e4) : null; };
const allowed = new Map(); // canonical value -> where it comes from
const allow = (v, from) => { const c = canon(v); if (c !== null && !allowed.has(c)) allowed.set(c, from); };
// Geometry and machinery never drawn as digits: the map's positions, the tree's raw thresholds and leaf sizes, made_at.
const SKIP = new Set(['x', 'y', 'u', 'v', 'at', 'leaf', 'made_at', 'id', 'yes', 'no', 'index', 'lat', 'lon']);
/** pct: a chance (0 to 1) may be written as a percent (the thread and the forecast only). */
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
    walk(x, from, pct);
  }
};
for (const v of Object.values(read('web/content/numbers.json'))) walk(String(v), 'numbers.json');
const FIGS = read('web/content/story/loop.figs.json');
walk(FIGS, 'loop.figs.json');
for (const r of FIGS.history?.rows ?? []) { walk(r.x, 'loop.figs.json history.rows'); if (r.y !== null) walk(r.y, 'loop.figs.json history.rows'); }
const words = read('web/content/story/loop.json');
walk(words.future?.source ?? '', 'loop.json future.source (survey years)');
// The forecast fixture (mock=1 and a failed live call): the numbers of its slots and its learned delta.
const fixture = readFileSync(join(REPO, 'web/shared/storyFixtures.ts'), 'utf8');
const fx = fixture.slice(fixture.indexOf('export const fixtureSlots'), fixture.indexOf('const decision ='))
  + fixture.slice(fixture.indexOf('export const fixtureForecast'));
for (const t of fx.match(/\b\d+(?:\.\d+)?\b/g) ?? []) { allow(t, 'forecast fixture'); const v = Number(t); if (v > 0 && v < 1) allow(Math.round(v * 100), 'forecast fixture (percent)'); }

// ---- the page ----
const target = (() => {
  const u = new URL(url0);
  if (!u.searchParams.has('chapter') && !u.searchParams.has('beat')) u.searchParams.set('chapter', '6');
  return u.toString();
})();
const headers = process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET } : {};
const browser = await launch({ headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H }, extraHTTPHeaders: headers, reducedMotion: 'no-preference' });
let thread = 0;
page.on('response', async (r) => {
  if (!/\/api\/model\/forecast/.test(r.url())) return;
  try { const j = await r.json(); if (j?.update) { walk(j.update, 'the thread (live update)', true); thread++; } walk(j?.slots ?? [], 'the live forecast', true); } catch { /* not JSON */ }
});
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(target, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 30000 }).catch(() => {});
if (!(await page.evaluate(() => Boolean(window.__loop)))) {
  console.error(`check: no stage on ${target} (window.__loop is missing)`);
  await browser.close();
  process.exit(2);
}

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
    if (!s || !/\d/.test(s)) continue;
    const el = n.parentElement;
    if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TITLE', 'title'].includes(el.tagName)) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) continue;
    if (!vis(el)) continue;
    out.push(s);
  }
  return out;
});

const screens = [1, 2, 3, 4, 5, 6, 7];
const report = [];
let bad = 0;
if (shots) mkdirSync(shots, { recursive: true });
for (const at of screens) {
  await page.evaluate((a) => window.__loop.go(a, false), at);
  await page.waitForTimeout(at === 7 ? futureWait : 900);
  const texts = await onScreen();
  const strays = [];
  const seen = [];
  for (const s of texts) {
    for (const tok of s.match(/\d[\d,]*(?:\.\d+)?/g) ?? []) {
      const c = canon(tok);
      seen.push(tok);
      if (c !== null && !allowed.has(c)) strays.push({ number: tok, text: s.slice(0, 120) });
    }
  }
  const name = at === 7 ? 'future' : `poster-${at}`;
  if (shots) await page.screenshot({ path: join(shots, `${name}.png`) });
  bad += strays.length;
  report.push({ screen: name, numbers: seen.length, strays });
}
const snap = await page.evaluate(() => window.__loop.snap());
await browser.close();

if (asJson) console.log(JSON.stringify({ url: target, size: `${W}x${H}`, thread_updates: thread, errors, report }, null, 1));
else {
  console.log(`check: ${target} at ${W}x${H}${thread ? ', with a live update (his own report)' : ', no live update (the sample)'}`);
  for (const r of report) {
    console.log(`  ${r.screen.padEnd(9)} ${String(r.numbers).padStart(3)} numbers${r.strays.length ? `, ${r.strays.length} not from a file:` : ', all from the files'}`);
    for (const s of r.strays) console.log(`            ${s.number}  in "${s.text}"`);
  }
  if (errors.length) console.log(`  page errors: ${errors.length}: ${errors.slice(0, 3).join(' | ')}`);
  console.log(`  ended on screen ${snap.at} (${snap.state})${shots ? `; shots in ${shots}` : ''}`);
}
process.exit(bad ? 1 : 0);
