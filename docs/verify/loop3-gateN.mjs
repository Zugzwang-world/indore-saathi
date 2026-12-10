#!/usr/bin/env node
// Gate N (B15, the loop round 3; docs/loop3/DEMO-N.md), adapted from B14's gate M walk (loop2-gateM.mjs), on fixtures, free,
// at one size, as the presenter walks chapter 6: the arrival, 8 presses by → and PageDown (steps with "hold": false play on),
// the closing page, ← and PageUp back through every held end frame, the keys leaving the chapter, "Do it for me", reduced
// motion, /how and /memory?view=model. Lines: N1 (stepping), N2 (what he removed is gone), N3 (one example), N5 (honest),
// N6 (everything else: words 18 px or more, inside the frame, no sideways scroll, reduced motion, no sound). N4 (true) is
// check.mjs and figs.py --check; N7 and N8 are reported apart. Under 700 px wide: the phone's list.
//   node docs/verify/loop3-gateN.mjs --base http://localhost:5831 --size 1440x900 [--tag rc] [--skip-doit]
// Writes docs/verify/loop3-gateN-<tag>-<size>.json and docs/verify/loop3-gateN-<tag>.md. Report-only. No paid call.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  WT, LOOP, FIGS, open, newContext, newPage, BASE, W, H, phone, TAG, check, note, save, sleep, snap, scene, shot, waitFor, waitHeldAny,
  onChapter, sideways, stageWords, judgeWords, loopsOnScreen, ch6Dom, flag, res,
} from './loop3-lib.mjs';

const NAME = `${TAG}-${W}x${H}`;
const P = (s) => `${NAME}-${s}`;
const norm = (s) => String(s).replace(/\s+/g, ' ').replace(/[’‘]/g, "'").trim();
const MODEL_LABEL_RX = /Simulated history, a real model/;
const LARGE = 0.35; // a loop is large when its height is at least this share of the window's height
// Appendix A's own words (brief lines 812 and 825; the lead's call, 10 Dec 03:16), allowed exactly as written: masked
// before the banned words and the near-M4 words are looked for.
const ALLOWED = [/How long will a fix take\?/g];
const allow = (t) => ALLOWED.reduce((x, rx) => x.replace(rx, '[appendix A]'), String(t));
const ctxOf = (t, rx) => { const m = t.match(rx); if (!m) return ''; const s = Math.max(0, m.index - 30); return t.slice(s, m.index + m[0].length + 30).replace(/ \| /g, ' / '); };
const STEPS_N = (LOOP.beats || []).reduce((n, b) => n + (b.steps || []).length, 0);

// M4: what he removed. M6: words that must appear nowhere.
const M4_GONE = ['28 nights kept for the test', 'hidden from the models', '222 of 560', 'Rang Panchami', 'Built for',
  // B15 N2 (R63, R68, R69, R71): the orbs' legend, the trees' count, the history's infographic, the old 2036.
  'Moved by this report', 'Has a value', '199 trees', 'Still wrong', 'Errors left', 'decision trees,', '1,927', '56 real places', 'How a city behaves',
  'Real festival dates', 'Every ward', 'All of Indore', 'Our plan for Indore', 'Each new tree corrects'];
const ZERO_LEGEND = /(^|\| )Zero( \||$)/; // the orbs' legend's third line, a word alone
const M6_BANNED = [
  ['retrains', /retrain/i], ['accurate', /accura/i], ['correct', /correct/i], ['right (whole word; "right now", appendix A\'s label, left out)', /\bright\b(?!\s+now\b)/i],
  ["trained on citizens' data", /trained on (the )?citizens/i], ['MAE', /\bMAE\b/], ['a percentage gain', /\d\s?%\s+(more|better|gain|fewer|less|higher|lower|improvement)|\bper ?cent (more|better|gain)/i],
  ["the chief's answer", /chief'?s answer/i], ['TiE 2027', /TiE\s*2027/i], ['cleanest', /cleanest/i],
];
// Round 1's chapter 6, which must be gone (M1): its classes and its own words.
const ROUND1_SEL = '.lp-dialwrap, .lp-dial, .lp-dial-light, [data-frame], .lp-f-src';
const ROUND1_WORDS = ['Reports come in from all over Indore', 'Ninety days later, the same question', 'We built it for Indore.', 'Retrain', 'Scorecard', 'learning curve'];
// The three reports (M6 "Sample reports" wherever they show): their words in loop.figs.json and beat 1's short card words.
const REPORT_CUES = (() => {
  const cues = (FIGS.summit?.reports || []).map((r) => [norm(r.text)]);
  try {
    const src = readFileSync(join(WT, 'web/src/components/story/loop/scenes/b1/reports.tsx'), 'utf8');
    const m = src.match(/const WORD[^=]*=\s*\{([^}]*)\}/);
    const words = m ? [...m[1].matchAll(/(\w+):\s*'([^']+)'/g)].map((x) => [x[1], x[2]]) : [];
    for (const [id, w] of words) { const i = (FIGS.summit?.reports || []).findIndex((r) => r.id === id); if (i >= 0) cues[i].push(w); else cues.push([w]); }
  } catch { /* the cue list stays the long texts */ }
  return cues;
})();

const frames = new Map(); // name -> { texts, words, loops, ... } on the way forward
const loopPeaks = []; // frames sampled while something moved that showed two loops or more
const allText = []; // [name, visible text] for M4 and M6
const domText = []; // [name, whole DOM text]

