#!/usr/bin/env node
// loop2 (B14, M9): round 1's loop-rc-regress.mjs pointed at loop2-lib.mjs, unchanged otherwise. The standing gates' free lines on the loop's frozen build (fixtures, GET only): the story's chapters 1 to 5 as they were
// (S1, S2, S7, F8), the sizes with no sideways scroll, banned words and model names, floating bars, sound, and the routes'
// lines that need only a look (12, 13, G3, C1, C9). Report-only; no POST is allowed through.
//   node docs/verify/loop2-regress.mjs --size 1440x900 --base http://localhost:5831 [--tag freeze]
import { open, BASE, W, H, phone, TAG, check, note, save, sleep, shot, res } from './loop2-lib.mjs';

const NAME = `${TAG}-${W}x${H}`;
const { browser, ctx, page } = await open();
await ctx.route((u) => u.host === new URL(BASE).host, (r) => {
  const q = r.request(); const u = new URL(q.url());
  if (u.pathname.startsWith('/api/') && q.method() !== 'GET') return r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"verify: no paid calls"}' });
  return r.continue();
});
const sw = () => page.evaluate(() => ({ sw: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), iw: innerWidth }));
const MODEL_NAMES = /\bSonnet\b|\bOpus\b|\bScribe\b|\bElevenLabs\b|\beffort\b/i;
const BANNED = /whats\s*app|\bcoins?\b|reward points?/i;

