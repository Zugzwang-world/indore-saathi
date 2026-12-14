#!/usr/bin/env node
// Gate U (B18, the final polish; docs/polish/DEMO-U.md), adapted from gate Q's walk (loop4-gateQ.mjs). Report-only, free:
// chapter 6 on fixtures (?mock=1) pressed block by block from the arrival to the closing page at each desktop size, the
// phone's posters at 390x844, the live path's client tools on fixtures (Reset, Shift+R, Shift+F, the stall line), and a
// WebKit pass at 1440x900 compared with Chromium's. Lines read here: U1, U2, U3, U5, U6 (the fixture parts), U7 (the
// free parts). U4 (check.mjs, figs.py --check, rows_read.mjs), the smoke, the frame budget and U8 are not read here.
//
//   node docs/verify/polish-gateU.mjs --url URL [--sizes 1440x900,1920x1080,1280x720,390x844] [--webkit]
//        [--out DIR] [--shots DIR] [--skip-doit] [--skip-u6] [--serial] [--md-only (rewrite the .md from OUT's records)] [--only-u6]
//        [--live-turns N (at most 6: the presenter's live check, then Reset live in a fresh t-* room)] [--look [--look-dir DIR]]
//        [--parity WEBKIT.json,CHROMIUM.json]
//   A protected preview: run from a folder linked to the Vercel project, under
//   vercel env run -e preview -- node docs/verify/polish-gateU.mjs --url https://indore-saathi-git-polish-hrizzup.vercel.app ...
//   (VERCEL_OIDC_TOKEN is sent as x-vercel-trusted-oidc-idp-token, only to the URL's own host; its value is never printed.)
// Writes OUT/polish-gateU-<size>.json (WebKit: polish-gateU-webkit-1440x900.json; the live path: polish-gateU-u6.json) and
// OUT/polish-gateU.md from every polish-gateU-*.json in OUT (OUT: docs/verify). Pictures go to SHOTS (default $OUT5/gate).
//
// No paid call: every /api call but a GET is refused with a 503, except two. POST /api/reset passes only for a visitor's
// own t-* room (free; what every page load does). /api/turn is never passed on: refused, or, for the stall line, held
// (never answered, aborted at the end), so nothing reaches the server.
//
// Calls made here (GATE, B18, 13 Dec 2026, unattended; the smallest sensible call each, one line each; also in
// docs/polish/lanes/GATE.md):
// - Presses: one per block (loop.json's steps, all "hold": true), 43 by screen 2, 7, 4, 6, 4, 4, 3, 6, 4, 3, then one more
//   to the closing page (44 key presses in all); the walk counts blocks it landed on per screen against loop.json's and
//   the brief's counts.
// - "Nothing moves between presses": the scene box's SVG is read as one signature per element (tag, attributes, direct
//   text) 300 ms and 1,500 ms after the block lands (state "held"), then at 1.9, 2.3 and 2.7 s. An element that differs
//   between 300 and 1,500 ms but never changes from 1.5 to 2.7 s is motion that settled after the landing: a fail. An
//   element that keeps changing is the ambient life already there: reported, not judged. The words (text and place) must
//   be the same at 300 ms and 2.7 s (the text runs; their places are kept in the record, not judged). A late element
//   that moved under 1 scene unit is the ambient life's jitter (walkers caught mid-pause), reported, not judged.
// - A block's motion: its length from window.__scene (end minus the previous end, rate 1) over 4,000 ms fails; the wall
//   time from the press to "held" is reported beside it.
// - ← tested on signals-time, tree-q4 and econ-thinks; a press during a block on history-more, answers-sort, loop-closed
//   (a missing id skips its test, logged).
// - U2 "7 days": the strip's word is banned, but the tree's questions say "last 7 days" (R93, the figures' own words), so
//   only a "7 days" not after "last" fails. "→" is judged only on the signals screen (the list's "rank 69 → 45" is C's
//   own words). "BCC" is judged only on the answers and crews screens. 2.6 s only on the economics screen, and not before
//   the Hears block lands. The footer line (MODEL_LABEL) only on the history screen (loop.json footer "history").
// - U3: every number string on the tree, list, answers, crews and loop end frames; "0.20", "0.18", "0.5", "4.7", "4.4"
//   standing alone fail (rule 2); round5's priorities (two decimals) must show on the answers screen from its priority
//   block, round5's reports expected (three decimals) from its first block; every figure string on those end frames is
//   listed in the record for the number check.
// - U6 on fixtures, at the first desktop size (1440x900 when given): Reset is the visible button whose text is
//   loop.json's stage.reset; the chat is chapter 3's phone; "empties" = no citizen bubble left; under 2 s from the press;
//   "no reload" = a window marker set before the press survives it.
// - U7 WebKit: the same walk's end frames in Playwright's WebKit at 1440x900 against Chromium's (this run's, else the
//   last polish-gateU-1440x900.json in OUT): the text set per block must be equal; a word moved more than 40 px fails,
//   smaller moves are reported (font metrics differ between engines).
// - "Do it for me": once, at the first desktop size (the brief names no size); 360 s at most.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import * as nodeModule from 'node:module';
import { WT, LOOP, FIGS, sleep, snap, scene, waitFor, onChapter, sideways, stageWords, judgeWords, ch6Dom } from './loop4-lib.mjs';
import { playwright } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const flag = (k) => process.argv.includes(`--${k}`);
const URL0 = (arg('url', arg('base', 'http://localhost:5700'))).replace(/\/+$/, '');
const HOST = new URL(URL0).host;
const SIZES = arg('sizes', arg('size', '1440x900,1920x1080,1280x720,390x844')).split(',').map((s) => s.trim()).filter(Boolean);
const OUT = resolve(arg('out', join(WT, 'docs', 'verify')));
const OUT5 = '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/polish/out/polish';
const SHOTS = resolve(arg('shots', existsSync(OUT5) ? join(OUT5, 'gate') : join(OUT, 'img', 'polish')));
mkdirSync(OUT, { recursive: true }); mkdirSync(SHOTS, { recursive: true });
const TOK = process.env.VERCEL_OIDC_TOKEN || '';
/** Live turns allowed in this run (--live-turns N, default 0): shared by every context, never more than N. */
const LIVE = { left: Math.max(0, Math.min(6, Number(arg('live-turns', '0')) || 0)), used: 0, log: [] };
const norm = (s) => String(s).replace(/\s+/g, ' ').replace(/[’‘]/g, "'").trim();
const ctxOf = (t, rx) => { const m = String(t).match(rx); if (!m) return ''; const s = Math.max(0, m.index - 30); return t.slice(s, m.index + m[0].length + 30); };
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ------------------------------------------------------------------ loop.json: blocks, screens
const BLOCKS = [];
(LOOP.beats || []).forEach((b, bi) => (b.steps || []).forEach((s, k) => BLOCKS.push({ at: bi + 1, k, id: s.id, screen: s.screen || b.id, hold: s.hold !== false, title: s.title })));
const SCREENS = [];
for (const b of BLOCKS) { let s = SCREENS.find((x) => x.id === b.screen); if (!s) { s = { id: b.screen, blocks: [], title: b.title || '' }; SCREENS.push(s); } s.blocks.push(b); }
for (const s of SCREENS) s.blocks.forEach((b, i) => { b.idx = i; b.of = s.blocks.length; b.screenTitle = s.title; });
const BRIEF_COUNTS = { summit: 2, signals: 7, history: 4, tree: 6, list: 4, answers: 4, crews: 3, loop: 6, economics: 4, aim: 3 };
const STAGE = LOOP.stage || {};
const FOOTER = LOOP.footer ?? 'history';
const BACK_AT = ['signals-time', 'tree-q4', 'econ-thinks'];
const LAND_AT = ['tree-q2', 'answers-sort', 'loop-closed']; // history-more (0.6 s) ends inside the engine's LAND_MS (500): a press 200 ms in starts the next block by design

// ------------------------------------------------------------------ round5 (data.ts's merge of loop.figs.json over its stubs)
async function loadRound5() {
  try {
    let src = readFileSync(join(WT, 'web/src/components/story/loop/data.ts'), 'utf8');
    src = src.replace(/^import\s+FIGS\s+from\s+['"][^'"]*loop\.figs\.json['"];?\s*$/m, `const FIGS = ${JSON.stringify(FIGS)};`);
    src = src.replace(/^import\s+type\s+.*$/mg, '');
    if (/^import\s/m.test(src)) throw new Error('data.ts has a runtime import');
    const emit = process.emitWarning;
    process.emitWarning = (w, ...a) => (String(w).includes('strip') || String(a[0]).includes('Experimental') ? undefined : emit.call(process, w, ...a));
    const js = nodeModule.stripTypeScriptTypes(src, { mode: 'strip' });
    const m = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
    process.emitWarning = emit;
    return { r5: m.round5, from: FIGS.round5 ? 'loop.figs.json round5 (through data.ts)' : "data.ts's ROUND5_STUB (loop.figs.json has no round5 yet)", label: m.MODEL_LABEL };
  } catch (e) { return { r5: null, from: `not loadable: ${String(e.message || e).slice(0, 100)}` }; }
}
const { r5: R5, from: R5_FROM } = await loadRound5();

