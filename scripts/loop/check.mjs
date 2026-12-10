#!/usr/bin/env node
// B14 FIGS: the number check (gate M5), by step; B15 FIGS: strict on beats 2 to 4's rebuilt steps (gate N4, "B15" below); and the words gate M6 forbids, and any {{KEY}} left unfilled. Opens chapter 6's arrival, every step's end frame (held) and the closing
// page, collects every number on screen (HTML and SVG text, visible, inside the window) and fails on one that is not in
// numbers.json or loop.figs.json. A number inside one of `summit`'s own strings (a time, a place's name, a decision's
// words) counts as held; a chance of tonight's may be written as a percent beside its ten evenings. Free: no paid call.
//
//   node scripts/loop/check.mjs URL [--size 1920x1080] [--shots DIR] [--wait MS] [--json]
//   node scripts/loop/check.mjs --timing URL [--json]      gate M8: each step's length from the stage's own registry (the
//        dev page's window.__scene.steps, which the store plays: loop/scenes/index.ts, a beat's module or its stub), its
//        rate and hold from loop.json (what the store reads), both totals (at rate 1, and on stage at the steps' rates), the
//        arrival's build (its life clock, the hook line last) and the closing page's build (its CSS build animations, from
//        document.getAnimations(): the last finite one's end, and the time it was seen to settle). Exit 1 when the steps are
//        not loop.json's, when the on-stage total at loop.json's rates is over 100 s as printed, to the tenth (B15 C53: the
//        founder's 5 minutes on stage; the total at rate 1 is reported, not judged, N8; B14 allowed 115 s at rate 1), or the
//        closing page takes more than 8 s. It also counts the presses (N1): a step that holds ends a press, and the closing
//        page is one more.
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
// B15: a sample row's simulator index (`report`), the path's leaf in log units (`raw`) and its node ids (`node`) too.
const SKIP = new Set(['x', 'y', 'u', 'v', 'at', 'leaf', 'made_at', 'id', 'yes', 'no', 'index', 'lat', 'lon', 'read', 'report', 'raw', 'node']);
/** walkInto(put): a walk that puts every number it finds through `put`. pct: a chance (0 to 1) may be written as a percent. */
const walkInto = (put) => {
  const w = (o, from, pct = false) => {
    if (typeof o === 'number') {
      put(o, from); put(Math.round(o * 10) / 10, from);
      if (pct && o > 0 && o < 1) put(Math.round(o * 100), `${from} (percent)`);
      return;
    }
    if (typeof o === 'string') { for (const t of o.match(NUM) ?? []) put(t, from); return; }
    if (Array.isArray(o)) { o.forEach((x) => w(x, from, pct)); return; }
    if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) {
      if (SKIP.has(k) && typeof x === 'number') continue;
      if (SKIP.has(k) && k !== 'at' && typeof x === 'object') continue;
      w(x, from, pct);
    }
  };
  return w;
};
const walk = walkInto(allow);
for (const v of Object.values(read('web/content/numbers.json'))) walk(String(v), 'numbers.json');
const FIGS = read('web/content/story/loop.figs.json');
const { summit, ...rest } = FIGS;
walk(rest, 'loop.figs.json');
if (summit) {
  const { tonight, ...s } = summit;
  walk(s, 'loop.figs.json summit');
  walk(tonight, 'loop.figs.json summit.tonight', true);
  for (const r of summit.reports ?? []) walk(r.at, 'loop.figs.json summit.reports'); // the times, "19:10"
}
const WORDS = read('web/content/story/loop.json');
const stepsN = WORDS.beats.map((b) => b.steps?.length ?? 1);

