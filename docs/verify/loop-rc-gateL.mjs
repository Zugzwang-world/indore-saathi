#!/usr/bin/env node
// Gate L on fixtures (free), at one size: L1 the arrival, L2 stepping by the keys, L3 each poster (text size and frame),
// L5 honest labels and banned words, the phone's list (under 700 px), reduced motion, sound, sideways scroll.
//   node docs/verify/loop-rc-gateL.mjs --size 1440x900 [--reduced] [--base http://localhost:5811] [--tag name]
import { open, BASE, W, H, phone, TAG, check, note, save, sleep, snap, shot, waitFor, waitHeld, onChapter, stageText, judge, flag, res } from './loop-rc-lib.mjs';

const REDUCED = flag('reduced');
const NAME = `${TAG}-${W}x${H}${REDUCED ? '-reduced' : ''}`;
const { browser, ctx, page } = await open({ reduced: REDUCED });
await page.goto(`${BASE}/?mock=1&chapter=6`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 45000 }).catch(() => {});
await sleep(3500);
const sideways = async (tag) => {
  const o = await page.evaluate(() => ({ sw: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), iw: innerWidth }));
  return { ok: o.sw <= o.iw + 1, ...o, tag };
};

const BEAT_TITLES = ['Reports come in from all over Indore', 'Each report becomes signals', 'Six months of Indore, simulated', 'Decision trees learn the patterns', 'Crews go out before the complaints', 'Ninety days later, the same question'];
const BANNED = [/retrains?\b/i, /accurate/i, /trained on citizens/i, /\bMAE\b/, /cleanest/i, /whats\s*app/i, /\bcoins?\b/i, /reward points?/i, /\bpoints\b/i, /\bSonnet\b|\bOpus\b|\bScribe\b|\bElevenLabs\b|\beffort\b/i, /\d+\s?%/];

// ---------------------------------------------------------------- the phone: the posters' list (L8)
if (phone) {
  const t = await page.evaluate(() => {
    const root = document.querySelector('#ch-6 .lp-root');
    return { narrow: Boolean(root?.classList.contains('lp-narrow')), text: (document.getElementById('ch-6')?.innerText || '') };
  });
  const titles = BEAT_TITLES.filter((x) => t.text.includes(x));
  check('L8', 'phone: the posters as a list (lp-narrow)', t.narrow, `narrow=${t.narrow}`);
  check('L8', 'phone: all six beat titles and the future page show', titles.length === 6 && t.text.includes('We built it for Indore.'), `${titles.length} of 6 titles; future title ${t.text.includes('We built it for Indore.')}`);
  check('L8', 'phone: the simulated label sits over the list', /simulated/i.test(t.text), /simulated/i.test(t.text) ? 'yes' : 'missing');
  const sw = await sideways('phone ch-6');
  check('L8', 'phone: no sideways scroll', sw.ok, `scrollWidth ${sw.sw} at ${sw.iw}`);
  // The smallest text in the list (the brief's known limit: about 358 px posters, words 9 to 18 px).
  const sz = await page.evaluate(() => { const els = [...document.querySelectorAll('#ch-6 .lp-narrow svg text')]; const s = els.map((e) => { const m = e.getScreenCTM(); return parseFloat(getComputedStyle(e).fontSize) * (m ? Math.hypot(m.a, m.b) : 1); }); return { n: s.length, min: s.length ? Math.round(Math.min(...s) * 10) / 10 : null }; });
  check('L3', 'phone: smallest drawn word in the list (known limit, not a gate line)', null, `${sz.n} words, smallest ${sz.min}px`);
  const el = await page.$('#ch-6');
  await el?.scrollIntoViewIfNeeded();
  for (const [i, y] of [[0, 0], [1, 700], [2, 1500], [3, 2300], [4, 3100], [5, 3900], [6, 4700]]) {
    await page.evaluate((yy) => { const c = document.getElementById('ch-6'); window.scrollTo(0, c.getBoundingClientRect().top + scrollY + yy); }, y);
    await sleep(500);
    await shot(page, `${NAME}-list-${i}`);
  }
  // The keys on a phone: nothing may break (no stage to step, but a press must not throw).
  await page.keyboard.press('ArrowRight'); await sleep(300);
  const snd = (await page.evaluate(() => window.__sound)).filter((x) => !/^SILENT-UNLOCK/.test(x));
  check('L8', 'phone: nothing makes a sound unasked', snd.length === 0, snd.length ? snd.join('; ') : 'no audio started');
  check('-', 'page errors', res.errors.length === 0, res.errors.slice(0, 4));
  await browser.close();
  save(`loop-rc-gateL-${NAME}`);
  process.exit(0);
}