// ------------------------------------------------------------------ U2 / U5 word lists
const GONE_ALL = [
  ['"changed by this report"', /changed by this report/i], ['"Bright:" legend', /Bright: changed/i],
  ['"7 evenings"', /\b7 evenings\b/i], ['"28 evenings"', /\b28 evenings\b/i], ['"7 days" (not "last 7 days")', /(?<!last )\b7 days\b/i],
  ['">" beside a number', />\s*\d|\d\s*>/], ['"many trees, added"', /many trees,? added/i],
  ['"2,352 rows" or its product', /2,352|\b2352\b|56 places\s*×\s*7|56\s*×\s*7\s*×\s*6/i], ['"of 560"', /\bof 560\b/i],
  ['"More history, better forecasts"', /More history,? better forecasts/i], ['"trouble spots named ahead"', /trouble spots named ahead/i],
  ['"What it achieved"', /What it achieved/i], ['"222 against 174"', /222 against 174/i], ['"4.41 h"', /4\.41\s*h/i],
  ['"1,00,000"', /1,00,000/], ['"a month"', /\ba month\b/i], ['"One tree checks tonight\'s counts."', /One tree checks tonight/i],
  ['"Called up tonight"', /Called up tonight/i], ['"26 Nov 2026"', /26 Nov 2026/i],
];
const M6_BANNED = [
  ['retrains', /retrain/i], ['accurate', /accura/i], ['correct', /correct/i], ['right (whole word; "right now" left out)', /\bright\b(?!\s+now\b)/i],
  ["trained on citizens' data", /trained on (the )?citizens/i], ['MAE', /\bMAE\b/], ['a percentage gain', /\d\s?%\s+(more|better|gain|fewer|less|higher|lower|improvement)/i],
  ["the chief's answer", /chief'?s answer/i], ['TiE 2027', /TiE\s*2027/i], ['cleanest', /cleanest/i],
];
const LONE = [['0.20', /(?<![\d.])0\.20(?![\d])/], ['0.18', /(?<![\d.])0\.18(?![\d])/], ['0.5', /(?<![\d.])0\.5(?![\d])/], ['4.7', /(?<![\d.])4\.7(?![\d])/], ['4.4', /(?<![\d.])4\.4(?![\d])/]];

// ------------------------------------------------------------------ a run's record
function newRun(name, size) {
  const R = { gate: 'U', name, url: URL0, size, started: new Date().toISOString(), checks: [], notes: [], errors: [], blocks: [] };
  R.check = (line, id, pass, detail, shot) => {
    const status = pass === null ? 'info' : pass ? 'pass' : 'FAIL';
    R.checks.push({ line, id, status, detail: typeof detail === 'string' ? detail : JSON.stringify(detail), ...(shot ? { shot } : {}) });
    console.log(`[${name}] ${status.padEnd(4)} [${line}] ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`.slice(0, 700));
  };
  R.note = (s) => { R.notes.push(s); console.log(`[${name}] NOTE ${String(s).slice(0, 600)}`); };
  R.save = () => {
    R.finished = new Date().toISOString();
    const out = { ...R }; delete out.check; delete out.note; delete out.save;
    const f = join(OUT, `polish-gateU-${name}.json`);
    writeFileSync(f, JSON.stringify(out, null, 1));
    console.log('wrote', f);
  };
  return R;
}

// ------------------------------------------------------------------ browsers and contexts
let PW = null;
async function browserOf(kind) {
  PW = PW || await playwright();
  if (kind === 'webkit') return PW.webkit.launch();
  try { return await PW.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); }
  catch (e) {
    const dir = join(process.env.HOME, 'Library/Caches/ms-playwright');
    const d = readdirSync(dir).filter((x) => x.startsWith('chromium_headless_shell-')).sort().reverse()[0];
    return PW.chromium.launch({ executablePath: join(dir, d, 'chrome-headless-shell-mac-arm64/chrome-headless-shell') });
  }
}
/** A context: OIDC header to the URL's own host; every /api call but a GET refused; POST /api/reset only for a t-* room;
 *  /api/turn refused, or held when `hold.on` (never answered). */
