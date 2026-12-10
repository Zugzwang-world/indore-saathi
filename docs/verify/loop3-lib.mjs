// Gate N walk helpers for the loop's round 3 (B15, loop3; copied from B14's loop2-lib.mjs). Report-only: reads pages, presses keys, takes pictures.
// Adapted from loop-rc-lib.mjs (round 1's gate L). Target: a protected preview reached through
// docs/verify/loop-rc-oidc-proxy.mjs (http://localhost:5831) or any URL via --base (a local `vite preview` too).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

export const WT = '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop3';
export const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
export const flag = (k) => process.argv.includes(`--${k}`);
export const BASE = arg('base', 'http://localhost:5831').replace(/\/+$/, '');
export const [W, H] = arg('size', '1440x900').split('x').map(Number);
export const phone = W < 700;
export const TAG = arg('tag', 'x');
export const IMG_REL = 'docs/verify/img/loop3';
export const IMG = join(WT, IMG_REL);
mkdirSync(IMG, { recursive: true });
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** loop.json and loop.figs.json as the worktree has them (the frozen build is cut from it). */
export const LOOP = JSON.parse(readFileSync(join(WT, 'web/content/story/loop.json'), 'utf8'));
export const FIGS = JSON.parse(readFileSync(join(WT, 'web/content/story/loop.figs.json'), 'utf8'));

export const res = { base: BASE, size: `${W}x${H}`, tag: TAG, started: new Date().toISOString(), checks: [], notes: [], errors: [], shots: [] };
/** pass: true, false, or null (info only). `shot`: the evidence picture's repo path. */
export const check = (line, id, pass, detail, shotRel) => {
  const status = pass === null ? 'info' : pass ? 'pass' : 'FAIL';
  res.checks.push({ line, id, status, detail, ...(shotRel ? { shot: shotRel } : {}) });
  console.log(`${status.padEnd(4)} [${line}] ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`.slice(0, 900));
};
export const note = (s) => { res.notes.push(s); console.log('NOTE', String(s).slice(0, 900)); };
export const save = (name) => {
  res.finished = new Date().toISOString();
  const f = join(WT, 'docs', 'verify', `${name}.json`);
  writeFileSync(f, JSON.stringify(res, null, 1));
  console.log('wrote', f);
  return f;
};

/** Init script: count every sound (M9), and the animation-frame gaps. */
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
/** The beat on screen's steps (window.__scene): [{ id, end, ... }]. */
export const scene = (page) => page.evaluate(() => { const s = window.__scene; return s ? { beat: s.beat, step: s.step, steps: (s.steps || []).map((x) => ({ id: x.id, end: x.end })), duration: s.duration, rate: s.rate } : null; });
export const shot = async (page, name, opts = {}) => {
  const rel = `${IMG_REL}/${name}.jpg`;
  try { await page.screenshot({ path: join(WT, rel), type: 'jpeg', quality: 62, ...opts }); res.shots.push(rel); } catch (e) { console.log('shot failed', name, String(e).slice(0, 80)); }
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