/** Read a held frame: its words twice, 2.5 s apart (M2's small life), its loops, sideways scroll, a picture. */
async function frame(page, name, opts = {}) {
  const s0 = await snap(page);
  const a = await stageWords(page);
  const loops = await loopsOnScreen(page);
  const sw = await sideways(page);
  const rel = await shot(page, P(`frame-${name}`));
  await sleep(opts.gap ?? 2500);
  const b = await stageWords(page);
  const s1 = await snap(page);
  const dom = await ch6Dom(page);
  const texts = (st) => st ? st.items.map((i) => norm(i.text)) : [];
  const visible = texts(a).join(' | ');
  allText.push([name, visible]);
  domText.push([name, `${dom.text} | ${dom.labels}`]);
  const f = { name, snap: s0, words: a, loops, sw, rel, visible, notFoot: a ? a.items.filter((i) => i.where !== 'foot').map((i) => norm(i.text)).join(' | ') : '' };
  // M2: the held frame's life adds, removes and changes nothing.
  const ta = texts(a), tb = texts(b);
  const added = tb.filter((x) => !ta.includes(x)), removed = ta.filter((x) => !tb.includes(x));
  // Each word against the same word at the same place in the walk order (the n-th "BCC" with the n-th "BCC").
  let drift = 0, resized = 0, driftOf = '', resizedOf = '';
  if (a && b) {
    const seen = new Map();
    for (const i of a.items) {
      const key = `${i.where}|${i.text}`;
      const n = seen.get(key) ?? 0; seen.set(key, n + 1);
      const j = b.items.filter((k) => k.where === i.where && k.text === i.text)[n];
      if (!j) continue;
      const d = Math.max(Math.abs(j.x - i.x), Math.abs(j.y - i.y)), z = Math.round(Math.abs(j.px - i.px) * 10) / 10;
      if (d > drift) { drift = d; driftOf = i.text.slice(0, 30); }
      if (z > resized) { resized = z; resizedOf = i.text.slice(0, 30); }
    }
  }
  const still = s0 && s1 && s0.at === s1.at && s0.step === s1.step && s0.state === s1.state && Math.abs((s0.t ?? 0) - (s1.t ?? 0)) < 0.5;
  f.life = { added, removed, drift, resized, still };
  if (!opts.noLife) {
    // The words' content decides (a word that appears or goes, or the stage moving on); how far a word breathes (the ring's
    // stop names bob a few px with its life) is reported for the eye, not judged.
    check('N1', `${name}: a held frame's life adds, removes and changes nothing (its words, 2.5 s apart)`, added.length === 0 && removed.length === 0 && still,
      `${ta.length} words; added ${added.slice(0, 4).join('; ') || 'none'}; removed ${removed.slice(0, 4).join('; ') || 'none'}; largest move ${drift}px${driftOf ? ` ("${driftOf}")` : ''}, largest resize ${resized}px${resizedOf ? ` ("${resizedOf}")` : ''}; stage ${still ? 'still' : `moved ${JSON.stringify(s0)} -> ${JSON.stringify(s1)}`}`, rel);
  }
  // M3: words at least 18 px, inside the frame, none under the rail.
  const j = judgeWords(a);
  if (j) check('N6', `${name}: no word under 18 px; every word inside the frame`, j.small.length === 0 && j.outside.length === 0 && j.rail.length === 0,
    `${j.n} words, smallest ${j.min}px; under 18: ${j.small.slice(0, 5).join('; ') || 'none'}; outside: ${j.outside.slice(0, 4).join('; ') || 'none'}; under the rail: ${j.rail.slice(0, 3).join('; ') || 'none'}`, rel);
  else check('N6', `${name}: the stage is there`, false, 'no #ch-6 .lp-root', rel);
  check('N6', `${name}: one loop on screen`, loops.length === 1, loops.map((l) => `${l.holder} ${l.w}x${l.h} at ${l.x},${l.y}`).join('; ') || 'none', rel);
  if (sw.sw > sw.iw + 1) check('N6', `${name}: no sideways scroll`, false, `scrollWidth ${sw.sw} at ${sw.iw}`, rel);
  // M6: the model's label on every screen.
  check('N5', `${name}: the model's label shows`, MODEL_LABEL_RX.test(visible), (visible.match(/Simulated history[^|]*/) || ['missing'])[0], rel);
  // M6: "Sample reports" wherever the three reports show.
  const shown = REPORT_CUES.filter((cs) => cs.some((c) => visible.includes(c))).length;
  if (shown >= 2) check('N5', `${name}: the three reports show (${shown} of 3), so "Sample reports" shows`, /Sample reports/.test(visible), (visible.match(/Sample reports[^|]*/) || ['missing'])[0], rel);
  frames.set(name, f);
  return f;
}

const boxOf = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom) }; }, sel);

// ===================================================================================================== the phone's list
if (phone) {
  const { browser, page } = await open();
  await page.goto(`${BASE}/?mock=1&chapter=6`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 45000 }).catch(() => {});
  await sleep(4000);
  const t = await page.evaluate(() => {
    const root = document.querySelector('#ch-6 .lp-root');
    const posters = [...document.querySelectorAll('#ch-6 .lp-posters > li.lp-poster')].map((li) => {
      const s = li.querySelector('.lp-poster-art svg'); const r = s?.getBoundingClientRect();
      return { title: (li.querySelector('.lp-title')?.textContent || '').replace(/\s+/g, ' ').trim(), drawn: Boolean(r && r.width > 50 && r.height > 30 && s.querySelectorAll('*').length > 10) };
    });
    return { narrow: Boolean(root?.classList.contains('lp-narrow')), posters, sim: (root?.querySelector('.lp-sim')?.textContent || ''), closing: Boolean(root?.querySelector('.lp-narrow-future .lp-future')), text: (document.getElementById('ch-6')?.innerText || '').replace(/\s+/g, ' ') };
  });
  const titles = (LOOP.beats || []).map((b) => b.title);
  check('N6', 'phone: chapter 6 shows the steps\' list (lp-narrow)', t.narrow, `narrow=${t.narrow}`);
  check('N6', 'phone: six beats in the list, each drawn, titles as loop.json', t.posters.length === 6 && t.posters.every((p) => p.drawn) && titles.every((x, i) => !x.includes('{{') ? t.posters[i]?.title.endsWith(x) : true),
    t.posters.map((p, i) => `${i + 1} "${p.title}" ${p.drawn ? 'drawn' : 'NOT DRAWN'}`).join('; '));
  check('N6', 'phone: the closing page follows the list', t.closing, t.closing ? 'yes' : 'missing');
  check('N5', 'phone: the model\'s label over the list', MODEL_LABEL_RX.test(t.sim), t.sim.slice(0, 90) || 'missing');
  const sw = await sideways(page);
  check('N6', 'phone: no sideways scroll on chapter 6', sw.sw <= sw.iw + 1, `scrollWidth ${sw.sw} at ${sw.iw}`);
  const dom = await ch6Dom(page);
  const gone = M4_GONE.filter((w) => t.text.toLowerCase().includes(w.toLowerCase()));
  check('N2', 'phone: none of the removed words in chapter 6', gone.length === 0, gone.join('; ') || 'none');
  const tA = allow(t.text);
  const ban = M6_BANNED.filter(([, rx]) => rx.test(tA)).map(([k, rx]) => `${k}: "…${ctxOf(tA, rx)}…"`);
  check('N5', 'phone: none of the banned words in chapter 6', ban.length === 0, ban.join('; ') || 'none');
  const domBan = M6_BANNED.filter(([, rx]) => rx.test(allow(`${dom.text} ${dom.labels}`)) && !rx.test(tA)).map(([k]) => k);
  if (domBan.length) check('N5', 'phone: banned words only in the DOM (hidden text or labels), for the eye', null, domBan.join('; '));
  for (let i = 0; i < 9; i++) {
    await page.evaluate((k) => { const c = document.getElementById('ch-6'); window.scrollTo(0, c.getBoundingClientRect().top + scrollY + k * 700); }, i);
    await sleep(500);
    await shot(page, P(`list-${i}`));
  }
  await page.keyboard.press('ArrowRight'); await sleep(300);
  const snd = (await page.evaluate(() => window.__sound)).filter((x) => !/^SILENT-UNLOCK/.test(x));
  check('N6', 'phone: nothing makes a sound', snd.length === 0, snd.join('; ') || 'no audio started');
  check('N6', 'phone: page errors on chapter 6', res.errors.length === 0, res.errors.slice(0, 4).join(' || ') || 'none');
  await routes(browser);
  await browser.close();
  finish();
  process.exit(0);
}

