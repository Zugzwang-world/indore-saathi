// The demo video's recorder (B11 VIDEO; docs/briefs/B11-final-site-and-submission.md, "The video"). Films the story
// page of a deployed site, large (1600x900 at 2x, so a punch-in stays sharp), as the browser's own screencast (JPEG
// frames with timestamps), and writes, next to each take's frames, a track of where the things that matter sit on
// screen over time. scripts/video/cut.py then cuts each take to its narration line and punches in on those rects.
//
//   node scripts/video/film.mjs --url https://indore-saathi-xxxx.vercel.app [--out out/video/film/NAME] [--only H,B,C,D,E]
//
// Takes (one fresh `t-*` sandbox room; one "Do it all for me" is a live run's worth of the site's budget):
//   H  the landing: the hook plays in the pitch (today's website and bot, then "Indore Saathi changes that")
//   B  chapter 1's "Do it all for me", chapters 3 to 5 (and on) running on their own
//   C  chapter 6, the learning model, scrolled through slowly
//   D  how it is built (the stack plate)
//   E  the closing plate
// Rects: every 300 ms each take samples its selectors (viewport CSS pixels) into track.json. With `?capture=1` the
// site also pushes its beats to window.__beats ({ id, t, rect, line }); they are saved as beats.json and win over the
// selectors in cut.py. Production before B11 has no beats: the selectors below are the safety cut's camera.
import { mkdirSync, writeFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { REPO, launch } from '../reel/paths.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = (arg('url', '') || '').replace(/\/+$/, '');
if (!BASE) { console.error('usage: node scripts/video/film.mjs --url <site> [--out dir] [--only H,B,C,D,E] [--pace 0.8]'); process.exit(2); }
const HOST = new URL(BASE).host;
const TOK = process.env.VERCEL_OIDC_TOKEN || '';
const [W, H] = [1600, 900];
const DPR = 2;
const PACE = arg('pace', '');
const STAMP = new Date().toISOString().replace(/[-:]/g, '').slice(0, 13);
const OUT = resolve(arg('out', join(REPO, 'out', 'video', 'film', STAMP)));
const ONLY = new Set((arg('only', 'H,B,C,D,E') || '').split(',').filter(Boolean));
const rnd = () => Math.random().toString(36).slice(2, 8).padEnd(6, '0');
const ROOM = arg('room', `t-${rnd()}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => Date.now() / 1000;
mkdirSync(OUT, { recursive: true });

const marks = { url: BASE, room: ROOM, size: [W, H], dpr: DPR, started: new Date().toISOString(), takes: {}, notes: [], errors: [] };
const note = (s) => { marks.notes.push(s); console.log('film:', s); };
const saveMarks = () => writeFileSync(join(OUT, 'marks.json'), JSON.stringify(marks, null, 1));

/** What each take watches: a name, then the selectors to try in order (the first one on screen wins). */
const SEL = {
  pitch: ['.ld-pitch', '#ch-1'],
  hook: ['.hk-scene', '.hb-phone', '.hp-window', '.ld-pitch'],
  brand: ['.ld-brand'],
  ch3: ['#ch-3'], live3: ['#ch-3 .s-live'], g3: ['#ch-3 .s-graphic'],
  ch4: ['#ch-4'], live4: ['#ch-4 .s-live'], g4: ['#ch-4 .s-graphic'],
  ch5: ['#ch-5'], live5: ['#ch-5 .s-live'], g5: ['#ch-5 .s-graphic'],
  ch6: ['#ch-6'],
  stack: ['.ln-stack'], core: ['.ln-core'], agents: ['.ln-agents'], mod: ['.ln-mod'],
  close: ['.ln-close'], say: ['.ln-say'],
};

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
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 86, maxWidth: W * DPR, maxHeight: H * DPR, everyNthFrame: 1 });
  return async () => {
    await cdp.send('Page.stopScreencast').catch(() => {});
    await Promise.all(writes);
    writeFileSync(join(dir, 'frames.json'), JSON.stringify(frames));
    await cdp.detach().catch(() => {});
    return frames.length;
  };
}

/** Sample every selector's rect (and the running chapter, and the beats) every 300 ms until stop() is called. */
function tracker(page, dir) {
  const track = [];
  let on = true;
  const loop = (async () => {
    while (on) {
      const s = await page.evaluate((sel) => {
        const rects = {};
        for (const [k, list] of Object.entries(sel)) {
          for (const q of list) {
            const el = document.querySelector(q);
            if (!el) continue;
            const r = el.getBoundingClientRect();
            if (r.width < 40 || r.height < 40 || r.bottom < 0 || r.top > innerHeight) continue;
            rects[k] = [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)];
            break;
          }
        }
        const running = document.querySelector('.s-auto b')?.textContent?.trim() || '';
        return { rects, ch: Number((running.match(/^(\d)\./) || [])[1]) || 0, y: Math.round(scrollY), beats: (window.__beats || []).length };
      }, SEL).catch(() => null);
      if (s) track.push({ t: now(), ...s });
      await sleep(300);
    }
  })();
  return async () => {
    on = false;
    await loop;
    const beats = await page.evaluate(() => window.__beats || []).catch(() => []);
    writeFileSync(join(dir, 'track.json'), JSON.stringify(track));
    if (beats.length) writeFileSync(join(dir, 'beats.json'), JSON.stringify(beats));
    return { samples: track.length, beats: beats.length };
  };
}

const browser = await launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', `--force-device-scale-factor=${DPR}`] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, locale: 'en-IN' });
if (TOK) await ctx.route((u) => u.host === HOST, (route) => route.continue({ headers: { ...route.request().headers(), 'x-vercel-trusted-oidc-idp-token': TOK } }));
// While filming: the "Doing it for you" bar is hidden (still read for the chapter), no scrollbars.
await ctx.addInitScript(() => {
  const css = '.s-auto{opacity:0!important}::-webkit-scrollbar{display:none}';
  const add = () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); };
  if (document.head) add(); else addEventListener('DOMContentLoaded', add);
});
const page = await ctx.newPage();
page.on('pageerror', (e) => marks.errors.push(String(e.message).slice(0, 200)));
const url = (q = '') => `${BASE}/?room=${ROOM}&capture=1${PACE ? `&pace=${PACE}` : ''}${q}`;
const waitSetup = async () => {
  await page.getByRole('button', { name: 'Do it all for me' }).first().waitFor({ timeout: 30000 });
  for (let i = 0; i < 120; i++) { if (await page.getByRole('button', { name: 'Do it all for me' }).first().isEnabled().catch(() => false)) return true; await sleep(250); }
  return false;
};
/** Film one take: cast + track around `body`. */
async function take(id, body) {
  const dir = join(OUT, `take${id}`);
  const stopCast = await cast(page, dir);
  const stopTrack = tracker(page, dir);
  const t0 = now();
  let err = null;
  try { await body(); } catch (e) { err = String(e.message || e).slice(0, 300); marks.errors.push(`take ${id}: ${err}`); }
  const tr = await stopTrack();
  const frames = await stopCast();
  marks.takes[id] = { t0, t1: now(), frames, ...tr, err };
  note(`take ${id}: ${frames} frames, ${tr.samples} samples, ${tr.beats} beats${err ? `, error ${err}` : ''}`);
  saveMarks();
}
const scrollToEl = (q, block = 'start') => page.evaluate(([q, block]) => document.querySelector(q)?.scrollIntoView({ block, behavior: 'smooth' }), [q, block]);

try {
  await page.goto(url(), { waitUntil: 'domcontentloaded' });
  if (!(await waitSetup())) throw new Error('the sandbox did not set up');

  // ---- H: the landing, the hook playing in the pitch ----
  if (ONLY.has('H')) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await take('H', async () => { await sleep(Number(arg('hook-s', '26')) * 1000); });
  }

  // ---- B: "Do it all for me" ----
  if (ONLY.has('B')) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(600);
    await take('B', async () => {
      await page.getByRole('button', { name: 'Do it all for me' }).first().click();
      let started = false, prev = -1;
      for (let i = 0; i < 1400; i++) {
        const ch = await page.evaluate(() => Number(((document.querySelector('.s-auto b')?.textContent || '').match(/^(\d)\./) || [])[1]) || 0).catch(() => 0);
        if (ch !== prev) { console.log(`film: B running ${ch || '-'} at ${new Date().toISOString().slice(11, 19)}`); prev = ch; }
        if (ch) started = true;
        if (ch >= 6 && !ONLY.has('B6')) { await sleep(4000); break; } // chapter 6 is filmed slowly by take C
        if (started && !ch) break;
        await sleep(250);
      }
      await sleep(1200);
    });
  }

  // ---- C: chapter 6, scrolled through slowly (down to the stack, not past it) ----
  if (ONLY.has('C')) {
    await page.evaluate(() => document.getElementById('ch-6')?.scrollIntoView({ block: 'start' }));
    await sleep(2500);
    await take('C', async () => {
      await sleep(1500);
      const [top, end] = await page.evaluate(() => {
        const ch = document.getElementById('ch-6');
        const stack = document.querySelector('.ln-stack');
        const t = ch.getBoundingClientRect().top + scrollY;
        const e = stack ? stack.getBoundingClientRect().top + scrollY - innerHeight * 0.9 : t + ch.scrollHeight * 0.6;
        return [t, Math.max(t, e)];
      });
      const steps = 360;
      for (let i = 1; i <= steps; i++) {
        const e = i / steps;
        await page.evaluate((y) => window.scrollTo(0, y), Math.round(top + (end - top) * e));
        await sleep(70);
      }
      await sleep(1500);
    });
  }

  // ---- D: how it is built ----
  if (ONLY.has('D')) {
    await scrollToEl('.ln-stack', 'center');
    await sleep(1800);
    await take('D', async () => { await sleep(12000); });
  }

  // ---- E: the closing ----
  if (ONLY.has('E')) {
    await scrollToEl('.ln-close', 'center');
    await sleep(600);
    await take('E', async () => { await sleep(12000); });
  }
} catch (e) {
  marks.errors.push(String(e.stack || e).slice(0, 600));
  console.error('film: failed:', String(e.message || e).slice(0, 300));
} finally {
  marks.finished = new Date().toISOString();
  saveMarks();
  await browser.close();
  console.log(OUT);
}
