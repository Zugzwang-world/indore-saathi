// Gate Q walk helpers for the loop's round 4 (B16, loop4; copied from B15's loop3-lib.mjs). Report-only: reads pages,
// presses keys, takes pictures. Target: any URL via --base (the frozen build's fixed URL through a bypass, or a local
// `vite preview`). Every non-GET /api call is refused (no paid call, no voice, no Anthropic call).
//
// Calls made here (GATE helper, 11 Dec 2026, unattended; one line each):
// - WT is the repo the script sits in (two folders up), not a hard-coded worktree, so the lead's worktree and a helper's
//   both run it as it is. loop.json, loop.figs.json and data.ts are read from WT: the frozen build is cut from it.
// - --out DIR puts the JSON, the .md and the pictures under DIR (default WT/docs/verify, pictures in img/loop4), so a dry
//   run can write outside the repo.
// - round4 (press 6's eight rows, the cost) is read from data.ts itself (its own merge of loop.figs.json's `round4` over
//   the lead's stubs), loaded with Node's type stripping, so the walk reads what the screens read. If that fails, from
//   loop.figs.json's `round4` alone; the source is logged.
// - Round 3's beat 4 labels (the 17 models table's words) are read from the tag loop3, then main, then loop.json itself.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import * as nodeModule from 'node:module';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

export const WT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
export const flag = (k) => process.argv.includes(`--${k}`);
export const BASE = arg('base', 'http://localhost:5620').replace(/\/+$/, '');
export const [W, H] = arg('size', '1440x900').split('x').map(Number);
export const phone = W < 700;
export const TAG = arg('tag', 'x');
/** Where the JSON and the .md go; pictures in OUT/img/loop4. */
export const OUT = resolve(arg('out', join(WT, 'docs', 'verify')));
export const IMG_REL = 'img/loop4';
export const IMG = join(OUT, IMG_REL);
mkdirSync(IMG, { recursive: true });
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** loop.json and loop.figs.json as the worktree has them (the frozen build is cut from it). */
export const LOOP = JSON.parse(readFileSync(join(WT, 'web/content/story/loop.json'), 'utf8'));
export const FIGS = JSON.parse(readFileSync(join(WT, 'web/content/story/loop.figs.json'), 'utf8'));
export const NUMBERS = (() => { try { return JSON.parse(readFileSync(join(WT, 'web/content/numbers.json'), 'utf8')); } catch { return {}; } })();

/** data.ts's `round4` as the screens read it (loop.figs.json's round4 over the lead's stubs), and where it came from. */
export async function loadRound4() {
  const figsR4 = FIGS.round4 ?? null;
  try {
    let src = readFileSync(join(WT, 'web/src/components/story/loop/data.ts'), 'utf8');
    src = src.replace(/^import\s+FIGS\s+from\s+['"][^'"]*loop\.figs\.json['"];?\s*$/m, `const FIGS = ${JSON.stringify(FIGS)};`);
    src = src.replace(/^import\s+type\s+.*$/mg, '');
    if (/^import\s/m.test(src)) throw new Error('data.ts has a runtime import the walk cannot load');
    const emit = process.emitWarning;
    process.emitWarning = (w, ...a) => (String(w).includes('stripTypeScriptTypes') || String(a[0]).includes('Experimental') ? undefined : emit.call(process, w, ...a));
    const js = nodeModule.stripTypeScriptTypes(src, { mode: 'strip' });
    const m = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
    process.emitWarning = emit;
    const r4 = m.round4;
    const from = figsR4?.bins ? 'loop.figs.json round4 (through data.ts)' : r4?.bins?.stub ? "data.ts's stubs (loop.figs.json has no round4.bins yet)" : 'data.ts';
    return { r4, from };
  } catch (e) {
    if (figsR4?.bins) return { r4: figsR4, from: `loop.figs.json round4 (data.ts not loadable: ${String(e.message || e).slice(0, 80)})` };
    return { r4: null, from: `none: no round4 in loop.figs.json and data.ts not loadable (${String(e.message || e).slice(0, 120)})` };
  }
}

/** Round 3's loop.json (the tag loop3, else main), for the words round 4 removes. */
export function round3Loop() {
  for (const ref of ['refs/tags/loop3', 'main']) {
    try { return { ref, json: JSON.parse(execFileSync('git', ['-C', WT, 'show', `${ref}:web/content/story/loop.json`], { encoding: 'utf8', maxBuffer: 1 << 24, stdio: ['ignore', 'pipe', 'ignore'] })) }; } catch { /* next */ }
  }
  return { ref: 'loop.json (this tree)', json: LOOP };
}

