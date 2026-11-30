// The reel's recorder (B9 LANDING; docs/briefs/B9-final-build.md, "the reel's pipeline"). Films chapters 2 to 6 of the
// story from a deployed site with Playwright, as the browser's own screencast (JPEG frames with timestamps), and writes
// the takes and their marks for make.mjs, which cuts and stitches them with ffmpeg.
//
//   Protected preview (the token comes from the Vercel CLI and is only ever sent to that preview's host, never printed):
//     cd <the Vercel-linked checkout> && vercel env run -- node scripts/reel/record.mjs --url https://indore-saathi-git-story-hrizzup.vercel.app
//   Production or a local `vercel dev`: node scripts/reel/record.mjs --url https://indore-saathi.vercel.app
//   (scripts/reel/run.sh does both steps.)
//
// Takes, in one fresh `t-*` sandbox room (spends a live run's worth of preview budget: one "Do it all for me"):
//   A  chapter 2: `?chapter=2`, the 3D arrival, cropped to the scene (make.mjs falls back to the site's own loop,
//      /3d/story-loop.mp4, when the capture is blank: headless WebGL is not guaranteed).
//   B  chapters 3 to 5 (and 6's approve): chapter 1's "Do it all for me", the page moving through the chapters on its own;
//      a chapter it never reached is filmed by its own "Do it for me" (takes B3 to B5).
//   C  chapter 6: the learning model, scrolled through slowly, so the reel ends on it.
// Then a still of every chapter that has no take (for the montage), by `?chapter=N`.
// Output: out/reel/<stamp>/ { takeA,takeB,takeC }/ frames + frames.json, marks.json, stills/. Prints the folder.
//
// B10 (REEL), `--cut portrait`: the same takes filmed from the phone layout (a 400x500 viewport, 4:5, at 2x, as a
// touch phone), so a portrait player shows the phone's own chat and panels whole instead of cropping the 16:9 reel.
// Take A is skipped (chapter 2 is the site's own 3D loop, already 4:5); while each chapter runs, the page is scrolled
// to that chapter's live part (chapter 3's chat sheet opens over it on its own). `--mock` films on the fixtures
// (`?mock=1`, no spend), for testing the recorder only.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { REPO, launch } from './paths.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = (arg('url', process.env.REEL_URL || '') || '').replace(/\/+$/, '');
if (!BASE) { console.error('usage: node scripts/reel/record.mjs --url <site> [--room t-xxxxxx] [--out dir] [--size 1600x900]'); process.exit(2); }
const HOST = new URL(BASE).host;
const TOK = process.env.VERCEL_OIDC_TOKEN || '';
const PORTRAIT = arg('cut', 'landscape') === 'portrait';
const MOCK = process.argv.includes('--mock');
const [W, H] = arg('size', PORTRAIT ? '400x500' : '1600x900').split('x').map(Number);
const DPR = PORTRAIT ? 2 : 1;
/** Portrait: what each chapter's run scrolls to once it is under way (the part of the phone layout that moves). */
const FOCUS = { 3: '#ch-3 .s-live', 4: '#ch-4 .s-live', 5: '#ch-5 .s-graphic' };
const STAMP = new Date().toISOString().replace(/[-:]/g, '').slice(0, 13);
const OUT = resolve(arg('out', join(REPO, 'out', 'reel', STAMP)));
const rnd = () => Math.random().toString(36).slice(2, 8).padEnd(6, '0');
const ROOM = arg('room', `t-${rnd()}`);
const SKIP = new Set([...(arg('skip', '') || '').split(',').filter(Boolean), ...(PORTRAIT ? ['A'] : [])]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => Date.now() / 1000;
mkdirSync(OUT, { recursive: true });

const marks = { url: BASE, room: ROOM, cut: PORTRAIT ? 'portrait' : 'landscape', size: [W, H], dpr: DPR, mock: MOCK || undefined, started: new Date().toISOString(), takes: {}, notes: [], errors: [] };
const note = (s) => { marks.notes.push(s); console.log('reel:', s); };
const saveMarks = () => writeFileSync(join(OUT, 'marks.json'), JSON.stringify(marks, null, 1));

/** The browser's screencast into `dir`: every frame as a JPEG with its timestamp (seconds since the epoch). */
async function cast(page, dir) {
  mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  const writes = [];
  let n = 0;
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    const f = `${String(n++).padStart(6, '0')}.jpg`;
    frames.push({ f, ts: metadata?.timestamp ?? now() });
    writes.push(writeFile(join(dir, f), Buffer.from(data, 'base64')));
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 84, maxWidth: W * DPR, maxHeight: H * DPR, everyNthFrame: 1 });
  return async () => {
    await cdp.send('Page.stopScreencast').catch(() => {});
    await Promise.all(writes);
    writeFileSync(join(dir, 'frames.json'), JSON.stringify(frames));
    await cdp.detach().catch(() => {});
    return frames.length;
  };
}