// ---------------------------------------------------------------- L1 the arrival
const s0 = await snap(page);
check('L1', 'opens on the arrival, idle', s0?.at === 0 && s0?.state === 'idle', JSON.stringify(s0));
const ch6 = await page.evaluate(() => {
  const c = document.getElementById('ch-6'); const r = c?.getBoundingClientRect();
  const root = c?.querySelector('.lp-root'); const dial = c?.querySelector('.lp-dialwrap')?.getBoundingClientRect();
  const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target && c?.contains(a.effect.target))
    .map((a) => `${a.animationName || a.constructor.name}@${a.effect.target.getAttribute?.('class') || a.effect.target.tagName}`);
  return { top: Math.round(r?.top ?? -1), h: Math.round(r?.height ?? 0), cls: root?.className, dial: dial ? { w: Math.round(dial.width), h: Math.round(dial.height) } : null, running: run, frames: document.querySelectorAll('[data-frame]').length,
    rail: [...document.querySelectorAll('nav.s-rail ol li')].length, text: c?.innerText || '' };
});
check('L1', 'chapter 6 fills one screen (height <= window)', ch6.h <= H + 2, `section ${ch6.h}px high in a ${H}px window, top ${ch6.top}`);
check('L1', 'the dial is large on the arrival', ch6.cls?.includes('lp-arrival') && ch6.dial && ch6.dial.w >= 300, `class ${ch6.cls}; dial ${JSON.stringify(ch6.dial)}`);
const moving = ch6.running.filter((x) => !/lp-orbit@lp-dial-light/.test(x));
check('L1', REDUCED ? 'reduced motion: nothing moves at all on the arrival' : 'nothing moves in the chapter but the ring\'s light', moving.length === 0 && (REDUCED ? ch6.running.length === 0 : ch6.running.some((x) => /lp-orbit/.test(x))), `running in chapter 6: ${ch6.running.join(', ') || 'none'}`);
check('L1', 'the rail shows six chapters', ch6.rail === 6, `${ch6.rail} rail stops`);
const old = ['Retrain', 'Scorecard', 'learning curve', 'IS 18006', 'A decision', 'The chief ranks', 'Each report as parameters', 'Outcomes'].filter((w) => ch6.text.includes(w));
check('L1', 'no frame of the old chapter 6 is left', ch6.frames === 0 && old.length === 0, `data-frame nodes ${ch6.frames}; old words found: ${old.join(', ') || 'none'}`);
const st0 = await stageText(page);
const j0 = judge(st0);
check('L3', 'arrival: nothing under 18 px and nothing outside the stage', j0.small.length === 0 && j0.outside.length === 0, `${j0.n} texts, smallest ${j0.min}px; small ${j0.small.join('; ') || 'none'}; outside ${j0.outside.join('; ') || 'none'}`);
const arrivalText = st0.items.map((i) => i.text).join(' | ');
check('L5', 'arrival: the simulated label shows on the dial', /simulated/i.test(arrivalText), arrivalText.match(/Simulated[^|]*/i)?.[0] ?? 'missing');
await shot(page, `${NAME}-arrival`);