async function contextOf(browser, { w, h, reduced = false, hold = null, live = null, R }) {
  const isPhone = w < 700;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: isPhone, hasTouch: isPhone, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(() => {
    window.__sound = [];
    const P = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...a) { const src = String(this.currentSrc || this.src); if (!src.startsWith('data:audio/wav')) window.__sound.push(`media.play ${src.slice(-50)}`); return P.apply(this, a); };
  });
  await ctx.route((u) => u.host === HOST, (r) => {
    const q = r.request();
    const u = new URL(q.url());
    if (u.pathname.startsWith('/api/')) {
      if (u.pathname === '/api/turn' || u.pathname.startsWith('/api/turn/')) {
        if (hold && hold.on) { hold.held.push(r); hold.count++; return undefined; }
        // --live-turns N: a real turn passes only while the run's budget lasts (a hard cap; each one is a paid call).
        if (live && q.method() === 'POST' && LIVE.left > 0) {
          LIVE.left--; LIVE.used++; LIVE.log.push(`${new Date().toISOString().slice(11, 19)} ${u.pathname}${u.search}`);
          const headers = TOK && HOST.endsWith('.vercel.app') ? { ...q.headers(), 'x-vercel-trusted-oidc-idp-token': TOK } : q.headers();
          return r.continue({ headers });
        }
        R?.refused?.push(`${q.method()} ${u.pathname}`);
        return r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"gate U: no paid calls"}' });
      }
      const okReset = q.method() === 'POST' && u.pathname === '/api/reset' && /^t-/.test(u.searchParams.get('room') || '');
      if ((q.method() !== 'GET' && !okReset) || u.searchParams.has('recompute')) {
        R?.refused?.push(`${q.method()} ${u.pathname}`);
        return r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"gate U: no paid calls"}' });
      }
    }
    const headers = TOK && HOST.endsWith('.vercel.app') ? { ...q.headers(), 'x-vercel-trusted-oidc-idp-token': TOK } : q.headers();
    return r.continue({ headers });
  });
  return ctx;
}
async function pageOf(ctx, R) {
  const page = await ctx.newPage();
  page.on('pageerror', (e) => R.errors.push(`pageerror: ${String(e.message || e).slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/gate U: no paid calls|Failed to load resource/.test(m.text())) R.errors.push(`console: ${m.text().slice(0, 200)}`); });
  return page;
}
const shot = async (page, R, name) => { const f = join(SHOTS, `${R.name}-${name}.jpg`); try { await page.screenshot({ path: f, type: 'jpeg', quality: 60 }); } catch { /* none */ } return f; };
async function openCh6(page) {
  await page.goto(`${URL0}/?mock=1&chapter=6`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 60000 }).catch(() => {});
  await sleep(4000);
}

// ------------------------------------------------------------------ in-page helpers
/** Store the scene box's SVG signature under window.__gu[key]: one string per element (tag, attributes, direct text). */
const sigStore = (page, key) => page.evaluate((k) => {
  window.__gu = window.__gu || {};
  // The live slot only: once a block holds, the engine adds a words copy (.lp-slot-words) and the next block's prerender
  // (.lp-slot-pre) beside it; neither is the drawing on stage.
  const box = document.querySelector('#ch-6 .lp-scenebox .lp-slot-live') || document.querySelector('#ch-6 .lp-scenebox');
  if (!box) { window.__gu[k] = null; return 0; }
  const h = (s) => { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return (x >>> 0).toString(36); };
  const out = [];
  for (const e of box.querySelectorAll('svg *')) {
    if (e.closest('defs, clipPath, mask, pattern, symbol, marker, filter, title, desc, .lp-slot-words, .lp-slot-pre')) continue;
    let s = e.tagName;
    for (const a of e.attributes) s += ` ${a.name}=${a.value.length > 120 ? `${a.value.length}:${h(a.value)}` : a.value}`;
    let t = ''; for (const n of e.childNodes) if (n.nodeType === 3) t += n.textContent;
    if (t.trim()) s += ` "${t.trim().slice(0, 50)}"`;
    out.push(s);
  }
  window.__gu[k] = out;
  return out.length;
}, key);
/** Elements that differ between A and B but never between the ambient samples: [desc]. */
const sigSettled = (page, a, b, amb) => page.evaluate(({ a, b, amb }) => {
  const G = window.__gu || {};
  const A = G[a], B = G[b];
  if (!A || !B) return { ok: false, why: 'no scene svg', nA: A?.length ?? 0, nB: B?.length ?? 0 };
  const ambient = new Set();
  let countMoves = false;
  for (let i = 0; i + 1 < amb.length; i++) {
    const X = G[amb[i]], Y = G[amb[i + 1]];
    if (!X || !Y) continue;
    if (X.length !== Y.length) countMoves = true;
    const n = Math.min(X.length, Y.length);
    for (let j = 0; j < n; j++) if (X[j] !== Y[j]) ambient.add(j);
  }
  const diff = [];
  const n = Math.min(A.length, B.length);
  for (let j = 0; j < n; j++) if (A[j] !== B[j]) diff.push(j);
  const settled = diff.filter((j) => !ambient.has(j));
  // How far a late element moved: the largest difference between the numbers of its two signatures, in the scene's
  // units (a d attribute counts by its length and hash, so a changed path reads as a large move).
  const num = (s) => (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  const moveOf = (x, y) => { const p = num(x), q = num(y); if (p.length !== q.length) return Infinity; let m = 0; for (let i = 0; i < p.length; i++) m = Math.max(m, Math.abs(p[i] - q[i])); return m; };
  const big = settled.filter((j) => moveOf(A[j], B[j]) >= 1);
  const desc = (s) => s.replace(/ d=\S+/, ' d=…').slice(0, 140);
  return {
    ok: big.length === 0 && (A.length === B.length || countMoves), nA: A.length, nB: B.length, changed: diff.length, ambient: ambient.size,
    countMoves, settled: settled.length, big: big.length, sample: (big.length ? big : settled).slice(0, 4).map((j) => `${desc(A[j])} → ${desc(B[j]).replace(/^\S+/, '')}`),
  };
}, { a, b, amb });
const marksOf = (page) => page.evaluate(() => {
  const root = document.querySelector('#ch-6 .lp-root');
  const lis = [...document.querySelectorAll('#ch-6 .lp-band .lp-marks li')];
  const foot = document.querySelector('#ch-6 .lp-foot');
  const fv = foot && foot.checkVisibility ? foot.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : Boolean(foot);
  return {
    dataAt: root?.getAttribute('data-at'), dataStep: root?.getAttribute('data-step'), dataState: root?.getAttribute('data-state'),
    dots: lis.length, on: lis.findIndex((l) => l.classList.contains('on')), title: (document.querySelector('#ch-6 .lp-title')?.textContent || '').replace(/\s+/g, ' ').trim(),
    foot: fv ? (foot.textContent || '').replace(/\s+/g, ' ').trim() : '',
  };
});
const waitHeld = (page, b, ms = 15000) => waitFor(page, async () => { const s = await snap(page); return s && s.state === 'held' && s.at === b.at && s.step === b.k ? s : null; }, ms, 40);
const wordsSet = (st) => (st?.items || []).filter((i) => i.where !== 'foot').map((i) => norm(i.text));

// ------------------------------------------------------------------ U1, U2, U3, U5, U7: the walk at one desktop size
async function walk(kind, w, h, R, { light = false } = {}) {
  R.refused = [];
  const browser = await browserOf(kind);
  const ctx = await contextOf(browser, { w, h, R });
  const page = await pageOf(ctx, R);
  await openCh6(page);
  const s0 = await snap(page);
  R.check('U1', 'chapter 6 opens on the arrival (at 0, idle)', s0?.at === 0 && s0?.state === 'idle', JSON.stringify(s0));
  const sw0 = await sideways(page);
  R.check('U7', 'the arrival: no sideways scroll', sw0.sw <= sw0.iw + 1, `scrollWidth ${sw0.sw} at ${sw0.iw}`);
  await shot(page, R, 'arrival');

  const seen = new Map(); // screen -> blocks landed
  const seq = [];
  let pressN = 0;
  let prevEnd = 0;
  for (let i = 0; i < BLOCKS.length; i++) {
    const b = BLOCKS[i];
    const key = pressN % 3 === 2 ? 'PageDown' : 'ArrowRight';
    const t0 = Date.now();
    await page.keyboard.press(key); pressN++;
    await sleep(120);
    const a = await snap(page);
    const started = a && a.at === b.at && a.step === b.k && (a.state === 'playing' || a.state === 'held');
    let how = 'plays to its end';
    let landed = null;
    if (!light && LAND_AT.includes(b.id)) {
      await sleep(80);
      const mid = await snap(page);
      const wasPlaying = mid && mid.state === 'playing' && mid.at === b.at && mid.step === b.k;
      await page.keyboard.press('ArrowRight'); pressN++;
      await sleep(250);
      const l = await snap(page);
      const sc = await scene(page);
      const end = sc?.steps?.[b.k]?.end;
      const ok = wasPlaying && l && l.state === 'held' && l.at === b.at && l.step === b.k && end !== undefined && Math.abs(l.t - end) < 0.5;
      R.check('U1', `${b.id}: a press during the block lands it (its end frame, the same block)`, ok, `at 200 ms ${JSON.stringify(mid)}; 250 ms after the second press ${JSON.stringify(l)}; end ${end}`);
      how = 'pressed mid-block: lands';
      landed = l;
    }
    const held = landed && landed.state === 'held' ? landed : await waitHeld(page, b, 15000);
    const wallMs = Date.now() - t0;
    const sc = await scene(page);
    const end = sc?.steps?.[b.k]?.end ?? null;
    const startMs = b.k > 0 ? sc?.steps?.[b.k - 1]?.end ?? 0 : 0;
    const lenMs = end !== null ? end - startMs : null;
    prevEnd = end ?? prevEnd;
    const atEnd = held && end !== null && Math.abs(held.t - end) < 0.5;
    const stageId = sc?.steps?.[b.k]?.id ?? null;
    if (stageId !== b.id) R.stale = (R.stale || []).concat(`${b.id} (stage: ${stageId ?? 'none'})`);
    seq.push(`${i + 1} ${b.id} ${key === 'ArrowRight' ? '→' : 'PgDn'}: ${started ? 'starts' : `NOT STARTED ${JSON.stringify(a)}`}, ${held ? (atEnd ? `${how} (${lenMs} ms at rate 1, ${wallMs} ms wall)` : `held off its end ${JSON.stringify(held)} end ${end}`) : 'NEVER HELD'}`);
    if (held) seen.set(b.screen, (seen.get(b.screen) || 0) + 1);
    // Rest samples: words and the SVG at 300 ms, 1.5 s, 1.9 s, 2.3 s, 2.7 s after it lands.
    await sleep(300);
    await sigStore(page, 'A');
    const wA = await stageWords(page);
    const mk = await marksOf(page);
    let mv = null, wC = wA;
    if (!light) {
      await sleep(1200); await sigStore(page, 'B');
      await sleep(400); await sigStore(page, 'B2');
      await sleep(400); await sigStore(page, 'B3');
      await sleep(400); await sigStore(page, 'C');
      wC = await stageWords(page);
      mv = await sigSettled(page, 'A', 'B', ['B', 'B2', 'B3', 'C']);
    } else {
      await sleep(900);
      wC = await stageWords(page);
    }
    const f = await shot(page, R, `${String(i + 1).padStart(2, '0')}-${b.id}`);
    const sw = await sideways(page);
    const tA = wordsSet(wA), tC = wordsSet(wC);
    const added = tC.filter((x) => !tA.includes(x)), removed = tA.filter((x) => !tC.includes(x));
    const rec = { i: i + 1, id: b.id, screen: b.screen, idx: b.idx, of: b.of, key, started, held: Boolean(held), atEnd, lenMs, wallMs, marks: mk, svg: mv, sw,
      words: (wC?.items || []).map((x) => ({ t: norm(x.text), px: x.px, x: x.x, y: x.y, r: x.r, b: x.b, where: x.where, off: x.off })), shot: f };
    R.blocks.push(rec);
    // U1 per block
    R.check('U1', `${i + 1} ${b.id}: the press starts this block and it lands at its end`, Boolean(started && held && atEnd), seq[seq.length - 1], f);
    if (lenMs !== null) R.check('U1', `${i + 1} ${b.id}: its motion at most 4,000 ms (window.__scene, rate 1)`, lenMs <= 4000, `${lenMs} ms; ${wallMs} ms from the press to held`);
    // A screen with ambient life that does not pass cleanly is left to the eye (info): elements are paired by place, so a
    // changing count makes the late list noise. A quiet screen stays judged.
    if (mv && !mv.ok && (mv.ambient > 0 || mv.countMoves)) R.toEye = (R.toEye || []).concat(b.id);
    if (mv) R.check('U1', `${i + 1} ${b.id}: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)`, mv.ok ? true : (mv.ambient > 0 || mv.countMoves) ? null : false,
      `${mv.nA} elements at 300 ms, ${mv.nB} at 1.5 s; ${mv.changed} differ, ${mv.ambient} keep changing to 2.7 s (ambient), ${mv.settled} settled late, ${mv.big ?? 0} of them by 1 unit or more (under 1 unit: the ambient life's jitter)${mv.sample?.length ? `: ${mv.sample.join(' | ')}` : ''}${mv.why ? `; ${mv.why}` : ''}`, f);
    if (!light) R.check('U1', `${i + 1} ${b.id}: the words are the same at 300 ms and 2.7 s`, added.length === 0 && removed.length === 0, `added ${added.slice(0, 4).join('; ') || 'none'}; removed ${removed.slice(0, 4).join('; ') || 'none'}`, f);
    const wantDots = b.of > 1 ? b.of : 0;
    R.check('U1', `${i + 1} ${b.id}: the band's dots show block ${b.idx + 1} of ${b.of} (data-at ${b.at}, data-step ${b.k})`,
      mk.dots === wantDots && (wantDots === 0 || mk.on === b.idx) && mk.dataAt === String(b.at) && mk.dataStep === String(b.k),
      `dots ${mk.dots}, on ${mk.on + 1}; data-at ${mk.dataAt}, data-step ${mk.dataStep}, data-state ${mk.dataState}`);
    if (b.screenTitle) R.check('U1', `${i + 1} ${b.id}: the band's title is "${b.screenTitle}"`, norm(mk.title) === norm(b.screenTitle), `band title "${mk.title}"`);
    // U7 per block
    const j = judgeWords(wC);
    if (j) R.check('U7', `${i + 1} ${b.id}: no word under 18 px; every word inside the frame`, j.small.length === 0 && j.outside.length === 0 && j.rail.length === 0,
      `${j.n} words, smallest ${j.min}px; under 18: ${j.small.slice(0, 4).join('; ') || 'none'}; outside: ${j.outside.slice(0, 3).join('; ') || 'none'}; under the rail: ${j.rail.slice(0, 2).join('; ') || 'none'}`, f);
    if (sw.sw > sw.iw + 1) R.check('U7', `${i + 1} ${b.id}: no sideways scroll`, false, `scrollWidth ${sw.sw} at ${sw.iw}`, f);
    // ← on three screens: the block before, at rest, then → plays this one again.
    if (!light && BACK_AT.includes(b.id) && b.idx > 0) {
      const pb = BLOCKS[i - 1];
      await page.keyboard.press('ArrowLeft'); await sleep(400);
      const s = await snap(page);
      const sc2 = await scene(page);
      const e2 = sc2?.steps?.[pb.k]?.end;
      const okBack = s && s.at === pb.at && s.step === pb.k && s.state === 'held' && e2 !== undefined && Math.abs(s.t - e2) < 0.5;
      await sleep(300);
      const wB = wordsSet(await stageWords(page));
      const prevRec = R.blocks.find((x) => x.id === pb.id);
      const pw = prevRec ? prevRec.words.filter((x) => x.where !== 'foot').map((x) => x.t) : [];
      const miss = pw.filter((x) => !wB.includes(x)), extra = wB.filter((x) => !pw.includes(x));
      const fb = await shot(page, R, `back-${pb.id}`);
      R.check('U1', `${b.id}: ← shows the block before (${pb.id}) at rest, its end frame, the same words`, okBack && miss.length === 0 && extra.length === 0,
        `${JSON.stringify(s)} end ${e2}; words missing ${miss.slice(0, 3).join('; ') || 'none'}; extra ${extra.slice(0, 3).join('; ') || 'none'}`, fb);
      await page.keyboard.press('ArrowRight'); pressN++;
      const again = await waitHeld(page, b, 9000);
      if (!again) R.check('U1', `${b.id}: → after ← plays it again to its end`, false, JSON.stringify(await snap(page)));
      await sleep(500);
    }
  }
  // The closing page.
  await page.keyboard.press('ArrowRight'); pressN++;
  const sC = await waitFor(page, async () => { const s = await snap(page); return s && s.at >= 7 ? s : null; }, 9000, 100);
  await sleep(2500);
  const fC = await shot(page, R, 'closing');
  R.check('U1', `the press after the last block (${BLOCKS[BLOCKS.length - 1].id}) shows the closing page`, Boolean(sC), JSON.stringify(sC || await snap(page)), fC);
  const swC = await sideways(page);
  R.check('U7', 'the closing page: no sideways scroll', swC.sw <= swC.iw + 1, `scrollWidth ${swC.sw} at ${swC.iw}`, fC);
  const counts = SCREENS.map((s) => `${s.id} ${seen.get(s.id) || 0}/${s.blocks.length}${BRIEF_COUNTS[s.id] !== undefined && BRIEF_COUNTS[s.id] !== s.blocks.length ? ` (brief ${BRIEF_COUNTS[s.id]})` : ''}`);
  const allSeen = SCREENS.every((s) => (seen.get(s.id) || 0) === s.blocks.length);
  const briefOk = SCREENS.length === Object.keys(BRIEF_COUNTS).length && SCREENS.every((s) => BRIEF_COUNTS[s.id] === s.blocks.length);
  R.check('U1', `presses per screen: ${BLOCKS.length} blocks (${SCREENS.map((s) => s.blocks.length).join(', ')}), then the closing page; the brief's 43 (2, 7, 4, 6, 4, 4, 3, 6, 4, 3)`, allSeen && briefOk && BLOCKS.length === 43, `${counts.join('; ')}; ${pressN} key presses in all (the ← tests and mid-block presses included)`);
  R.check('U1', 'the walk, press by press (for the record)', null, seq.join(' || '));
  if (R.toEye) R.check('U1', 'the rest check left to the eye on these living screens (ambient life there; read their end frames)', null, R.toEye.join(', '));
  R.check('U1', "the deployed stage's block ids equal this worktree's loop.json (window.__scene.steps; a mismatch means the preview lags the files this walk reads)", !R.stale, R.stale ? R.stale.slice(0, 12).join('; ') : `all ${BLOCKS.length} the same`);
  if (R.refused.length) R.check('U7', 'calls refused on the walk (a POST means the page tried a paid or writing route)', null, [...new Set(R.refused)].join('; '));
  R.check('U7', 'page errors on the walk', R.errors.length === 0, R.errors.slice(0, 5).join(' || ') || 'none');
  const snd = await page.evaluate(() => window.__sound || []);
  R.check('U7', 'nothing makes a sound on the walk', snd.length === 0, snd.join('; ') || 'no audio started');
  if (!light) judgeText(R);
  await ctx.close();
  await browser.close();
}

// ------------------------------------------------------------------ U2, U3, U5 from the end frames' words
function judgeText(R) {
  const bs = R.blocks;
  const T = (rec) => rec.words.filter((x) => x.where !== 'foot').map((x) => x.t).join(' | ');
  const flat = (rec) => T(rec).replace(/ \| /g, ' ');
  const on = (screens) => bs.filter((r) => screens.includes(r.screen));
  // U2 everywhere.
  const hits = [];
  // Patterns with a lookbehind ("last 7 days") are read on the flat join only, so a wrapped "last | 7 days" is not a hit.
  for (const r of bs) for (const [k, rx] of GONE_ALL) { const t = T(r), f = flat(r); const flatOnly = rx.source.includes('(?<!'); const m = (!flatOnly && t.match(rx)) || f.match(rx); if (m) hits.push(`${k} on ${r.id}: "…${ctxOf(!flatOnly && t.match(rx) ? t : f, rx)}…"`); }
  R.check('U2', `none of the removed words on any block's end frame (${GONE_ALL.length} patterns)`, hits.length === 0, hits.slice(0, 10).join('; ') || 'none');
  const arrows = on(['signals']).filter((r) => /\S\s*→\s*\S/.test(T(r))).map((r) => `${r.id}: "…${ctxOf(T(r), /\S\s*→\s*\S/)}…"`);
  R.check('U2', 'no "→" between two values on the signals screen', arrows.length === 0, arrows.join('; ') || 'none');
  const bcc = on(['answers', 'crews']).filter((r) => /\bBCC\b/.test(T(r))).map((r) => `${r.id}: "…${ctxOf(T(r), /\bBCC\b/)}…"`);
  R.check('U2', 'no "BCC" on the answers and crews screens', bcc.length === 0, bcc.join('; ') || 'none');
  const s26 = /\b2\.6\s*s\b/;
  const bad26 = bs.filter((r) => s26.test(T(r)) && (r.screen !== 'economics' || r.id === 'econ-figure')).map((r) => r.id);
  const where26 = bs.filter((r) => s26.test(T(r))).map((r) => r.id);
  R.check('U2', '2.6 s only on the economics screen, from the Hears block', bad26.length === 0, `on ${where26.join(', ') || 'no block'}${bad26.length ? `; wrong: ${bad26.join(', ')}` : ''}`);
  const foot = bs.map((r) => [r.id, r.screen, r.marks?.foot || '']);
  const footBad = foot.filter(([, s, t]) => (FOOTER === 'history' ? (s === 'history') !== Boolean(t) : FOOTER === 'none' ? Boolean(t) : false)).map(([id, s, t]) => `${id} (${s}): ${t ? 'shows' : 'missing'}`);
  R.check('U2', `the footer line only on the history screen (loop.json footer "${FOOTER}")`, footBad.length === 0, footBad.join('; ') || `on ${foot.filter(([, , t]) => t).map(([id]) => id).join(', ') || 'none'}: "${(foot.find(([, , t]) => t) || [, , ''])[2].slice(0, 80)}"`);
  const ban = [];
  for (const r of bs) for (const [k, rx] of M6_BANNED) if (rx.test(T(r))) ban.push(`${k} on ${r.id}: "…${ctxOf(T(r), rx)}…"`);
  R.check('U5', `none of the banned words (gate M6: ${M6_BANNED.map((b) => b[0]).join(', ')})`, ban.length === 0, ban.slice(0, 8).join('; ') || 'none');
  // U3 one form.
  const U3S = ['tree', 'list', 'answers', 'crews', 'loop'];
  const lone = [];
  const figs = {};
  for (const r of on(U3S)) {
    const t = T(r);
    figs[r.id] = [...new Set(t.match(/\d+(?:[.,]\d+)*/g) || [])];
    for (const [k, rx] of LONE) if (rx.test(t)) lone.push(`"${k}" on ${r.id}: "…${ctxOf(t, rx)}…"`);
  }
  R.check('U3', 'no "0.20", "0.18", "0.5", "4.7" or "4.4" standing alone on the tree, list, answers, crews and loop end frames', lone.length === 0, lone.slice(0, 8).join('; ') || 'none');
  R.check('U3', 'every figure string on those end frames (for the eye and the number check)', null, Object.entries(figs).map(([id, f]) => `${id}: ${f.join(' ')}`).join(' || '));
  if (R5) {
    const last = (scr) => { const xs = on([scr]); return xs[xs.length - 1]; };
    const pri = (R5.rows || []).map((x) => x.priority);
    const rep = (R5.rows || []).map((x) => x.reports);
    const ansP = on(['answers']).filter((r) => r.idx >= 2);
    const missP = ansP.map((r) => [r.id, pri.filter((p) => !(figs[r.id] || []).includes(p))]).filter(([, m]) => m.length);
    R.check('U3', `the answers screen from its priority block shows round5's ten priorities at two decimals (${pri.join(', ')})`, ansP.length > 0 && missP.length === 0, missP.map(([id, m]) => `${id} missing ${m.join(', ')}`).join('; ') || `on ${ansP.map((r) => r.id).join(', ')}`);
    const ansR = on(['answers']);
    const missR = ansR.map((r) => [r.id, rep.filter((p) => !(figs[r.id] || []).includes(p))]).filter(([, m]) => m.length);
    R.check('U3', `the answers screen shows round5's reports expected at three decimals (${rep.join(', ')})`, ansR.length > 0 && missR.length === 0, missR.map(([id, m]) => `${id} missing ${m.join(', ')}`).join('; ') || 'all');
    const b = R5.bins || {};
    const treeEnd = last('tree'), listEnd = last('list');
    const need = [['tree', treeEnd, [b.after, b.before]], ['list', listEnd, [b.after, b.severity, b.open_after, b.p_after, b.p_before]]];
    for (const [scr, r, want] of need) {
      if (!r) { R.check('U3', `the ${scr} screen's end frame`, false, 'not reached'); continue; }
      const miss = want.filter((x) => x && !(figs[r.id] || []).includes(x));
      R.check('U3', `the ${scr} screen's end frame (${r.id}) writes ${want.filter(Boolean).join(', ')}`, miss.length === 0, miss.length ? `missing ${miss.join(', ')}; has ${(figs[r.id] || []).join(' ')}` : 'all');
    }
    const crewsEnd = last('crews');
    if (crewsEnd) { const miss = (R5.sorted || []).map((k) => R5.rows[k]?.priority).filter((p) => p && !(figs[crewsEnd.id] || []).includes(p)); R.check('U3', `the crews screen's end frame keeps each row's priority`, miss.length === 0, miss.length ? `missing ${miss.join(', ')}` : 'all'); }
    const loopModels = bs.find((r) => r.id === 'loop-models');
    if (loopModels) R.check('U3', 'the loop\'s Models card writes 0.203 (round5 bins.after)', (figs['loop-models'] || []).includes(b.after), (figs['loop-models'] || []).join(' '));
    // economics: the parts add up to the figure (when the measurement gave amounts).
    const cost = R5.cost;
    if (cost) {
      const amt = (s) => Number(String(s ?? '').replace(/[^\d.]/g, ''));
      const parts = (cost.parts || []).map((p) => p.rupees).filter(Boolean);
      const sum = Math.round(parts.reduce((x, y) => x + amt(y), 0) * 100) / 100;
      R.check('U3', 'round5 cost: the parts add up to the figure as written', parts.length === 0 || Math.abs(sum - amt(cost.figure)) < 0.005, `figure ${cost.figure}; parts ${parts.join(' + ') || 'none (fallback)'} = ${parts.length ? sum.toFixed(2) : '-'}; ok ${cost.ok}`);
      const econ = on(['economics']);
      const eLast = econ[econ.length - 1];
      if (eLast) { const t = flat(eLast); const want = [cost.figure, ...parts].filter(Boolean); const miss = want.filter((x) => !t.includes(x.replace(/^₹/, '')) ); R.check('U3', `the economics end frame (${eLast.id}) writes the figure and its parts`, miss.length === 0, miss.length ? `missing ${miss.join(', ')}` : want.join(', ')); }
    }
  } else R.check('U3', 'round5 loaded', false, R5_FROM);
  // U5 honest tags.
  const has = (screens, rx, label) => {
    const rs = on(screens); const hit = rs.find((r) => rx.test(flat(r)));
    R.check('U5', `${label} on the ${screens.join('/')} screen`, Boolean(hit), hit ? `${hit.id}: "${(flat(hit).match(rx) || [''])[0]}"` : `missing on ${rs.map((r) => r.id).join(', ') || 'no block'}`);
  };
  has(['signals'], /Sample report/, '"Sample report"');
  has(['signals'], /Sample photo/, '"Sample photo"');
  has(['history'], /\bSimulated\b|simulated/, '"Simulated"');
  has(['crews'], /Crews simulated/i, '"Crews simulated"');
  has(['list'], /Officials only/i, '"Officials only"');
  has(['answers'], /Officials only/i, '"Officials only"');
  has(['economics'], /Measured on \d+ test reports/i, '"Measured on N test reports"');
  has(['aim'], /Our aim/, '"Our aim"');
  has(['loop'], /Sample report/, '"Sample report(s)"');
}

// ------------------------------------------------------------------ "Do it for me"
async function doIt(browser, w, h, R) {
  const errs = [];
  const ctx = await contextOf(browser, { w, h, R });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errs.push(String(e.message || e).slice(0, 160)));
  await openCh6(page);
  const btn = page.locator('#ch-6 button', { hasText: 'Do it for me' }).first();
  const has = (await btn.count()) > 0;
  const t0 = Date.now();
  const trail = [];
  let end = null;
  if (has) {
    await btn.click();
    end = await waitFor(page, async () => {
      const s = await snap(page);
      const k = s ? (s.at >= 7 ? 'closing' : s.at === 0 ? 'arrival' : `${s.at}.${s.step + 1}`) : '?';
      if (trail[trail.length - 1] !== k) trail.push(k);
      return s && s.at >= 7 ? s : null;
    }, 360000, 200);
  }
  await sleep(3000);
  const f = await shot(page, R, 'doit-end');
  R.check('U1', '"Do it for me" reaches the closing page', has && Boolean(end), has ? `${end ? `after ${((Date.now() - t0 - 3000) / 1000).toFixed(0)} s` : 'never (360 s)'}; ${trail.length} stops: ${trail.join(' > ')}` : 'no "Do it for me" button in chapter 6', f);
  if (errs.length) R.check('U7', 'page errors during "Do it for me"', false, errs.slice(0, 4).join(' || '));
  await ctx.close();
}