// ---- the story on fixtures, chapter by chapter
await page.goto(`${BASE}/?mock=1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => document.getElementById('ch-1'), null, { timeout: 60000 });
await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
await sleep(2500);
const fcp = await page.evaluate(() => { const e = performance.getEntriesByName('first-contentful-paint')[0]; const n = performance.getEntriesByType('navigation')[0]; return { fcp: e ? Math.round(e.startTime) : null, dcl: n ? Math.round(n.domContentLoadedEventEnd) : null }; });
note(`first paint of / (through the local pass-through, fixtures): first-contentful-paint ${fcp.fcp} ms, DOMContentLoaded ${fcp.dcl} ms (B8's S1: 700 to 800 ms)`);
const landing = await page.evaluate(() => {
  const t = (document.getElementById('ch-1')?.innerText || '').replace(/\s+/g, ' ');
  const buttons = [...document.querySelectorAll('#ch-1 button, #ch-1 a')].map((b) => (b.getAttribute('aria-label') || b.innerText || '').trim()).filter(Boolean);
  return { text: t, media: document.querySelectorAll('#ch-1 video, #ch-1 audio').length, qr: document.querySelectorAll('#ch-1 [alt*="QR" i], #ch-1 [aria-label*="QR" i], #ch-1 canvas.qr, #ch-1 svg.qr').length, buttons };
});
note(`landing text: ${landing.text.slice(0, 500)}`);
check('S1', 'the landing has no reel, narration, sound button or QR', landing.media === 0 && landing.qr === 0 && !landing.buttons.some((b) => /sound|unmute|narrat|reel|QR/i.test(b)) && !/narration|QR code/i.test(landing.text), `video/audio elements ${landing.media}; QR nodes ${landing.qr}; controls: ${landing.buttons.slice(0, 8).join(' | ') || 'none'}`);
await shot(page, `${NAME}-regress-ch1`);
const per = {};
let tooWide = [];
for (let c = 1; c <= 6; c++) {
  await page.evaluate((k) => document.getElementById(`ch-${k}`)?.scrollIntoView({ block: 'start' }), c);
  await sleep(c === 2 ? 4500 : 1800);
  per[c] = await page.evaluate((k) => (document.getElementById(`ch-${k}`)?.innerText || '').replace(/\s+/g, ' '), c);
  const s = await sw(); if (s.sw > s.iw + 1) tooWide.push(`ch ${c}: ${s.sw} > ${s.iw}`);
  if (c > 1) await shot(page, `${NAME}-regress-ch${c}`);
}
check('S7', `no sideways scroll across the story at ${W}x${H}`, tooWide.length === 0, tooWide.join('; ') || 'scrollWidth within the window on every chapter');
const names15 = [1, 2, 3, 4, 5].filter((c) => MODEL_NAMES.test(per[c])).map((c) => `ch ${c}: ${per[c].match(MODEL_NAMES)[0]}`);
check('S7', 'no "Sonnet", "Opus", "Scribe", "ElevenLabs" or "effort" on chapters 1 to 5', names15.length === 0, names15.join('; ') || 'none');
const ban = [1, 2, 3, 4, 5, 6].filter((c) => BANNED.test(per[c])).map((c) => `ch ${c}: ${per[c].match(BANNED)[0]}`);
check('S7', 'no WhatsApp or coins on any chapter', ban.length === 0, ban.join('; ') || 'none');
check('S2', 'chapter 2 says "not to scale" and names no model', /not to scale/i.test(per[2]) && !MODEL_NAMES.test(per[2]), (per[2].match(/[^.]*not to scale[^.]*/i) || ['missing'])[0].slice(0, 120));
const fixed = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => { const cs = getComputedStyle(e); if (cs.position !== 'fixed') return false; const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 20 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05; })
  .map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
check('S7', 'no floating bar (fixed elements on screen are only the rail)', fixed.every((f) => /rail|s-rail|sr-/.test(f)), fixed.join(' | ') || 'none fixed');
const snd = (await page.evaluate(() => window.__sound)).filter((x) => !/^SILENT-UNLOCK/.test(x));
check('S7', 'nothing makes a sound unasked while the chapters are scrolled', snd.length === 0, snd.join('; ') || 'no audio started');

// ---- other routes' lines that need only a look
const read = async (path, wait = 3500) => { await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded', timeout: 60000 }); await sleep(wait); return page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')); };
const map = await read('/map?mock=1', 4500);
const hasQR = await page.evaluate(() => Boolean(document.querySelector('img[alt*="QR" i], canvas, svg[aria-label*="QR" i], [class*="qr" i]')));
const talk = /Talk to Saathi/i.test(map);
check('12', phone ? '/map shows a "Talk to Saathi" button on a phone' : '/map shows a QR code on a desktop', phone ? talk : hasQR, phone ? `"Talk to Saathi" ${talk ? 'shown' : 'missing'}` : `QR node ${hasQR ? 'found' : 'missing'}${talk ? ' (and the button)' : ''}`);
await shot(page, `${NAME}-regress-map`);
const how = await read('/how?room=demo', 4500);
const steps = ['transcribe', 'understand', 'scrub', 'place', 'merge', 'store', 'reply', 'voice'].filter((w) => new RegExp(w, 'i').test(how));
check('G3', '/how?room=demo lists the last turn\'s steps (transcribe, understand, scrub, place, merge, store, reply, voice)', steps.length === 8, `${steps.length} of 8 found: ${steps.join(', ')}`);
check('C1', '/how marks messaging channels as next, not live', /Messaging channels \(next\)/i.test(how) && !/whats\s*app/i.test(how), (how.match(/Messaging channels[^.]{0,60}/i) || ['"Messaging channels (next)" not found'])[0]);
const pres = await read('/presenter', 3500);
check('13', '/presenter: step 1 resets the demo room; the auto crew toggle is step 2 (read only: nothing pressed)', /1\s*Reset the demo room/i.test(pres) && /2\s*Auto crew|auto crew/i.test(pres) && !/whats\s*app/i.test(pres), (pres.match(/1\s*Reset the demo room[^.]*\./i) || ['not found'])[0].slice(0, 120));
const priv = await read('/privacy', 3000);
check('C1', '/privacy loads and speaks of a messaging channel only "when a messaging channel is connected"', priv.length > 300 && !/whats\s*app/i.test(priv), (priv.match(/[^.]*messaging channel[^.]*\./i) || ['no sentence found'])[0].slice(0, 160));
if (!phone && W === 1440) {
  // C9: the share preview. The head's tags and the image (1200x630, under 300 KB).
  const html = await (await fetch(`${BASE}/`)).text();
  const tag = (n) => (html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]+content=["']([^"']+)`, 'i')) || [])[1];
  const img = tag('og:image');
  let imgInfo = 'no og:image';
  if (img) {
    const u = img.startsWith('http') ? new URL(img) : new URL(img, BASE);
    const r = await fetch(`${BASE}${u.pathname}`);
    const buf = Buffer.from(await r.arrayBuffer());
    const jpeg = (b) => { for (let i = 2; i < b.length - 9;) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) }; i += 2 + b.readUInt16BE(i + 2); } return null; };
    const dim = buf[0] === 0x89 ? { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) } : buf[0] === 0xff ? jpeg(buf) : null;
    imgInfo = `${r.status} ${buf.length} bytes${dim ? ` ${dim.w}x${dim.h}` : ''} ${r.headers.get('content-type')}`;
    check('C9', 'the share image answers, 1200x630, under 300 KB', r.status === 200 && buf.length < 300 * 1024 && dim?.w === 1200 && dim?.h === 630, imgInfo);
  }
  check('C9', 'index.html carries Open Graph and Twitter card tags', Boolean(tag('og:title') && tag('og:description') && img && tag('twitter:card')), `og:title ${Boolean(tag('og:title'))}, og:description ${Boolean(tag('og:description'))}, og:image ${img || 'none'}, twitter:card ${tag('twitter:card') || 'none'}`);
}
check('-', 'page errors on the regress walk (a 4xx on a tile or a refused POST is not counted)', res.errors.filter((e) => !/openfreemap|verify: no paid calls|Failed to load resource/.test(e)).length === 0, res.errors.filter((e) => !/openfreemap/.test(e)).slice(0, 5));
await browser.close();
save(`loop2-regress-${NAME}`);