// ---------------------------------------------------------------- L2 stepping, by the keys
const seq = [];
const press = async (k) => { await page.keyboard.press(k); };
const labels = [];
let ok = true; let why = [];
for (let b = 1; b <= 6; b++) {
  const key = b % 2 ? 'ArrowRight' : 'PageDown';
  await press(key);
  await sleep(700);
  const a = await snap(page);
  // Reduced motion: one press shows the poster at once (nothing plays). Otherwise a press plays the beat.
  const playing = REDUCED ? (a?.at === b && a?.state === 'held') : (a?.at === b && a?.state === 'playing');
  if (!REDUCED) await press(key); // a press during the beat lands on its poster
  const held = await waitHeld(page, b, 3000);
  const landed = Boolean(held) && held.t >= 0 && true;
  if (!playing || !landed) { ok = false; why.push(`beat ${b}: after ${key} ${JSON.stringify(a)}; after 2nd press ${JSON.stringify(held)}`); }
  seq.push(REDUCED ? `${b}:${playing && landed ? 'poster at once' : 'NO'}` : `${b}:${playing ? 'plays' : 'NO'}/${landed ? 'lands' : 'NO'}`);
  await sleep(450);
  const st = await stageText(page);
  const j = judge(st);
  const title = st.items.find((i) => i.size >= 30 && i.svg === false)?.text ?? '';
  labels.push({ b, title, texts: st.items.map((i) => i.text) });
  check('L3', `beat ${b} poster: nothing under 18 px, nothing outside the stage`, j.small.length === 0 && j.outside.length === 0, `${j.n} texts, smallest ${j.min}px; small ${j.small.join('; ') || 'none'}; outside ${j.outside.join('; ') || 'none'}`);
  check('L2', `beat ${b}: the title is "${BEAT_TITLES[b - 1]}"`, title === BEAT_TITLES[b - 1], `shows "${title}"`);
  await shot(page, `${NAME}-poster-${b}`);
}
check('L2', REDUCED ? 'reduced motion: each press shows the next poster at once (beats 1 to 6, → and PageDown alternating)' : 'each press plays one beat; a press during it lands on its poster (beats 1 to 6, → and PageDown alternating)', ok, ok ? seq.join(' ') : why.join(' || '));
// the future page
await press('ArrowRight'); await sleep(600);
const f1 = await snap(page);
check('L2', 'a press after beat 6\'s poster shows the future page', f1?.at === 7, JSON.stringify(f1));
await sleep(9000);
const stF = await stageText(page);
const jF = judge(stF);
const futureText = stF.items.map((i) => i.text).join(' | ');
check('L3', 'future page: nothing under 18 px, nothing outside the stage (after its build)', jF.small.length === 0 && jF.outside.length === 0, `${jF.n} texts, smallest ${jF.min}px; small ${jF.small.join('; ') || 'none'}; outside ${jF.outside.join('; ') || 'none'}`);
check('L3', 'future page: the whole page is in one screen (no scroll inside the chapter)', await page.evaluate(() => { const c = document.getElementById('ch-6'); const f = c.querySelector('.lp-future'); let low = 0; for (const e of f.querySelectorAll('*')) { const b = e.getBoundingClientRect(); if (b.height > 0) low = Math.max(low, b.bottom); } return c.scrollHeight <= c.clientHeight + 2 && low <= innerHeight + 2; }), 'the chapter\'s scrollHeight within its height, and the lowest element of the page above the window\'s foot');
await shot(page, `${NAME}-future`);
const y0 = await page.evaluate(() => scrollY);
await press('ArrowRight'); await sleep(1500);
const f2 = await snap(page); const y1 = await page.evaluate(() => scrollY);
check('L2', 'a press on the future page has nothing left to do (stays, page does not move)', f2?.at === 7 && Math.abs(y1 - y0) < 4, `${JSON.stringify(f2)} scrollY ${y0} -> ${y1}`);
// back: each ← shows the previous poster, no replay
const back = [];
let backOk = true;
for (let at = 6; at >= 1; at--) {
  await press(at % 2 ? 'ArrowLeft' : 'PageUp'); await sleep(500);
  const s = await snap(page);
  const good = s?.at === at && s?.state === 'held';
  if (!good) backOk = false;
  back.push(`${at}:${good ? 'poster' : JSON.stringify(s)}`);
}
check('L2', '← and PageUp step back through the posters with no replay (6 to 1)', backOk, back.join(' '));
await press('ArrowLeft'); await sleep(500);
const sA = await snap(page);
check('L2', '← from beat 1 shows the arrival (nothing playing)', sA?.at === 0 && sA?.state !== 'playing', JSON.stringify(sA));
await press('ArrowLeft'); await sleep(1800);
const onFive = await onChapter(page, 5);
check('L2', '← on the arrival moves the page to chapter 5, as before', onFive, `chapter 5 at the window's top: ${onFive}`);
await press('ArrowRight'); await sleep(1800);
check('L2', '→ from chapter 5 comes back to chapter 6 (the arrival)', (await onChapter(page, 6)) && (await snap(page))?.at === 0, `chapter 6 on screen ${await onChapter(page, 6)}; ${JSON.stringify(await snap(page))}`);