// ------------------------------------------------------------------ the phone: one poster a screen
async function phoneRun(w, h, R) {
  R.refused = [];
  const browser = await browserOf('chromium');
  const ctx = await contextOf(browser, { w, h, R });
  const page = await pageOf(ctx, R);
  await openCh6(page);
  const t = await page.evaluate(() => {
    const posters = [...document.querySelectorAll('#ch-6 .lp-posters > li.lp-poster')].map((li) => {
      const s = li.querySelector('.lp-poster-art svg'); const r = s?.getBoundingClientRect();
      return { title: (li.querySelector('.lp-title')?.textContent || '').replace(/\s+/g, ' ').trim(), drawn: Boolean(r && r.width > 50 && r.height > 30 && s.querySelectorAll('*').length > 10) };
    });
    return { narrow: Boolean(document.querySelector('#ch-6 .lp-root.lp-narrow')), posters, all: document.querySelectorAll('#ch-6 .lp-poster').length, text: (document.getElementById('ch-6')?.innerText || '').replace(/\s+/g, ' ') };
  });
  const titles = SCREENS.map((s) => s.title);
  R.check('U1', `phone: one .lp-poster a screen (${SCREENS.length}), each drawn`, t.all === SCREENS.length && t.posters.length === SCREENS.length && t.posters.every((p) => p.drawn),
    `${t.all} .lp-poster in #ch-6; ${t.posters.map((p, i) => `${i + 1} "${p.title}" ${p.drawn ? 'drawn' : 'NOT DRAWN'}`).join('; ')}`);
  R.check('U1', 'phone: the posters\' titles are the screens\' titles, in order', titles.every((x, i) => norm(t.posters[i]?.title || '').endsWith(norm(x))), titles.map((x, i) => `${i + 1} want "${x}" got "${t.posters[i]?.title || ''}"`).join('; '));
  const sw = await sideways(page);
  R.check('U7', 'phone: no sideways scroll on chapter 6', sw.sw <= sw.iw + 1, `scrollWidth ${sw.sw} at ${sw.iw}`);
  const hits = GONE_ALL.filter(([, rx]) => rx.test(t.text)).map(([k, rx]) => `${k}: "…${ctxOf(t.text, rx)}…"`);
  R.check('U2', 'phone: none of the removed words in chapter 6\'s list', hits.length === 0, hits.join('; ') || 'none');
  const ban = M6_BANNED.filter(([, rx]) => rx.test(t.text)).map(([k, rx]) => `${k}: "…${ctxOf(t.text, rx)}…"`);
  R.check('U5', 'phone: none of the banned words in chapter 6', ban.length === 0, ban.join('; ') || 'none');
  for (let i = 0; i < 6; i++) {
    await page.evaluate((k) => { const c = document.getElementById('ch-6'); window.scrollTo(0, c.getBoundingClientRect().top + scrollY + k * 800); }, i);
    await sleep(400); await shot(page, R, `list-${i}`);
  }
  R.check('U7', 'phone: page errors on chapter 6', R.errors.length === 0, R.errors.slice(0, 4).join(' || ') || 'none');
  await browser.close();
}

