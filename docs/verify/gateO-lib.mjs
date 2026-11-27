// Gate O (B7) walk helpers. Run a phase script through the Vercel CLI so the short-lived development OIDC token is in the
// environment and never printed:
//   vercel env run -- node docs/verify/gateO-<phase>.mjs --size 1440x900 --label desktop
// The token is sent (header x-vercel-trusted-oidc-idp-token) only to the preview's own host, by a route on the browser
// context; map tiles, fonts and every other host get nothing. Report-only: nothing here writes to product code.
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

export const REPO = '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b7-city-ops-agents-a510bb';
export const BASE = process.env.GATE_URL || 'https://indore-saathi-git-ops-hrizzup.vercel.app';
export const HOST = new URL(BASE).host;
export const IMG = join(REPO, 'out', 'verify-img');
export const OUT = join(REPO, 'docs', 'verify');
export const NOTES = join(REPO, 'web', 'content', 'test-notes', 'audio');
export const SAMPLES = join(REPO, 'web', 'public', 'samples');
const TOK = process.env.VERCEL_OIDC_TOKEN || '';
if (!TOK) { console.error('VERCEL_OIDC_TOKEN missing: run through `vercel env run -- node ...`'); process.exit(2); }
mkdirSync(IMG, { recursive: true });

export const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const STAMP = arg('stamp', process.env.GATE_STAMP || '20261127-1500');
export const [W, H] = arg('size', '1440x900').split('x').map(Number);
export const phone = W < 600;
export const LABEL = arg('label', phone ? 'phone' : 'desktop');
export const PHASE = arg('phase', 'x');

// Node-side fetch to the preview (same header, same host only).
export const pf = (path, init = {}) => fetch(`${BASE}${path}`, { ...init, headers: { ...(init.headers || {}), 'x-vercel-trusted-oidc-idp-token': TOK } });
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
  const rel = `out/verify-img/gateO-${STAMP}-${LABEL}-${PHASE}-${name}.jpg`;
  try { await page.screenshot({ path: join(REPO, rel), type: 'jpeg', quality: 72, ...opts }); } catch (e) { console.log('shot failed', name, String(e).slice(0, 100)); }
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
  const f = join(OUT, `gateO-${STAMP}-${LABEL}-${PHASE}.json`);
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
          window.__aud.push({ t: Date.now(), ev, src: src.slice(0, 90), dur: isFinite(el.duration) ? Math.round(el.duration * 100) / 100 : null });
        });
      }
    }
    return origPlay.apply(this, arguments);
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
  const args = ['--autoplay-policy=no-user-gesture-required'];
  if (wav) args.push('--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${wav}`);
  return launch({ args });
}

/** A browser context at the size, with the header route on the preview host only and the instrumentation. */
export async function newCtx(browser, { w = W, h = H, mobile = phone, storageState, geolocation } = {}) {
  const opts = { viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, permissions: ['microphone', ...(geolocation ? ['geolocation'] : [])], locale: 'en-IN' };
  if (storageState) opts.storageState = storageState;
  if (geolocation) opts.geolocation = geolocation;
  const ctx = await browser.newContext(opts);
  await ctx.route((u) => u.host === HOST, (route) => route.continue({ headers: { ...route.request().headers(), 'x-vercel-trusted-oidc-idp-token': TOK } }));
  await ctx.addInitScript(INSTRUMENT);
  return ctx;
}

export const mapState = async (room = 'demo') => {
  const { body } = await pj(`/api/map?room=${room}&cb=${Date.now()}`);
  const pins = (body && body.pins) || [];
  return { total: pins.length, simulated: pins.filter((p) => p.simulated).length, live: pins.filter((p) => !p.simulated).map((p) => ({ id: p.id, kind: p.kind, place: p.place_name, count: p.count, status: p.status, assigned_to: p.assigned_to, summary: p.summary })) };
};
export const since = (t0, x) => (x == null ? null : x - t0);
export const stateFile = (name) => join(REPO, 'out', `gateO-${name}-state.json`);
export { join, existsSync, readFileSync, writeFileSync };
