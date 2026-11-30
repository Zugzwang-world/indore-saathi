// Gate F (B9, the final build): walk helpers, adapted from gate S part B's lib. Target: the fixed `story` preview deployment (protected).
// Run a phase script through the Vercel CLI so the short-lived development OIDC token is in the environment and never printed:
//   cd /Users/hrishikesh/code/indore-saathi && vercel env run -- node .claude/worktrees/b9-verify/docs/verify/gateF-<phase>.mjs --size 1440x900 --room t-fd0001
// The token goes (header x-vercel-trusted-oidc-idp-token) only to the deployment's own host, by a route on the browser context. Report-only.
import { mkdirSync, writeFileSync, existsSync, readFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

export const REPO = '/Users/hrishikesh/code/indore-saathi';
export const WT = '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b10';
export const BASE = process.env.GATE_URL || 'https://indore-saathi.vercel.app';
export const HOST = new URL(BASE).host;
export const IMGDIR = process.env.GATE_IMGDIR || 'prod-full-desk'; // production walk: GATE_IMGDIR=gateF-prod
export const IMG = join(REPO, 'out', 'verify-img', IMGDIR);
export const OUT = join(WT, 'docs', 'verify');
export const NOTES = join(WT, 'web', 'content', 'test-notes', 'audio');
export const SAMPLES = join(WT, 'web', 'public', 'samples');
const NOAUTH = process.env.GATE_NOAUTH === '1' || /^https:\/\/indore-saathi\.vercel\.app/.test(process.env.GATE_URL || 'https://indore-saathi.vercel.app'); // production is public: no token is read or sent at all
const TOK = NOAUTH ? '' : (process.env.VERCEL_OIDC_TOKEN || '');
if (!TOK && !NOAUTH) { console.error('VERCEL_OIDC_TOKEN missing: run through `vercel env run -- node ...` (or GATE_NOAUTH=1 with GATE_URL for a public site)'); process.exit(2); }
mkdirSync(IMG, { recursive: true });

export const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const STAMP = arg('stamp', process.env.GATE_STAMP || '20261130-B10PD');
export const [W, H] = arg('size', '1440x900').split('x').map(Number);
export const phone = W < 600;
export const SZ = phone ? '390' : '1440';                 // the size tag in screenshot names
export const LABEL = arg('label', phone ? 'phone' : 'desktop');
export const PHASE = arg('phase', 'x');
export const ROOM = arg('room', 't-b1pd00');
if (!/^(bench-b10-prod-d|t-b1pd[0-9]{2})$/.test(ROOM)) { console.error(`room "${ROOM}" is not a valid room (t- plus exactly 6 lowercase letters or digits, or demo): never city or demo on production; the story would invent its own and the API would answer 400`); process.exit(2); }

export const pf = (path, init = {}) => fetch(`${BASE}${path}`, { ...init, headers: { ...(init.headers || {}), ...(TOK ? { 'x-vercel-trusted-oidc-idp-token': TOK } : {}) } });
export const pj = async (path, init) => { const r = await pf(path, init); return { status: r.status, body: await r.json().catch(() => null) }; };
export const spend = async () => { try { const { body } = await pj('/api/health'); return Object.fromEntries(body.spend.map((s) => [s.provider, s.today_usd])); } catch { return null; } };

export const res = { url: BASE, room: ROOM, size: `${W}x${H}`, label: LABEL, phase: PHASE, started: new Date().toISOString(), checks: [], issues: { console: [], failed: [], pageerrors: [] }, notes: [], timings: {}, shots: [] };
export const check = (line, id, status, detail, extra = {}) => {
  res.checks.push({ line, id, status, detail, ...extra });
  const d = typeof detail === 'string' ? detail : JSON.stringify(detail);
  console.log(`${String(status).toUpperCase().padEnd(5)} [${line}] ${id}: ${d.slice(0, 520)}`);
};
export const ok = (c) => (c ? 'pass' : 'fail');
export const note = (s) => { res.notes.push(s); console.log('NOTE', s); };
/** A verify screenshot (jpeg) at out/verify-img/gateF/<size>-<line>-<step>.jpg ; `line` is e.g. F3. */
export const shot = async (page, a, b, c) => {
  let line, step, opts;
  if (typeof b === 'string') { line = a; step = b; opts = c || {}; } else { line = PHASE.toUpperCase(); step = a; opts = b || {}; }
  const rel = `out/verify-img/${IMGDIR}/${SZ}-${line}-${step}.jpg`;
  try { await page.screenshot({ path: join(REPO, rel), type: 'jpeg', quality: 76, ...opts }); res.shots.push(rel); } catch (e) { console.log('shot failed', step, String(e).slice(0, 100)); }
  return rel;
};
export const watch = (page, tag) => {
  page.on('console', (m) => { if (m.type() === 'error') res.issues.console.push(`${tag}: ${m.text().slice(0, 220)}`); });
  page.on('pageerror', (e) => res.issues.pageerrors.push(`${tag}: ${String(e.message).slice(0, 220)}`));
  page.on('response', (r) => { if (r.status() >= 400) res.issues.failed.push(`${tag}: HTTP ${r.status()} ${r.url().replace(BASE, '').slice(0, 140)}`); });
};
export const overflow = async (page, tag, w = W) => {
  const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth, iw: window.innerWidth })).catch(() => null);
  if (o) { const over = Math.max(o.sw, o.bw) > w + 1; res.timings[`overflow:${tag}`] = over ? `OVER sw=${o.sw} bw=${o.bw} vw=${w}` : 'none'; return over; }
  return null;
};
export const save = () => {
  res.finished = new Date().toISOString();
  const f = join(OUT, `b10-prod-full-desk-${LABEL}-${PHASE}-${STAMP}.json`);
  writeFileSync(f, JSON.stringify(res, null, 1));
  console.log('wrote', f);
};
/** "No points or coins anywhere": scan the page's visible text. Returns the matched snippets. */
export const pointsScan = async (page, tag) => {
  const txt = await page.evaluate(() => document.body.innerText).catch(() => '');
  const re = /(saathi points?|\bpoints?\b|\bcoins?\b|\+\s?\d+\s*pts?|\bpts\b|₹\s*\d+\s*(points|coins))/ig;
  const hits = []; let m;
  while ((m = re.exec(txt)) && hits.length < 6) hits.push(txt.slice(Math.max(0, m.index - 40), m.index + 50).replace(/\s+/g, ' '));
  res.timings[`points:${tag}`] = hits.length ? hits : 'none';
  return hits;
};