// ---- B15 (gate N4): beats 2 to 4, strict ----
// On the rebuilt steps' end frames a number inside the scene or its band (.lp-scenebox, .lp-band) must come from that step's
// own data, not from anywhere in the files: beat 2, the bins report's 18 values and befores (a share also as a percent),
// its time and the evening; beat 3, the six sample rows and tonight's (their dates, times, slots, week and night counts)
// and the beat's counts; beat 4 step 1, the path (its questions' thresholds and the row's values), the bins row, the ranks
// and the chance; beat 4 step 2, the models' counts. Every step may also show its beat's own words, each {{KEY}} as fig()
// writes it, and the model's label. A number outside the scene (the ring's years, the chapter's head) is held to the
// file-wide set above.
const NUMBERS = read('web/content/numbers.json');
const figOf = (k) => NUMBERS[k] ?? FIGS.keys?.[k];
const strictFor = (b, id) => {
  const set = new Map();
  const put = (v, from) => { const c = canon(v); if (c !== null && !set.has(c)) set.set(c, from); };
  const w = walkInto(put);
  const beat = WORDS.beats[b - 1] ?? {};
  const wordsOf = (o) => {
    if (typeof o === 'string') {
      for (const t of o.replace(/\{\{\w+\}\}/g, ' ').match(NUM) ?? []) put(t, `loop.json beat ${b}`);
      for (const m of o.matchAll(/\{\{(\w+)\}\}/g)) { const v = figOf(m[1]); if (v !== undefined) w(String(v), `fig ${m[1]}`); }
    } else if (Array.isArray(o)) o.forEach(wordsOf);
    else if (o && typeof o === 'object') Object.values(o).forEach(wordsOf);
  };
  wordsOf({ title: beat.title, says: beat.says, labels: beat.labels, steps: beat.steps });
  if (NUMBERS.MODEL_LABEL !== undefined) w(String(NUMBERS.MODEL_LABEL), 'numbers.json MODEL_LABEL');
  const bins = (summit?.reports ?? []).find((r) => r.id === 'garbage');
  const evening = () => { w(summit?.evening?.date ?? '', 'summit.evening'); w(figOf('SUMMIT_DATE') ?? '', 'fig SUMMIT_DATE'); w(figOf('SUMMIT_DAY') ?? '', 'fig SUMMIT_DAY'); };
  const binsRow = () => {
    if (!bins) return;
    // a cell's value as the screen writes it (the crowd is a word, "medium"; the numbers in a value, as tokens)
    for (const c of bins.row ?? []) { w(c.value, 'the bins row'); w(c.before ?? 0, 'the bins row (before)', true); w(c.x ?? 0, 'the bins row', true); }
    w(bins.at, 'the bins report'); w(bins.slot, 'the bins report'); w(figOf('SUMMIT_GARBAGE_SLOT') ?? '', 'fig SUMMIT_GARBAGE_SLOT');
  };
  if (b === 2) {
    evening(); binsRow();
    w(FIGS.signals?.names ?? {}, 'signals.names'); // the names carry their windows: "last 7 days", "last 28 days"
    for (const bk of FIGS.signals?.buckets ?? []) put(bk.keys.length, 'signals.buckets');
    put(FIGS.signals?.buckets?.length ?? 0, 'signals.buckets');
    w(figOf('SIGNALS_N') ?? '', 'fig SIGNALS_N');
  } else if (b === 3) {
    evening();
    w(FIGS.history?.samples ?? [], 'history.samples'); w(FIGS.history?.tonight ?? {}, 'history.tonight');
    for (const k of ['MODEL_HISTORY_DAYS', 'MODEL_PLACES_N', 'REPORTS_N', 'HISTORY_FROM', 'HISTORY_TO', 'HISTORY_FROM_SHORT', 'HISTORY_TO_SHORT']) w(String(figOf(k) ?? ''), `fig ${k}`);
  } else if (b === 4 && id === 'one-tree') {
    evening(); binsRow();
    w(FIGS.tree?.path ?? {}, 'tree.path');
    for (const n of FIGS.tree?.nodes ?? []) if (n.q) w(n.q, 'tree.nodes q');
    w(bins?.rank ?? {}, 'the bins report rank'); w(bins?.chance ?? {}, 'the bins report chance', true);
    for (const k of ['SUMMIT_GARBAGE_RANK_BEFORE_TH', 'SUMMIT_GARBAGE_RANK_AFTER_TH', 'SUMMIT_RANK_OF', 'SUMMIT_GARBAGE_IN10', 'EVENINGS_N', 'TREE_PATH_N']) w(String(figOf(k) ?? ''), `fig ${k}`);
  } else if (b === 4) {
    for (const k of ['MODELS_N', 'MODELS_DEMAND_N', 'MODELS_TTF_N', 'MODELS_DOUBT_N', 'AGENTS_N_WORD']) w(String(figOf(k) ?? ''), `fig ${k}`);
    for (const m of FIGS.models ?? []) if (m.trained_for) w(m.trained_for, 'models.trained_for');
    put((FIGS.agents ?? []).length, 'agents');
  } else return null;
  return set;
};
const STRICT_IDS = { 2: ['signals'], 3: ['history'], 4: ['one-tree', 'seventeen'] };
const strictOf = (b, k) => { const id = WORDS.beats[b - 1]?.steps?.[k]?.id; return (STRICT_IDS[b] ?? []).includes(id) ? strictFor(b, id) : null; };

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