/** The crop of an element, in viewport pixels (even sizes, clamped to the viewport); make.mjs letterboxes it to 16:9. */
async function cropBox(page, sel) {
  const r = await page.locator(sel).first().boundingBox().catch(() => null);
  if (!r) return null;
  const x = Math.max(0, Math.round(r.x)), y = Math.max(0, Math.round(r.y));
  const w = Math.min(W - x, Math.round(r.width)) & ~1, h = Math.min(H - y, Math.round(r.height)) & ~1;
  return w > 100 && h > 100 ? { x, y, w, h } : null;
}

// Portrait: the screencast sends frames at the viewport's CSS size unless the browser itself runs at 2x.
const browser = await launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', ...(PORTRAIT ? [`--force-device-scale-factor=${DPR}`] : [])] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: PORTRAIT, hasTouch: PORTRAIT, locale: 'en-IN' });
if (TOK) await ctx.route((u) => u.host === HOST, (route) => route.continue({ headers: { ...route.request().headers(), 'x-vercel-trusted-oidc-idp-token': TOK } }));
// While filming: the "Doing it for you" bar is hidden (still read for the marks) and the pitch stays still.
await ctx.addInitScript(() => {
  const css = '.s-auto{opacity:0!important}.rz-play-pill{opacity:0!important}::-webkit-scrollbar{display:none}';
  const add = () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); };
  if (document.head) add(); else addEventListener('DOMContentLoaded', add);
});
const page = await ctx.newPage();
page.on('pageerror', (e) => marks.errors.push(String(e.message).slice(0, 200)));
const url = (q = '') => `${BASE}/?room=${ROOM}${q}${MOCK ? '&mock=1' : ''}`;
/** Portrait: bring a chapter's live part into view, just under the phone's top bar. */
const toFocus = async (n, smooth = true) => {
  if (!PORTRAIT || !FOCUS[n]) return false;
  return page.evaluate(([sel, smooth]) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (r.height < 20) return false;
    window.scrollTo({ top: Math.max(0, r.top + scrollY - 64), behavior: smooth ? 'smooth' : 'auto' });
    return true;
  }, [FOCUS[n], smooth]).catch(() => false);
};
const stillsDir = join(OUT, 'stills');
mkdirSync(stillsDir, { recursive: true });
const still = async (n) => { await page.screenshot({ path: join(stillsDir, `ch${n}.jpg`), type: 'jpeg', quality: 86 }).catch(() => {}); };
const waitSetup = async () => {
  await page.getByRole('button', { name: 'Do it all for me' }).first().waitFor({ timeout: 30000 });
  for (let i = 0; i < 120; i++) { if (await page.getByRole('button', { name: 'Do it all for me' }).first().isEnabled().catch(() => false)) return true; await sleep(250); }
  return false;
};