export const res = { base: BASE, size: `${W}x${H}`, tag: TAG, started: new Date().toISOString(), checks: [], notes: [], errors: [], shots: [] };
/** pass: true, false, or null (info only). `shot`: the evidence picture's path, relative to OUT. */
export const check = (line, id, pass, detail, shotRel) => {
  const status = pass === null ? 'info' : pass ? 'pass' : 'FAIL';
  res.checks.push({ line, id, status, detail, ...(shotRel ? { shot: shotRel } : {}) });
  console.log(`${status.padEnd(4)} [${line}] ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`.slice(0, 900));
};
export const note = (s) => { res.notes.push(s); console.log('NOTE', String(s).slice(0, 900)); };
export const save = (name) => {
  res.finished = new Date().toISOString();
  const f = join(OUT, `${name}.json`);
  writeFileSync(f, JSON.stringify(res, null, 1));
  console.log('wrote', f);
  return f;
};

/** Init script: count every sound, and the animation-frame gaps. */
function initScript() {
  window.__sound = [];
  const P = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) { const src = String(this.currentSrc || this.src); window.__sound.push(src.startsWith('data:audio/wav;base64,UklGRnQAAABX') ? 'SILENT-UNLOCK (the chat\'s silent 116-byte clip, played inside a tap)' : `media.play ${src.slice(-60)}`); return P.apply(this, a); };
  for (const k of ['AudioContext', 'webkitAudioContext']) {
    const A = window[k];
    if (A) window[k] = function (...a) { window.__sound.push(`${k} created`); return new A(...a); };
  }
  if (window.speechSynthesis) { const s = window.speechSynthesis.speak.bind(window.speechSynthesis); window.speechSynthesis.speak = (u) => { window.__sound.push('speechSynthesis.speak'); return s(u); }; }
  window.__fr = { last: 0, gaps: [], on: false };
  const loop = (t) => { if (window.__fr.on && window.__fr.last) window.__fr.gaps.push(t - window.__fr.last); window.__fr.last = t; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

/** A context at (w, h), reduced motion or not, with the sound counter, and every non-GET /api call refused (no paid call). */
export async function newContext(browser, { w = W, h = H, reduced = false } = {}) {
  const isPhone = w < 700;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: isPhone, hasTouch: isPhone, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(initScript);
  await ctx.route((u) => u.pathname.startsWith('/api/'), (r) => {
    const q = r.request();
    if (q.method() !== 'GET') return r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"verify: no paid calls"}' });
    return r.continue();
  });
  return ctx;
}
/** A page whose errors land in `into` (default res.errors). */
export async function newPage(ctx, into = res.errors) {
  const page = await ctx.newPage();
  page.on('pageerror', (e) => into.push(`pageerror: ${String(e.message || e).slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error') into.push(`console: ${m.text().slice(0, 200)}`); });
  page.on('response', (r) => { if (r.status() >= 400) into.push(`HTTP ${r.status()} ${r.url().replace(BASE, '').slice(0, 120)}`); });
  return page;
}
export async function open(opts = {}) {
  const browser = await launch(opts.launch || { args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await newContext(browser, { reduced: Boolean(opts.reduced) });
  const page = await newPage(ctx);
  return { browser, ctx, page };
}

export const snap = (page) => page.evaluate(() => window.__loop?.snap?.() ?? null);
/** The beat on screen's steps (window.__scene): [{ id, end, large }], its length and the step's rate (loop.json × pace). */
export const scene = (page) => page.evaluate(() => { const s = window.__scene; return s ? { beat: s.beat, step: s.step, steps: (s.steps || []).map((x) => ({ id: x.id, end: x.end, large: Boolean(x.ring && x.ring.large) })), duration: s.duration, rate: s.rate } : null; });
export const shot = async (page, name, opts = {}) => {
  const rel = `${IMG_REL}/${name}.jpg`;
  try { await page.screenshot({ path: join(OUT, rel), type: 'jpeg', quality: 62, ...opts }); res.shots.push(rel); } catch (e) { console.log('shot failed', name, String(e).slice(0, 80)); }
  return rel;
};
export async function waitFor(page, pred, ms = 20000, every = 100) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { const v = await pred(); if (v) return v; await sleep(every); }
  return null;
}
/** Until the stage holds (or the closing page shows): the snap then. */
export const waitHeldAny = (page, ms = 30000) => waitFor(page, async () => { const s = await snap(page); return s && (s.state === 'held' || s.at >= 7) ? s : null; }, ms, 80);

/** Chapter n on screen: the section's top within 24 px of the window's top. */
export const onChapter = (page, n) => page.evaluate((k) => { const el = document.getElementById(`ch-${k}`); return el ? Math.abs(el.getBoundingClientRect().top) < 24 : false; }, n);
export const sideways = (page) => page.evaluate(() => ({ sw: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), iw: innerWidth }));

/**
 * Every visible word in chapter 6's stage, measured as scripts/loop/capture.mjs `words` does (its MEASURE): SVG text by
 * its font-size times the screen CTM's vertical scale, HTML text by its computed font-size times any transform's scale;
 * skips what is not drawn (display none, visibility hidden, opacity under 0.02 through its ancestors, an SVG text with no
 * fill), defs and the like. Unlike capture it keeps words off screen (flagged `off`), so "inside the frame" can be read,
 * and it says where each word sits: the band, the scene, the foot, the arrival, the closing page.
 * Each item: { text, px, svg, op, x, y, r, b, where, clip: the box that clips it (scene box) or null, rail: overlaps the rail }.
 */
export const stageWords = (page) => page.evaluate(() => {
  const root = document.querySelector('#ch-6 .lp-root');
  if (!root) return null;
  const vw = innerWidth, vh = innerHeight;
  const SKIP = 'defs, clipPath, mask, symbol, marker, pattern, title, desc, style, script, noscript, .sr-only';
  const rail = document.querySelector('nav.s-rail, .s-rail')?.getBoundingClientRect();
  const sb = root.querySelector('.lp-scenebox')?.getBoundingClientRect();
  const out = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = (n.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const el = n.parentElement;
    if (!el || el.closest(SKIP)) continue;
    if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true })) continue;
    let op = 1;
    for (let e = el; e && e !== document.body; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
    if (op < 0.02) continue;
    const cs = getComputedStyle(el);
    const svg = el instanceof SVGElement;
    if (svg && (cs.fill === 'none' || Number(cs.fillOpacity) === 0)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const r = svg ? el.getBoundingClientRect() : range.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const fs = parseFloat(cs.fontSize);
    let px;
    if (svg) { const m = el.getScreenCTM?.(); px = m ? fs * Math.hypot(m.c, m.d) : fs; }
    else { const k = el.offsetHeight > 0 ? el.getBoundingClientRect().height / el.offsetHeight : 1; px = fs * (Number.isFinite(k) && k > 0 ? k : 1); }
    const where = el.closest('.lp-foot') ? 'foot' : el.closest('.lp-band') ? 'band' : el.closest('.lp-scenebox') ? 'scene' : el.closest('.lp-head') ? 'head'
      : el.closest('.lp-arrivalbox') ? 'arrival' : el.closest('.lp-futurebox') ? 'closing' : el.closest('.lp-ring') ? 'ring' : 'other';
    const inScene = where === 'scene' && sb;
    const off = r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh;
    const overRail = Boolean(rail && rail.width > 0 && where === 'scene' && r.left < rail.right - 2 && r.right > rail.left + 2 && r.top < rail.bottom && r.bottom > rail.top);
    out.push({ text: text.slice(0, 240), px: Math.round(px * 10) / 10, svg, op: Math.round(op * 100) / 100, x: Math.round(r.left), y: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), where, off,
      clip: inScene ? { x: Math.round(sb.left), y: Math.round(sb.top), r: Math.round(sb.right), b: Math.round(sb.bottom) } : null, rail: overRail });
  }
  return { vw, vh, items: out };
});

/** Summarise stageWords: words under `floor` px, words outside the window (or the scene box that clips them), words under the rail. */
export function judgeWords(st, floor = 18) {
  if (!st) return null;
  const tol = 2;
  const small = st.items.filter((i) => i.px > 0 && i.px < floor - 0.05).map((i) => `${i.px}px "${i.text.slice(0, 40)}" (${i.where})`);
  const outside = st.items.filter((i) => {
    if (i.off || i.x < -tol || i.y < -tol || i.r > st.vw + tol || i.b > st.vh + tol) return true;
    if (i.clip && (i.x < i.clip.x - tol || i.r > i.clip.r + tol || i.y < i.clip.y - tol || i.b > i.clip.b + tol)) return true;
    return false;
  }).map((i) => `"${i.text.slice(0, 40)}" at ${i.x},${i.y}-${i.r},${i.b}${i.off ? ' (off screen)' : ''}`);
  const rail = st.items.filter((i) => i.rail).map((i) => `"${i.text.slice(0, 40)}" at ${i.x},${i.y}`);
  const sizes = st.items.map((i) => i.px).filter((s) => s > 0);
  return { n: st.items.length, min: sizes.length ? Math.min(...sizes) : null, small, outside, rail };
}

/** Every loop drawn on screen now: each Ring's svg (aria-label "The loop") that is visible, with its box and its holder. */
export const loopsOnScreen = (page) => page.evaluate(() => {
  const vw = innerWidth, vh = innerHeight;
  const out = [];
  for (const s of document.querySelectorAll('svg[aria-label="The loop"]')) {
    if (s.checkVisibility && !s.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true })) continue;
    let op = 1;
    for (let e = s; e && e !== document.body; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
    if (op < 0.05) continue;
    const r = s.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) continue;
    const holder = s.closest('.lp-ring') ? (s.closest('.lp-ring').classList.contains('small') ? 'floating (small)' : 'floating') : s.closest('.lp-arrivalbox') ? 'arrival' : s.closest('.lp-futurebox') ? 'closing' : s.closest('.lp-poster') ? 'poster' : 'other';
    out.push({ holder, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), op: Math.round(op * 100) / 100 });
  }
  return out;
});

/** Chapter 6's whole DOM text (visible or not) and its aria-labels, for words that must appear nowhere. */
export const ch6Dom = (page) => page.evaluate(() => {
  const c = document.getElementById('ch-6');
  if (!c) return { text: '', labels: '' };
  const labels = [...c.querySelectorAll('[aria-label], [title], [alt]')].map((e) => [e.getAttribute('aria-label'), e.getAttribute('title'), e.getAttribute('alt')].filter(Boolean).join(' ')).join(' | ');
  return { text: (c.textContent || '').replace(/\s+/g, ' '), labels };
});

/**
 * Drawings Q2 names, found by shape for the eye (never judged: drawings are judged by eye on every end frame): a ten-part
 * bar (a group whose children are exactly ten rects of one size on one line, round 3's TenBar), and a run of six or more
 * equal circles in one group (a count drawn as orbs or beads, R63).
 */
export const drawingsFound = (page) => page.evaluate(() => {
  const box = document.querySelector('#ch-6 .lp-scenebox');
  if (!box) return { ten: 0, beads: 0, where: [] };
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; let op = 1; for (let n = e; n && n !== document.body; n = n.parentElement) op *= Number(getComputedStyle(n).opacity); return op >= 0.05; };
  let ten = 0, beads = 0;
  const where = [];
  for (const g of box.querySelectorAll('g')) {
    const kids = [...g.children];
    if (kids.length === 10 && kids.every((k) => k.tagName.toLowerCase() === 'rect')) {
      const w = kids.map((k) => k.getAttribute('width')), y = kids.map((k) => k.getAttribute('y'));
      if (new Set(w).size === 1 && new Set(y).size === 1 && vis(g)) { ten++; const r = g.getBoundingClientRect(); where.push(`ten-part bar at ${Math.round(r.left)},${Math.round(r.top)}`); }
    }
    const circ = kids.filter((k) => k.tagName.toLowerCase() === 'circle');
    if (circ.length >= 6) {
      const rs = circ.map((k) => k.getAttribute('r'));
      const top = [...rs.reduce((m, r) => m.set(r, (m.get(r) || 0) + 1), new Map()).values()].sort((a, b) => b - a)[0];
      if (top >= 6 && vis(g)) { beads++; const r = g.getBoundingClientRect(); where.push(`${top} equal circles at ${Math.round(r.left)},${Math.round(r.top)}`); }
    }
  }
  return { ten, beads, where: where.slice(0, 6) };
});

/** `git diff` names from WT: the branch's own changes since it left main (three dots), and the tree against main (two). */
export function diffNames() {
  const run = (args) => { try { return execFileSync('git', ['-C', WT, ...args], { encoding: 'utf8', maxBuffer: 1 << 24, stdio: ['ignore', 'pipe', 'pipe'] }).split('\n').filter(Boolean); } catch (e) { return { error: String(e.stderr || e.message || e).slice(0, 200) }; } };
  return { branch: run(['diff', '--name-only', 'main...HEAD']), tree: run(['diff', '--name-only', 'main']), head: (() => { try { return execFileSync('git', ['-C', WT, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { return '?'; } })() };
}