// ---- gate M8: the timed run ----
if (args.includes('--timing')) {
  const LIMIT_MS = 100000, CLOSING_MS = 8000;
  const steps = [];
  for (let b = 1; b <= 6; b++) {
    if (!(await open(urlFor({ beat: String(b) })))) { console.error(`timing: no stage on beat ${b}`); await browser.close(); process.exit(2); }
    await page.waitForFunction(() => Boolean(window.__scene?.steps?.length), null, { timeout: 15000 }).catch(() => {});
    const got = await page.evaluate(() => ({
      steps: (window.__scene?.steps ?? []).map((s) => ({ id: s.id, end: s.end })),
      stub: /\bstub\b/.test(document.querySelector('.dv-t')?.textContent ?? ''),
    }));
    let prev = 0;
    got.steps.forEach((st, k) => {
      const w = WORDS.beats[b - 1]?.steps?.[k] ?? {};
      const rate = Number(w.rate ?? 1) > 0 ? Number(w.rate ?? 1) : 1;
      steps.push({ beat: b, step: k + 1, id: st.id, ms: st.end - prev, rate, stage_ms: (st.end - prev) / rate, hold: w.hold !== false, stub: got.stub });
      prev = st.end;
    });
  }
  /** The build on screen now: every finite CSS animation outside the dev page's controls; its end (delay + duration),
   *  and the wall time until none of them is still running. */
  const build = async () => page.evaluate(async () => {
    const mine = () => document.getAnimations().filter((a) => {
      const el = a.effect?.target;
      if (el && el.closest && el.closest('.dv-bar, .dv-note, .dv-steps, .dv-links, [data-dev]')) return false;
      const end = a.effect?.getComputedTiming().endTime;
      return Number.isFinite(end);
    });
    const list = mine();
    const end = list.reduce((m, a) => Math.max(m, Number(a.effect.getComputedTiming().endTime)), 0);
    const t0 = performance.now();
    let settled = 0;
    while (performance.now() - t0 < 15000) {
      const running = mine().filter((a) => a.playState === 'running' || a.playState === 'pending');
      if (!running.length) { settled = performance.now() - t0; break; }
      await new Promise((r) => setTimeout(r, 50));
      settled = performance.now() - t0;
    }
    return { animations: list.length, end: Math.round(end), settled: Math.round(settled) };
  });
  const chapter = urlFor({ chapter: '' });
  await open(chapter);
  const arrival = await build();
  await page.evaluate(() => window.__loop.go(7, 0, true));
  await page.waitForTimeout(60);
  const closing = await build();
  closing.settled += 60;
  // The arrival's build runs on the life clock, not in CSS (LOOP's ring draws itself, the chief and his agents step in,
  // the hook line fades in last): on the capture clock, step its life from 0 and find when the hook line is whole.
  await open(urlFor({ chapter: '', capture: '' }));
  const life = await page.evaluate(async () => {
    const op = () => { const e = document.querySelector('.lp-a-hook'); return e ? Number(getComputedStyle(e).opacity) : null; };
    let whole = null;
    for (let t = 0; t <= 6000; t += 50) {
      window.__seek(0, t);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const o = op();
      if (o === null) return { hook: false, built: null };
      if (o >= 0.999) { if (whole === null) whole = t; } else whole = null;
    }
    return { hook: true, built: whole };
  });
  arrival.life = life.built;
  await browser.close();
  const total = steps.reduce((t, s) => t + s.ms, 0);
  const onStage = steps.reduce((t, s) => t + s.stage_ms, 0);
  const closingMs = Math.max(closing.end, closing.settled);
  const fails = [];
  const want = stepsN.reduce((a, n) => a + n, 0);
  const presses = steps.filter((s) => s.hold).length + 1;
  if (steps.length !== want) fails.push(`${steps.length} steps on the stage, loop.json has ${want}`);
  // judged on the on-stage total as printed (to the tenth), so a printed 100.0 s passes
  if (Math.round(onStage / 100) / 10 > LIMIT_MS / 1000) fails.push(`the steps take ${(onStage / 1000).toFixed(1)} s on stage at the steps' rates, over ${LIMIT_MS / 1000} s`);
  if (closingMs > CLOSING_MS) fails.push(`the closing page builds in ${(closingMs / 1000).toFixed(1)} s, over ${CLOSING_MS / 1000} s`);
  if (asJson) console.log(JSON.stringify({ url: base.toString(), steps, total_ms: total, stage_ms: onStage, presses, arrival, closing, fails }, null, 1));
  else {
    console.log(`timing: ${base} (gate M8), each step's length from the stage's registry, rate and hold from loop.json`);
    console.log('  step  id                 length  rate  on stage  hold   beat');
    for (const s of steps) {
      console.log(`  ${`${s.beat}.${s.step}`.padEnd(5)} ${String(s.id).padEnd(18)} ${(s.ms / 1000).toFixed(1).padStart(5)} s  ${String(s.rate).padStart(4)}  ${(s.stage_ms / 1000).toFixed(1).padStart(6)} s  ${s.hold ? 'hold ' : 'plays'}  ${s.stub ? 'stub' : 'its lane\'s'}`);
    }
    console.log(`  ${steps.length} steps: ${(total / 1000).toFixed(1)} s at rate 1; ${(onStage / 1000).toFixed(1)} s on stage at the steps' rates (limit ${LIMIT_MS / 1000} s on stage); ${presses} presses from the arrival to the closing page`);
    console.log(`  the arrival's build: ${arrival.life !== null && arrival.life !== undefined ? `${(Math.max(arrival.life, arrival.end) / 1000).toFixed(1)} s (its life clock: the hook line whole at ${(arrival.life / 1000).toFixed(2)} s; its CSS: ${(arrival.end / 1000).toFixed(1)} s)` : `the hook line not found or never whole; its CSS: ${(arrival.end / 1000).toFixed(1)} s`}`);
    console.log(`  the closing page's build: ${(closing.end / 1000).toFixed(1)} s by its ${closing.animations} animations, settled after ${(closing.settled / 1000).toFixed(1)} s (limit ${CLOSING_MS / 1000} s)`);
    console.log(fails.length ? `timing: FAIL: ${fails.join('; ')}` : 'timing: pass');
  }
  process.exit(fails.length ? 1 : 0);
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
    if (!s) continue;
    const el = n.parentElement;
    if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TITLE', 'title'].includes(el.tagName)) continue;
    if (el.closest('[data-dev], .dv-bar, .dv-note, .dv-steps, .dv-links, .dv-t')) continue; // the dev page's own controls (scrub bar, beat and step picker)
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) continue;
    if (!vis(el)) continue;
    out.push({ s, scene: Boolean(el.closest('.lp-scenebox, .lp-band')) });
  }
  return out;
});