// ===================================================================================================== the walk
const { browser, ctx, page } = await open();
await page.goto(`${BASE}/?mock=1&chapter=6`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 45000 }).catch(() => {});
await sleep(4500);

// ---- M1 the arrival
const s0 = await snap(page);
check('N1', 'chapter 6 opens on the arrival (at 0, idle)', s0?.at === 0 && s0?.state === 'idle', JSON.stringify(s0));
const life0 = await page.evaluate(() => window.__life?.() ?? null); await sleep(1000);
const life1 = await page.evaluate(() => window.__life?.() ?? null);
check('N1', 'the arrival is alive (the life clock runs while it is on screen)', life0 !== null && life1 - life0 > 500, `life ${Math.round(life0)} -> ${Math.round(life1)} ms over 1 s`);
const arr = await frame(page, 'arrival');
const arrWords = (arr.words?.items || []).filter((i) => i.where === 'arrival' || i.where === 'ring');
const arrText = norm(arrWords.map((i) => i.text).join(' '));
const hook = norm(LOOP.arrival?.hook || '');
check('N1', 'the arrival shows the hook', hook && arrText.replace(/\s+/g, '').includes(hook.replace(/\s+/g, '')), `want "${hook}"; arrival words: ${arrText.slice(0, 200)}`, arr.rel);
// The three years on the arrival's end frame (the lead's call, 10 Dec 03:16): 2026, 2027 and 2036 readable at 18 px or
// more, only 2026 lit. Read apart from stageWords, which leaves out text with no fill (LOOP draws the unlit years as
// outlines). Lit (the lead's call, 10 Dec 04:20): 2026 warm (red over blue by 40 or more) and at least 1.5 times as bright
// (its fill's effective opacity) as 2027 and 2036. Readable: at least
// 18 px, on screen, and its fill or a light stroke at 0.3 or more.
const yr = await page.evaluate(() => {
  const root = document.querySelector('#ch-6 .lp-root');
  const rgb = (c) => { const m = String(c).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null; };
  const lum = (c) => (c ? (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255 : 0);
  const out = [];
  const tw = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const text = (n.textContent || '').trim();
    if (!/^20\d\d$/.test(text)) continue;
    const el = n.parentElement;
    if (!el || el.closest('.lp-head, .lp-band, .lp-foot')) continue;
    if (el.checkVisibility && !el.checkVisibility({ checkVisibilityCSS: true, visibilityProperty: true })) continue;
    let op = 1;
    for (let e = el; e && e !== document.body; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
    const cs = getComputedStyle(el);
    const svg = el instanceof SVGElement;
    const r = el.getBoundingClientRect();
    const fs = parseFloat(cs.fontSize);
    let px = fs;
    if (svg) { const m = el.getScreenCTM?.(); if (m) px = fs * Math.hypot(m.c, m.d); }
    else { const k = el.offsetHeight > 0 ? r.height / el.offsetHeight : 1; px = fs * (k > 0 ? k : 1); }
    const fill = svg ? (cs.fill === 'none' ? null : rgb(cs.fill)) : rgb(cs.color);
    const fillEff = fill ? op * fill.a * (svg ? Number(cs.fillOpacity) : 1) : 0;
    const stroke = svg ? (cs.stroke === 'none' ? null : rgb(cs.stroke)) : (parseFloat(cs.webkitTextStrokeWidth) > 0 ? rgb(cs.webkitTextStrokeColor) : null);
    const strokeEff = stroke ? op * stroke.a * (svg ? Number(cs.strokeOpacity) : 1) * ((svg ? parseFloat(cs.strokeWidth) : parseFloat(cs.webkitTextStrokeWidth)) > 0 ? 1 : 0) : 0;
    const on = r.width > 2 && r.height > 2 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight;
    const readable = on && px >= 17.95 && (fillEff >= 0.3 || (strokeEff >= 0.3 && lum(stroke) > 0.25));
    const lit = Boolean(fill && fill.r - fill.b >= 40); // warm; how bright against the others is judged below
    out.push({ year: text, px: Math.round(px * 10) / 10, readable, lit, fill: fill ? `rgb(${fill.r},${fill.g},${fill.b})` : 'none', fillEff: Math.round(fillEff * 100) / 100, stroke: stroke ? `rgb(${stroke.r},${stroke.g},${stroke.b})` : 'none', strokeEff: Math.round(strokeEff * 100) / 100, where: el.closest('.lp-arrivalbox') ? 'arrival' : el.closest('.lp-ring') ? 'ring' : 'other' });
  }
  return out;
});
const best = (y) => yr.filter((x) => x.year === y).sort((a, b) => Number(b.readable) - Number(a.readable) || b.fillEff + b.strokeEff - a.fillEff - a.strokeEff)[0];
const Y = ['2026', '2027', '2036'].map((y) => [y, best(y)]);
const yDesc = Y.map(([y, x]) => (x ? `${y} ${x.px}px ${x.readable ? 'readable' : 'NOT READABLE'} ${x.lit ? 'warm' : 'not warm'} (fill ${x.fill} at ${x.fillEff}, stroke ${x.stroke} at ${x.strokeEff}, ${x.where})` : `${y} missing`)).join('; ');
check('N1', 'the arrival shows 2026, 2027 and 2036, each readable at 18 px or more', Y.every(([, x]) => x && x.readable), yDesc, arr.rel);
check('N1', 'only 2026 is lit (warm, and at least 1.5 times as bright as 2027 and 2036)', Y.every(([, x]) => x) && Y[0][1].lit && Y[0][1].fillEff >= 1.5 * Math.max(Y[1][1].fillEff, Y[2][1].fillEff), yDesc, arr.rel);
const arrLoop = arr.loops.find((l) => l.holder === 'arrival');
check('N1', 'the loop is large on the arrival (M3 too)', arr.loops.length === 1 && arrLoop && arrLoop.h >= LARGE * H, `${arr.loops.map((l) => `${l.holder} ${l.w}x${l.h}`).join('; ')}; large means height >= ${Math.round(LARGE * H)}px`, arr.rel);
const rail = await page.evaluate(() => [...document.querySelectorAll('nav.s-rail ol li')].length);
check('N1', 'the rail shows six chapters', rail === 6, `${rail} rail stops`);
const r1 = await page.evaluate(({ sel, words }) => { const c = document.getElementById('ch-6'); const t = c?.textContent || ''; return { nodes: c ? c.querySelectorAll(sel).length : -1, words: words.filter((w) => t.includes(w)) }; }, { sel: ROUND1_SEL, words: ROUND1_WORDS });
check('N1', 'nothing of round 1\'s chapter 6 is left (its dial, posters, source line, titles)', r1.nodes === 0 && r1.words.length === 0, `round 1 nodes ${r1.nodes}; round 1 words: ${r1.words.join(', ') || 'none'}`);

// ---- M2 stepping forward: 14 steps
const order = []; // [at, step] in the presenter's order
for (let b = 1; b <= 6; b++) for (let k = 0; k < (LOOP.beats?.[b - 1]?.steps?.length || 0); k++) order.push([b, k]);
const holds = order.map(([b, k]) => LOOP.beats[b - 1].steps[k].hold !== false);
// A press per step that holds, and one more from beat 6's last hold to the closing page.
const PRESSES_N = (LOOP.beats || []).reduce((n, b) => n + (b.steps || []).filter((s) => s.hold !== false).length, 0) + 1;
check('N1', `loop.json: ${STEPS_N} steps, ${PRESSES_N} presses from the arrival to the closing page (2, 1, 1, 2, 2, 3 = 11 steps; 8 presses, or 9 with 6.2 held)`, STEPS_N === 11 && (PRESSES_N === 8 || PRESSES_N === 9), `${(LOOP.beats || []).map((b) => (b.steps || []).length).join(', ')} steps; ${PRESSES_N} presses`);
const nf = holds.map((h, i) => (h ? null : order[i].map((x, j) => (j ? x + 1 : x)).join('.'))).filter(Boolean);
check('N1', 'steps with "hold": false (they must play through)', null, nf.join(', ') || 'none in loop.json');
const seq = [];
let walkOk = true;
let i = 0;
let pressN = 0;
while (i < order.length) {
  const [eb, ek] = order[i];
  const key = pressN % 2 ? 'PageDown' : 'ArrowRight';
  pressN++;
  const landByPress = i % 2 === 1; // alternate steps: a second press during the step lands on its end frame
  await page.keyboard.press(key);
  await sleep(300);
  const a = await snap(page);
  const playing = a?.at === eb && a?.step === ek && a?.state === 'playing';
  let held = null;
  let how = '';
  if (landByPress && playing) {
    await sleep(450);
    await page.keyboard.press(key);
    pressN++;
    await sleep(250);
    held = await snap(page);
    how = 'pressed: lands';
  } else {
    // Let it play to its hold, sampling the loops on screen as it moves (M3: no frame shows two loops).
    held = await waitFor(page, async () => {
      const s = await snap(page);
      const l = await loopsOnScreen(page);
      if (l.length > 1) loopPeaks.push({ at: `${s?.at}.${(s?.step ?? 0) + 1}`, t: Math.round(s?.t ?? 0), loops: l.map((x) => `${x.holder} ${x.w}`).join(' + ') });
      return s && (s.state === 'held' || s.at >= 7) ? s : null;
    }, 40000, 90);
    how = 'holds by itself';
  }
  // A step with hold:false plays on: the stage may hold on a later step.
  while (held && held.at < 7 && (held.at !== eb || held.step !== ek) && i + 1 < order.length && !holds[i]) i++;
  const sc = await scene(page);
  const end = sc?.steps?.[held?.step ?? 0]?.end;
  const atEnd = held && held.state === 'held' && end !== undefined && Math.abs(held.t - end) < 0.5;
  const good = playing && atEnd && held.at === order[i][0] && held.step === order[i][1];
  if (!good) walkOk = false;
  const name = `${held?.at}.${(held?.step ?? 0) + 1}`;
  seq.push(`${eb}.${ek + 1} ${key === 'ArrowRight' ? '→' : 'PgDn'} ${playing ? 'plays' : `NOT PLAYING ${JSON.stringify(a)}`}, ${how} ${atEnd ? `at its end (${end} ms)` : `NOT AT ITS END ${JSON.stringify(held)} end ${end}`}`);
  await sleep(350);
  const f = await frame(page, name);
  // M3: the loop's place on this end frame. The lead's call (10 Dec, 03:00): beat 6's large loop is 6.1's end frame (the
  // brief: step 1 holds on the large loop, "at the end of beat 6 it grows back out of it"); 6.2 and 6.3 keep the thumbnail.
  if ((held?.at >= 1 && held?.at <= 5) || (held?.at === 6 && held.step >= 1)) {
    const band = await boxOf(page, '#ch-6 .lp-band'), title = await boxOf(page, '#ch-6 .lp-title'), sb = await boxOf(page, '#ch-6 .lp-scenebox'), root = await boxOf(page, '#ch-6 .lp-root');
    const l = f.loops[0];
    const thumb = f.loops.length === 1 && l.holder === 'floating (small)' && band && title && l.y >= band.y - 2 && l.y + l.h <= band.b + 2 && l.x + l.w <= title.x + 2 && l.y < title.b && l.y + l.h > title.y;
    check('N6', `${name}: the loop is a thumbnail beside the title`, thumb, `loop ${l ? `${l.holder} ${l.w}x${l.h} at ${l.x},${l.y}` : 'none'}; band ${JSON.stringify(band)}; title ${JSON.stringify(title)}`, f.rel);
    const edges = sb && root && sb.x <= 1 && sb.r >= W - 1 && sb.y <= root.y + 1 && sb.b >= root.b - 1;
    check('N6', `${name}: the scene reaches the stage's edges`, edges, `scene box ${JSON.stringify(sb)}; stage ${JSON.stringify(root)}; window ${W}x${H}`, f.rel);
  } else if (held?.at === 6 && held.step === 0) {
    const l = f.loops[0];
    const large = f.loops.length === 1 && l && l.h >= LARGE * H;
    check('N6', `${name}: beat 6's hold on the large loop (6.1's end frame)`, large, `${f.loops.map((x) => `${x.holder} ${x.w}x${x.h} at ${x.x},${x.y}`).join('; ') || 'no loop'}; large means height >= ${Math.round(LARGE * H)}px`, f.rel);
  }
  // 6.3's end frame (the brief's C33): the honest line and the proof line, and the proof's counts stay off the screen.
  if (held?.at === 6 && held.step === LOOP.beats[5].steps.length - 1) {
    const flat = (f.words?.items || []).filter((x) => x.where !== 'foot').map((x) => norm(x.text)).join(' ').replace(/\s+([.,])/g, '$1');
    const honest = /It has not seen this summit\. It learned from \d+ simulated event nights at BCC\./;
    const proof = /On \d+ hidden nights it named more trouble spots than the best simple rule\./;
    check('N5', `${name}: the honest line ("It has not seen this summit. It learned from N simulated event nights at BCC.")`, honest.test(flat), (flat.match(honest) || [flat.match(/[^.]*not seen[^.]*\.?/i)?.[0] ? `only: ${flat.match(/[^.]*not seen[^.]*\.?/i)[0]}` : 'missing'])[0], f.rel);
    check('N5', `${name}: the proof line ("On N hidden nights it named more trouble spots than the best simple rule.")`, proof.test(flat), (flat.match(proof) || ['missing'])[0], f.rel);
    const counts = flat.match(/\b(222|174|560)\b/g);
    check('N5', `${name}: the proof's counts (222, 174, 560) stay off the screen`, !counts, counts ? `shows ${[...new Set(counts)].join(', ')}` : 'none of them', f.rel);
  }
  // The band's title equals loop.json's.
  const want = LOOP.beats?.[(held?.at ?? 1) - 1]?.title;
  if (held?.at >= 1 && held?.at <= 6 && want && !want.includes('{{')) {
    const got = (f.words?.items || []).filter((x) => x.where === 'band').map((x) => norm(x.text));
    check('N1', `${name}: the band's title is "${want}"`, got.includes(norm(want)), `band: ${got.join(' | ').slice(0, 160)}`);
  }
  i++;
}
check('N1', `each press plays to the next hold; a press during a step lands on its end frame (→ and PageDown alternating)`, walkOk, seq.join(' || '));
check('N6', 'no frame shows two loops while the steps play (sampled every ~90 ms on the steps left to hold by themselves)', loopPeaks.length === 0, loopPeaks.slice(0, 6).map((p) => `${p.at} t=${p.t}: ${p.loops}`).join('; ') || 'one loop at most on every sample');

// ---- the closing page
const y0 = await page.evaluate(() => scrollY);
await page.keyboard.press('ArrowRight');
const closePeaks = [];
await waitFor(page, async () => { const l = await loopsOnScreen(page); if (l.length > 1) closePeaks.push(l.map((x) => `${x.holder} ${x.w}`).join(' + ')); return false; }, 9000, 120);
const sC = await snap(page);
check('N1', 'a press on beat 6\'s last end frame shows the closing page', sC?.at === 7, JSON.stringify(sC));
check('N6', 'no frame shows two loops while the closing page builds (9 s, sampled)', closePeaks.length === 0, closePeaks.slice(0, 4).join('; ') || 'one loop at most on every sample');
const fc = await frame(page, 'closing');
const cl = fc.loops[0];
check('N6', 'the closing page: the loop is large', fc.loops.length === 1 && cl && cl.h >= LARGE * H, `${fc.loops.map((x) => `${x.holder} ${x.w}x${x.h}`).join('; ')}; large means height >= ${Math.round(LARGE * H)}px`, fc.rel);
const cfit = await page.evaluate(() => { const c = document.getElementById('ch-6'); const f = c.querySelector('.lp-futurebox'); let low = 0; for (const e of (f ? f.querySelectorAll('*') : [])) { const b = e.getBoundingClientRect(); if (b.height > 0 && getComputedStyle(e).visibility !== 'hidden') low = Math.max(low, b.bottom); } return { fits: c.scrollHeight <= c.clientHeight + 2 && low <= innerHeight + 2, low: Math.round(low), sh: c.scrollHeight, ch: c.clientHeight }; });
check('N6', 'the closing page is in one screen (no scroll inside the chapter)', cfit.fits, `lowest element ${cfit.low}px in a ${H}px window; chapter scrollHeight ${cfit.sh} / ${cfit.ch}`, fc.rel);
// M4 on the closing page: no source line, no links, "Indore Saathi" the largest text.
const cdom = await page.evaluate(() => {
  const f = document.querySelector('#ch-6 .lp-futurebox');
  if (!f) return null;
  const vis = (e) => e.checkVisibility ? e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : true;
  const links = [...f.querySelectorAll('a')].filter(vis).map((a) => `${(a.textContent || '').trim()} -> ${a.getAttribute('href')}`);
  const src = [...f.querySelectorAll('[class*="src"], [class*="source"]')].filter(vis).map((e) => (e.textContent || '').trim().slice(0, 80));
  return { links, src, text: (f.textContent || '').replace(/\s+/g, ' ') };
});
check('N2', 'the closing page has no links', cdom && cdom.links.length === 0, cdom ? cdom.links.join('; ') || 'none' : 'no closing page', fc.rel);
const srcWords = /Source:|Swachh Survekshan|MoHUA|\bPIB\b/i;
check('N2', 'the closing page has no source line', cdom && cdom.src.filter(Boolean).length === 0 && !srcWords.test(fc.visible), cdom ? `${cdom.src.filter(Boolean).join('; ') || 'no source element'}; ${(fc.visible.match(srcWords) || ['no source words'])[0]}` : 'no closing page', fc.rel);
const citems = (fc.words?.items || []).filter((x) => x.where === 'closing');
const name = citems.filter((x) => /Indore Saathi/.test(x.text)).sort((a, b) => b.px - a.px)[0];
const other = citems.filter((x) => !/Indore Saathi/.test(x.text)).sort((a, b) => b.px - a.px)[0];
check('N2', '"Indore Saathi" is the largest text on the closing page', Boolean(name) && (!other || name.px > other.px), `"Indore Saathi" ${name ? `${name.px}px` : 'missing'}; next largest ${other ? `"${other.text.slice(0, 40)}" ${other.px}px` : 'none'}`, fc.rel);
await page.keyboard.press('ArrowRight'); await sleep(1500);
const sC2 = await snap(page); const y1 = await page.evaluate(() => scrollY);
check('N1', '→ on the closing page has nothing left to do (stays; the page does not move), as before', sC2?.at === 7 && Math.abs(y1 - y0) < 4, `${JSON.stringify(sC2)}; scrollY ${Math.round(y0)} -> ${Math.round(y1)}`);

// ---- back: ← and PageUp through every end frame, no replay
const back = [];
let backOk = true;
const backDiff = [];
for (let j = order.length - 1; j >= 0; j--) {
  const [b, k] = order[j];
  const key = j % 2 ? 'ArrowLeft' : 'PageUp';
  await page.keyboard.press(key); await sleep(400);
  const s = await snap(page);
  const sc = await scene(page);
  const end = sc?.steps?.[k]?.end;
  const good = s?.at === b && s?.step === k && s?.state === 'held' && end !== undefined && Math.abs(s.t - end) < 0.5;
  if (!good) backOk = false;
  back.push(`${b}.${k + 1}${key === 'PageUp' ? ' PgUp' : ' ←'}:${good ? 'end frame' : JSON.stringify(s)}`);
  // The end frame reads the same as on the way forward (its words).
  const fw = frames.get(`${b}.${k + 1}`);
  if (fw && fw.words) {
    await sleep(500);
    const now = await stageWords(page);
    const A = fw.words.items.map((x) => norm(x.text)), B = (now?.items || []).map((x) => norm(x.text));
    const miss = A.filter((x) => !B.includes(x)), extra = B.filter((x) => !A.includes(x));
    if (miss.length || extra.length) backDiff.push(`${b}.${k + 1}: missing ${miss.slice(0, 3).join('; ') || '-'}; extra ${extra.slice(0, 3).join('; ') || '-'}`);
  }
}
check('N1', '← and PageUp show the previous end frame, held, no replay (6.3 back to beat 1)', backOk, back.join(' '));
check('N1', 'each end frame shows the same words on the way back as on the way forward', backDiff.length === 0, backDiff.slice(0, 6).join(' || ') || 'all the same');
await shot(page, P('back-1.1'));
await page.keyboard.press('ArrowLeft'); await sleep(600);
const sA = await snap(page);
check('N1', '← from 1.1 shows the arrival (nothing playing)', sA?.at === 0 && sA?.state !== 'playing', JSON.stringify(sA));
await page.keyboard.press('ArrowLeft'); await sleep(1800);
const on5 = await onChapter(page, 5);
check('N1', '← on the arrival leaves the chapter: chapter 5 at the window\'s top', on5, `chapter 5 on screen: ${on5}`);
await shot(page, P('left-to-ch5'));
await page.keyboard.press('ArrowRight'); await sleep(1800);
const on6 = await onChapter(page, 6); const sB = await snap(page);
check('N1', '→ from chapter 5 comes back to chapter 6\'s arrival', on6 && sB?.at === 0, `chapter 6 on screen ${on6}; ${JSON.stringify(sB)}`);

// ---- M4 and M6 over every frame seen
const vis = allow(allText.map(([n, t]) => `[${n}] ${t}`).join(' || '));
const dom = allow(domText.map(([n, t]) => `[${n}] ${t}`).join(' || '));
const where = (txt, rx) => allText.filter(([, t]) => (typeof rx === 'string' ? allow(t).toLowerCase().includes(rx.toLowerCase()) : rx.test(allow(t)))).map(([n]) => n);
const gone = M4_GONE.filter((w) => vis.toLowerCase().includes(w.toLowerCase()));
check('N2', `none of the removed words on any frame (${M4_GONE.map((w) => `"${w}"`).join(', ')})`, gone.length === 0, gone.map((w) => `"${w}" on ${where(vis, w).join(', ')}`).join('; ') || `none on the arrival, the end frames or the closing page`);
// Near the removed things, not the exact words (for the lead's eye): hidden or kept-back nights, the simple rule, time to fix.
const NEAR = /nights? (kept|held) (back|for)|to fix\b|Panchami/i; // the proof line (hidden nights, the simple rule) stays: C33
const near = allText.map(([n, t]) => [n, allow(t)]).filter(([, t]) => NEAR.test(t)).map(([n, t]) => `${n}: "…${ctxOf(t, NEAR)}…"`);
if (near.length) check('N2', 'near the removed things (nights kept back, time to fix): for the eye', null, near.join('; '));
const goneDom = M4_GONE.filter((w) => dom.toLowerCase().includes(w.toLowerCase()) && !gone.includes(w));
if (goneDom.length) check('N2', 'removed words present only in the DOM (hidden text or labels), for the eye', null, goneDom.join('; '));
const ban = M6_BANNED.filter(([, rx]) => rx.test(vis));
check('N5', `none of the banned words on any frame (${M6_BANNED.map((b) => b[0]).join(', ')})`, ban.length === 0, ban.map(([k, rx]) => `${k}: "…${ctxOf(vis, rx)}…" on ${where(vis, rx).join(', ')}`).join('; ') || 'none');
const banDom = M6_BANNED.filter(([, rx]) => rx.test(dom) && !rx.test(vis));
if (banDom.length) check('N5', 'banned words present only in the DOM (hidden text or labels), for the eye', null, banDom.map(([k, rx]) => `${k}: "${dom.match(rx)[0]}"`).join('; '));
const beatText = (b) => [...frames.values()].filter((f) => f.snap?.at === b).map((f) => f.notFoot).join(' | ');
const need = (id, b, rx) => { const t = beatText(b); check('N5', id, rx.test(t), (t.match(rx) || ['missing'])[0]); };
need('"Simulated" on beat 3 (its title or the legend, besides the model\'s label)', 3, /simulated[^|]*/i);
need('"Trained once" in beat 4', 4, /Trained once[^|]*/);
need('"Crews simulated" in beat 5', 5, /Crews simulated[^|]*/i);
note(`the closing page's words: ${fc.visible.slice(0, 600)}`);
// N2: the orbs' legend's "Zero", a word alone, on any frame
const zero = allText.filter(([, t]) => ZERO_LEGEND.test(t)).map(([n]) => n);
check('N2', 'no "Zero" legend line (the orbs\' legend) on any frame', zero.length === 0, zero.join(', ') || 'none');
// N3 one example (R66): the other two reports (the jam at Gate 2, the dark parking road) show only on press 1 (beat 1)
const OTHER = (FIGS.summit?.reports || []).filter((r) => r.id !== 'garbage').map((r) => norm(r.text));
const OTHER_CUES = [...OTHER, 'Jam at Gate 2', 'Dark road', 'Cars are stuck', 'Street lights are off'];
const leak = [...frames.values()].filter((f) => f.snap?.at >= 2 && f.snap?.at <= 5).map((f) => [f.name, OTHER_CUES.filter((c) => f.notFoot.includes(c))]).filter(([, c]) => c.length);
check('N3', 'presses 2 to 5 show only the bins report and rows like it (the other two reports only on press 1)', leak.length === 0, leak.map(([n, c]) => `${n}: ${c.join('; ')}`).join(' || ') || 'none of the other two on beats 2 to 5');
const bins = norm((FIGS.summit?.reports || []).find((r) => r.id === 'garbage')?.text || '');
for (const b of [2, 3]) { const t = beatText(b).replace(/ \| /g, ' '); check('N3', `beat ${b} shows the bins report's own words`, Boolean(bins) && t.includes(bins), t.includes(bins) ? bins : `missing "${bins}"`); }
need('"Sample report" on the bins card (beat 2)', 2, /Sample report[^|]*/);
// the legend wraps, so its words are read joined across the drawn pieces (as the bins words above)
{ const t = beatText(3).replace(/ \| /g, ' '); const rx = /Sample words|words are samples/i; check('N5', '"Sample words" on the table (beat 3; the legend: "their words are samples", read across its wrapped pieces)', rx.test(t), (t.match(/[^.]*(Sample words|words are samples)[^.]*\.?/i) || ['missing'])[0]); }

// ---- M9 on this size: sound and errors on the walk
const snd = (await page.evaluate(() => window.__sound)).filter((x) => !/^SILENT-UNLOCK/.test(x));
check('N6', 'nothing makes a sound on the walk (no media play, no AudioContext, no speech)', snd.length === 0, snd.join('; ') || 'no audio started');
check('N6', 'page errors on the walk', res.errors.length === 0, res.errors.slice(0, 5).join(' || ') || 'none');
await ctx.close();

// ---- "Do it for me" reaches the closing page (fixtures)
if (!flag('skip-doit')) {
  const errs = [];
  const c2 = await newContext(browser);
  const p2 = await newPage(c2, errs);
  await p2.goto(`${BASE}/?mock=1&chapter=6`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p2.waitForFunction(() => Boolean(window.__loop), null, { timeout: 45000 }).catch(() => {});
  await sleep(3500);
  const btn = p2.locator('#ch-6 button', { hasText: 'Do it for me' }).first();
  const has = (await btn.count()) > 0;
  const t0 = Date.now();
  let end = null;
  const trail = [];
  if (has) {
    await btn.click();
    end = await waitFor(p2, async () => {
      const s = await snap(p2);
      const k = s ? (s.at >= 7 ? 'closing' : s.at === 0 ? 'arrival' : `${s.at}.${s.step + 1}`) : '?';
      if (trail[trail.length - 1] !== k) trail.push(k);
      return s && s.at >= 7 ? s : null;
    }, 360000, 250);
  }
  await sleep(9000);
  const rel = await shot(p2, P('doit-end'));
  const on = await onChapter(p2, 6);
  check('N1', '"Do it for me" reaches the closing page', has && Boolean(end) && on, has ? `${end ? `after ${((Date.now() - t0 - 9000) / 1000).toFixed(0)} s` : 'never (360 s)'}; chapter 6 on screen ${on}; screens in order: ${trail.join(' > ')}` : 'no "Do it for me" button in chapter 6', rel);
  const snd2 = (await p2.evaluate(() => window.__sound)).filter((x) => !/^SILENT-UNLOCK/.test(x));
  check('N6', 'nothing makes a sound during "Do it for me"', snd2.length === 0, snd2.join('; ') || 'no audio started');
  check('N6', 'page errors during "Do it for me" (a refused POST counts: it means the run tried a paid route)', errs.length === 0, errs.slice(0, 5).join(' || ') || 'none');
  await c2.close();
}

// ---- reduced motion shows end frames
{
  const errs = [];
  const c3 = await newContext(browser, { reduced: true });
  const p3 = await newPage(c3, errs);
  await p3.goto(`${BASE}/?mock=1&chapter=6`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p3.waitForFunction(() => Boolean(window.__loop), null, { timeout: 45000 }).catch(() => {});
  await sleep(3000);
  const out = [];
  let ok = true;
  for (let k = 0; k < 3; k++) {
    await p3.keyboard.press(k % 2 ? 'PageDown' : 'ArrowRight'); await sleep(250);
    const s = await snap(p3); const sc = await scene(p3);
    const end = sc?.steps?.[s?.step ?? 0]?.end;
    const good = s?.state === 'held' && end !== undefined && Math.abs(s.t - end) < 0.5;
    if (!good) ok = false;
    out.push(`${s?.at}.${(s?.step ?? 0) + 1}: ${good ? 'end frame at once' : JSON.stringify(s)}`);
  }
  const run = await p3.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && document.getElementById('ch-6')?.contains(a.effect?.target)).map((a) => `${a.animationName || a.constructor.name}@${a.effect?.target?.getAttribute?.('class') || ''}`));
  const rel = await shot(p3, P('reduced-2.1'));
  check('N6', 'reduced motion: each press shows the step\'s end frame at once (1.1, 1.2, 2.1)', ok, out.join('; '), rel);
  check('N6', 'reduced motion: no animation runs in chapter 6', run.length === 0, run.slice(0, 5).join(', ') || 'none');
  const sw = await sideways(p3);
  if (errs.length) check('N6', 'page errors under reduced motion', false, errs.slice(0, 4).join(' || '));
  await c3.close();
}

await routes(browser);
await browser.close();
finish();

// ===================================================================================================== shared
/** M9: /how and /memory?view=model open without console errors, no sideways scroll at this size. */
async function routes(br) {
  const c = await newContext(br);
  for (const path of ['/how?mock=1', '/memory?view=model&mock=1']) {
    const errs = [];
    const p = await newPage(c, errs);
    await p.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(4500);
    const t = await p.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' '));
    const sw = await sideways(p);
    const rel = await shot(p, P(`route-${path.replace(/[^a-z]+/gi, '-').replace(/^-|-$/g, '')}`));
    const real = errs.filter((e) => !/openfreemap|tiles?\b/i.test(e));
    check('N6', `${path.split('?')[0]}${path.includes('view=model') ? '?view=model' : ''} opens without console errors`, t.length > 200 && real.length === 0, `${t.length} chars of text; errors: ${real.slice(0, 4).join(' || ') || 'none'}${errs.length > real.length ? ` (${errs.length - real.length} map-tile errors left out)` : ''}`, rel);
    check('N6', `${path.split('?')[0]}: no sideways scroll at ${W}x${H}`, sw.sw <= sw.iw + 1, `scrollWidth ${sw.sw} at ${sw.iw}`, rel);
    await p.close();
  }
  await c.close();
}

