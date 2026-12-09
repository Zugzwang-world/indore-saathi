#!/usr/bin/env node
// "Do it all for me" from the mark's menu: the whole story, chapter by chapter, to chapter 6's future page. Fixtures (free)
// or --live (a real room: real AI turns on the preview's budget). Reports the time, the chapters passed, the end state.
//   node docs/verify/loop-rc-all.mjs [--live] [--size 1440x900] [--tag all]
import { open, BASE, W, H, TAG, check, note, save, sleep, snap, shot, flag, res } from './loop-rc-lib.mjs';

const LIVE = flag('live');
const room = 't-' + Array.from({ length: 6 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('');
const getJSON = async (path) => { const r = await fetch(`${BASE}${path}`); return r.ok ? r.json() : null; };
const spend = async () => { const h = await getJSON('/api/health'); return h ? Object.fromEntries(h.spend.map((s) => [s.provider, s.total_usd])) : {}; };
const sp0 = await spend();
const NAME = `${TAG}-${LIVE ? 'live' : 'fx'}-${W}x${H}`;
const { browser, page } = await open();
await page.goto(LIVE ? `${BASE}/?room=${room}` : `${BASE}/?mock=1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 60000 }).catch(() => {});
await sleep(4000);
const chapterOnScreen = () => page.evaluate(() => { let best = 0, bn = 0; for (let n = 1; n <= 6; n++) { const r = document.getElementById(`ch-${n}`)?.getBoundingClientRect(); if (!r) continue; const v = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)); if (v > best) { best = v; bn = n; } } return bn; });
await page.getByRole('button', { name: /presenter's menu/i }).click();
await sleep(400);
await shot(page, `${NAME}-menu`);
const items = await page.getByRole('menuitem').allInnerTexts();
check('L8', 'the mark\'s menu offers Start over and Do it all for me', items.some((t) => /Do it all for me/.test(t)) && items.some((t) => /Start over/.test(t)), items.join(' | '));
const t0 = Date.now();
await page.getByRole('menuitem', { name: 'Do it all for me' }).click();
const trail = []; let end = null;
for (let i = 0; i < 1100 && !end; i++) {
  await sleep(500);
  const c = await chapterOnScreen(); const s = await snap(page);
  if (trail[trail.length - 1] !== c) { trail.push(c); await shot(page, `${NAME}-all-ch${c}`); }
  if (s?.at === 7 && c === 6) { await sleep(9000); end = { ms: Date.now() - t0, snap: await snap(page) }; }
}
check('L8', '"Do it all for me" reaches the future page (chapter 6, screen 7)', Boolean(end) && end.snap?.at === 7, end ? `after ${(end.ms / 1000).toFixed(0)} s; chapters on screen in order: ${trail.join(' > ')}; ${JSON.stringify(end.snap)}` : `never; chapters: ${trail.join(' > ')}`);
await shot(page, `${NAME}-all-end`);
const txt = await page.evaluate(() => document.getElementById('ch-6')?.innerText.replace(/\s+/g, ' ').slice(0, 300));
note(`chapter 6 at the end: ${txt}`);
const done = await page.evaluate(() => [...document.querySelectorAll('nav.s-rail ol li')].map((li) => li.className));
note(`rail classes at the end: ${done.join(' | ')}`);
const sound = (await page.evaluate(() => window.__sound)).filter((x) => !/^SILENT-UNLOCK/.test(x));
check('L8', 'nothing made a sound during Do it all for me', sound.length === 0, sound.join('; ') || 'no audio started');
const sp1 = await spend();
note(`spend: anthropic +${(sp1.anthropic - sp0.anthropic).toFixed(3)}, elevenlabs +${((sp1.elevenlabs ?? 0) - (sp0.elevenlabs ?? 0)).toFixed(3)} (shared ledger)`);
check('-', 'page errors', res.errors.length === 0, res.errors.slice(0, 6));
await browser.close();
save(`loop-rc-all-${NAME}`);