const report = [];
let bad = 0;
if (shots) mkdirSync(shots, { recursive: true });
/** strict: B15's per-step set (beats 2 to 4) for the scene's and the band's text, or null. */
const look = async (name, strict = null) => {
  const texts = await onScreen();
  const strays = [];
  const seen = [];
  const words = [];
  for (const { s, scene } of texts) {
    const ok = strict && scene ? strict : allowed;
    for (const b of BANNED) { const m = s.match(b); if (m) words.push({ word: m[0], text: s.slice(0, 120) }); }
    if (/\{\{\s*\w*\s*\}\}|\{\{|\}\}/.test(s)) words.push({ word: 'an unfilled {{KEY}}', text: s.slice(0, 120) });
    for (const tok of s.match(NUM) ?? []) {
      const c = canon(tok);
      seen.push(tok);
      if (c !== null && !ok.has(c)) strays.push({ number: tok, text: s.slice(0, 120), ...(ok === strict ? { strict: true } : {}) });
    }
  }
  if (shots) await page.screenshot({ path: join(shots, `${name}.png`) });
  bad += strays.length + words.length;
  report.push({ screen: name, numbers: seen.length, strays, words, ...(strict ? { strict: true } : {}) });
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
    await look(`b${b}-s${k + 1}`, strictOf(b, k));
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
    console.log(`  ${r.screen.padEnd(9)} ${r.missing ? 'NOT OPENED' : `${String(r.numbers).padStart(3)} numbers${r.strays.length ? `, ${r.strays.length} not from ${r.strict ? 'its own data' : 'a file'}:` : r.strict ? ', all from its own data (strict)' : ', all from the files'}${r.words?.length ? `; ${r.words.length} banned or unfilled` : '; no banned word'}`}`);
    for (const s of r.strays) console.log(`            ${s.number}  in "${s.text}"${s.strict ? ' (strict)' : ''}`);
    for (const w of r.words ?? []) console.log(`            WORD ${w.word}  in "${w.text}"`);
  }
  if (errors.length) console.log(`  page errors: ${errors.length}: ${errors.slice(0, 3).join(' | ')}`);
  console.log(`  ended on screen ${snap.at} (${snap.state})${shots ? `; shots in ${shots}` : ''}`);
}
process.exit(bad || missing ? 1 : 0);