// ------------------------------------------------------------------ U6 on fixtures: Reset, Shift+R, Shift+F, the stall line
async function u6Run(w, h, R) {
  R.refused = [];
  const browser = await browserOf('chromium');
  const RESET = STAGE.reset || 'Reset', TAGW = STAGE.recorded_tag || 'Recorded', STALL = STAGE.stall || 'Slow connection. Shift+F plays the recorded run.';
  const LINE = 'The bins at the BCC food court are overflowing.';
  const chapterNow = (page) => page.evaluate(() => { const y = innerHeight / 2; for (const el of document.querySelectorAll('section[id^="ch-"]')) { const r = el.getBoundingClientRect(); if (r.top <= y && r.bottom >= y) return Number(el.id.slice(3)); } return 0; });
  const citizens = (page) => page.evaluate(() => document.querySelectorAll('#ch-3 .bubble.citizen').length);
  const visibleExact = async (page, text) => { for (let n = 0; n < 4; n++) { try { return await visibleExact1(page, text); } catch { await sleep(1500); } } return false; };
  const visibleExact1 = (page, text) => page.evaluate((x) => [...document.querySelectorAll('body *')].some((e) => {
    if (e.children.length) return false;
    if ((e.textContent || '').replace(/\s+/g, ' ').trim() !== x) return false;
    const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (!e.checkVisibility || e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }));
  }), text);
  async function sendLine(page) {
    const inp = page.locator('#ch-3 input[aria-label="Your message"]').first();
    if (!(await inp.count())) return 'no chat input in #ch-3';
    await inp.scrollIntoViewIfNeeded().catch(() => {});
    await inp.click({ timeout: 5000 }).catch(() => {});
    await inp.fill(LINE).catch(() => {});
    await page.keyboard.press('Enter');
    const ok = await waitFor(page, async () => (await citizens(page)) > 0, 8000, 150);
    await sleep(3500);
    return ok ? null : 'no citizen bubble after sending';
  }
  async function toCh3(page, mock = true) {
    await page.goto(`${URL0}/?${mock ? 'mock=1&' : ''}chapter=3`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await sleep(5000);
    await page.evaluate(() => document.getElementById('ch-3')?.scrollIntoView({ block: 'start' }));
    await sleep(1200);
  }
  // Reset (the rail's button) and Shift+R.
  {
    const ctx = await contextOf(browser, { w, h, R });
    const page = await pageOf(ctx, R);
    await toCh3(page, true);
    const e1 = await sendLine(page);
    const n0 = await citizens(page);
    const url0 = page.url();
    await page.evaluate(() => { window.__guMark = 'kept'; });
    const btn = page.locator(`button:visible`, { hasText: new RegExp(`^\\s*${esc(RESET)}\\s*$`) }).first();
    const hasBtn = (await btn.count()) > 0;
    let n1 = n0, ms = null, on3 = (await chapterNow(page)) === 3, url1 = url0;
    if (hasBtn && !e1) {
      const t0 = Date.now();
      await btn.click();
      const done = await waitFor(page, async () => (await citizens(page)) === 0, 4000, 50);
      ms = done ? Date.now() - t0 : null;
      await sleep(800);
      n1 = await citizens(page); on3 = (await chapterNow(page)) === 3; url1 = page.url();
    }
    const kept = await page.evaluate(() => window.__guMark === 'kept').catch(() => false);
    const f = await shot(page, R, 'u6-reset');
    R.check('U6', `the rail's "${RESET}" button: the chat empties, the chapter stays (3), the page does not reload, under 2 s`, hasBtn && !e1 && n0 > 0 && n1 === 0 && on3 && url1 === url0 && kept && ms !== null && ms < 2000,
      `${hasBtn ? 'button found' : 'NO visible "Reset" button'}; ${e1 || `${n0} citizen bubble(s) before`}; after: ${n1}; chapter 3 at the window's middle ${on3}; url ${url1 === url0 ? 'same' : `${url0} -> ${url1}`}; page ${kept ? 'not reloaded (a window marker survived)' : 'RELOADED or marker lost'}; ${ms !== null ? `${ms} ms` : 'never emptied'}`, f);
    // Shift+R, with the focus out of the field.
    const e2 = await sendLine(page);
    const m0 = await citizens(page);
    await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
    const t1 = Date.now();
    await page.keyboard.press('Shift+R');
    const done2 = await waitFor(page, async () => (await citizens(page)) === 0, 4000, 50);
    const ms2 = done2 ? Date.now() - t1 : null;
    await sleep(800);
    const m1 = await citizens(page); const on3b = (await chapterNow(page)) === 3;
    const f2 = await shot(page, R, 'u6-shift-r');
    R.check('U6', 'Shift+R (outside a field): the chat empties, the chapter stays (3), under 2 s', !e2 && m0 > 0 && m1 === 0 && on3b && ms2 !== null && ms2 < 2000,
      `${e2 || `${m0} citizen bubble(s) before`}; after: ${m1}; chapter 3 at the window's middle ${on3b}; ${ms2 !== null ? `${ms2} ms` : 'never emptied'}`, f2);
    // Shift+R typed inside the field is ignored.
    const inp = page.locator('#ch-3 input[aria-label="Your message"]').first();
    if (await inp.count()) {
      await sendLine(page);
      const k0 = await citizens(page);
      await inp.click().catch(() => {});
      await page.keyboard.press('Shift+R'); await sleep(1200);
      const k1 = await citizens(page);
      R.check('U6', 'Shift+R typed in the chat field does not reset', k0 > 0 && k1 === k0, `${k0} -> ${k1} citizen bubble(s)`);
    }
    await ctx.close();
  }
  // Shift+F there and back.
  {
    const ctx = await contextOf(browser, { w, h, R });
    const page = await pageOf(ctx, R);
    await toCh3(page, true);
    const tag0 = await visibleExact(page, TAGW);
    const u0 = page.url();
    await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
    await Promise.all([page.waitForNavigation({ timeout: 12000 }).catch(() => {}), page.keyboard.press('Shift+F')]);
    await page.waitForLoadState('domcontentloaded').catch(() => {});
    await sleep(6000);
    const u1 = page.url(); const tag1 = await visibleExact(page, TAGW); const c1 = (await chapterNow(page).catch(() => 0)) === 3;
    const f1 = await shot(page, R, 'u6-shift-f-live');
    await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
    const focus2 = await page.evaluate(() => { window.__guKeys = []; window.addEventListener('keydown', (e) => window.__guKeys.push(`${e.code}${e.shiftKey ? '+shift' : ''}`), true); const a = document.activeElement; return a ? `${a.tagName}${a.getAttribute('aria-label') ? `[${a.getAttribute('aria-label')}]` : ''}` : 'none'; }).catch((e) => `eval failed: ${String(e).slice(0, 60)}`);
    await Promise.all([page.waitForNavigation({ timeout: 12000 }).catch(() => {}), page.keyboard.press('Shift+F')]);
    await page.waitForLoadState('domcontentloaded').catch(() => {});
    await sleep(6000);
    const keys2 = await page.evaluate(() => (window.__guKeys ? window.__guKeys.join(' ') : 'page reloaded (listener gone)')).catch(() => 'eval failed');
    const u2 = page.url(); const tag2 = await visibleExact(page, TAGW); const c2 = (await chapterNow(page).catch(() => 0)) === 3;
    const f2 = await shot(page, R, 'u6-shift-f-recorded');
    const has1 = (u) => new URL(u).searchParams.get('mock') === '1';
    R.check('U6', `Shift+F from the recorded run goes live (mock=1 leaves the URL, "${TAGW}" goes), on the same chapter`, has1(u0) && !has1(u1) && !tag1 && c1,
      `before: ${u0.replace(URL0, '')} tag ${tag0}; after: ${u1.replace(URL0, '')} tag ${tag1}; chapter 3 at the window's middle ${c1}`, f1);
    R.check('U6', `Shift+F again comes back (mock=1 in the URL, the "${TAGW}" tag shows), on the same chapter`, has1(u2) && tag2 && c2,
      `${u2.replace(URL0, '')}; tag ${tag2}; chapter 3 at the window's middle ${c2}; focus before the press: ${focus2}; keys the page saw after it: ${keys2}`, f2);
    R.check('U5', `"${TAGW}" shows in a recorded run (?mock=1)`, tag0 || tag2, `on load with mock=1: ${tag0}; after coming back: ${tag2}`);
    await ctx.close();
  }
  // The stall line: live, /api/turn held (never answered: nothing reaches the server).
  {
    const hold = { on: true, held: [], count: 0 };
    const ctx = await contextOf(browser, { w, h, R, hold });
    const page = await pageOf(ctx, R);
    await toCh3(page, false);
    const inp = page.locator('#ch-3 input[aria-label="Your message"]').first();
    let sent = false;
    if (await inp.count()) {
      await inp.scrollIntoViewIfNeeded().catch(() => {});
      await inp.click({ timeout: 5000 }).catch(() => {});
      await inp.fill(LINE).catch(() => {});
      await page.keyboard.press('Enter');
      sent = true;
    }
    const t0 = Date.now();
    await sleep(6000);
    const early = await page.evaluate((x) => (document.body.innerText || '').includes(x), STALL);
    const seenAt = await waitFor(page, async () => ((await page.evaluate((x) => (document.body.innerText || '').includes(x), STALL)) ? Date.now() - t0 : null), 10000, 250);
    const f = await shot(page, R, 'u6-stall');
    R.check('U6', `the stall line "${STALL}" shows when /api/turn is held 12 s (not before 6 s)`, sent && hold.count > 0 && !early && seenAt !== null && seenAt >= 11000,
      `${sent ? 'sent a text turn' : 'NO chat input'}; /api/turn requests held: ${hold.count}; at 6 s: ${early ? 'already shown' : 'not shown'}; shown at ${seenAt !== null ? `${(seenAt / 1000).toFixed(1)} s` : 'never (16 s)'}`, f);
    for (const r of hold.held) await r.abort().catch(() => {});
    await ctx.close();
  }
  if (R.refused.length) R.check('U7', 'calls refused during the live-path checks', null, [...new Set(R.refused)].join('; '));
  R.check('U7', 'page errors during the live-path checks', R.errors.length === 0, R.errors.slice(0, 5).join(' || ') || 'none');
  await browser.close();
}

