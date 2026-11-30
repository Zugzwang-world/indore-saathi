// Screenshots of the story after one live "Do it all for me" in a fresh sandbox room, so chapters 3 to 6 show a real run.
// Two modes:
//   --out <dir>  the founder's pack (B9): every chapter at 1440x900 and 390x844, numbered in story order
//                (11-ch1-landing-desktop.jpg, 12-ch1-landing-phone.jpg, ... 62-ch6-the-city-learns-phone.jpg), then
//                chapter 6's plates on a desktop (63, 64, ...).
//     node scripts/reel/shots.mjs --url https://indore-saathi.vercel.app --out out/final-shots
//   --readme     the README's six snapshots (B10): desktop 1440x900 shots scaled to 1200 px wide, JPEG, at most about
//                200 KB each, to docs/readme/{1-landing,2-explore,3-report,4-together,5-city-acts,6-city-learns}.jpg
//                (--out <dir> writes them elsewhere, for a dry run).
//     node scripts/reel/shots.mjs --url https://indore-saathi.vercel.app --readme
// For a protected preview, run through `vercel env run -- node ...` from the linked folder: the OIDC token is then sent
// (header x-vercel-trusted-oidc-idp-token) only to that preview's own host. Prints no token. `--mock` shoots the
// fixtures (?mock=1, no spend), for testing the script only.
import { mkdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { REPO, launch } from './paths.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', process.env.REEL_URL || 'https://indore-saathi.vercel.app').replace(/\/$/, '');
const README = process.argv.includes('--readme');
const MOCK = process.argv.includes('--mock') ? '&mock=1' : '';
const OUT = resolve(arg('out', README ? join(REPO, 'docs', 'readme') : 'out/final-shots'));
const HOST = new URL(BASE).host;
const TOK = process.env.VERCEL_OIDC_TOKEN || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const room = () => `t-${Math.random().toString(36).slice(2, 8).padEnd(6, '0')}`;
mkdirSync(OUT, { recursive: true });

const NAMES = { 1: 'landing', 2: 'explore', 3: 'report', 4: 'together', 5: 'the-city-acts', 6: 'the-city-learns' };
// The README's names (docs/readme/, referenced by README.md): fixed, never renamed.
const README_NAMES = { 1: '1-landing', 2: '2-explore', 3: '3-report', 4: '4-together', 5: '5-city-acts', 6: '6-city-learns' };
const README_W = 1200, README_MAX_KB = 200;
const browser = await launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle'] });
// Numbered in story order: chapter c at a desktop is c1, on a phone c2; chapter 6's plates follow as 63, 64, ...
const shot = async (page, key, name) => {
  const file = join(OUT, `${String(key).padStart(2, '0')}-${name}.jpg`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
  console.log(`shots: ${file}`);
};
/** README: the page is laid out at 1440 and rendered at 1200/1440, so the shot is 1200 px wide; the quality steps down
 *  until the file is at most README_MAX_KB. */
const readmeShot = async (page, c) => {
  const file = join(OUT, `${README_NAMES[c]}.jpg`);
  let q = 82;
  for (; q >= 40; q -= 6) {
    await page.screenshot({ path: file, type: 'jpeg', quality: q });
    if (statSync(file).size <= README_MAX_KB * 1024) break;
  }
  console.log(`shots: ${file} (${Math.round(statSync(file).size / 1024)} KB, quality ${Math.max(q, 40)})`);
};

async function context(size) {
  const [w, h] = size.split('x').map(Number);
  const dpr = README ? README_W / w : 2;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 600, hasTouch: w < 600 });
  if (TOK && HOST.endsWith('.vercel.app')) {
    await ctx.route((u) => u.host === HOST, (r) => r.continue({ headers: { ...r.request().headers(), 'x-vercel-trusted-oidc-idp-token': TOK } }));
  }
  return ctx;
}

const PLATES = (process.env.SHOTS_PLATES || 'loop,curve,dayvs,cards,replay,issue,stack,close').split(',')
const runs = {};
for (const size of README ? ['1440x900'] : ['1440x900', '390x844']) {
  const ctx = await context(size);
  const page = await ctx.newPage();
  const r = room();
  runs[size] = r;
  await page.goto(`${BASE}/?room=${r}${MOCK}`, { waitUntil: 'networkidle' });
  await sleep(2500);
  // "Do it all for me" (the landing's button): one live run through chapters 3 to 6.
  const all = page.getByRole('button', { name: /Do it all for me/i }).first();
  await all.click();
  const t0 = Date.now();
  await page.waitForFunction(() => document.querySelectorAll('[data-ch="6"]').length > 0, null, { timeout: 30_000 });
  while (Date.now() - t0 < 150_000) {
    const busy = await page.getByRole('button', { name: /Doing it|Doing it all|…/i }).count().catch(() => 0);
    if (!busy && Date.now() - t0 > 40_000) break;
    await sleep(3000);
  }
  for (let c = 1; c <= 6; c++) {
    await page.goto(`${BASE}/?room=${r}&chapter=${c}${MOCK}`, { waitUntil: 'networkidle' }).catch(() => {});
    await sleep(c === 2 && size === '1440x900' ? 9000 : 3500);
    await page.evaluate((k) => document.getElementById(`ch-${k}`)?.scrollIntoView({ block: 'start' }), c);
    await sleep(1500);
    if (README) await readmeShot(page, c);
    else await shot(page, c * 10 + (size === '1440x900' ? 1 : 2), `ch${c}-${NAMES[c]}-${size === '1440x900' ? 'desktop' : 'phone'}`);
  }
  if (size === '1440x900' && !README) {
    // Chapter 6 is a deck: each plate on its own.
    let k = 63
    for (const id of PLATES) {
      const ok = await page.evaluate((p) => { const el = document.getElementById(`ln-${p}`); if (!el) return false; el.scrollIntoView({ block: 'start' }); return true; }, id);
      if (!ok) continue;
      await sleep(1800);
      await shot(page, k++, `ch6-plate-${id}-desktop`);
    }
  }
  await ctx.close();
}
await browser.close();
console.log(`shots: rooms ${JSON.stringify(runs)}`);
