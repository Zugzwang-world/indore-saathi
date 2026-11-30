// Gate P (production) walk helpers, adapted from gate O's lib. The target is production, which has no deployment protection:
// no token and no header is sent anywhere.  Run a phase script directly:
//   node docs/verify/gateV-<phase>.mjs --size 1440x900 --label desktop --stamp 20261128-0130
// The browser is launched WITHOUT the autoplay override, so every voice is met as a judge meets it. Report-only.
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

export const REPO = '/Users/hrishikesh/code/indore-saathi'; // main checkout (ed848ba = the code production serves): read-only content (audio notes, samples, numbers.json)
export const WT = '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b8-story'; // this worktree: everything written goes under docs/verify/
export const BASE = process.env.GATE_URL || 'https://indore-saathi.vercel.app';
export const HOST = new URL(BASE).host;
export const IMG = join(WT, 'docs', 'verify', 'img');
export const OUT = join(WT, 'docs', 'verify');
export const NOTES = join(REPO, 'web', 'content', 'test-notes', 'audio');
export const SAMPLES = join(REPO, 'web', 'public', 'samples');
mkdirSync(IMG, { recursive: true });
// Rooms: a throwaway bench room per size, so the walk never touches `demo` (another gate may be using it) or `city`.
export const ROOM = process.env.GATE_ROOM || (Number((process.argv[process.argv.indexOf('--size') + 1] || '1440x900').split('x')[0]) < 600 ? 'bench-vfyp' : 'bench-vfyd');
globalThis.ROOM = ROOM; // the scripts' template strings use ${ROOM}

export const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const STAMP = arg('stamp', process.env.GATE_STAMP || '20261129-1900');
export const [W, H] = arg('size', '1440x900').split('x').map(Number);
export const phone = W < 600;
export const LABEL = arg('label', phone ? 'phone' : 'desktop');
export const PHASE = arg('phase', 'x');

// Node-side fetch to production: no header.
export const pf = (path, init = {}) => fetch(`${BASE}${path}`, init);
export const pj = async (path, init) => { const r = await pf(path, init); return { status: r.status, body: await r.json().catch(() => null) }; };
export const spend = async () => { try { const { body } = await pj('/api/health'); return Object.fromEntries(body.spend.map((s) => [s.provider, s.today_usd])); } catch { return null; } };

export const res = { url: BASE, size: `${W}x${H}`, label: LABEL, phase: PHASE, started: new Date().toISOString(), checks: [], issues: { console: [], failed: [], pageerrors: [] }, notes: [], timings: {} };
export const check = (line, id, status, detail, extra = {}) => {
  res.checks.push({ line, id, status, detail, ...extra });
  const d = typeof detail === 'string' ? detail : JSON.stringify(detail);
  console.log(`${String(status).toUpperCase().padEnd(5)} [${line}] ${id}: ${d.slice(0, 420)}`);
};
export const ok = (c) => (c ? 'pass' : 'fail');
export const note = (s) => { res.notes.push(s); console.log('NOTE', s); };
export const shot = async (page, name, opts = {}) => {
  const rel = `docs/verify/img/gateV-${STAMP}-${LABEL}-${PHASE}-${name}.jpg`;
  try { await page.screenshot({ path: join(WT, rel), type: 'jpeg', quality: 72, ...opts }); } catch (e) { console.log('shot failed', name, String(e).slice(0, 100)); }
  return rel;
};
export const watch = (page, tag) => {
  page.on('console', (m) => { if (m.type() === 'error') res.issues.console.push(`${tag}: ${m.text().slice(0, 220)}`); });
  page.on('pageerror', (e) => res.issues.pageerrors.push(`${tag}: ${String(e.message).slice(0, 220)}`));
  page.on('response', (r) => { if (r.status() >= 400) res.issues.failed.push(`${tag}: HTTP ${r.status()} ${r.url().replace(BASE, '').slice(0, 140)}`); });
};
export const overflow = async (page, tag) => {
  const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth, iw: window.innerWidth })).catch(() => null);
  if (o) { const over = Math.max(o.sw, o.bw) > W + 1; res.timings[`overflow:${tag}`] = over ? `OVER sw=${o.sw} bw=${o.bw} vw=${W}` : 'none'; return over; }
  return null;
};
export const save = () => {
  res.finished = new Date().toISOString();
  const f = join(OUT, `gateV-${STAMP}-${LABEL}-${PHASE}.json`);
  writeFileSync(f, JSON.stringify(res, null, 1));
  console.log('wrote', f);
};