// ------------------------------------------------------------------ WebKit parity
function parity(R, chromeRec) {
  if (!chromeRec) { R.check('U7', 'WebKit draws chapter 6 like Chromium at 1440x900', false, 'no Chromium 1440x900 record to compare with'); return; }
  const off = [], moved = [], far = [];
  for (const b of R.blocks) {
    const c = chromeRec.blocks.find((x) => x.id === b.id);
    if (!c) { off.push(`${b.id}: not in Chromium's record`); continue; }
    const W = b.words.filter((x) => x.where !== 'foot'), C = c.words.filter((x) => x.where !== 'foot');
    const tw = W.map((x) => x.t), tc = C.map((x) => x.t);
    const miss = tc.filter((x) => !tw.includes(x)), extra = tw.filter((x) => !tc.includes(x));
    if (miss.length || extra.length) off.push(`${b.id}: WebKit lacks ${miss.slice(0, 3).join('; ') || '-'}; WebKit adds ${extra.slice(0, 3).join('; ') || '-'}`);
    let worst = 0, of = '';
    const dist = (x, y) => Math.max(Math.abs((x.x + x.r) / 2 - (y.x + y.r) / 2), Math.abs((x.y + x.b) / 2 - (y.y + y.b) / 2));
    for (const x of W) { const ys = C.filter((z) => z.t === x.t); if (!ys.length) continue; const d = Math.min(...ys.map((y) => dist(x, y))); if (d > worst) { worst = d; of = x.t.slice(0, 30); } }
    if (worst > 40) far.push(`${b.id}: "${of}" ${Math.round(worst)} px`); else if (worst > 6) moved.push(`${b.id} ${Math.round(worst)} px ("${of}")`);
  }
  R.check('U7', `WebKit draws chapter 6 like Chromium at 1440x900: the same words on every block's end frame (${R.blocks.length} of ${chromeRec.blocks.length} blocks)`, off.length === 0 && R.blocks.length === chromeRec.blocks.length, off.slice(0, 8).join(' || ') || 'the same words on every end frame');
  R.check('U7', 'WebKit: no word more than 40 px from its place in Chromium', far.length === 0, far.slice(0, 8).join('; ') || 'none');
  if (moved.length) R.check('U7', 'WebKit: words 6 to 40 px from their place in Chromium (font metrics; for the eye)', null, moved.slice(0, 12).join('; '));
}


