#!/usr/bin/env node
// Gate L, live: as the presenter walks it. A fresh room, chapter 3's "Do it for me" (the bins report: a real AI turn on the
// preview's budget), then the keys through chapters 4 and 5 to chapter 6, then the six beats with his own report as the thread.
// Typed/clicked only; no voice is asked for. Spend is read from /api/health before and after each stage.
//   node docs/verify/loop-rc-live.mjs [--base http://localhost:5811] [--size 1440x900] [--tag live]
import { open, BASE, W, H, TAG, check, note, save, sleep, snap, shot, waitFor, waitHeld, stageText, judge, res, flag } from './loop-rc-lib.mjs';

const room = 't-' + Array.from({ length: 6 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('');
const NAME = `${TAG}-${W}x${H}`;
const getJSON = async (path) => { const r = await fetch(`${BASE}${path}`); return r.ok ? r.json() : null; };
const spend = async () => { const h = await getJSON('/api/health'); return h ? Object.fromEntries(h.spend.map((s) => [s.provider, s.total_usd])) : {}; };
const sp0 = await spend();
note(`room ${room}; spend before: ${JSON.stringify(sp0)}`);

const { browser, page } = await open();
await page.goto(`${BASE}/?room=${room}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => Boolean(window.__loop) || document.getElementById('ch-3'), null, { timeout: 60000 }).catch(() => {});
await sleep(4000);
const chapterOnScreen = () => page.evaluate(() => {
  let best = 0, bn = 0;
  for (let n = 1; n <= 6; n++) { const r = document.getElementById(`ch-${n}`)?.getBoundingClientRect(); if (!r) continue; const v = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)); if (v > best) { best = v; bn = n; } }
  return bn;
});

// ---- chapter 3: the bins by "Do it for me"
await page.evaluate(() => document.getElementById('ch-3')?.scrollIntoView({ block: 'start' }));
await sleep(2500);
const btn = page.locator('#ch-3 button', { hasText: 'Do it for me' }).first();
check('S3', 'chapter 3 has "Do it for me"', (await btn.count()) > 0, 'button found');
await shot(page, `${NAME}-ch3-before`);
await btn.click();
const t3 = Date.now();
let upd = null;
for (let i = 0; i < 40 && !upd; i++) {
  await sleep(4000);
  const f = await getJSON(`/api/model/forecast?room=${room}`);
  if (f?.update) upd = f;
  if (i === 3) await shot(page, `${NAME}-ch3-run-16s`);
}
// The presenter waits for the run to finish ("Doing it for you…" back to the button) before he steps on.
let runEnded = false;
for (let i = 0; i < 60 && !runEnded; i++) { await sleep(2000); runEnded = !(await page.evaluate(() => (document.getElementById('ch-3')?.innerText || '').includes('Doing it for you'))); }
check('S3', 'chapter 3\'s run finishes by itself (the bins: report, voice, photo; "Doing it for you…" ends)', runEnded, `ended ${Math.round((Date.now() - t3) / 1000)} s after the tap`);
await sleep(2500);
await shot(page, `${NAME}-ch3-after`);
if (flag('typed')) {
  // S3: his women's-safety report and his traffic report, typed into the phone's composer.
  const composer = page.locator('#ch-3').getByPlaceholder(/Type what you/i).first();
  for (const [k, text] of [['women', 'Raat ko yahan akele chalna ladkiyon ke liye safe nahi'], ['traffic', 'Rajwada ke paas bahut traffic jam hai, gaadiyan phanse hain']]) {
    try {
      await composer.fill(text); await composer.press('Enter');
      await sleep(22000);
      await shot(page, `${NAME}-ch3-typed-${k}`);
      const t = await page.evaluate(() => (document.getElementById('ch-3')?.innerText || '').replace(/\s+/g, ' '));
      note(`typed ${k}: chapter 3 now reads: ...${t.slice(-420)}`);
    } catch (e) { note(`typed ${k} failed: ${String(e).split('\n')[0].slice(0, 140)}`); }
  }
  // The keys never act while the focus is in the phone's composer (stage.ts): the presenter clicks away before he steps on.
  const was = await page.evaluate(() => { const a = document.activeElement; const inField = Boolean(a && a !== document.body && a.closest('input, textarea')); if (inField) a.blur(); return inField; });
  note(`after typing, the focus was in the composer (the stage keys are blocked there by design): ${was}; the walk clicks away before stepping on`);
  const pins = await getJSON(`/api/pins?room=${room}`).catch(() => null);
  note(`pins in the room: ${pins ? JSON.stringify(pins).slice(0, 300) : 'route not read'}`);
}
const sp1 = await spend();
check('S3', 'the bins report lands: the room\'s forecast carries "Updated from your issue"', Boolean(upd), upd ? `after ${Math.round((Date.now() - t3) / 1000)} s; place ${upd.update.place_name}, slot ${upd.update.slot}, rank ${upd.update.rank.before}->${upd.update.rank.after}` : 'no update within 160 s');
note(`spend after chapter 3: anthropic +${(sp1.anthropic - sp0.anthropic).toFixed(3)}, elevenlabs +${((sp1.elevenlabs ?? 0) - (sp0.elevenlabs ?? 0)).toFixed(3)} (other sessions share this ledger)`);
const ch3 = await page.evaluate(() => (document.getElementById('ch-3')?.innerText || '').replace(/\s+/g, ' ').slice(0, 600));
note(`chapter 3 text: ${ch3}`);

// ---- the keys, from chapter 3 to chapter 6
const trail = [];
let reached = false;
for (let i = 1; i <= 90 && !reached; i++) {
  await page.keyboard.press('ArrowRight');
  await sleep(2300);
  const cur = await chapterOnScreen();
  if (trail[trail.length - 1] !== cur) { trail.push(cur); await shot(page, `${NAME}-keys-ch${cur}-press${i}`); }
  if (cur === 6) { await sleep(2500); reached = (await chapterOnScreen()) === 6; }
  if (i % 12 === 0) { const s = await spend(); if (s.anthropic - sp0.anthropic > 0.8) { note('spend guard: stopped the key walk'); break; } }
}
check('L1', 'the keys carry the walk from chapter 3 to chapter 6 (→ presses through chapters 4 and 5)', reached, `chapters on screen, in order: ${trail.join(' > ')}`);
const sp2 = await spend();
note(`spend after the key walk: anthropic +${(sp2.anthropic - sp0.anthropic).toFixed(3)} in all`);
if (!reached) { await browser.close(); save(`loop-rc-live-${NAME}`); process.exit(1); }

// ---- chapter 6 with his own report
const s0 = await snap(page);
check('L1', 'chapter 6 opens on the arrival after the keys (idle)', s0?.at === 0 && s0?.state === 'idle', JSON.stringify(s0));
await shot(page, `${NAME}-live-arrival`);
const fc = await getJSON(`/api/model/forecast?room=${room}`);
const u = fc?.update;
check('L4', 'the live forecast has his update', Boolean(u), u ? JSON.stringify({ place: u.place_name, slot: u.slot, rank: u.rank, p_any: u.p_any, moved: u.features.filter((f) => f.before !== f.after).map((f) => `${f.name} ${f.before}->${f.after}`) }) : 'none');
const valueOf = (v) => (Number.isInteger(v) ? String(v) : Math.abs(v) < 1 ? v.toFixed(2) : v.toFixed(1));
const pct = (p) => `${Math.round(p * 100)}%`;
const posters = {};
async function walkBeats(label) {
  const out = {};
  for (let b = 1; b <= 6; b++) {
    await page.keyboard.press('ArrowRight'); await sleep(700);
    await page.keyboard.press('ArrowRight');
    const held = await waitHeld(page, b, 4000);
    await sleep(500);
    const st = await stageText(page);
    const j = judge(st);
    out[b] = st.items.map((i) => i.text);
    check('L3', `${label} beat ${b} poster: nothing under 18 px, nothing outside the stage`, Boolean(held) && j.small.length === 0 && j.outside.length === 0, `${j.n} texts, smallest ${j.min}px; small ${j.small.join('; ') || 'none'}; outside ${j.outside.join('; ') || 'none'}`);
    await shot(page, `${NAME}-${label}-poster-${b}`);
    if (b === 2) out.bigNumbers = st.items.filter((i) => i.svg && /^-?\d+(\.\d+)?$/.test(i.text)).map((i) => ({ text: i.text, size: i.size }));
  }
  return out;
}
Object.assign(posters, await walkBeats('live'));
const t1 = (b) => (posters[b] || []).join(' | ');
// L4: his own report is the thread
const sample = /Sample report/.test(t1(1));
check('L5', 'his own report is the thread, so no "Sample report" label (the room has a live update)', Boolean(u) ? !sample : sample, sample ? 'label shows' : 'no label');
const words = u ? (t1(2).match(/dustbin|bins|bhar|kachra|Rajwada|stall|thel/i) || [''])[0] : '';
check('L4', 'beat 2: his own words are on the chip', /dustbin|bin|bhar|kachra|Rajwada|thel|garbage|कूड़ा|डस्टबिन/i.test(t1(2)), t1(2).slice(0, 220));
if (u) {
  const moved = u.features.filter((f) => f.before !== f.after);
  const allowed = new Set(moved.flatMap((f) => [valueOf(f.before), valueOf(f.after)]));
  const big = (posters.bigNumbers || []).map((x) => x.text).filter((x) => /^-?\d+(\.\d+)?$/.test(x));
  // the numbers beside the chip in amber: only moved features' before/after, at most three pairs
  const strays = big.filter((n) => !allowed.has(n) && !['18'].includes(n));
  check('L4', 'beat 2: the amber before/after numbers are the update\'s moved features (at most three pairs)', moved.length === 0 ? big.filter((n) => n !== '18').length === 0 : strays.length === 0, `moved ${moved.length}: ${moved.map((f) => `${f.name} ${valueOf(f.before)}->${valueOf(f.after)}`).join(', ') || 'none'}; big numbers on the poster: ${big.join(', ')}`);
  const need = [pct(u.p_any.before), pct(u.p_any.after)];
  const p5 = t1(5);
  check('L4', 'beat 5: his row shows the chance tonight before and after, equal to the update', need.every((n) => p5.includes(n)), `update p_any ${u.p_any.before}->${u.p_any.after} = ${need.join(' -> ')}; poster text has: ${(p5.match(/\d+%/g) || []).join(', ') || 'no percent'}`);
  const place = u.place_name;
  check('L4', 'beat 5: his place is named on the list', p5.replace(/\s+/g, ' ').includes(place.split(' ')[0]), `place ${place}`);
  const rankMoved = u.rank.before !== u.rank.after && u.rank.before > 0 && u.rank.after > 0;
  note(`his rank ${u.rank.before} -> ${u.rank.after} (a climb on the list only if it moved: ${rankMoved})`);
}
check('L5', 'beat 5: "Simulated replay" by the time to fix', /Simulated replay/.test(t1(5)), (t1(5).match(/Simulated replay[^|]*/) || ['missing'])[0]);
check('L5', 'beat 4: "Trained once"', /Trained once/.test(t1(4)), 'text');
check('L5', 'beat 6: Rang Panchami\'s date', /27 Mar 2027/.test(t1(6)), (t1(6).match(/27 Mar 2027/) || ['missing'])[0]);
// future page, then the sizes
await page.keyboard.press('ArrowRight'); await sleep(9000);
await shot(page, `${NAME}-live-future`);
const sound = (await page.evaluate(() => window.__sound)).filter((x) => !/^SILENT-UNLOCK/.test(x));
check('L8', 'nothing made a sound unasked across chapters 3 to 6', sound.length === 0, sound.length ? sound.join('; ') : 'no audio started');

// the same thread at the other two sizes (same browser, same report): his chip and the live numbers must hold
for (const [w, h] of [[1920, 1080], [1280, 720]]) {
  await page.setViewportSize({ width: w, height: h });
  await sleep(1200);
  await page.evaluate(() => { document.getElementById('ch-6')?.scrollIntoView({ block: 'start' }); window.__loop.go(0, false); });
  await sleep(1500);
  const o = await walkBeats(`live-${w}x${h}`);
  const own = u ? !/Sample report/.test(Object.values(o).filter(Array.isArray).map((a) => a.join(' ')).join(' ')) : true;
  check('L4', `${w}x${h}: his own report still the thread`, own, own ? 'no sample label' : 'sample label showed');
}
const sp3 = await spend();
note(`spend in all: anthropic +${(sp3.anthropic - sp0.anthropic).toFixed(3)}, elevenlabs +${((sp3.elevenlabs ?? 0) - (sp0.elevenlabs ?? 0)).toFixed(3)} (a shared ledger: other sessions' calls count too)`);
check('-', 'page errors on the live walk', res.errors.length === 0, res.errors.slice(0, 6));
await browser.close();
save(`loop-rc-live-${NAME}`);