/** Writes the JSON, then the markdown for every size of this tag run so far. */
function finish() {
  save(`loop3-gateN-${NAME}`);
  const dir = join(WT, 'docs', 'verify');
  const runs = readdirSync(dir).filter((f) => f.startsWith(`loop3-gateN-${TAG}-`) && f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')))
    .sort((a, b) => Number(b.size.split('x')[0]) - Number(a.size.split('x')[0]));
  const lines = ['N1', 'N1', 'N6', 'N2', 'N5', 'N6'];
  const WHAT = {
    N1: 'Stepping: the arrival, 8 presses (9 with 6.2 held) by → and PageDown to the closing page, a press during a step lands on its end frame, ← and PageUp show the previous end frame, the keys leave the chapter, "Do it for me" reaches the closing page, a held frame\'s life changes nothing, the phone\'s list.',
    N2: 'What he removed is gone: the orbs\' legend, "199 trees", "Still wrong", the grove\'s count, "56 real places", "How a city behaves", the festival card, "Every ward", "All of Indore"; the closing page has no source line and no links; "Indore Saathi" its largest text. (Orbs, beads, marbles and lanterns as drawings: by eye.)',
    N3: 'One example: presses 2 to 5 show only the bins report and rows like it.',
    N5: 'Honest: "Sample reports" where the three show, "Sample report" on the bins card, "Sample words" and "Simulated" on the table, the model\'s label on every screen, "Trained once", "Crews simulated", the honest line on 6.3; no banned word.',
    N6: 'Everything else (free parts): every word 18 px or more and inside the frame, one loop per frame, no sideways scroll, reduced motion shows end frames, no sound, /how and /memory?view=model open clean.',
  };
  const cell = (r, l) => {
    const cs = r.checks.filter((c) => c.line === l && c.status !== 'info');
    if (!cs.length) return 'n/a';
    const bad = cs.filter((c) => c.status === 'FAIL');
    return bad.length ? `**FAIL** (${bad.length} of ${cs.length})` : `pass (${cs.length})`;
  };
  const ev = (r, l) => { const c = r.checks.find((x) => x.line === l && x.status === 'FAIL' && x.shot) || r.checks.find((x) => x.line === l && x.shot); return c ? `[${r.size}](${c.shot.replace('docs/verify/', '')})` : ''; };
  const md = [];
  md.push(`# Gate N (B15, loop3), the free lines on fixtures: ${TAG}`, '');
  md.push(`- URL: ${runs[0]?.base}`, `- Sizes: ${runs.map((r) => r.size).join(', ')}`, `- Made by: docs/verify/loop3-gateN.mjs (raw results: ${runs.map((r) => `loop3-gateN-${TAG}-${r.size}.json`).join(', ')})`, '');
  md.push(`| Line | What the script reads | ${runs.map((r) => r.size).join(' | ')} | Evidence |`, `| --- | --- | ${runs.map(() => '---').join(' | ')} | --- |`);
  for (const l of lines) md.push(`| ${l} | ${WHAT[l]} | ${runs.map((r) => cell(r, l)).join(' | ')} | ${runs.map((r) => ev(r, l)).filter(Boolean).join(' ')} |`);
  md.push('', 'Not read by this script: N4 (`node scripts/loop/check.mjs`, `uv run scripts/loop/figs.py --check`), N6\'s smoke and `git diff main --stat`, N7 (the strangers\' reads), N8 (time and frame budget), and the drawings N2 names (by eye).', '');
  for (const r of runs) {
    const bad = r.checks.filter((c) => c.status === 'FAIL');
    md.push(`## ${r.size}: ${bad.length} FAIL of ${r.checks.filter((c) => c.status !== 'info').length} checks`, '');
    for (const c of bad) md.push(`- **FAIL [${c.line}] ${c.id}**: ${String(typeof c.detail === 'string' ? c.detail : JSON.stringify(c.detail)).slice(0, 400)}${c.shot ? ` ([shot](${c.shot.replace('docs/verify/', '')}))` : ''}`);
    const info = r.checks.filter((c) => c.status === 'info');
    for (const c of info) md.push(`- info [${c.line}] ${c.id}: ${String(typeof c.detail === 'string' ? c.detail : JSON.stringify(c.detail)).slice(0, 300)}`);
    md.push('');
  }
  const f = join(dir, `loop3-gateN-${TAG}.md`);
  writeFileSync(f, md.join('\n'));
  console.log('wrote', f);
}
