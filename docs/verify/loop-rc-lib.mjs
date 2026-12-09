// Gate L walk helpers for the loop's frozen build (loop1-rc, 9 Dec 2026). Report-only: reads pages, presses keys, takes pictures.
// Target: a protected preview reached through docs/verify/loop-rc-oidc-proxy.mjs (http://localhost:5811) or any URL via --base.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

export const WT = '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop';
export const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
export const flag = (k) => process.argv.includes(`--${k}`);
export const BASE = arg('base', 'http://localhost:5811').replace(/\/+$/, '');
export const [W, H] = arg('size', '1440x900').split('x').map(Number);
export const phone = W < 600;
export const TAG = arg('tag', 'x');
export const IMG = join(WT, 'docs', 'verify', 'img', 'loop-rc');
mkdirSync(IMG, { recursive: true });
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const res = { base: BASE, size: `${W}x${H}`, tag: TAG, started: new Date().toISOString(), checks: [], notes: [], errors: [], shots: [] };
export const check = (line, id, pass, detail) => {
  const status = pass === null ? 'info' : pass ? 'pass' : 'FAIL';
  res.checks.push({ line, id, status, detail });
  console.log(`${status.padEnd(4)} [${line}] ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`.slice(0, 700));
};
export const note = (s) => { res.notes.push(s); console.log('NOTE', s); };
export const save = (name) => {
  res.finished = new Date().toISOString();
  const f = join(WT, 'docs', 'verify', `${name}.json`);
  writeFileSync(f, JSON.stringify(res, null, 1));
  console.log('wrote', f);
};

export async function open(opts = {}) {
  const browser = await launch(opts.launch || { args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({
    viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone,
    reducedMotion: opts.reduced ? 'reduce' : 'no-preference',
  });
  // Sound: a page that starts any audio unasked is a failure (L8). Count every play(), AudioContext and speech call.
  await ctx.addInitScript(() => {
    window.__sound = [];
    const P = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...a) { const src = String(this.currentSrc || this.src); window.__sound.push(src.startsWith('data:audio/wav;base64,UklGRnQAAABX') ? 'SILENT-UNLOCK (the chat\'s silent 116-byte clip, played inside a tap)' : `media.play ${src.slice(-60)}`); return P.apply(this, a); };
    for (const k of ['AudioContext', 'webkitAudioContext']) {
      const A = window[k];
      if (A) window[k] = function (...a) { window.__sound.push(`${k} created`); return new A(...a); };
    }
    if (window.speechSynthesis) { const s = window.speechSynthesis.speak.bind(window.speechSynthesis); window.speechSynthesis.speak = (u) => { window.__sound.push('speechSynthesis.speak'); return s(u); }; }
    // Frame times: every requestAnimationFrame gap (ms), for the perf line.
    window.__fr = { last: 0, gaps: [], on: false };
    const loop = (t) => { if (window.__fr.on && window.__fr.last) window.__fr.gaps.push(t - window.__fr.last); window.__fr.last = t; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => res.errors.push(`pageerror: ${String(e.message || e).slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error') res.errors.push(`console: ${m.text().slice(0, 200)}`); });
  page.on('response', (r) => { if (r.status() >= 400) res.errors.push(`HTTP ${r.status()} ${r.url().replace(BASE, '').slice(0, 120)}`); });
  return { browser, ctx, page };
}

export const snap = (page) => page.evaluate(() => window.__loop?.snap?.() ?? null);
export const shot = async (page, name, opts = {}) => {
  const rel = `docs/verify/img/loop-rc/${name}.jpg`;
  try { await page.screenshot({ path: join(WT, rel), type: 'jpeg', quality: 62, ...opts }); res.shots.push(rel); } catch (e) { console.log('shot failed', name, String(e).slice(0, 80)); }
  return rel;
};
export async function waitFor(page, pred, ms = 20000, every = 100) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { const v = await pred(); if (v) return v; await sleep(every); }
  return null;
}
export const waitHeld = (page, at, ms = 25000) => waitFor(page, async () => { const s = await snap(page); return s && s.at === at && s.state === 'held' ? s : null; }, ms, 80);

/** Chapter 6 on screen: the section's top within 24 px of the window's top. */
export const onChapter = (page, n) => page.evaluate((k) => { const el = document.getElementById(`ch-${k}`); return el ? Math.abs(el.getBoundingClientRect().top) < 24 : false; }, n);

/** The visible text of chapter 6's stage, with the rendered size of each piece (SVG by its screen scale), and where it sits. */
export const stageText = (page) => page.evaluate(() => {
  const root = document.querySelector('#ch-6 .lp-root');
  if (!root) return null;
  const sr = root.getBoundingClientRect();
  const vw = innerWidth, vh = innerHeight;
  const opacityOf = (el) => { let k = 1; for (let e = el; e && e.nodeType === 1 && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; k *= Number(cs.opacity || 1); const fo = e.getAttribute('fill-opacity'); if (fo !== null && e.tagName.toLowerCase() === 'text') k *= Number(fo); } return k; };
  const out = [];
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const s = (n.textContent || '').replace(/\s+/g, ' ').trim();
    if (!s) continue;
    const el = n.parentElement;
    if (!el || ['SCRIPT', 'STYLE', 'TITLE', 'title', 'desc'].includes(el.tagName)) continue;
    if (el.closest('[aria-hidden="true"]') && !el.closest('svg')) { /* aria-hidden HTML still counts if visible */ }
    const op = opacityOf(el);
    if (op < 0.35) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    let size = parseFloat(getComputedStyle(el).fontSize) || 0;
    const svg = el.closest('svg');
    if (svg && el.getScreenCTM) { const m = el.getScreenCTM(); if (m) size *= Math.hypot(m.a, m.b); }
    out.push({ text: s, size: Math.round(size * 10) / 10, x: Math.round(r.left), y: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), op: Math.round(op * 100) / 100, svg: Boolean(svg) });
  }
  return { stage: { x: Math.round(sr.left), y: Math.round(sr.top), r: Math.round(sr.right), b: Math.round(sr.bottom) }, vw, vh, items: out };
});

/** Summarise stageText: smallest rendered size, items under `floor` px, items outside the stage box or the window. */
export function judge(st, floor = 18) {
  if (!st) return null;
  const small = st.items.filter((i) => i.size > 0 && i.size < floor - 0.05).map((i) => `${i.size}px "${i.text.slice(0, 40)}"`);
  const tol = 2;
  const outside = st.items.filter((i) => i.x < st.stage.x - tol || i.r > st.stage.r + tol || i.y < st.stage.y - tol || i.b > st.stage.b + tol || i.r > st.vw + tol || i.b > st.vh + tol || i.x < -tol)
    .map((i) => `"${i.text.slice(0, 40)}" at ${i.x},${i.y}-${i.r},${i.b}`);
  const sizes = st.items.map((i) => i.size).filter((s) => s > 0);
  return { n: st.items.length, min: sizes.length ? Math.min(...sizes) : null, small, outside };
}