// ------------------------------------------------------------------ U6 live (--live-turns N, at most 6): the presenter's
// live check (one voice note, bench- room) and Reset in a fresh t-* room (two reports, Reset, the same two again).
async function liveRun(w, h, R) {
  R.refused = [];
  const browser = await browserOf('chromium');
  // The presenter's live check: one committed voice note through /api/turn in a fresh bench- room, four lights.
  if (LIVE.left >= 1) {
    const ctx = await contextOf(browser, { w, h, R, live: true });
    const page = await pageOf(ctx, R);
    const t0 = Date.now();
    await page.goto(`${URL0}/presenter`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await sleep(4000);
    const btn = page.locator('section.live-check button').first();
    const has = (await btn.count()) > 0;
    let txt = '';
    if (has) {
      await btn.click();
      await waitFor(page, async () => { const t = await page.evaluate(() => document.querySelector('section.live-check')?.innerText || ''); return !/Working/.test(t) ? t : null; }, 60000, 500);
      await sleep(1000);
      txt = (await page.evaluate(() => document.querySelector('section.live-check')?.innerText || '')).replace(/\s+/g, ' ').trim();
    }
    const f = await shot(page, R, 'live-presenter-check');
    const steps = ['Heard', 'Understood', 'Replied', 'Spoken'];
    const greens = (txt.match(/\bat \d+(?:\.\d+)?\s?s\b/g) || []).length;
    const okAll = has && steps.every((k) => new RegExp(`${k}`).test(txt)) && greens >= 4 && !/Not run|Did not run|No answer|Failed|timed out/i.test(txt);
    R.check('U6', 'live: the presenter\'s live check (one voice note, bench- room): heard, understood, replied, spoken, each ok', okAll, `${has ? txt.slice(0, 420) : 'no live-check button on /presenter'}; ${((Date.now() - t0) / 1000).toFixed(1)} s`, f);
    await ctx.close();
  }
  // Reset live in a fresh t-* room: two reports, Reset, the same two again.
  if (LIVE.left >= 4) {
    const room = `t-gateu${new Date().toISOString().slice(11, 19).replace(/:/g, '')}`;
    const ctx = await contextOf(browser, { w, h, R, live: true });
    const page = await pageOf(ctx, R);
    const LINES = [
      'The bins at the BCC food court are overflowing.',
      'The lane behind Rajwada is dark at night, unsafe for girls.',
    ];
    const count = (sel) => page.evaluate((x) => document.querySelectorAll(x).length, sel);
    const pins = () => page.evaluate(async (rm) => { try { const r = await fetch(`/api/map?room=${encodeURIComponent(rm)}`, { cache: 'no-store' }); const j = await r.json(); const ps = j.pins || j.data?.pins || []; return ps.map((p) => String(p.id ?? p.pin_id ?? '')); } catch (e) { return ['ERR ' + String(e).slice(0, 60)]; } }, room);
    await page.goto(`${URL0}/?chapter=3&room=${room}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await sleep(6000);
    await page.evaluate(() => document.getElementById('ch-3')?.scrollIntoView({ block: 'start' }));
    await sleep(1500);
    const inp = page.locator('#ch-3 input[aria-label="Your message"]').first();
    const round = async (tag) => {
      const out = [];
      for (const line of LINES) {
        const s0 = await count('#ch-3 .bubble.saathi');
        const t0 = Date.now();
        await inp.click({ timeout: 5000 }).catch(() => {});
        await inp.fill(line).catch(() => {});
        await page.keyboard.press('Enter');
        const got = await waitFor(page, async () => ((await count('#ch-3 .bubble.saathi')) > s0 ? true : null), 45000, 300);
        await sleep(2500);
        out.push(`${tag} "${line.slice(0, 24)}…": ${got ? `reply in ${((Date.now() - t0) / 1000).toFixed(1)} s` : 'NO REPLY (45 s)'}`);
      }
      return out;
    };
    const pins0 = await pins();
    const r1 = await round('first');
    const pins1 = await pins();
    const c1 = await count('#ch-3 .bubble.citizen');
    const btn = page.locator('button:visible', { hasText: new RegExp(`^\\s*${esc(STAGE.reset || 'Reset')}\\s*$`) }).first();
    const hasBtn = (await btn.count()) > 0;
    let ms = null;
    if (hasBtn) { const t0 = Date.now(); await btn.click(); const done = await waitFor(page, async () => ((await count('#ch-3 .bubble.citizen')) === 0 ? true : null), 5000, 50); ms = done ? Date.now() - t0 : null; }
    await sleep(2500);
    const pinsR = await pins();
    const onCh = await page.evaluate(() => { const y = innerHeight / 2; for (const el of document.querySelectorAll('section[id^="ch-"]')) { const r = el.getBoundingClientRect(); if (r.top <= y && r.bottom >= y) return Number(el.id.slice(3)); } return 0; });
    const r2 = LIVE.left >= 2 ? await round('again') : ['budget spent: the second round not sent'];
    const pins2 = await pins();
    const replies2 = r2.filter((x) => /reply in/.test(x)).length;
    const fresh = pins2.filter((id) => !pins1.includes(id));
    const f = await shot(page, R, 'live-reset-room');
    R.check('U6', `live Reset in a fresh room (${room}): two reports, Reset, the same two again: each a reply, two new pins, the chapter unchanged, the chat emptied under 2 s`,
      hasBtn && c1 >= 2 && ms !== null && ms < 2000 && onCh === 3 && replies2 === LINES.length && fresh.length >= LINES.length,
      `pins before ${pins0.length}; ${r1.join('; ')}; pins after round 1: ${pins1.length}; Reset ${hasBtn ? (ms !== null ? `emptied the chat in ${ms} ms` : 'did not empty the chat') : 'NO BUTTON'}; pins after Reset: ${pinsR.length}; chapter ${onCh}; ${r2.join('; ')}; pins after round 2: ${pins2.length} (${fresh.length} new ids)`, f);
    await ctx.close();
  }
  R.check('U6', `live turns used: ${LIVE.used} of the ${LIVE.used + LIVE.left} allowed`, null, LIVE.log.join('; ') || 'none');
  R.check('U7', 'page errors during the live checks', R.errors.length === 0, R.errors.slice(0, 5).join(' || ') || 'none');
  await browser.close();
}

// ------------------------------------------------------------------ --look: Chromium and WebKit at 1440x900 on two seams:
// the crews fold (b5s5, crews-room, from answers-sort at rest) and LIST's cross-fade (b4s6 tree-answer -> b4s7
// list-arrive). Frames at 300, 900 and 1,600 ms into the press and the end frame, the words of each end frame compared.
async function lookRun(R) {
  const DIR = resolve(arg('look-dir', join(OUT5, 'gate', 'rehearse')));
  mkdirSync(DIR, { recursive: true });
  const seams = [['b5s5-crews-fold', 5, 3, 'crews-room'], ['b4s6-b4s7-list-fade', 4, 5, 'list-arrive']];
  const got = {};
  for (const kind of ['chromium', 'webkit']) {
    const browser = await browserOf(kind);
    const ctx = await contextOf(browser, { w: 1440, h: 900, R });
    const page = await pageOf(ctx, R);
    await openCh6(page);
    for (const [name, at, step, nextId] of seams) {
      await page.evaluate(([a, k]) => window.__loop.go(a, k, false), [at, step]);
      await sleep(1500);
      const s0 = await snap(page);
      await page.screenshot({ path: join(DIR, `${kind}-${name}-0-before.jpg`), type: 'jpeg', quality: 70 });
      const t0 = Date.now();
      await page.keyboard.press('ArrowRight');
      for (const ms of [300, 900, 1600]) { const wait = ms - (Date.now() - t0); if (wait > 0) await sleep(wait); await page.screenshot({ path: join(DIR, `${kind}-${name}-${ms}ms.jpg`), type: 'jpeg', quality: 70 }); }
      const held = await waitFor(page, async () => { const s = await snap(page); return s && s.state === 'held' ? s : null; }, 15000, 50);
      const wall = Date.now() - t0;
      await sleep(600);
      const st = await stageWords(page);
      const sc = await scene(page);
      await page.screenshot({ path: join(DIR, `${kind}-${name}-end.jpg`), type: 'jpeg', quality: 70 });
      const id = sc?.steps?.[held?.step ?? -1]?.id;
      got[`${kind}:${name}`] = { from: s0, held, id, wall, words: wordsSet(st), j: judgeWords(st) };
      R.check('U7', `${kind} ${name}: the press plays ${nextId} to its end frame`, Boolean(held) && id === nextId, `from ${JSON.stringify(s0)}; held ${JSON.stringify(held)} (${id}); ${wall} ms from the press to held; frames in ${DIR}`);
      const j = got[`${kind}:${name}`].j;
      if (j) R.check('U7', `${kind} ${name}: its end frame's words 18 px or more, inside the frame`, j.small.length === 0 && j.outside.length === 0, `${j.n} words, smallest ${j.min}px; under 18: ${j.small.slice(0, 3).join('; ') || 'none'}; outside: ${j.outside.slice(0, 3).join('; ') || 'none'}`);
    }
    await browser.close();
  }
  for (const [name] of seams) {
    const c = got[`chromium:${name}`], wk = got[`webkit:${name}`];
    if (!c || !wk) continue;
    const miss = c.words.filter((x) => !wk.words.includes(x)), extra = wk.words.filter((x) => !c.words.includes(x));
    R.check('U7', `${name}: WebKit's end frame has Chromium's words`, miss.length === 0 && extra.length === 0, `WebKit lacks ${miss.slice(0, 4).join('; ') || 'none'}; adds ${extra.slice(0, 4).join('; ') || 'none'}; wall to held: Chromium ${c.wall} ms, WebKit ${wk.wall} ms`);
  }
}

// ------------------------------------------------------------------ the markdown over every record in OUT
function writeMd() {
  const recs = readdirSync(OUT).filter((f) => /^polish-gateU-.*\.json$/.test(f)).map((f) => { try { return JSON.parse(readFileSync(join(OUT, f), 'utf8')); } catch { return null; } }).filter(Boolean);
  const order = ['1920x1080', '1440x900', '1280x720', '390x844', 'webkit-1440x900', 'u6', 'live', 'look'];
  recs.sort((a, b) => (order.indexOf(a.name) + 99) % 99 - (order.indexOf(b.name) + 99) % 99);
  const lines = ['U1', 'U2', 'U3', 'U5', 'U6', 'U7'];
  const cell = (r, l) => { const cs = r.checks.filter((c) => c.line === l && c.status !== 'info'); if (!cs.length) return 'n/a'; const f = cs.filter((c) => c.status === 'FAIL').length; return f ? `**FAIL** (${f} of ${cs.length})` : `pass (${cs.length})`; };
  const md = [
    '# Gate U (B18, the final polish): the walk', '',
    `- Made by \`docs/verify/polish-gateU.mjs\` (raw: ${recs.map((r) => `polish-gateU-${r.name}.json`).join(', ')}).`,
    `- URL: ${[...new Set(recs.map((r) => r.url))].join(', ')}; run ${[...new Set(recs.map((r) => (r.started || '').slice(0, 16)))].join(', ')} UTC.`,
    `- Blocks from loop.json: ${BLOCKS.length} (${SCREENS.map((s) => `${s.id} ${s.blocks.length}`).join(', ')}), then the closing page. round5 read from ${R5_FROM}.`, '',
    `| Line | ${recs.map((r) => r.name).join(' | ')} |`, `| --- | ${recs.map(() => '---').join(' | ')} |`,
    ...lines.map((l) => `| ${l} | ${recs.map((r) => cell(r, l)).join(' | ')} |`), '',
    'Not read by this walk (left to the eye or to other tools): U2\'s drawings (a highlighted signal name, a highlight on the answers screen before the sort, the strip as a drawing) by eye on every end frame at 1920x1080; U4 (`check.mjs`, `figs.py --check`, `rows_read.mjs`); U6\'s live turn, Reset live in the `demo` room and `/api/health` (the lead); U7\'s smoke, reduced motion, the frame budget and `git diff`; U8 (the reads). The SVG rest check leaves out elements that keep changing from 1.5 to 2.7 s (the ambient life) and late moves under 1 scene unit; a slow ambient change could hide there. On a screen with ambient life (the summit, the crews street) a block that does not pass cleanly is info, not a fail: its ids are listed under "left to the eye" in each size\'s record; judge those end frames by eye.', '',
  ];
  for (const r of recs) {
    const fails = r.checks.filter((c) => c.status === 'FAIL');
    md.push(`## ${r.name}: ${fails.length} FAIL of ${r.checks.filter((c) => c.status !== 'info').length} checks`, '');
    for (const c of fails.slice(0, 40)) md.push(`- **FAIL [${c.line}] ${c.id}**: ${String(c.detail).slice(0, 400)}`);
    if (fails.length > 40) md.push(`- … ${fails.length - 40} more FAIL lines in polish-gateU-${r.name}.json`);
    for (const c of r.checks.filter((x) => x.status === 'info').slice(0, 6)) md.push(`- info [${c.line}] ${c.id}: ${String(c.detail).slice(0, 500)}`);
    md.push('');
  }
  writeFileSync(join(OUT, 'polish-gateU.md'), md.join('\n'));
  console.log('wrote', join(OUT, 'polish-gateU.md'));
}

// ------------------------------------------------------------------ main
console.log(`gate U on ${URL0} (${TOK ? 'OIDC token present, sent to that host only' : 'no OIDC token'}); sizes ${SIZES.join(', ')}${flag('webkit') ? ' + WebKit 1440x900' : ''}; ${BLOCKS.length} blocks; round5 ${R5_FROM}`);
if (flag('md-only')) { writeMd(); process.exit(0); }
if (arg('parity')) {
  // --parity WEBKIT.json,CHROMIUM.json: WebKit's walk against Chromium's 1440x900 record, offline; rewrites WEBKIT.json.
  const [wf, cf] = arg('parity').split(',');
  const wkj = JSON.parse(readFileSync(wf, 'utf8')); const cj = JSON.parse(readFileSync(cf, 'utf8'));
  const R = newRun(wkj.name, wkj.size); Object.assign(R, { ...wkj, checks: wkj.checks.filter((c) => !/WebKit: |WebKit draws chapter 6/.test(c.id)) });
  R.check = newRun(wkj.name, wkj.size).check.bind(null); { const cs = R.checks; R.check = (line, id, pass, detail) => { const status = pass === null ? 'info' : pass ? 'pass' : 'FAIL'; cs.push({ line, id, status, detail }); console.log(`[parity] ${status} [${line}] ${id}: ${String(detail).slice(0, 400)}`); }; }
  parity(R, cj);
  const out = { ...R }; delete out.check; delete out.note; delete out.save; writeFileSync(wf, JSON.stringify(out, null, 1)); console.log('wrote', wf);
  process.exit(0);
}
if (flag('look')) { const R = newRun('look', '1440x900'); await lookRun(R).catch((e) => R.check('U7', 'the look finished', false, String(e.stack || e).slice(0, 300))); R.save(); process.exit(0); }
if (flag('only-u6')) { const R = newRun('u6', '1440x900'); await u6Run(1440, 900, R).catch((e) => R.check('U6', 'the live-path checks finished', false, String(e.stack || e).slice(0, 300))); R.save(); writeMd(); process.exit(0); }
const desk = SIZES.filter((s) => Number(s.split('x')[0]) >= 700);
const first = desk.includes('1440x900') ? '1440x900' : desk[0];
const jobs = [];
const chromeRuns = new Map();
for (const s of SIZES) {
  const [w, h] = s.split('x').map(Number);
  const R = newRun(s, s);
  if (w < 700) jobs.push(() => phoneRun(w, h, R).catch((e) => R.check('U7', 'the phone run finished', false, String(e.stack || e).slice(0, 300))).finally(() => R.save()));
  else {
    R.doit = s === first && !flag('skip-doit');
    chromeRuns.set(s, R);
    jobs.push(() => walk('chromium', w, h, R).catch((e) => R.check('U7', 'the walk finished', false, String(e.stack || e).slice(0, 300))).finally(() => R.save()));
    // "Do it for me" in its own browser beside the walk (it takes about 3 minutes); the record is saved again at the end.
    if (R.doit) jobs.push(async () => { const b = await browserOf('chromium'); try { await doIt(b, w, h, R); } catch (e) { R.check('U1', '"Do it for me" finished', false, String(e).slice(0, 200)); } await b.close(); });
  }
}
if (!flag('skip-u6') && first) {
  const [w, h] = first.split('x').map(Number);
  const R = newRun('u6', first);
  jobs.push(() => u6Run(w, h, R).catch((e) => R.check('U6', 'the live-path checks finished', false, String(e.stack || e).slice(0, 300))).finally(() => R.save()));
}
if (LIVE.left > 0) {
  const R = newRun('live', first || '1440x900');
  jobs.push(() => liveRun(1440, 900, R).catch((e) => R.check('U6', 'the live checks finished', false, String(e.stack || e).slice(0, 300))).finally(() => R.save()));
}
let wk = null;
if (flag('webkit')) {
  wk = newRun('webkit-1440x900', '1440x900');
  jobs.push(() => walk('webkit', 1440, 900, wk, { light: true }).catch((e) => wk.check('U7', 'the WebKit walk finished', false, String(e.stack || e).slice(0, 300))));
}
const T0 = Date.now();
if (flag('serial')) { for (const j of jobs) await j(); } else await Promise.all(jobs.map((j) => j()));
for (const R of chromeRuns.values()) { R.wall_s = Math.round((Date.now() - T0) / 1000); R.save(); }
if (wk) {
  let c = chromeRuns.get('1440x900');
  if (!c || !c.blocks.length) { try { c = JSON.parse(readFileSync(join(OUT, 'polish-gateU-1440x900.json'), 'utf8')); } catch { c = null; } }
  parity(wk, c);
  wk.save();
}
writeMd();
process.exit(0);