try {
  // ---- Take A: chapter 2, the 3D arrival ----
  if (!SKIP.has('A')) {
    await page.goto(url('&chapter=2'), { waitUntil: 'domcontentloaded' });
    await waitSetup();
    const stop = await cast(page, join(OUT, 'takeA'));
    const t0 = now();
    let canvasAt = null;
    for (let i = 0; i < 80 && !canvasAt; i++) {
      if (await page.locator('.s-scene-box canvas').first().isVisible().catch(() => false)) canvasAt = now();
      else await sleep(250);
    }
    await page.evaluate(() => document.getElementById('ch-2')?.scrollIntoView({ block: 'start' }));
    await sleep(10500);
    const region = await cropBox(page, '.s-scene-box');
    await still(2);
    const frames = await stop();
    marks.takes.A = { chapter: 2, t0, canvasAt, t1: now(), region, frames };
    note(`take A: ${frames} frames, canvas ${canvasAt ? 'seen' : 'not seen'}`);
    saveMarks();
  }

  // ---- Take B: "Do it all for me" from chapter 1 ----
  if (!SKIP.has('B')) {
    await page.goto(url(), { waitUntil: 'domcontentloaded' });
    if (!(await waitSetup())) throw new Error('the sandbox did not set up');
    await sleep(800);
    const stop = await cast(page, join(OUT, 'takeB'));
    const t0 = now();
    const seen = [];
    await page.getByRole('button', { name: 'Do it all for me' }).first().click();
    let started = false;
    let prev = '';
    const chAt = {}, focused = new Set();
    for (let i = 0; i < 900; i++) {
      const s = await page.evaluate(() => ({
        running: document.querySelector('.s-auto b')?.textContent?.trim() || '',
        done: [...document.querySelectorAll('.s-rail li')].map((li, k) => (li.classList.contains('done') ? k + 1 : 0)).filter(Boolean),
        errors: [...document.querySelectorAll('.s-note.error')].map((e) => e.textContent?.trim().slice(0, 160)),
        y: Math.round(scrollY),
      })).catch(() => null);
      if (!s) { await sleep(250); continue; }
      const t = now();
      const ch = Number((s.running.match(/^(\d)\./) || [])[1]) || 0;
      if (ch) started = true;
      if (ch && !chAt[ch]) chAt[ch] = t;
      if (ch && !focused.has(ch) && t - chAt[ch] > 2.4) { focused.add(ch); if (await toFocus(ch)) note(`portrait: chapter ${ch} scrolled to its live part`); }
      const key = `${ch}|${s.done.join(',')}|${s.errors.join('/')}`;
      if (key !== prev) { seen.push({ t, ch, done: s.done, errors: s.errors, y: s.y }); prev = key; console.log(`reel: ${(t - t0).toFixed(1)} s running ${ch || '-'} done [${s.done}] ${s.errors.join(' / ')}`); }
      if (started && !ch) break;
      await sleep(250);
    }
    const frames = await stop();
    marks.takes.B = { t0, t1: now(), seen, frames };
    note(`take B: ${frames} frames, ${seen.length} marks`);
    saveMarks();
  }

  // ---- Takes B3 to B5: a chapter "Do it all for me" did not reach, by its own "Do it for me" ----
  for (const n of [3, 4, 5]) {
    if (SKIP.has(`B${n}`) || marks.takes.B?.seen?.some((x) => x.ch === n)) continue;
    note(`chapter ${n} was not reached by Do it all for me: filming its own Do it for me`);
    await page.goto(url(`&chapter=${n}`), { waitUntil: 'domcontentloaded' });
    await waitSetup();
    await sleep(1500);
    await page.evaluate((k) => document.getElementById(`ch-${k}`)?.scrollIntoView({ block: 'start' }), n);
    const stop = await cast(page, join(OUT, `takeB${n}`));
    const t0 = now();
    await page.locator(`#ch-${n} .s-do-btn`).first().click({ timeout: 5000 }).catch(() => note(`chapter ${n}: no Do it for me button`));
    let ran = false;
    setTimeout(() => void toFocus(n), 2400);
    for (let i = 0; i < 360; i++) {
      // Busy while its label says it is working ("Doing it for you…", "Watching…").
      const label = await page.locator(`#ch-${n} .s-do-btn`).first().innerText().catch(() => '');
      const busy = /…|\.\.\./.test(label);
      if (busy) ran = true; else if (ran || i > 12) break;
      await sleep(250);
    }
    if (!(await toFocus(n))) await page.evaluate((k) => document.getElementById(`ch-${k}`)?.scrollIntoView({ block: 'start' }), n);
    await sleep(1500);
    const frames = await stop();
    marks.takes[`B${n}`] = { chapter: n, t0, t1: now(), frames, ran };
    saveMarks();
  }

  // ---- Take C: chapter 6, the learning model, scrolled through slowly ----
  if (!SKIP.has('C')) {
    if (SKIP.has('B')) { await page.goto(url('&chapter=6'), { waitUntil: 'domcontentloaded' }); await waitSetup(); await sleep(3000); }
    await page.evaluate(() => document.getElementById('ch-6')?.scrollIntoView({ block: 'start' }));
    await sleep(2500);
    const stop = await cast(page, join(OUT, 'takeC'));
    const t0 = now();
    await sleep(1200);
    // Down to the learning model's day 1 against day 90 (the last block that says "day 90"), never into "Under the
    // hood"; without one, a little over a screen.
    let dist = await page.evaluate((vh) => {
      const ch = document.getElementById('ch-6');
      if (!ch) return 0;
      const top = ch.getBoundingClientRect().top + scrollY;
      const span = Math.max(0, ch.scrollHeight - vh);
      const hood = ch.querySelector('.s-hood');
      const cap = hood ? Math.max(0, hood.getBoundingClientRect().top + scrollY - top - vh * 0.75) : span;
      let best = null;
      for (const el of ch.querySelectorAll('h2, h3, h4, p, figure, section, div, span, b')) {
        if (hood && hood.contains(el)) continue;
        if (!/day\s*90/i.test(el.textContent || '')) continue;
        const r = el.getBoundingClientRect();
        if (r.height < 10 || r.height > vh * 0.9) continue;
        const y = r.top + scrollY - top + r.height / 2 - vh / 2;
        if (!best || y > best) best = y;
      }
      return Math.max(0, Math.min(span, cap, best ?? vh * 1.2));
    }, H);
    // B10: chapter 6 is now a deck of plates and its last "day 90" block is about 4300 px down on a desktop (7000 on a
    // phone): a 10 s take would race past every plate. It ends about a screen in instead (two on the short phone
    // viewport): the forecast your issue changed, then how the model learns.
    dist = Math.min(dist, PORTRAIT ? H * 2.2 : H * 1.2);
    const steps = 150;
    for (let i = 1; i <= steps; i++) {
      const e = i / steps;
      const k = e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
      await page.evaluate((y) => window.scrollTo(0, y), Math.round((await page.evaluate(() => document.getElementById('ch-6').offsetTop)) + dist * k));
      await sleep(55);
    }
    await sleep(1800);
    await still(6);
    const frames = await stop();
    marks.takes.C = { chapter: 6, t0, t1: now(), dist, frames };
    note(`take C: ${frames} frames, scrolled ${Math.round(dist)} px`);
    saveMarks();
  }

  // ---- Where each chapter's live panel sits across the frame (0 to 1): phones show the reel cropped around it ----
  marks.focus = await page.evaluate(() => Object.fromEntries([3, 4, 5, 6].map((n) => {
    const el = document.querySelector(`#ch-${n} .s-live`);
    if (!el) return [n, null];
    const r = el.getBoundingClientRect();
    return [n, r.width > 0 ? Number(((r.left + r.width / 2) / innerWidth).toFixed(3)) : null];
  }))).catch(() => ({}));
  saveMarks();

  // ---- Stills for the montage: each chapter's finished state, by ?chapter=N in the same room (2 and 6 from their takes) ----
  for (const n of [2, 3, 4, 5, 6]) {
    if (existsSync(join(stillsDir, `ch${n}.jpg`))) continue;
    await page.goto(url(`&chapter=${n}`), { waitUntil: 'domcontentloaded' });
    await waitSetup();
    await sleep(n === 2 ? 9000 : 4000);
    await page.evaluate((k) => document.getElementById(`ch-${k}`)?.scrollIntoView({ block: 'start' }), n);
    await sleep(600);
    await toFocus(n, false);
    await sleep(1200);
    await still(n);
  }
  note('stills done');
} catch (e) {
  marks.errors.push(String(e.stack || e).slice(0, 600));
  console.error('reel: failed:', String(e.message || e).slice(0, 300));
} finally {
  marks.finished = new Date().toISOString();
  saveMarks();
  await browser.close();
  console.log(OUT);
}
