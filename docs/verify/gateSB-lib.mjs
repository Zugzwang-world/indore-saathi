// Gate S, part B (B8, the story site): walk helpers. Target: the `story` branch's protected Vercel preview. Run a phase script through
// the Vercel CLI so the short-lived development OIDC token is in the environment and never printed:
//   cd /tmp/gateSB && vercel env run -- node docs/verify/gateSB-<phase>.mjs --size 1440x900 --label desktop --room t-sb1a0d
// The token goes (header x-vercel-trusted-oidc-idp-token) only to the preview's own host, by a route on the browser context. Report-only.
import { mkdirSync, writeFileSync, existsSync, readFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

export const REPO = '/Users/hrishikesh/code/indore-saathi';
export const WT = '/tmp/gateSB';
export const BASE = process.env.GATE_URL || 'https://indore-saathi-git-story-hrizzup.vercel.app';
export const HOST = new URL(BASE).host;
export const IMG = join(REPO, 'out', 'verify-img', 'gateS-B');
export const SHOTS = join(REPO, 'out', 'story-shots');
export const SHOTS_WT = join(WT, 'out', 'story-shots');
export const OUT = join(WT, 'docs', 'verify');
const TOK = process.env.VERCEL_OIDC_TOKEN || '';
if (!TOK) { console.error('VERCEL_OIDC_TOKEN missing: run through `vercel env run -- node ...`'); process.exit(2); }
for (const d of [IMG, SHOTS, SHOTS_WT]) mkdirSync(d, { recursive: true });

export const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const STAMP = arg('stamp', process.env.GATE_STAMP || '20261129-1915');
export const [W, H] = arg('size', '1440x900').split('x').map(Number);
export const phone = W < 600;
export const LABEL = arg('label', phone ? 'phone' : 'desktop');
export const PHASE = arg('phase', 'x');
export const ROOM = arg('room', 't-sb0000');

export const pf = (path, init = {}) => fetch(`${BASE}${path}`, { ...init, headers: { ...(init.headers || {}), 'x-vercel-trusted-oidc-idp-token': TOK } });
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
/** A verify screenshot (jpeg) under out/verify-img/gateS-B/. */
export const shot = async (page, name, opts = {}) => {
  const rel = `out/verify-img/gateS-B/${LABEL}-${PHASE}-${name}.jpg`;
  try { await page.screenshot({ path: join(REPO, rel), type: 'jpeg', quality: 78, ...opts }); res.shots.push(rel); } catch (e) { console.log('shot failed', name, String(e).slice(0, 100)); }
  return rel;
};
/** A whiteboard-pack screenshot (png) in out/story-shots/ (the main checkout) and the worktree's out/story-shots/. */
export const pack = async (target, name, opts = {}) => {
  const f = join(SHOTS, `${name}.png`);
  try { await target.screenshot({ path: f, type: 'png', ...opts }); copyFileSync(f, join(SHOTS_WT, `${name}.png`)); res.shots.push(`out/story-shots/${name}.png`); } catch (e) { console.log('pack failed', name, String(e).slice(0, 140)); }
  return `out/story-shots/${name}.png`;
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
  const f = join(OUT, `gateS-B-${STAMP}-${LABEL}-${PHASE}.json`);
  writeFileSync(f, JSON.stringify(res, null, 1));
  console.log('wrote', f);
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
  // Resource log (script/model requests), to see what loads when
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__req.push({ t: Math.round(e.startTime), n: e.name.replace(location.origin, '').slice(0, 90), kb: Math.round((e.transferSize || 0) / 1024) }); }).observe({ type: 'resource', buffered: true }); } catch {}
};

export async function startBrowser({ wav, gl = true } = {}) {
  const args = [];
  if (gl) args.push('--use-angle=metal', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader');
  if (wav) args.push('--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${wav}%noloop`);
  return launch({ args });
}
export async function newCtx(browser, { w = W, h = H, mobile = phone, storageState } = {}) {
  const opts = { viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, permissions: ['microphone'], locale: 'en-IN' };
  if (storageState && existsSync(storageState)) opts.storageState = storageState;
  const ctx = await browser.newContext(opts);
  await ctx.route((u) => u.host === HOST, (route) => route.continue({ headers: { ...route.request().headers(), 'x-vercel-trusted-oidc-idp-token': TOK } }));
  await ctx.addInitScript(INSTRUMENT);
  return ctx;
}
export const stateFile = () => join(REPO, 'out', `gateSB-${LABEL}-${ROOM}-state.json`);
export const since = (t0, x) => (x == null ? null : x - t0);
export { join, existsSync, readFileSync, writeFileSync, mkdirSync };
