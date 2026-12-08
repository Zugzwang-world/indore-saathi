#!/usr/bin/env node
// B12's pack: the story's screenshots in story order at 1920x1080 (brief B12, "What done is", 2).
//   node scripts/stage/pack.mjs URL --out DIR [--live] [--size 1920x1080]
// Fixtures (?mock=1) by default; --live runs the real pipeline in a fresh room (a few cents of AI).
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '../reel/paths.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const BASE = (argv.find((a) => /^https?:\/\//.test(a)) || '').replace(/\/+$/, '');
const LIVE = argv.includes('--live');
const [W, H] = opt('size', '1920x1080').split('x').map(Number);
const OUT = opt('out', 'out/stage-1/screens');
const TOK = process.env.VERCEL_OIDC_TOKEN || '';
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

const browser = await launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const HOST = new URL(BASE).host;
await ctx.route((u) => u.host === HOST, (r) => {
  const req = r.request();
  const headers = TOK && HOST.endsWith('.vercel.app') ? { ...req.headers(), 'x-vercel-trusted-oidc-idp-token': TOK } : req.headers();
  return r.continue({ headers });
});
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(String(e.message || e).slice(0, 200)));
const shot = async (num, name) => { const f = join(OUT, `${String(num).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f }); log(f); };
const to = async (c) => { await page.evaluate((c) => document.getElementById(`ch-${c}`)?.scrollIntoView({ block: 'start' }), c); await sleep(1200); };
const key = async (k, n = 1) => { for (let i = 0; i < n; i++) { await page.keyboard.press(k); await sleep(300); } };
const click = async (sel, text) => { const l = page.locator(sel, text ? { hasText: text } : undefined).first(); if (await l.count()) { await l.click({ timeout: 5000 }).catch((e) => log('click failed', text || sel, String(e).slice(0, 80))); return true; } log('not found', text || sel); return false; };

await page.goto(`${BASE}/${LIVE ? '' : '?mock=1'}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
await sleep(2500);
// A clean run: the mark's menu, Start over.
if (await click('button[aria-label*="menu" i], button[aria-label*="presenter" i]')) { await sleep(500); if (await click('button, [role=menuitem]', 'Start over')) await sleep(4000); else await key('Escape'); }
await page.evaluate(() => window.scrollTo(0, 0)); await sleep(1500);
// 1 to 4: the landing's four beats, stepped with the keys.
for (let b = 1; b <= 4; b++) { await sleep(b === 1 ? 1500 : 2200); await shot(b, `landing-${b}`); if (b < 4) await key('ArrowRight'); }
// 5 to 8: chapter 2's four infographics, stepped.
await to(2); await page.mouse.move(5, H - 5);
for (let i = 1; i <= 4; i++) { await sleep(1500); await shot(4 + i, `explore-${i}`); if (i < 4) await click('#ch-2 button', 'Next'); }
// Chapter 3: the bins by "Do it for me".
await to(3); await click('#ch-3 button', 'Do it for me'); await sleep(LIVE ? 45000 : 28000);
// Chapter 4: "Do it for me" adds the women's-safety and traffic reports where he made none, then the neighbours, then the hook.
await to(4); await click('#ch-4 button', 'Do it for me'); await sleep(LIVE ? 110000 : 75000);
await shot(13, 'sees-hook');
let n = 10;
for (const cat of ['Sanitation', 'Women safety', 'Traffic']) { await to(4); await click('#ch-4 button', cat); await sleep(3500); await shot(n++, `sees-${cat.toLowerCase().replace(/ /g, '-')}`); }
// 9: chapter 3 again, with his three pins.
await to(3); await sleep(4000); await shot(9, 'report-three-pins');
// Chapter 5: the chief's chat on arrival, one agent's chat with its card, then a case to its close.
await to(5); await sleep(6000); await shot(14, 'city-chief');
await click('#ch-5 button', 'Women safety'); await sleep(3000); await shot(15, 'city-women-safety');
await click('#ch-5 button', 'Do it for me'); await sleep(LIVE ? 70000 : 50000); await to(5); await shot(16, 'city-close');
// Chapter 6: every frame at its end.
await to(6);
const frames = await page.evaluate(() => [...document.querySelectorAll('#ch-6 [data-frame]')].map((e) => e.getAttribute('data-frame')));
let f = 17;
for (const id of frames) {
  await page.evaluate((id) => document.querySelector(`#ch-6 [data-frame="${id}"]`)?.scrollIntoView({ block: 'start' }), id);
  await sleep(['ring', 'built'].includes(id) ? 24000 : 9000);
  await shot(f++, `learn-${id}`);
}
const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
log(`errors: ${errs.length ? errs.join(' | ') : 'none'}; sideways scroll: ${wide ? 'YES' : 'no'}`);
await browser.close();