export const INSTRUMENT = () => {
  window.__ev = []; window.__aud = []; window.__dom = []; window.__req = [];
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
                window.__ev.push({ t: Date.now(), url: tag, type: e.type, step: e.step && e.step.step, ms: e.step && e.step.ms, timings: e.timings, count: e.pin && e.pin.count, merged: e.merged, text: e.message && (e.message.text || '').slice(0, 200), who: e.message && e.message.from, status: e.status, ems: e.ms, photo: e.check && e.check.matches });
              } catch { /* partial line */ }
            }
          }
        } catch { /* aborted */ }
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
      for (const ev of ['playing', 'ended', 'error']) {
        el.addEventListener(ev, () => {
          const src = el.getAttribute('src') || el.currentSrc || '';
          if (src.startsWith('data:audio/wav')) return;
          window.__aud.push({ t: Date.now(), ev, src: src.slice(0, 90), dur: isFinite(el.duration) ? Math.round(el.duration * 100) / 100 : null });
        });
      }
    }
    const pr = origPlay.apply(this, arguments);
    if (pr && pr.catch) pr.catch((e) => window.__aud.push({ t: Date.now(), ev: 'play-rejected', src: (el.getAttribute('src') || el.currentSrc || '').slice(0, 90), err: String(e).slice(0, 90) }));
    return pr;
  };
  // DOM arrivals: motion cards (data-card), Saathi bubbles, typing
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (!(n instanceof Element)) continue;
      const cs = n.matches('[data-card]') ? [n] : [...n.querySelectorAll('[data-card]')];
      cs.forEach((x) => window.__dom.push({ t: Date.now(), kind: 'card:' + x.getAttribute('data-card'), text: x.innerText.replace(/\s+/g, ' ').slice(0, 260) }));
      const bs = n.matches('.bubble.saathi') ? [n] : [...n.querySelectorAll('.bubble.saathi')];
      bs.forEach((x) => window.__dom.push({ t: Date.now(), kind: 'saathi-bubble', text: x.innerText.replace(/\s+/g, ' ').slice(0, 240) }));
    }
  }).observe(document, { childList: true, subtree: true });
  // Resource log (script/model requests), to see what loads when
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__req.push({ t: Math.round(e.startTime), n: e.name.replace(location.origin, '').slice(0, 90), kb: Math.round((e.transferSize || 0) / 1024) }); }).observe({ type: 'resource', buffered: true }); } catch {}
};

export async function startBrowser({ wav, gl = true } = {}) {
  const args = [];
  if (gl) args.push('--use-angle=metal', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader');
  if (wav) args.push('--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${wav}%noloop`);
  return launch({ args });
}
export async function newCtx(browser, { w = W, h = H, mobile = phone, storageState, geolocation } = {}) {
  const opts = { viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, permissions: ['microphone', ...(geolocation ? ['geolocation'] : [])], locale: 'en-IN' };
  if (geolocation) opts.geolocation = geolocation;
  if (storageState && existsSync(storageState)) opts.storageState = storageState;
  const ctx = await browser.newContext(opts);
  if (TOK) await ctx.route((u) => u.host === HOST, (route) => route.continue({ headers: { ...route.request().headers(), 'x-vercel-trusted-oidc-idp-token': TOK } }));
  await ctx.addInitScript(INSTRUMENT);
  return ctx;
}
export const stateFile = (name = '') => join(REPO, 'out', `b10pd-${LABEL}-${ROOM}${name && name !== LABEL ? '-' + name : ''}-state.json`);
export const autoCrew = async () => { try { const { body } = await pj('/api/ops/state?room=bench-b10-prod-d'); return body ? body.auto_crew : null; } catch { return null; } };
export const mapState = async (room = 'bench-b10-prod-d') => {
  const { body } = await pj(`/api/map?room=${room}&cb=${Date.now()}`);
  const pins = (body && body.pins) || [];
  return { total: pins.length, simulated: pins.filter((p) => p.simulated).length, live: pins.filter((p) => !p.simulated).map((p) => ({ id: p.id, kind: p.kind, place: p.place_name, count: p.count, status: p.status, assigned_to: p.assigned_to, summary: p.summary })) };
};
export const since = (t0, x) => (x == null ? null : x - t0);
export const finish = async (browser) => {
  await browser.close().catch(() => {});
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  res.spend_after = await spend();
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
};
export { join, existsSync, readFileSync, writeFileSync, mkdirSync };