// Page-side instrumentation: NDJSON events of /api/turn, /api/ops/*, /api/crew/turn (teed), audio element events, DOM arrivals.
export const INSTRUMENT = () => {
  window.__ev = []; window.__aud = []; window.__dom = [];
  const of = window.fetch;
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : input.url;
    const method = ((init && init.method) || (typeof input !== 'string' && input.method) || 'GET').toUpperCase();
    const tracked = method === 'POST' && /\/api\/(turn|ops\/(open|turn|act)|crew\/turn|official\/(action|ask))/.test(url);
    const tag = tracked ? url.replace(/^https?:\/\/[^/]+/, '').split('?')[0] : '';
    if (tracked) window.__ev.push({ t: Date.now(), type: 'fetch-start', url: tag });
    const r = await of.apply(this, arguments);
    if (tracked) {
      window.__ev.push({ t: Date.now(), type: 'fetch-headers', url: tag, status: r.status });
      const c = r.clone();
      (async () => {
        try {
          const rd = c.body.getReader(); const dec = new TextDecoder(); let buf = '';
          for (;;) {
            const { done, value } = await rd.read(); if (done) break;
            buf += dec.decode(value, { stream: true });
            let i;
            while ((i = buf.indexOf('\n')) >= 0) {
              const line = buf.slice(0, i); buf = buf.slice(i + 1);
              if (!line.trim()) continue;
              try {
                const e = JSON.parse(line);
                window.__ev.push({ t: Date.now(), url: tag, type: e.type, step: e.step && e.step.step, ms: e.step && e.step.ms, model: e.step && e.step.model, timings: e.timings, count: e.pin && e.pin.count, merged: e.merged, audio: (e.audio_url || e.url || '') && String(e.audio_url || e.url).slice(0, 80), text: e.message && (e.message.text || '').slice(0, 160), who: e.message && e.message.from, status: e.status });
              } catch { /* partial line */ }
            }
          }
        } catch { /* stream aborted */ }
        window.__ev.push({ t: Date.now(), url: tag, type: 'stream-closed' });
      })();
    }
    return r;
  };
  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    const el = this;
    if (!el.__hooked) {
      el.__hooked = true;
      for (const ev of ['playing', 'ended', 'error', 'loadedmetadata']) {
        el.addEventListener(ev, () => {
          const src = el.getAttribute('src') || el.currentSrc || '';
          if (src.startsWith('data:audio/wav')) return;
          window.__aud.push({ t: Date.now(), ev, src: src.slice(0, 90), dur: isFinite(el.duration) ? Math.round(el.duration * 100) / 100 : null, ua: navigator.userActivation ? navigator.userActivation.hasBeenActive : null });
        });
      }
    }
    const pr = origPlay.apply(this, arguments);
    if (pr && pr.catch) pr.catch((e) => window.__aud.push({ t: Date.now(), ev: 'play-rejected', src: (el.getAttribute('src') || el.currentSrc || '').slice(0, 90), err: String(e).slice(0, 90), ua: navigator.userActivation ? navigator.userActivation.hasBeenActive : null }));
    return pr;
  };
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (!(n instanceof Element)) continue;
      const pc = n.matches('.pin-card') ? [n] : [...n.querySelectorAll('.pin-card')];
      pc.forEach((x) => window.__dom.push({ t: Date.now(), kind: 'pin-card', text: x.innerText.replace(/\s+/g, ' ').slice(0, 240) }));
      const bs = n.matches('.bubble.saathi') ? [n] : [...n.querySelectorAll('.bubble.saathi')];
      bs.forEach((x) => window.__dom.push({ t: Date.now(), kind: 'saathi-bubble', text: x.innerText.replace(/\s+/g, ' ').slice(0, 240) }));
      const ts = n.matches('.typing') ? [n] : [...n.querySelectorAll('.typing')];
      ts.forEach(() => window.__dom.push({ t: Date.now(), kind: 'typing' }));
    }
  }).observe(document, { childList: true, subtree: true });
};

/** Launch Chromium; fake microphone playing `wav` when given. */
export async function startBrowser({ wav } = {}) {
  const args = []; // no autoplay override: the page needs a real user gesture to play audio, as in a judge's browser
  if (wav) args.push('--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${wav}`);
  return launch({ args });
}

/** A browser context at the size, with the header route on the preview host only and the instrumentation. */
export async function newCtx(browser, { w = W, h = H, mobile = phone, storageState, geolocation } = {}) {
  const opts = { viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, permissions: ['microphone', ...(geolocation ? ['geolocation'] : [])], locale: 'en-IN' };
  if (storageState) opts.storageState = storageState;
  if (geolocation) opts.geolocation = geolocation;
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(INSTRUMENT);
  return ctx;
}

export const mapState = async (room = ROOM) => {
  const { body } = await pj(`/api/map?room=${room}&cb=${Date.now()}`);
  const pins = (body && body.pins) || [];
  return { total: pins.length, simulated: pins.filter((p) => p.simulated).length, live: pins.filter((p) => !p.simulated).map((p) => ({ id: p.id, kind: p.kind, place: p.place_name, count: p.count, status: p.status, assigned_to: p.assigned_to, summary: p.summary })) };
};
export const since = (t0, x) => (x == null ? null : x - t0);
export const stateFile = (name) => join(IMG, `gateV-${name}-state.json`);
export { join, existsSync, readFileSync, writeFileSync };
