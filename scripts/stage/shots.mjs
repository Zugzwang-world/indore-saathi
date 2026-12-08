#!/usr/bin/env node
// B12's screenshots: every chapter of the story (and every frame of chapter 6) at one size, in story order.
//   node scripts/stage/shots.mjs URL --size 1440x900 --out out/stage/look [--live]
// On fixtures (?mock=1) unless --live. Every /api call but a GET is refused unless --live, so nothing is spent.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '../reel/paths.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const BASE = (argv.find((a) => /^https?:\/\//.test(a)) || '').replace(/\/+$/, '');
const LIVE = argv.includes('--live');
const [W, H] = opt('size', '1440x900').split('x').map(Number);
const OUT = opt('out', 'out/stage/look');
const RUN = opt('run', '').split(',').filter(Boolean).map(Number);
const TOK = process.env.VERCEL_OIDC_TOKEN || '';
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const HOST = new URL(BASE).host;
await ctx.route((u) => u.host === HOST, (r) => {
  const req = r.request();
  const u = new URL(req.url());
  if (!LIVE && u.pathname.startsWith('/api/') && req.method() !== 'GET') return r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"shots: no paid calls"}' });
  const headers = TOK && HOST.endsWith('.vercel.app') ? { ...req.headers(), 'x-vercel-trusted-oidc-idp-token': TOK } : req.headers();
  return r.continue({ headers });
});
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(String(e.message || e).slice(0, 200)));
await page.goto(`${BASE}/${LIVE ? '' : '?mock=1'}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
await sleep(2500);
let n = 0;
const shot = async (name) => { n += 1; const f = join(OUT, `${String(n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f }); console.log(f); };
for (let c = 1; c <= 6; c++) {
  const ok = await page.evaluate((c) => { const el = document.getElementById(`ch-${c}`); if (!el) return false; el.scrollIntoView({ block: 'start' }); return true; }, c);
  if (!ok) continue;
  await sleep(c === 2 ? 4000 : 2500);
  await shot(`ch${c}`);
  if (RUN.includes(c)) {
    const b = page.locator(`#ch-${c} button`, { hasText: 'Do it for me' }).first();
    if (await b.count()) {
      await b.click().catch(() => {});
      for (let k = 1; k <= (c === 4 ? 4 : 3); k++) { await sleep(c === 3 ? 9000 : 7000); await page.evaluate((c) => document.getElementById(`ch-${c}`)?.scrollIntoView({ block: 'start' }), c); await shot(`ch${c}-run${k}`); }
    }
  }
  if (c === 6) {
    const frames = await page.evaluate(() => [...document.querySelectorAll('#ch-6 [data-frame]')].map((e) => e.getAttribute('data-frame')));
    for (const id of frames) {
      await page.evaluate((id) => document.querySelector(`#ch-6 [data-frame="${id}"]`)?.scrollIntoView({ block: 'start' }), id);
      await sleep(3500);
      await shot(`ch6-${id}`);
    }
  }
}
const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
console.log(`errors: ${errs.length ? errs.join(' | ') : 'none'}; sideways scroll: ${wide ? 'YES' : 'no'}`);
await browser.close();