// ---------------------------------------------------------------- L5 honest labels and banned words, from what the posters showed
const all = (b) => labels.find((l) => l.b === b)?.texts.join(' | ') ?? '';
const need = (line, id, text, rx) => check(line, id, rx.test(text), (text.match(rx) || ['missing'])[0]);
need('L5', 'beat 1 and the dial: simulated label', all(1), /Simulated history/i);
need('L5', 'beat 1: "Sample report" (fixtures: the thread is a sample)', all(1), /Sample report/);
need('L5', 'beat 3: "Simulated. Real places, real festival dates."', all(3).replace(/ \| /g, ' '), /Simulated\. Real places, real festival dates\./);
need('L5', 'beat 4: "Trained once"', all(4), /Trained once, on the simulated half year\./);
need('L5', 'beat 5: "Simulated replay" by the time to fix', all(5), /Simulated replay\. Crews simulated\./);
need('L5', 'beat 6: Rang Panchami\'s date', all(6), /27 Mar 2027/);
const everything = labels.map((l) => l.texts.join(' | ')).join(' || ') + ' || ' + arrivalText + ' || ' + futureText;
const hits = BANNED.map((b) => ({ b: String(b), m: everything.match(b)?.[0] })).filter((x) => x.m);
check('L5', 'nowhere: retrains, accurate, trained on citizens, MAE, cleanest, WhatsApp, coins, points, a model name outside beats, a percent', hits.length === 0, hits.length ? hits.map((h) => `${h.b} -> "${h.m}"`).join('; ') : 'none of them on the arrival, six posters or the future page');
note(`future page text: ${futureText.slice(0, 700)}`);

// ---------------------------------------------------------------- everything else on this size
const sw = await sideways('ch-6 walk');
check('L8', 'no sideways scroll on chapter 6 at this size', sw.ok, `scrollWidth ${sw.sw} at ${sw.iw}`);
const snd = (await page.evaluate(() => window.__sound)).filter((x) => !/^SILENT-UNLOCK/.test(x));
check('L8', 'nothing makes a sound unasked (no media play, no AudioContext, no speech)', snd.length === 0, snd.length ? snd.join('; ') : 'no audio started');
if (REDUCED) {
  // Reduced motion: a press shows the poster, not a played beat.
  await page.goto(`${BASE}/?mock=1&chapter=6`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__loop)); await sleep(3000);
  await page.keyboard.press('ArrowRight'); await sleep(600);
  const r1 = await snap(page);
  check('L8', 'reduced motion: one press shows beat 1\'s poster at once (held, nothing played)', r1?.at === 1 && r1?.state === 'held', JSON.stringify(r1));
  const run = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && document.getElementById('ch-6')?.contains(a.effect?.target)).map((a) => a.animationName || a.constructor.name));
  check('L8', 'reduced motion: no animation runs in chapter 6', run.length === 0, run.join(', ') || 'none');
}
check('-', 'page errors on this walk', res.errors.length === 0, res.errors.slice(0, 5));
await browser.close();
save(`loop-rc-gateL-${NAME}`);
