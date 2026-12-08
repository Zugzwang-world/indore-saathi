#!/usr/bin/env node
// The free smoke check (B10, docs/briefs/B10-core-freeze.md): every route at 1440x900 and 390x844. Each line passes
// when the page loads, logs no error, doesn't scroll sideways, shows none of the banned words (WhatsApp, coins,
// reward points) and still carries its honest labels. It spends nothing: by default the pages run on their own
// fixtures (?mock=1), and every /api call other than a GET is refused in either mode. Prints PASS or FAIL per line;
// exits 1 when any line fails, 2 when it cannot start.
//
//   node scripts/gate/smoke.mjs https://indore-saathi.vercel.app
//   node scripts/gate/smoke.mjs https://indore-saathi.vercel.app --live         # the live rooms (GETs only)
//   node scripts/gate/smoke.mjs http://localhost:5173 --only /,/map --sizes 390x844 --shots out/smoke
//   vercel env run -- node scripts/gate/smoke.mjs https://indore-saathi-git-<branch>-hrizzup.vercel.app
//       (a protected preview: run from the folder linked to the Vercel project; the OIDC token is sent only to that
//        preview's own host and never printed)
//
// The browser comes from the kit's launcher, found the way scripts/reel/ finds it (scripts/reel/paths.mjs; set KIT_PW
// to point elsewhere), else from a `playwright` or `playwright-core` package installed where node can find it.
import { existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const flag = (k) => argv.includes(`--${k}`);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const BASE = (argv.find((a) => /^https?:\/\//.test(a)) || '').replace(/\/+$/, '');
if (!BASE) {
  console.error('usage: node scripts/gate/smoke.mjs URL [--live] [--sizes 1440x900,390x844] [--only /,/map] [--shots DIR] [--jobs 2]');
  process.exit(2);
}
const LIVE = flag('live');
const SIZES = opt('sizes', '1440x900,390x844').split(',');
const SHOTS = opt('shots', '');
const JOBS = Math.max(1, Number(opt('jobs', '2')) || 2);
const HOST = new URL(BASE).host;
const TOK = process.env.VERCEL_OIDC_TOKEN || '';

// Every route of web/src/App.tsx, with the honest labels each must still show (case-insensitive patterns, all
// required). The story's labels are read after each chapter has been scrolled into view.
const ROUTES = [
  { path: '/', labels: [/simulated/i, /not to scale/i] }, // B12: "synthetic" left with the landing's narration; the bins note's label shows when it plays
  { path: '/map', labels: [/simulated/i] },
  { path: '/chat', labels: [] },
  { path: '/ops', labels: [/simulated/i], phone: [] }, // on a phone the agents' row comes first; the crews' labels are a tap away
  { path: '/crew', labels: [/simulated/i] },
  { path: '/official', labels: [/simulated|sample/i], phone: [] }, // the desktop control room
  { path: '/memory', labels: [/simulated/i] },
  { path: '/how', labels: [] },
  { path: '/explore', labels: [/not to scale/i] },
  { path: '/presenter', labels: [] },
  { path: '/privacy', labels: [/simulated/i] },
];
const ONLY = opt('only', '');
const routes = ONLY ? ROUTES.filter((r) => ONLY.split(',').includes(r.path)) : ROUTES;
const BANNED = [/whats\s*app/i, /\bcoins?\b/i, /reward points?/i];

async function launcher() {
  // KIT_PW first; then the reel scripts' own lookup (scripts/reel/paths.mjs: the kit's launcher in this checkout, else
  // in the main checkout); then a `playwright` or `playwright-core` package, for anyone without the builder's kit.
  if (process.env.KIT_PW) return (await import(pathToFileURL(process.env.KIT_PW).href)).launch;
  const rel = join('.claude', 'skills', 'kit', 'scripts', 'pw.mjs');
  if (existsSync(join(REPO, rel)) || (await import('../reel/paths.mjs').then((m) => existsSync(join(m.MAIN, rel))).catch(() => false))) {
    return (await import('../reel/paths.mjs')).launch;
  }
  const req = createRequire(join(REPO, 'web', 'package.json'));
  for (const name of ['playwright', 'playwright-core']) {
    try {
      const { chromium } = await import(pathToFileURL(req.resolve(name)).href);
      return (o) => chromium.launch(o);
    } catch { /* try the next */ }
  }
  console.error('smoke: no browser. The kit launcher is the builder\'s private kit; set KIT_PW, or install playwright (npm i -D playwright, then npx playwright install chromium).');
  process.exit(2);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withQuery = (path) => {
  const q = LIVE ? '' : 'mock=1';
  return `${BASE}${path}${q ? `${path.includes('?') ? '&' : '?'}${q}` : ''}`;
};

async function check(browser, size, route) {
  const [w, h] = size.split('x').map(Number);
  const phone = w < 600;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone });
  const refused = new Set();
  await ctx.route((u) => u.host === HOST, (r) => {
    const req = r.request();
    const u = new URL(req.url());
    // Nothing paid: every /api call but a GET is refused (the paid steps are all POSTs), and so is any plan recompute.
    if (u.pathname.startsWith('/api/') && (req.method() !== 'GET' || u.searchParams.has('recompute'))) {
      refused.add(req.url());
      return r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"smoke: no paid calls"}' });
    }
    const headers = TOK && HOST.endsWith('.vercel.app') ? { ...req.headers(), 'x-vercel-trusted-oidc-idp-token': TOK } : req.headers();
    return r.continue({ headers });
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`page error: ${String(e.message || e).slice(0, 160)}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const at = m.location()?.url || '';
    if (refused.has(at) || /smoke: no paid calls|Failed to load resource/.test(m.text())) return;
    errors.push(`console: ${m.text().slice(0, 160)}`);
  });
  page.on('response', (r) => {
    const u = r.url();
    if (r.status() < 400 || refused.has(u) || new URL(u).host !== HOST) return;
    errors.push(`HTTP ${r.status()} ${u.replace(BASE, '')}`);
  });
  page.on('requestfailed', (r) => {
    const u = r.url();
    if (refused.has(u) || new URL(u).host !== HOST) return;
    const why = r.failure()?.errorText || '';
    if (/ERR_ABORTED/.test(why)) return; // cancelled by the page itself (navigation, a superseded fetch, media range)
    errors.push(`request failed: ${u.replace(BASE, '')} ${why}`);
  });
  let text = '';
  // What a visitor (or a screen reader) is told: the visible text, plus aria-label and title attributes.
  const snap = () => page.evaluate(() => {
    const attrs = [...document.querySelectorAll('[aria-label],[title]')].map((e) => `${e.getAttribute('aria-label') || ''} ${e.getAttribute('title') || ''}`);
    return `${document.body?.innerText || ''}\n${attrs.join('\n')}`;
  }).catch(() => '');
  const read = async () => { text += '\n' + (await snap()); };
  // Wait for the lazy page to replace the loading card, up to 45 s (a busy network can be slow to bring a chunk).
  const settle = async () => {
    for (let i = 0; i < 90; i++) {
      const t = (await page.evaluate(() => document.body?.innerText || '').catch(() => '')).trim();
      if (t.replace(/\s+/g, '').length >= 20 && !/^Loading Saathi/.test(t)) return;
      await sleep(500);
    }
  };
  const fails = [];
  const t0 = Date.now();
  let res = null;
  try {
    res = await page.goto(withQuery(route.path), { waitUntil: 'domcontentloaded', timeout: 60_000 });
    await page.waitForLoadState('networkidle', { timeout: 6_000 }).catch(() => {});
    await settle();
  } catch (e) {
    fails.push(`did not load: ${String(e.message || e).split('\n')[0]}`);
  }
  if (res && res.status() >= 400) fails.push(`HTTP ${res.status()}`);
  let wide = 0;
  const measure = async () => {
    const sw = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth || 0)).catch(() => 0);
    wide = Math.max(wide, sw);
  };
  if (!fails.length) {
    await sleep(1500);
    if (route.path === '/') {
      // The story: bring each chapter into view so its lazy parts mount, reading the page after each.
      for (let c = 1; c <= 6; c++) {
        await page.evaluate((k) => document.getElementById(`ch-${k}`)?.scrollIntoView({ block: 'start' }), c).catch(() => {});
        await sleep(c === 2 ? 3500 : 1600);
        await read();
        for (let i = 0; c === 2 && i < 16 && !/not to scale/i.test(text); i++) { await sleep(500); await read(); }
        await measure();
        if (SHOTS) await page.screenshot({ path: join(SHOTS, `${size}-ch${c}.jpg`), type: 'jpeg', quality: 70 }).catch(() => {});
      }
    } else {
      await sleep(route.path === '/explore' ? 5000 : 1000);
      await read();
      await measure();
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `${size}${route.path.replace(/\//g, '-') || '-root'}.jpg`), type: 'jpeg', quality: 70 }).catch(() => {});
    }
    if (text.replace(/\s+/g, '').length < 20) fails.push('blank page');
    if (wide > w + 1) fails.push(`scrolls sideways (${wide} px wide at ${w})`);
    for (const b of BANNED) {
      const m = text.match(b);
      if (m) fails.push(`banned word "${m[0]}"`);
    }
    const labels = phone && route.phone ? route.phone : route.labels;
    for (let i = 0; i < 16 && labels.some((l) => !l.test(text)); i++) { await sleep(500); await read(); }
    for (const l of labels) if (!l.test(text)) fails.push(`honest label missing: ${l.source}`);
  }
  fails.push(...errors.slice(0, 3));
  if (errors.length > 3) fails.push(`and ${errors.length - 3} more errors`);
  await ctx.close();
  return { fails, ms: Date.now() - t0, refused: refused.size };
}

const launch = await launcher();
const browser = await launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle'] });
if (SHOTS) mkdirSync(resolve(SHOTS), { recursive: true });
console.log(`smoke: ${BASE} ${LIVE ? '(live rooms, GETs only)' : '(fixtures, ?mock=1)'}, ${routes.length} routes at ${SIZES.join(' and ')}`);
const lines = SIZES.flatMap((size) => routes.map((route) => ({ size, route })));
const results = new Array(lines.length);
let next = 0;
let printed = 0;
let failed = 0;
const flush = () => {
  while (printed < lines.length && results[printed]) {
    const { size, route } = lines[printed];
    const r = results[printed++];
    if (r.fails.length) failed++;
    const note = r.refused ? `, ${r.refused} paid call${r.refused > 1 ? 's' : ''} refused` : '';
    console.log(`${r.fails.length ? 'FAIL' : 'PASS'} ${size.padEnd(8)} ${route.path.padEnd(11)} ${(r.ms / 1000).toFixed(1)} s${note}${r.fails.length ? `: ${r.fails.join('; ')}` : ''}`);
  }
};
await Promise.all(Array.from({ length: Math.min(JOBS, lines.length) }, async () => {
  while (next < lines.length) {
    const i = next++;
    results[i] = await check(browser, lines[i].size, lines[i].route).catch((e) => ({ fails: [`crashed: ${String(e.message || e).split('\n')[0]}`], ms: 0, refused: 0 }));
    flush();
  }
}));
await browser.close();
console.log(failed ? `smoke: ${failed} line${failed > 1 ? 's' : ''} failed` : 'smoke: all lines pass');
process.exit(failed ? 1 : 0);
