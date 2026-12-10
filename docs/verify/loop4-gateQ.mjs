#!/usr/bin/env node
// Gate Q (B16, the loop round 4; docs/loop4/DEMO-Q.md), adapted from B15's gate N walk (loop3-gateN.mjs), on fixtures,
// free, at one size, as the presenter walks chapter 6: the arrival, every press by → and PageDown (loop.json's steps; a step
// with "hold": false plays on), the closing page, ← and PageUp back through every held end frame, the keys leaving the
// chapter, "Do it for me", reduced motion, /how and /memory?view=model. Lines: Q1 (stepping), Q2 (what he removed is gone),
// Q3 (the bridge, and one example), Q5 (honest), Q6 (rates and seconds on stage), Q7 (everything else: words 18 px or
// more, inside the frame, one loop, no sideways scroll, reduced motion, no sound, no page errors, `git diff` against
// "Leave alone"). Q4 (true) is check.mjs and figs.py --check; Q8 (the three reads) is the lead's agents: notes in the .md.
// Under 700 px wide: the phone's list.
//   node docs/verify/loop4-gateQ.mjs --base URL --size WxH [--tag rc] [--skip-doit] [--out DIR]
// Writes OUT/loop4-gateQ-<tag>-<size>.json and OUT/loop4-gateQ-<tag>.md (OUT: docs/verify). Report-only. No paid call.
//
// Calls made here (GATE helper, 11 Dec 2026, unattended; the smallest sensible call each, one line each):
// - Presses: one per step that holds, plus one to the closing page, all from loop.json at run time; the count is logged and
//   judged only against the walk itself (the brief: "Eleven presses (or as logged)").
// - Steps are found by their ids in loop.json (history, one-tree, climb, answers, crews, closes, result, aim); a press's
//   number is its place among the steps that hold. A missing id fails the lines that need it.
// - Q3 "exactly": a text run on screen equal to the label, or the label inside one run (both pass; the detail says which).
// - Q3 rows: a row is found by its place name and the text run nearest in height to its right holding the priority string.
//   Press 7's order: the place names in the one column that holds most of the eight, read top to bottom.
// - Q3 "press 7 opens on press 6's rows": the words about 0.3 s into press 7 (before its landing press) show the eight
//   place names in press 6's end-frame order.
// - Q5 press 3: "Sample report", "Sample words", "words are samples" or "Reports simulated" (appendix A's new legend says
//   "Reports simulated." where round 3 said "their words are samples").
// - Q5 "Crews simulated" on press 8: on its end frame or on any frame sampled while it plays (the brief's end frame holds
//   only "The loop, closed." beside the ring and the curve; the BCC part carries "Crews simulated").
// - Q5 "Simulated" on press 9: one standalone "Simulated" mark per tile that round4 marks Simulated (the strip's
//   "Simulated history" does not count).
// - Q2 also reads the frames sampled while steps play, not only end frames. Ten-part bars and runs of equal circles are
//   found by shape and reported for the eye, never judged (DEMO-Q: drawings by eye).
// - Q2 drops gate N's "222 of 560" (the brief's C75 brings 222, 174 and 560 back as a result) and its near-word "to fix"
//   ("Hours to fix?" is appendix A's own).
// - Q6: seconds on stage = the sum over steps of (end - previous end) from window.__scene / (loop.json rate × pace),
//   read on each beat as the walk reaches it; over 165 s fails (DEMO-Q: the founder named no cap).
// - Q7 git: judged on `git diff main...HEAD` (the branch's own changes, so later commits on main are not blamed on it);
//   the brief's two-dot `git diff main` is reported beside it. Chapters 1 to 5 = web/src/components/story/ outside loop/,
//   LearnPanel.tsx and story.css; StoryPage.tsx, story.css and loop/ring/ changes are listed for the eye.
// - Q7 frame budget: the animation-frame gaps of the rebuilt steps that play by themselves are reported, not judged (the
//   brief's frame budget is read on a production build at 1920x1080 by the lead's tools).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  WT, OUT, LOOP, FIGS, NUMBERS, loadRound4, round3Loop, open, newContext, newPage, BASE, W, H, phone, TAG, check, note, save,
  sleep, snap, scene, shot, waitFor, onChapter, sideways, stageWords, judgeWords, loopsOnScreen, ch6Dom, drawingsFound,
  diffNames, flag, res,
} from './loop4-lib.mjs';

const NAME = `${TAG}-${W}x${H}`;
const P = (s) => `${NAME}-${s}`;
const norm = (s) => String(s).replace(/\s+/g, ' ').replace(/[’‘]/g, "'").trim();
const lc = (s) => norm(s).toLowerCase();
const nums = (s) => String(s).match(/\d+(?:[.,]\d+)*/g) || [];
const MODEL_LABEL_RX = /Simulated history, a real model/;
const LARGE = 0.35; // a loop is large when its height is at least this share of the window's height
const LIMIT_S = 165;
const ctxOf = (t, rx) => { const m = t.match(rx); if (!m) return ''; const s = Math.max(0, m.index - 30); return t.slice(s, m.index + m[0].length + 30).replace(/ \| /g, ' / '); };

// ---- loop.json at run time: the steps, the presses, the words
const BEATS = LOOP.beats || [];
const PACE = Number(LOOP.pace ?? 1) > 0 ? Number(LOOP.pace ?? 1) : 1;
const order = []; // [at, step] in the presenter's order
for (let b = 1; b <= BEATS.length; b++) for (let k = 0; k < (BEATS[b - 1]?.steps?.length || 0); k++) order.push([b, k]);
const stepW = (b, k) => BEATS[b - 1]?.steps?.[k] ?? {};
const holds = order.map(([b, k]) => stepW(b, k).hold !== false);
const STEPS_N = order.length;
const PRESSES_N = holds.filter(Boolean).length + 1;
const nameOf = (b, k) => `${b}.${k + 1}`;
/** step id -> { at, k, name, press } (press: its place among the steps that hold, from 1; the step's own if it holds). */
const BY_ID = new Map();
{
  let press = 0;
  order.forEach(([b, k], i) => { if (holds[i]) press++; const id = stepW(b, k).id; if (id) BY_ID.set(id, { at: b, k, name: nameOf(b, k), press: holds[i] ? press : press + 1 }); });
}
const PRESS_OF = new Map(); // "b.k" -> press number (steps that hold)
{ let press = 0; order.forEach(([b, k], i) => { if (holds[i]) PRESS_OF.set(nameOf(b, k), ++press); }); }
const ID = { ask: 'history', tree: 'one-tree', climb: 'climb', answer: 'answers', crews: 'crews', closes: 'closes', result: 'result', aim: 'aim' };
const at = (role) => BY_ID.get(ID[role]) || null;
const beatOfId = (id) => { const s = BY_ID.get(id); return s ? BEATS[s.at - 1] : null; };
const rateOf = (b, k) => { const r = Number(stepW(b, k).rate ?? BEATS[b - 1]?.rate ?? 1); return r > 0 ? r : 1; };
const titleOf = (b, k) => stepW(b, k).title ?? BEATS[b - 1]?.title ?? '';
const L_ASK = beatOfId(ID.ask)?.labels || {};
const L_ANS = beatOfId(ID.answer)?.labels || {};
const Q_REPORTS = norm(L_ASK.q_reports ?? '');
const Q_FIX = norm(L_ASK.q_fix ?? '');

// ---- the data the screens read (data.ts's round4), and round 3's words
const { r4: R4, from: R4_FROM } = await loadRound4();
const ANSWERS = R4?.bins?.answers || [];
const OURS = ANSWERS.find((a) => a.ours) || null;
const BY_PRIORITY = [...ANSWERS].sort((a, b) => b.priority - a.priority);
const COST_N = String(R4?.result?.cost?.s?.n_reports ?? R4?.result?.cost?.n_reports ?? NUMBERS.BENCH_N ?? '');
const SIM_TILES = (R4?.result?.tiles || []).filter((t) => t.mark === 'Simulated').length;
const R3 = round3Loop();
const R3_TREES = (R3.json.beats || []).find((b) => b.id === 'trees') || (R3.json.beats || [])[3] || {};
const TABLE_KEYS = ['trained_demand', 'trained_ttf', 'trained_doubt', 'one_model', 'all_departments', 'footer'];
/** The 17 models table's own words: each label cut at its {{KEY}}s and sentence ends, the pieces of 3 words or more. */
const TABLE_WORDS = [...new Set(TABLE_KEYS.flatMap((k) => String(R3_TREES.labels?.[k] ?? '').split(/\{\{\w+\}\}|(?<=[.!?])\s+/)
  .map((s) => norm(s).replace(/[.!?]+$/, '')).filter((s) => s.split(/\s+/).length >= 3)))];

// ---- Q2: what he removed. Gate N's list (R63 to R71) and round 4's (R75, R77, R78, R79).
const GONE_N = ['28 nights kept for the test', 'hidden from the models', 'Rang Panchami', 'Built for',
  'Moved by this report', 'Has a value', '199 trees', 'Still wrong', 'Errors left', 'decision trees,', '1,927', '56 real places', 'How a city behaves',
  'Real festival dates', 'Every ward', 'All of Indore', 'Our plan for Indore', 'Each new tree corrects'];
const GONE_Q = [
  ['"1 model"', /\b1 model\b/i], ['"8 + 8 + 1" (any N + N + N)', /\b\d+\s*\+\s*\d+\s*\+\s*\d+\b/], ['LightGBM', /LightGBM/i],
  ['"N of 10"', /\b\d+\s+of\s+10\b(?![.,]?\d)/], ['"evenings in 10"', /evenings in 10\b/i], ['"45th of"', /\b45th of\b/i],
  ['"th of 2,352" / "<n>th of <n>"', /\b\d+(?:st|nd|rd|th)\s+of\s+\d[\d,]*/i],
  ['"It has not seen this summit"', /It has not seen this summit/i], ['"On 28 hidden nights" (any N)', /On \d+ hidden nights/i],
  ['"What gets fixed becomes history"', /What gets fixed becomes history/i], ['"One small answer"', /One small answer/i],
  ['"A model adds up many small trees"', /A model adds up many small trees/i], ['"9 of 10"', /\b9 of 10\b/],
  ['"Summit tonight"', /Summit tonight/i], ['"Tonight becomes one more night"', /Tonight becomes one more night/i],
  ['"How many reports tonight?" (round 3\'s question)', /How many reports tonight/i],
  ...TABLE_WORDS.map((w) => [`the models table: "${w}"`, new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'), 'i')]),
];
const ZERO_LEGEND = /(^|\| )Zero( \||$)/; // the orbs' legend's third line, a word alone
// Q5 (gate M6): words that must appear nowhere.
const M6_BANNED = [
  ['retrains', /retrain/i], ['accurate', /accura/i], ['correct', /correct/i], ['right (whole word; "right now" left out)', /\bright\b(?!\s+now\b)/i],
  ["trained on citizens' data", /trained on (the )?citizens/i], ['MAE', /\bMAE\b/], ['a percentage gain', /\d\s?%\s+(more|better|gain|fewer|less|higher|lower|improvement)|\bper ?cent (more|better|gain)/i],
  ["the chief's answer", /chief'?s answer/i], ['TiE 2027', /TiE\s*2027/i], ['cleanest', /cleanest/i],
];
// Round 1's chapter 6, which must be gone: its classes and its own words.
const ROUND1_SEL = '.lp-dialwrap, .lp-dial, .lp-dial-light, [data-frame], .lp-f-src';
const ROUND1_WORDS = ['Reports come in from all over Indore', 'Ninety days later, the same question', 'We built it for Indore.', 'Retrain', 'Scorecard', 'learning curve'];
// The three reports ("Sample reports" wherever they show): their words in loop.figs.json and beat 1's short card words.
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

/** Every removed thing found in a text: [label, context]. Read on the ' | ' join and on a plain space join (wrapped runs). */
function goneIn(t) {
  const bar = String(t), flat = bar.replace(/ \| /g, ' ');
  const hits = [];
  for (const w of GONE_N) if (bar.toLowerCase().includes(w.toLowerCase())) hits.push([`"${w}"`, w]);
  for (const [k, rx] of GONE_Q) { const m = bar.match(rx) || flat.match(rx); if (m) hits.push([k, ctxOf(bar.match(rx) ? bar : flat, rx)]); }
  return hits;
}

const frames = new Map(); // name -> { words, loops, ... } on the way forward
const during = new Map(); // name -> Set of texts seen while its step played
const loopPeaks = []; // frames sampled while something moved that showed two loops or more
const allText = []; // [name, visible text] for Q2 and Q5
const domText = []; // [name, whole DOM text]
const beatSteps = new Map(); // at -> window.__scene steps, as the walk saw them
const frameGaps = []; // [name, { n, p95, max, over50 }]

/** Read a held frame: its words twice, 2.5 s apart (its small life), its loops, sideways scroll, a picture. */
async function frame(page, name, opts = {}) {
  const s0 = await snap(page);
  const a = await stageWords(page);
  const loops = await loopsOnScreen(page);
  const sw = await sideways(page);
  const draw = await drawingsFound(page);
  const rel = await shot(page, P(`frame-${name}`));
  await sleep(opts.gap ?? 2500);
  const b = await stageWords(page);
  const s1 = await snap(page);
  const dom = await ch6Dom(page);
  const texts = (st) => st ? st.items.map((i) => norm(i.text)) : [];
  const visible = texts(a).join(' | ');
  allText.push([name, visible]);
  domText.push([name, `${dom.text} | ${dom.labels}`]);
  const f = { name, snap: s0, words: a, loops, sw, rel, visible, draw, notFoot: a ? a.items.filter((i) => i.where !== 'foot').map((i) => norm(i.text)).join(' | ') : '' };
  const ta = texts(a), tb = texts(b);
  const added = tb.filter((x) => !ta.includes(x)), removed = ta.filter((x) => !tb.includes(x));
  let drift = 0, driftOf = '';
  if (a && b) {
    const seen = new Map();
    for (const i of a.items) {
      const key = `${i.where}|${i.text}`;
      const n = seen.get(key) ?? 0; seen.set(key, n + 1);
      const j = b.items.filter((k) => k.where === i.where && k.text === i.text)[n];
      if (!j) continue;
      const d = Math.max(Math.abs(j.x - i.x), Math.abs(j.y - i.y));
      if (d > drift) { drift = d; driftOf = i.text.slice(0, 30); }
    }
  }
  const still = s0 && s1 && s0.at === s1.at && s0.step === s1.step && s0.state === s1.state && Math.abs((s0.t ?? 0) - (s1.t ?? 0)) < 0.5;
  if (!opts.noLife) {
    check('Q1', `${name}: a held frame's life adds, removes and changes nothing (its words, 2.5 s apart)`, added.length === 0 && removed.length === 0 && still,
      `${ta.length} words; added ${added.slice(0, 4).join('; ') || 'none'}; removed ${removed.slice(0, 4).join('; ') || 'none'}; largest move ${drift}px${driftOf ? ` ("${driftOf}")` : ''}; stage ${still ? 'still' : `moved ${JSON.stringify(s0)} -> ${JSON.stringify(s1)}`}`, rel);
  }
  const j = judgeWords(a);
  if (j) check('Q7', `${name}: no word under 18 px; every word inside the frame`, j.small.length === 0 && j.outside.length === 0 && j.rail.length === 0,
    `${j.n} words, smallest ${j.min}px; under 18: ${j.small.slice(0, 5).join('; ') || 'none'}; outside: ${j.outside.slice(0, 4).join('; ') || 'none'}; under the rail: ${j.rail.slice(0, 3).join('; ') || 'none'}`, rel);
  else check('Q7', `${name}: the stage is there`, false, 'no #ch-6 .lp-root', rel);
  check('Q7', `${name}: one loop on screen`, loops.length === 1, loops.map((l) => `${l.holder} ${l.w}x${l.h} at ${l.x},${l.y}`).join('; ') || 'none', rel);
  if (sw.sw > sw.iw + 1) check('Q7', `${name}: no sideways scroll`, false, `scrollWidth ${sw.sw} at ${sw.iw}`, rel);
  check('Q5', `${name}: the model's label shows`, MODEL_LABEL_RX.test(visible), (visible.match(/Simulated history[^|]*/) || ['missing'])[0], rel);
  const shown = REPORT_CUES.filter((cs) => cs.some((c) => visible.includes(c))).length;
  // "Sample reports" may wrap over two lines (1.2's tag, B16 01:28): the lead's reading in Q3 (the same words, whole in
  // reading order across runs) holds here too.
  if (shown >= 2) check('Q5', `${name}: the three reports show (${shown} of 3), so "Sample reports" shows`, /Sample( \|)? reports/.test(visible), (visible.match(/Sample( \|)? reports[^|]*/) || ['missing'])[0], rel);
  if (draw.ten || draw.beads) check('Q2', `${name}: drawings Q2 names, found by shape (for the eye)`, null, draw.where.join('; '), rel);
  frames.set(name, f);
  return f;
}

const boxOf = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom) }; }, sel);
const sceneItems = (st) => (st?.items || []).filter((i) => i.where === 'scene');
const cy = (i) => (i.y + i.b) / 2;

/** Our row on a frame: the run holding `place` and, to its right at about its height, the run holding `value` as a number. */
function rowValue(st, place, value) {
  const items = sceneItems(st);
  const cands = items.filter((i) => lc(i.text).includes(lc(place)));
  let best = null;
  for (const c of cands) {
    const tol = Math.max(10, (c.b - c.y) * 0.75);
    for (const v of items) {
      if (v === c || v.x < c.x || !nums(v.text).includes(value)) continue;
      const d = Math.abs(cy(v) - cy(c));
      if (d <= tol && (!best || d < best.d)) best = { d: Math.round(d), place: c, value: v };
    }
  }
  return { found: cands.length, best };
}
/** The eight places' order top to bottom: the column (left edge or centre) that holds most of them. */
function placeOrder(st, places) {
  const items = sceneItems(st);
  const cands = places.map((p) => items.filter((i) => lc(i.text).includes(lc(p))));
  let pick = null;
  for (const key of [(i) => i.x, (i) => (i.x + i.r) / 2]) {
    for (const c0 of cands.flat()) {
      const x0 = key(c0);
      const chosen = cands.map((cs) => cs.filter((i) => Math.abs(key(i) - x0) <= 40).sort((a, b) => Math.abs(key(a) - x0) - Math.abs(key(b) - x0))[0] || null);
      const n = chosen.filter(Boolean).length;
      if (!pick || n > pick.n) pick = { n, chosen };
    }
  }
  if (!pick) return { n: 0, order: [], missing: places };
  const got = places.map((p, i) => [p, pick.chosen[i]]).filter(([, i]) => i).sort((a, b) => cy(a[1]) - cy(b[1])).map(([p]) => p);
  return { n: pick.n, order: got, missing: places.filter((p, i) => !pick.chosen[i]) };
}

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
  const titles = BEATS.map((b, i) => titleOf(i + 1, 0));
  check('Q1', 'phone: chapter 6 shows the steps\' list (lp-narrow)', t.narrow, `narrow=${t.narrow}`);
  check('Q1', `phone: ${BEATS.length} beats in the list, each drawn, titles as loop.json (a beat's first step's title over the beat's)`, t.posters.length === BEATS.length && t.posters.every((p) => p.drawn) && titles.every((x, i) => !x.includes('{{') ? norm(t.posters[i]?.title || '').endsWith(norm(x)) : true),
    t.posters.map((p, i) => `${i + 1} "${p.title}" ${p.drawn ? 'drawn' : 'NOT DRAWN'} (want "${titles[i]}")`).join('; '));
  check('Q1', 'phone: the closing page follows the list', t.closing, t.closing ? 'yes' : 'missing');
  check('Q5', 'phone: the model\'s label over the list', MODEL_LABEL_RX.test(t.sim), t.sim.slice(0, 90) || 'missing');
  const sw = await sideways(page);
  check('Q7', 'phone: no sideways scroll on chapter 6', sw.sw <= sw.iw + 1, `scrollWidth ${sw.sw} at ${sw.iw}`);
  const dom = await ch6Dom(page);
  const gone = goneIn(t.text);
  check('Q2', 'phone: none of the removed words in chapter 6\'s list', gone.length === 0, gone.map(([k, c]) => `${k}: "…${c}…"`).join('; ') || 'none');
  const ban = M6_BANNED.filter(([, rx]) => rx.test(t.text)).map(([k, rx]) => `${k}: "…${ctxOf(t.text, rx)}…"`);
  check('Q5', 'phone: none of the banned words in chapter 6', ban.length === 0, ban.join('; ') || 'none');
  const domBan = M6_BANNED.filter(([, rx]) => rx.test(`${dom.text} ${dom.labels}`) && !rx.test(t.text)).map(([k]) => k);
  if (domBan.length) check('Q5', 'phone: banned words only in the DOM (hidden text or labels), for the eye', null, domBan.join('; '));
  for (let i = 0; i < 9; i++) {
    await page.evaluate((k) => { const c = document.getElementById('ch-6'); window.scrollTo(0, c.getBoundingClientRect().top + scrollY + k * 700); }, i);
    await sleep(500);
    await shot(page, P(`list-${i}`));
  }
  await page.keyboard.press('ArrowRight'); await sleep(300);
  const snd = (await page.evaluate(() => window.__sound)).filter((x) => !/^SILENT-UNLOCK/.test(x));
  check('Q7', 'phone: nothing makes a sound', snd.length === 0, snd.join('; ') || 'no audio started');
  check('Q7', 'phone: page errors on chapter 6', res.errors.length === 0, res.errors.slice(0, 4).join(' || ') || 'none');
  await routes(browser);
  await browser.close();
  gitLeaveAlone();
  finish();
  process.exit(0);
}

// ===================================================================================================== the walk
note(`round4 read from ${R4_FROM}; round 3's words from ${R3.ref}; pace ${PACE}; ${STEPS_N} steps, ${PRESSES_N} presses`);
const { browser, ctx, page } = await open();
await page.goto(`${BASE}/?mock=1&chapter=6`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 45000 }).catch(() => {});
await sleep(4500);

// ---- the arrival
const s0 = await snap(page);
check('Q1', 'chapter 6 opens on the arrival (at 0, idle)', s0?.at === 0 && s0?.state === 'idle', JSON.stringify(s0));
const life0 = await page.evaluate(() => window.__life?.() ?? null); await sleep(1000);
const life1 = await page.evaluate(() => window.__life?.() ?? null);
check('Q1', 'the arrival is alive (the life clock runs while it is on screen)', life0 !== null && life1 - life0 > 500, `life ${Math.round(life0)} -> ${Math.round(life1)} ms over 1 s`);
const arr = await frame(page, 'arrival');
const arrWords = (arr.words?.items || []).filter((i) => i.where === 'arrival' || i.where === 'ring');
const arrText = norm(arrWords.map((i) => i.text).join(' '));
const hook = norm(LOOP.arrival?.hook || '');
check('Q1', 'the arrival shows the hook', hook && arrText.replace(/\s+/g, '').includes(hook.replace(/\s+/g, '')), `want "${hook}"; arrival words: ${arrText.slice(0, 200)}`, arr.rel);
// The three years on the arrival (gate N): readable at 18 px or more, only the first lit (warm, 1.5 times as bright).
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
    const lit = Boolean(fill && fill.r - fill.b >= 40);
    out.push({ year: text, px: Math.round(px * 10) / 10, readable, lit, fill: fill ? `rgb(${fill.r},${fill.g},${fill.b})` : 'none', fillEff: Math.round(fillEff * 100) / 100, stroke: stroke ? `rgb(${stroke.r},${stroke.g},${stroke.b})` : 'none', strokeEff: Math.round(strokeEff * 100) / 100, where: el.closest('.lp-arrivalbox') ? 'arrival' : el.closest('.lp-ring') ? 'ring' : 'other' });
  }
  return out;
});
const best = (y) => yr.filter((x) => x.year === y).sort((a, b) => Number(b.readable) - Number(a.readable) || b.fillEff + b.strokeEff - a.fillEff - a.strokeEff)[0];
const YEARS = (() => { const ys = [...new Set(yr.map((x) => x.year))].sort(); return ys.length >= 3 ? ys.slice(0, 3) : ['2026', '2027', '2036']; })();
const Y = YEARS.map((y) => [y, best(y)]);
const yDesc = Y.map(([y, x]) => (x ? `${y} ${x.px}px ${x.readable ? 'readable' : 'NOT READABLE'} ${x.lit ? 'warm' : 'not warm'} (fill ${x.fill} at ${x.fillEff}, stroke ${x.stroke} at ${x.strokeEff}, ${x.where})` : `${y} missing`)).join('; ');
check('Q1', `the arrival shows ${YEARS.join(', ')}, each readable at 18 px or more`, Y.every(([, x]) => x && x.readable), yDesc, arr.rel);
check('Q1', `only ${YEARS[0]} is lit (warm, and at least 1.5 times as bright as the others)`, Y.every(([, x]) => x) && Y[0][1].lit && Y[0][1].fillEff >= 1.5 * Math.max(Y[1][1].fillEff, Y[2][1].fillEff), yDesc, arr.rel);
const arrLoop = arr.loops.find((l) => l.holder === 'arrival');
check('Q7', 'the loop is large on the arrival', arr.loops.length === 1 && arrLoop && arrLoop.h >= LARGE * H, `${arr.loops.map((l) => `${l.holder} ${l.w}x${l.h}`).join('; ')}; large means height >= ${Math.round(LARGE * H)}px`, arr.rel);
const rail = await page.evaluate(() => [...document.querySelectorAll('nav.s-rail ol li')].length);
check('Q1', 'the rail shows six chapters', rail === 6, `${rail} rail stops`);
const r1 = await page.evaluate(({ sel, words }) => { const c = document.getElementById('ch-6'); const t = c?.textContent || ''; return { nodes: c ? c.querySelectorAll(sel).length : -1, words: words.filter((w) => t.includes(w)) }; }, { sel: ROUND1_SEL, words: ROUND1_WORDS });
check('Q1', 'nothing of round 1\'s chapter 6 is left (its dial, posters, source line, titles)', r1.nodes === 0 && r1.words.length === 0, `round 1 nodes ${r1.nodes}; round 1 words: ${r1.words.join(', ') || 'none'}`);

// ---- Q1 stepping forward, Q6 rates
check('Q1', `loop.json: ${STEPS_N} steps in ${BEATS.length} beats (${BEATS.map((b) => (b.steps || []).length).join(', ')}); ${PRESSES_N} presses from the arrival to the closing page (the brief: eleven, or as logged)`, null,
  `steps that play on ("hold": false): ${order.filter((_, i) => !holds[i]).map(([b, k]) => `${nameOf(b, k)} ${stepW(b, k).id}`).join(', ') || 'none'}; presses: ${[...PRESS_OF.entries()].map(([n, p]) => `${p}=${n} ${stepW(...n.split('.').map((x, j) => (j ? Number(x) - 1 : Number(x)))).id}`).join(', ')}, ${PRESSES_N}=the closing page`);
const missingIds = Object.entries(ID).filter(([, id]) => !BY_ID.has(id)).map(([r, id]) => `${id} (${r})`);
check('Q1', 'loop.json holds the step ids the gate reads (history, one-tree, climb, answers, crews, closes, result, aim)', missingIds.length === 0, missingIds.join(', ') || 'all there');
const fast = order.filter(([b, k]) => rateOf(b, k) * PACE > 1 + 1e-9).map(([b, k]) => `${nameOf(b, k)} ${stepW(b, k).id}: rate ${rateOf(b, k)} × pace ${PACE}`);
check('Q6', `no step above rate 1 (loop.json's rate × pace ${PACE})`, fast.length === 0, fast.join('; ') || `every step at ${[...new Set(order.map(([b, k]) => rateOf(b, k) * PACE))].join(', ')}`);

const seq = [];
let walkOk = true;
let i = 0;
let pressN = 0;
let heldStops = 0;
let crewsOpen = null; // the words about 0.3 s into press 7
const rateSeen = [];
while (i < order.length) {
  const [eb, ek] = order[i];
  const key = pressN % 2 ? 'PageDown' : 'ArrowRight';
  pressN++;
  const landByPress = i % 2 === 1; // alternate steps: a second press during the step lands on its end frame
  await page.evaluate(() => { if (window.__fr) { window.__fr.gaps = []; window.__fr.on = true; } });
  await page.keyboard.press(key);
  await sleep(300);
  const a = await snap(page);
  const playing = a?.at === eb && a?.step === ek && a?.state === 'playing';
  if (stepW(eb, ek).id === ID.crews) crewsOpen = await stageWords(page);
  let held = null;
  let how = '';
  const name0 = nameOf(eb, ek);
  if (!during.has(name0)) during.set(name0, new Set());
  if (landByPress && playing) {
    await sleep(450);
    await page.keyboard.press(key);
    pressN++;
    await sleep(250);
    held = await snap(page);
    how = 'pressed: lands';
  } else {
    // Let it play to its hold, sampling the loops (no frame shows two loops) and, every ~0.5 s, its words.
    let n = 0;
    held = await waitFor(page, async () => {
      const s = await snap(page);
      const l = await loopsOnScreen(page);
      if (l.length > 1) loopPeaks.push({ at: `${s?.at}.${(s?.step ?? 0) + 1}`, t: Math.round(s?.t ?? 0), loops: l.map((x) => `${x.holder} ${x.w}`).join(' + ') });
      if (n++ % 5 === 0 && s && s.at >= 1 && s.at <= 6) {
        const st = await stageWords(page);
        const nm = nameOf(s.at, s.step);
        if (!during.has(nm)) during.set(nm, new Set());
        for (const it of st?.items || []) during.get(nm).add(norm(it.text));
      }
      return s && (s.state === 'held' || s.at >= 7) ? s : null;
    }, 60000, 90);
    how = 'holds by itself';
  }
  const gaps = await page.evaluate(() => { if (!window.__fr) return []; window.__fr.on = false; return window.__fr.gaps.slice(); });
  // A step with hold:false plays on: the stage may hold on a later step.
  while (held && held.at < 7 && (held.at !== eb || held.step !== ek) && i + 1 < order.length && !holds[i]) i++;
  const sc = await scene(page);
  if (sc && held && !beatSteps.has(held.at)) beatSteps.set(held.at, sc.steps);
  if (sc && held) rateSeen.push([nameOf(held.at, held.step), sc.rate]);
  const end = sc?.steps?.[held?.step ?? 0]?.end;
  const atEnd = held && held.state === 'held' && end !== undefined && Math.abs(held.t - end) < 0.5;
  const good = playing && atEnd && held.at === order[i][0] && held.step === order[i][1];
  if (!good) walkOk = false;
  heldStops++;
  const name = `${held?.at}.${(held?.step ?? 0) + 1}`;
  const press = PRESS_OF.get(name) ?? '?';
  seq.push(`press ${press}: ${eb}.${ek + 1}${name !== `${eb}.${ek + 1}` ? ` (plays on) to ${name}` : ''} ${key === 'ArrowRight' ? '→' : 'PgDn'} ${playing ? 'plays' : `NOT PLAYING ${JSON.stringify(a)}`}, ${how} ${atEnd ? `at its end (${end} ms)` : `NOT AT ITS END ${JSON.stringify(held)} end ${end}`}`);
  if (how === 'holds by itself' && gaps.length > 5 && held && held.at >= 4) {
    const g = [...gaps].sort((x, y) => x - y);
    frameGaps.push([name, { n: g.length, p95: Math.round(g[Math.floor(g.length * 0.95)]), max: Math.round(g[g.length - 1]), over50: Math.round((g.filter((x) => x > 50).length / g.length) * 1000) / 10 }]);
  }
  await sleep(350);
  const f = await frame(page, name);
  // The loop's place on this end frame: large where the step's ring says so (Step.ring.large: the closing lap), else the
  // thumbnail beside the title.
  const stepLarge = Boolean(sc?.steps?.[held?.step ?? 0]?.large);
  if (held?.at >= 1 && held?.at <= 6 && !stepLarge) {
    const band = await boxOf(page, '#ch-6 .lp-band'), title = await boxOf(page, '#ch-6 .lp-title'), sb = await boxOf(page, '#ch-6 .lp-scenebox'), root = await boxOf(page, '#ch-6 .lp-root');
    const l = f.loops[0];
    const thumb = f.loops.length === 1 && l.holder === 'floating (small)' && band && title && l.y >= band.y - 2 && l.y + l.h <= band.b + 2 && l.x + l.w <= title.x + 2 && l.y < title.b && l.y + l.h > title.y;
    check('Q7', `${name}: the loop is a thumbnail beside the title`, thumb, `loop ${l ? `${l.holder} ${l.w}x${l.h} at ${l.x},${l.y}` : 'none'}; band ${JSON.stringify(band)}; title ${JSON.stringify(title)}`, f.rel);
    const edges = sb && root && sb.x <= 1 && sb.r >= W - 1 && sb.y <= root.y + 1 && sb.b >= root.b - 1;
    check('Q7', `${name}: the scene reaches the stage's edges`, edges, `scene box ${JSON.stringify(sb)}; stage ${JSON.stringify(root)}; window ${W}x${H}`, f.rel);
  } else if (held?.at >= 1 && held?.at <= 6) {
    const l = f.loops[0];
    const large = f.loops.length === 1 && l && l.h >= LARGE * H;
    check('Q7', `${name}: the large loop on this step's end frame (its ring is large: the closing lap)`, large, `${f.loops.map((x) => `${x.holder} ${x.w}x${x.h} at ${x.x},${x.y}`).join('; ') || 'no loop'}; large means height >= ${Math.round(LARGE * H)}px`, f.rel);
  }
  // The band's title: the step's own title over the beat's (titleOf).
  const want = held?.at >= 1 && held?.at <= 6 ? titleOf(held.at, held.step) : '';
  if (want && !want.includes('{{')) {
    const got = (f.words?.items || []).filter((x) => x.where === 'band').map((x) => norm(x.text));
    check('Q1', `${name}: the band's title is "${want}"`, got.includes(norm(want)), `band: ${got.join(' | ').slice(0, 160)}`);
  }
  i++;
}
check('Q1', `each press plays to the next hold; a press during a step lands on its end frame (→ and PageDown alternating)`, walkOk, seq.join(' || '));
check('Q1', `the presses the walk made match loop.json's: ${PRESSES_N} (${PRESSES_N - 1} held end frames and the closing page)`, heldStops + 1 === PRESSES_N, `${heldStops} held end frames reached, then the closing page`);
check('Q7', 'no frame shows two loops while the steps play (sampled every ~90 ms on the steps left to hold by themselves)', loopPeaks.length === 0, loopPeaks.slice(0, 6).map((p) => `${p.at} t=${p.t}: ${p.loops}`).join('; ') || 'one loop at most on every sample');
{
  // The stage plays loop.json's steps: each beat's step ids on the stage (window.__scene) are loop.json's, in order.
  const off = [];
  for (let b = 1; b <= BEATS.length; b++) {
    const st = beatSteps.get(b);
    const want = (BEATS[b - 1].steps || []).map((s) => s.id);
    const got = st ? st.map((s) => s.id) : null;
    if (!got || got.join('|') !== want.join('|')) off.push(`beat ${b}: stage ${got ? got.join(', ') : 'not read'}; loop.json ${want.join(', ')}`);
  }
  check('Q1', "the stage plays loop.json's steps (each beat's step ids in window.__scene equal loop.json's)", off.length === 0, off.join('; ') || 'all the same');
}
const rateOff = rateSeen.filter(([n, r]) => { const [b, k] = n.split('.').map(Number); return Math.abs((r ?? 0) - rateOf(b, k - 1) * PACE) > 1e-6; });
if (rateOff.length) check('Q6', "window.__scene's rate differs from loop.json's rate × pace (for the eye)", null, rateOff.map(([n, r]) => `${n}: ${r}`).join('; '));

// ---- Q6 seconds on stage
{
  const rows = [];
  let total1 = 0, stage = 0;
  const missing = [];
  for (let b = 1; b <= BEATS.length; b++) {
    const st = beatSteps.get(b);
    if (!st) { missing.push(b); continue; }
    let prev = 0;
    st.forEach((s, k) => { const ms = s.end - prev; prev = s.end; total1 += ms; const on = ms / (rateOf(b, k) * PACE); stage += on; rows.push(`${b}.${k + 1} ${s.id} ${(ms / 1000).toFixed(1)} s${rateOf(b, k) * PACE !== 1 ? ` / ${rateOf(b, k) * PACE}` : ''}`); });
  }
  const sec = Math.round(stage / 100) / 10;
  res.stage_s = sec;
  res.presses = PRESSES_N;
  check('Q6', `the chapter's seconds on stage at most ${LIMIT_S} s (the steps' lengths from window.__scene / loop.json's rate × pace)`, missing.length === 0 && sec <= LIMIT_S,
    `${sec.toFixed(1)} s on stage (${(total1 / 1000).toFixed(1)} s at rate 1)${missing.length ? `; beats not read: ${missing.join(', ')}` : ''}; ${rows.join(', ')}`);
}

// ---- the closing page
const y0 = await page.evaluate(() => scrollY);
await page.keyboard.press('ArrowRight');
const closePeaks = [];
await waitFor(page, async () => { const l = await loopsOnScreen(page); if (l.length > 1) closePeaks.push(l.map((x) => `${x.holder} ${x.w}`).join(' + ')); return false; }, 9000, 120);
const sC = await snap(page);
check('Q1', `press ${PRESSES_N} (on the last end frame) shows the closing page`, sC?.at === 7, JSON.stringify(sC));
check('Q7', 'no frame shows two loops while the closing page builds (9 s, sampled)', closePeaks.length === 0, closePeaks.slice(0, 4).join('; ') || 'one loop at most on every sample');
const fc = await frame(page, 'closing');
const cl = fc.loops[0];
check('Q7', 'the closing page: the loop is large', fc.loops.length === 1 && cl && cl.h >= LARGE * H, `${fc.loops.map((x) => `${x.holder} ${x.w}x${x.h}`).join('; ')}; large means height >= ${Math.round(LARGE * H)}px`, fc.rel);
const cfit = await page.evaluate(() => { const c = document.getElementById('ch-6'); const f = c.querySelector('.lp-futurebox'); let low = 0; for (const e of (f ? f.querySelectorAll('*') : [])) { const b = e.getBoundingClientRect(); if (b.height > 0 && getComputedStyle(e).visibility !== 'hidden') low = Math.max(low, b.bottom); } return { fits: c.scrollHeight <= c.clientHeight + 2 && low <= innerHeight + 2, low: Math.round(low), sh: c.scrollHeight, ch: c.clientHeight }; });
check('Q7', 'the closing page is in one screen (no scroll inside the chapter)', cfit.fits, `lowest element ${cfit.low}px in a ${H}px window; chapter scrollHeight ${cfit.sh} / ${cfit.ch}`, fc.rel);
const cdom = await page.evaluate(() => {
  const f = document.querySelector('#ch-6 .lp-futurebox');
  if (!f) return null;
  const vis = (e) => e.checkVisibility ? e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : true;
  const links = [...f.querySelectorAll('a')].filter(vis).map((a) => `${(a.textContent || '').trim()} -> ${a.getAttribute('href')}`);
  const src = [...f.querySelectorAll('[class*="src"], [class*="source"]')].filter(vis).map((e) => (e.textContent || '').trim().slice(0, 80));
  return { links, src, text: (f.textContent || '').replace(/\s+/g, ' ') };
});
check('Q2', 'the closing page has no links (round 3, unchanged)', cdom && cdom.links.length === 0, cdom ? cdom.links.join('; ') || 'none' : 'no closing page', fc.rel);
const srcWords = /Source:|Swachh Survekshan|MoHUA|\bPIB\b/i;
check('Q2', 'the closing page has no source line (round 3, unchanged)', cdom && cdom.src.filter(Boolean).length === 0 && !srcWords.test(fc.visible), cdom ? `${cdom.src.filter(Boolean).join('; ') || 'no source element'}; ${(fc.visible.match(srcWords) || ['no source words'])[0]}` : 'no closing page', fc.rel);
const citems = (fc.words?.items || []).filter((x) => x.where === 'closing');
const nameItem = citems.filter((x) => /Indore Saathi/.test(x.text)).sort((a, b) => b.px - a.px)[0];
const other = citems.filter((x) => !/Indore Saathi/.test(x.text)).sort((a, b) => b.px - a.px)[0];
check('Q2', '"Indore Saathi" is the largest text on the closing page (round 3, unchanged)', Boolean(nameItem) && (!other || nameItem.px > other.px), `"Indore Saathi" ${nameItem ? `${nameItem.px}px` : 'missing'}; next largest ${other ? `"${other.text.slice(0, 40)}" ${other.px}px` : 'none'}`, fc.rel);
await page.keyboard.press('ArrowRight'); await sleep(1500);
const sC2 = await snap(page); const y1 = await page.evaluate(() => scrollY);
check('Q1', '→ on the closing page has nothing left to do (stays; the page does not move)', sC2?.at === 7 && Math.abs(y1 - y0) < 4, `${JSON.stringify(sC2)}; scrollY ${Math.round(y0)} -> ${Math.round(y1)}`);

// ---- back: ← and PageUp through every end frame, no replay
const back = [];
let backOk = true;
const backDiff = [];
// ← steps through every step's end frame, a step that plays on (1.1) included (the store's loopPrev), as gate N walked.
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
  const fw = frames.get(`${b}.${k + 1}`);
  if (fw && fw.words) {
    await sleep(500);
    const now = await stageWords(page);
    const A = fw.words.items.map((x) => norm(x.text)), B = (now?.items || []).map((x) => norm(x.text));
    const miss = A.filter((x) => !B.includes(x)), extra = B.filter((x) => !A.includes(x));
    if (miss.length || extra.length) backDiff.push(`${b}.${k + 1}: missing ${miss.slice(0, 3).join('; ') || '-'}; extra ${extra.slice(0, 3).join('; ') || '-'}`);
  }
}
check('Q1', '← and PageUp show the previous end frame, held, no replay (every step back to 1.1)', backOk, back.join(' '));
check('Q1', 'each end frame shows the same words on the way back as on the way forward', backDiff.length === 0, backDiff.slice(0, 6).join(' || ') || 'all the same');
await shot(page, P('back-1.1'));
await page.keyboard.press('ArrowLeft'); await sleep(600);
const sA = await snap(page);
check('Q1', '← from the first end frame shows the arrival (nothing playing)', sA?.at === 0 && sA?.state !== 'playing', JSON.stringify(sA));
await page.keyboard.press('ArrowLeft'); await sleep(1800);
const on5 = await onChapter(page, 5);
check('Q1', '← on the arrival leaves the chapter: chapter 5 at the window\'s top', on5, `chapter 5 on screen: ${on5}`);
await shot(page, P('left-to-ch5'));
await page.keyboard.press('ArrowRight'); await sleep(1800);
const on6 = await onChapter(page, 6); const sB = await snap(page);
check('Q1', '→ from chapter 5 comes back to chapter 6\'s arrival', on6 && sB?.at === 0, `chapter 6 on screen ${on6}; ${JSON.stringify(sB)}`);

// ---- Q2 and Q5 over every frame seen (end frames, and the frames sampled while steps played)
for (const [n, set] of during) if (set.size) allText.push([`${n} (playing)`, [...set].join(' | ')]);
const vis = allText.map(([n, t]) => `[${n}] ${t}`).join(' || ');
const dom = domText.map(([n, t]) => `[${n}] ${t}`).join(' || ');
{
  const hits = [];
  for (const [n, t] of allText) for (const [k, c] of goneIn(t)) hits.push(`${k} on ${n}: "…${c}…"`);
  check('Q2', `none of the removed words on any frame (gate N's ${GONE_N.length}, round 4's ${GONE_Q.length - TABLE_WORDS.length}, and the models table's ${TABLE_WORDS.length} pieces from ${R3.ref})`, hits.length === 0, hits.slice(0, 12).join('; ') || 'none on the arrival, the end frames, the frames sampled while steps played, or the closing page');
  const domHits = goneIn(dom).filter(([k]) => !hits.some((h) => h.startsWith(k)));
  if (domHits.length) check('Q2', 'removed words present only in the DOM (hidden text or labels), for the eye', null, domHits.map(([k, c]) => `${k}: "…${c}…"`).slice(0, 8).join('; '));
  const NEAR = /nights? (kept|held) back for|Panchami|How long will a fix take|Is this report real/i;
  const near = allText.filter(([, t]) => NEAR.test(t)).map(([n, t]) => `${n}: "…${ctxOf(t, NEAR)}…"`);
  if (near.length) check('Q2', "near the removed things (round 3's question wordings), for the eye", null, near.slice(0, 6).join('; '));
  const zero = allText.filter(([, t]) => ZERO_LEGEND.test(t)).map(([n]) => n);
  check('Q2', 'no "Zero" legend line (the orbs\' legend) on any frame', zero.length === 0, zero.join(', ') || 'none');
  const drawn = [...frames.values()].filter((f) => f.draw?.ten || f.draw?.beads).map((f) => `${f.name}: ${f.draw.where.join('; ')}`);
  check('Q2', 'ten-part bars and runs of equal circles, found by shape on the end frames (for the eye: drawings are judged by eye)', null, drawn.join(' || ') || 'none found');
}
const ban = M6_BANNED.filter(([, rx]) => rx.test(vis));
check('Q5', `none of the banned words on any frame (${M6_BANNED.map((b) => b[0]).join(', ')})`, ban.length === 0, ban.map(([k, rx]) => `${k}: "…${ctxOf(vis, rx)}…"`).join('; ') || 'none');
const banDom = M6_BANNED.filter(([, rx]) => rx.test(dom) && !rx.test(vis));
if (banDom.length) check('Q5', 'banned words present only in the DOM (hidden text or labels), for the eye', null, banDom.map(([k, rx]) => `${k}: "${dom.match(rx)[0]}"`).join('; '));

// ---- Q5 the honest labels on their screens
const fr = (role) => { const s = at(role); return s ? frames.get(s.name) : null; };
const flat = (f) => (f ? f.notFoot.replace(/ \| /g, ' ').replace(/\s+([.,])/g, '$1') : '');
const need = (role, id, rx, extra = '') => { const f = fr(role); const t = flat(f); const s = at(role); check('Q5', `press ${s?.press ?? '?'} (${s?.name ?? ID[role]}): ${id}`, Boolean(f) && rx.test(t), f ? `${(t.match(rx) || ['missing'])[0]}${extra}` : `no end frame for ${ID[role]}`, f?.rel); };
{
  // "Sample report" on presses 1 to 3: press 1 "Sample reports" (in frame()), press 2 on the bins card, press 3 on the table.
  const presses = [...PRESS_OF.entries()].filter(([n]) => Number(n.split('.')[0]) <= (at('ask')?.at ?? 3));
  for (const [n, p] of presses) {
    const f = frames.get(n); const t = flat(f);
    const rx = p === 1 ? /Sample reports?/ : n === at('ask')?.name ? /Sample (report|words)|words are samples|Reports simulated/i : /Sample report/;
    check('Q5', `press ${p} (${n}): "Sample report"${n === at('ask')?.name ? ' (or appendix A\'s "Reports simulated.")' : ''}`, Boolean(f) && rx.test(t), f ? (t.match(new RegExp(`[^.|]*(${rx.source})[^.|]*`, rx.flags)) || ['missing'])[0].trim().slice(0, 140) : 'no end frame', f?.rel);
  }
}
need('ask', '"Simulated" on the history table', /simulated[^.]*/i);
need('crews', '"Crews simulated"', /Crews simulated/i);
{
  const s = at('closes'); const f = fr('closes'); const t = flat(f);
  const playSeen = s ? [...(during.get(s.name) || [])].join(' ') : '';
  const onEnd = /Crews simulated/i.test(t), onPlay = /Crews simulated/i.test(playSeen);
  check('Q5', `press ${s?.press ?? '?'} (${s?.name ?? 'closes'}): "Crews simulated" (its end frame, or while it plays)`, onEnd || onPlay, onEnd ? 'on its end frame' : onPlay ? 'while it played (not on its end frame)' : 'missing', f?.rel);
  const simItems = (f?.words?.items || []).filter((x) => x.where !== 'foot' && /\bSimulated\b/.test(x.text) && !/Simulated history/.test(x.text));
  check('Q5', `press ${s?.press ?? '?'} (${s?.name ?? 'closes'}): "Simulated" under the curve`, simItems.length >= 1, simItems.map((x) => `"${norm(x.text)}"`).join('; ') || 'missing', f?.rel);
}
{
  const s = at('result'); const f = fr('result');
  const simItems = (f?.words?.items || []).filter((x) => x.where !== 'foot' && /\bSimulated\b/.test(x.text) && !/Simulated history/.test(x.text));
  const want = Math.max(1, SIM_TILES);
  check('Q5', `press ${s?.press ?? '?'} (${s?.name ?? 'result'}): "Simulated" on the ${want} tiles round4 marks Simulated`, simItems.length >= want, `${simItems.length} found: ${simItems.map((x) => `"${norm(x.text)}"`).join('; ') || 'none'}`, f?.rel);
  need('result', `"Measured on ${COST_N} test reports" (the number from round4's cost / numbers.json BENCH_N)`, new RegExp(`Measured on ${COST_N.replace(/[.,]/g, '\\$&')} test reports`, 'i'));
  need('result', '"assumed" in the cost sum', /\bassumed\b/i);
}
need('aim', '"Our aim"', /Our aim/i);

// ---- Q3 the bridge
{
  // The data: the two questions in the same words on both beats; our row = press 5's row; seventh of eight.
  const same = Q_REPORTS && Q_FIX && norm(L_ANS.q_reports ?? '') === Q_REPORTS && norm(L_ANS.q_fix ?? '') === Q_FIX;
  check('Q3', "loop.json: press 3's two questions and press 6's are the same words", same, `press 3 "${Q_REPORTS}", "${Q_FIX}"; press 6 "${norm(L_ANS.q_reports ?? '')}", "${norm(L_ANS.q_fix ?? '')}"`);
  const cell = R4?.bins?.cell, sumA = R4?.bins?.sums?.after;
  const dec = (s) => (String(s).split('.')[1] || '').length;
  const eq = (x, y) => Math.abs(Number(x) - Number(y)) < 1e-9;
  const rowOk = OURS && cell && OURS.place === cell.place && OURS.slot === cell.slot && eq(OURS.expected, cell.expected.after) && eq(OURS.severity, cell.severity) && eq(OURS.factor, cell.factor.after) && eq(OURS.priority, cell.priority.after);
  const precOk = OURS && cell && sumA && Number(cell.priority.after).toFixed(dec(sumA.priority)) === sumA.priority && Number(cell.priority.after).toFixed(dec(OURS.s.priority)) === OURS.s.priority;
  check('Q3', `data (${R4_FROM}): our row on presses 6 and 7 is press 5's row (the same factors; each screen's priority string rounds the same priority)`, Boolean(rowOk && precOk),
    OURS && cell ? `press 5: ${sumA ? `${sumA.expected} × ${sumA.severity} × ${sumA.factor} = ${sumA.priority}` : 'no sums'}; presses 6 and 7: ${OURS.s.expected} × ${OURS.s.severity} × ${OURS.s.factor} = ${OURS.s.priority}; priority ${cell.priority.after}` : 'no round4 data');
  const seventh = OURS ? BY_PRIORITY.indexOf(OURS) + 1 : 0;
  check('Q3', `data: BCC Food Court is seventh of the ${ANSWERS.length} rows by priority`, ANSWERS.length === 8 && seventh === 7, `${BY_PRIORITY.map((a, k) => `${k + 1} ${a.place} ${a.priority}`).join('; ')}`);

  // Press 3's end frame ends on the two questions; press 6's shows the same two, exactly. The lead's call (B16, 01:15): a
  // label wrapped over two lines (press 6's column heads) is the same words: 'across runs' (contiguous in reading order) passes.
  const qOn = (f) => [Q_REPORTS, Q_FIX].map((q) => { const its = (f?.words?.items || []).filter((x) => x.where === 'scene').map((x) => norm(x.text)); return its.includes(q) ? 'exact' : its.some((x) => x.includes(q)) ? 'inside a run' : flat(f).includes(q) ? 'across runs' : 'missing'; });
  for (const role of ['ask', 'answer']) {
    const s = at(role); const f = fr(role); const got = qOn(f);
    check('Q3', `press ${s?.press ?? '?'} (${s?.name ?? ID[role]}): its end frame shows "${Q_REPORTS}" and "${Q_FIX}"`, Boolean(f) && got.every((g) => g === 'exact' || g === 'inside a run' || g === 'across runs'), f ? `"${Q_REPORTS}" ${got[0]}; "${Q_FIX}" ${got[1]}` : 'no end frame', f?.rel);
  }
  // Press 5 shows the after sum's four strings.
  {
    const s = at('climb'); const f = fr('climb');
    const toks = new Set(nums(f?.notFoot || ''));
    const want = sumA ? [sumA.expected, sumA.severity, sumA.factor, sumA.priority] : [];
    const miss = want.filter((x) => !toks.has(x));
    check('Q3', `press ${s?.press ?? '?'} (${s?.name ?? 'climb'}): the sum's strings show (${want.join(' × ').replace(/ × ([^×]+)$/, ' = $1')})`, Boolean(f) && want.length === 4 && miss.length === 0, f ? `missing: ${miss.join(', ') || 'none'}` : 'no end frame', f?.rel);
  }
  // Our row's priority on press 6 and press 7: the same string, the data's.
  const pv = OURS?.s?.priority ?? '';
  const found = {};
  for (const role of ['answer', 'crews']) {
    const s = at(role); const f = fr(role);
    const rv = OURS ? rowValue(f?.words, OURS.place, pv) : { found: 0, best: null };
    found[role] = rv.best ? pv : null;
    check('Q3', `press ${s?.press ?? '?'} (${s?.name ?? ID[role]}): our row (${OURS?.place ?? '?'}) shows its priority "${pv}"`, Boolean(f && rv.best),
      f ? (rv.best ? `"${norm(rv.best.place.text).slice(0, 50)}" and "${norm(rv.best.value.text).slice(0, 50)}", ${rv.best.d}px apart in height` : `${rv.found} runs hold "${OURS?.place}"; none has "${pv}" beside it`) : 'no end frame', f?.rel);
  }
  check('Q3', "our row's priority on press 7 equals press 6's", Boolean(found.answer && found.crews && found.answer === found.crews), `press 6 ${found.answer ?? 'not found'}; press 7 ${found.crews ?? 'not found'}`);
  // Press 7's eight rows, top to bottom, by priority; ours seventh.
  const places = ANSWERS.map((a) => a.place);
  const want7 = BY_PRIORITY.map((a) => a.place);
  {
    const s = at('crews'); const f = fr('crews');
    const o = placeOrder(f?.words, places);
    const ok = o.n === places.length && o.order.join('|') === want7.join('|') && o.order.indexOf(OURS?.place) === 6;
    check('Q3', `press ${s?.press ?? '?'} (${s?.name ?? 'crews'}): the eight places top to bottom by priority, BCC Food Court seventh`, Boolean(f) && ok,
      f ? `on screen: ${o.order.map((p, k) => `${k + 1} ${p}`).join('; ') || 'none'}${o.missing.length ? `; missing: ${o.missing.join(', ')}` : ''}; want: ${want7.map((p, k) => `${k + 1} ${p}`).join('; ')}` : 'no end frame', f?.rel);
  }
  // Press 7 opens on press 6's rows.
  {
    const s6 = fr('answer');
    const o6 = placeOrder(s6?.words, places);
    const o7 = placeOrder(crewsOpen, places);
    const ok = o6.n === places.length && o7.n === places.length && o6.order.join('|') === o7.order.join('|');
    check('Q3', `press ${at('crews')?.press ?? '?'} opens on press ${at('answer')?.press ?? '?'}'s rows (the eight places in the same order about 0.3 s in)`, ok,
      `press 6's end frame: ${o6.order.join(', ') || 'none'}${o6.missing.length ? ` (missing ${o6.missing.join(', ')})` : ''}; press 7 at 0.3 s: ${o7.order.join(', ') || 'none'}${o7.missing.length ? ` (missing ${o7.missing.join(', ')})` : ''}`);
    check('Q3', `press ${at('answer')?.press ?? '?'}'s rows top to bottom (for the eye: the cast's department order, not sorted)`, null, o6.order.map((p) => `${p} ${ANSWERS.find((a) => a.place === p)?.agent ?? ''}`).join('; ') || 'none');
  }
  // One example (C64): the other two reports show on press 1 and come back on press 8, not between.
  const OTHER = (FIGS.summit?.reports || []).filter((r) => r.id !== 'garbage').map((r) => norm(r.text));
  const OTHER_CUES = [...OTHER, 'Jam at Gate 2', 'Dark road', 'Cars are stuck', 'Street lights are off'];
  const lastBeat = at('crews')?.at ?? 5;
  const leak = [...frames.values()].filter((f) => f.snap?.at >= 2 && f.snap?.at <= lastBeat).map((f) => [f.name, OTHER_CUES.filter((c) => f.notFoot.includes(c))]).filter(([, c]) => c.length);
  check('Q3', `one example (C64): presses 2 to ${at('crews')?.press ?? 7} show only the bins report (the other two only on press 1, and back on press 8)`, leak.length === 0, leak.map(([n, c]) => `${n}: ${c.join('; ')}`).join(' || ') || 'none of the other two between');
  const bins = norm((FIGS.summit?.reports || []).find((r) => r.id === 'garbage')?.text || '');
  for (const b of [2, 3]) { const t = [...frames.values()].filter((f) => f.snap?.at === b).map((f) => f.notFoot).join(' ').replace(/ \| /g, ' '); check('Q3', `beat ${b} shows the bins report's own words`, Boolean(bins) && t.includes(bins), t.includes(bins) ? bins : `missing "${bins}"`); }
}
note(`the closing page's words: ${fc.visible.slice(0, 600)}`);
if (frameGaps.length) check('Q7', 'animation-frame gaps on the steps from beat 4 that played by themselves (for the eye; the frame budget is read at 1920x1080 on a production build)', null, frameGaps.map(([n, g]) => `${n}: ${g.n} frames, p95 ${g.p95} ms, max ${g.max} ms, ${g.over50}% over 50 ms`).join('; '));

// ---- sound and errors on the walk
const snd = (await page.evaluate(() => window.__sound)).filter((x) => !/^SILENT-UNLOCK/.test(x));
check('Q7', 'nothing makes a sound on the walk (no media play, no AudioContext, no speech)', snd.length === 0, snd.join('; ') || 'no audio started');
check('Q7', 'page errors on the walk', res.errors.length === 0, res.errors.slice(0, 5).join(' || ') || 'none');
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
    }, 420000, 250);
  }
  await sleep(9000);
  const rel = await shot(p2, P('doit-end'));
  const on = await onChapter(p2, 6);
  check('Q1', '"Do it for me" reaches the closing page', has && Boolean(end) && on, has ? `${end ? `after ${((Date.now() - t0 - 9000) / 1000).toFixed(0)} s` : 'never (420 s)'}; chapter 6 on screen ${on}; screens in order: ${trail.join(' > ')}` : 'no "Do it for me" button in chapter 6', rel);
  const snd2 = (await p2.evaluate(() => window.__sound)).filter((x) => !/^SILENT-UNLOCK/.test(x));
  check('Q7', 'nothing makes a sound during "Do it for me"', snd2.length === 0, snd2.join('; ') || 'no audio started');
  check('Q7', 'page errors during "Do it for me" (a refused POST counts: it means the run tried a paid route)', errs.length === 0, errs.slice(0, 5).join(' || ') || 'none');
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
  const rel = await shot(p3, P('reduced-3'));
  check('Q7', 'reduced motion: each press shows the step\'s end frame at once (the first three presses)', ok, out.join('; '), rel);
  check('Q7', 'reduced motion: no animation runs in chapter 6', run.length === 0, run.slice(0, 5).join(', ') || 'none');
  if (errs.length) check('Q7', 'page errors under reduced motion', false, errs.slice(0, 4).join(' || '));
  await c3.close();
}

await routes(browser);
await browser.close();
gitLeaveAlone();
finish();

// ===================================================================================================== shared
/** /how and /memory?view=model open without console errors, no sideways scroll at this size. */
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
    check('Q7', `${path.split('?')[0]}${path.includes('view=model') ? '?view=model' : ''} opens without console errors`, t.length > 200 && real.length === 0, `${t.length} chars of text; errors: ${real.slice(0, 4).join(' || ') || 'none'}${errs.length > real.length ? ` (${errs.length - real.length} map-tile errors left out)` : ''}`, rel);
    check('Q7', `${path.split('?')[0]}: no sideways scroll at ${W}x${H}`, sw.sw <= sw.iw + 1, `scrollWidth ${sw.sw} at ${sw.iw}`, rel);
    await p.close();
  }
  await c.close();
}

/** Q7: nothing under the brief's "Leave alone" changed on this branch (B14's list, B16's additions, chapters 1 to 5). */
function gitLeaveAlone() {
  const LOOPD = 'web/src/components/story/loop/';
  const LEAVE = [
    [/^web\/server\//, 'web/server/'], [/^web\/api\//, 'web/api/'], [/^web\/shared\//, 'web/shared/'], [/^contract\//, 'contract/'],
    [/^model\//, 'model/'], [/^web\/content\/model\//, 'web/content/model/'], [/^web\/content\/numbers\.json$/, 'numbers.json'],
    [/^web\/content\/agents\.json$/, 'agents.json'], [/^design\//, 'design/'],
    [new RegExp(`^${LOOPD}engine/(kit|motion)\\.ts$`), 'loop/engine/kit.ts, motion.ts'], [new RegExp(`^${LOOPD}(cast|sets|art)/`), 'loop/cast/, sets/, art/'],
    [new RegExp(`^${LOOPD}kit/(?!(plain|info|info\\.dev)\\.tsx$)`), 'loop/kit/ except plain.tsx, info.tsx, info.dev.tsx'],
    [/^web\/src\/components\/story\/(?!loop\/|LearnPanel\.tsx$|story\.css$)/, 'chapters 1 to 5 (web/src/components/story/ outside loop/)'],
  ];
  const EYE = [[/^web\/src\/pages\/StoryPage\.tsx$|^web\/src\/components\/story\/story\.css$/, "StoryPage.tsx / story.css (only chapter 6's lines)"], [new RegExp(`^${LOOPD}ring/`), 'loop/ring/ (only the closing lap, CLOSE)']];
  const IN = [new RegExp(`^${LOOPD}`), /^web\/content\/story\//, /^scripts\/loop\//, /^docs\//, /^web\/src\/components\/story\/LearnPanel\.tsx$/];
  const d = diffNames();
  if (d.branch.error) { check('Q7', '`git diff main...HEAD`: nothing under "Leave alone"', false, `git failed: ${d.branch.error}`); return; }
  const hit = (names) => names.map((f) => [f, LEAVE.find(([rx]) => rx.test(f))?.[1]]).filter(([, w]) => w);
  const bad = hit(d.branch);
  check('Q7', `\`git diff main...HEAD\` (${d.branch.length} files changed on this branch, at ${d.head}): nothing under "Leave alone"`, bad.length === 0, bad.map(([f, w]) => `${f} (${w})`).join('; ') || 'none');
  const eye = d.branch.map((f) => [f, EYE.find(([rx]) => rx.test(f))?.[1]]).filter(([, w]) => w);
  const outside = d.branch.filter((f) => !IN.some((rx) => rx.test(f)) && !LEAVE.some(([rx]) => rx.test(f)) && !EYE.some(([rx]) => rx.test(f)));
  if (eye.length || outside.length) check('Q7', 'changed on this branch, for the eye (allowed only as the brief says; outside chapter 6\'s folders)', null, [...eye.map(([f, w]) => `${f} (${w})`), ...outside.map((f) => `${f} (outside chapter 6's folders)`)].join('; '));
  if (!d.tree.error) {
    const two = hit(d.tree).filter(([f]) => !bad.some(([g]) => g === f));
    if (two.length) check('Q7', '`git diff main` (two dots, as the brief writes it) also differs under "Leave alone": changed on main since the branch left it, not by the branch (for the eye)', null, two.map(([f, w]) => `${f} (${w})`).slice(0, 12).join('; '));
  }
}

/** Writes the JSON, then the markdown for every size of this tag run so far. */
function finish() {
  save(`loop4-gateQ-${NAME}`);
  const runs = readdirSync(OUT).filter((f) => f.startsWith(`loop4-gateQ-${TAG}-`) && f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(OUT, f), 'utf8')))
    .sort((a, b) => Number(b.size.split('x')[0]) - Number(a.size.split('x')[0]));
  const lines = ['Q1', 'Q2', 'Q3', 'Q5', 'Q6', 'Q7'];
  const WHAT = {
    Q1: `Stepping: the arrival, loop.json's presses (${PRESSES_N} from the arrival to the closing page: one per step that holds, and the closing page) by → and PageDown, a press during a step lands on its end frame, ← and PageUp show the previous end frame, the keys leave the chapter, "Do it for me" reaches the closing page, a held frame's life changes nothing, the band's titles, the phone's list.`,
    Q2: 'What he removed is gone (R75, R77, R78, R79), on every end frame and every frame sampled while steps play: the models table\'s words (read from round 3\'s loop.json), "1 model", "N + N + N", LightGBM, "N of 10", "evenings in 10", "<n>th of <n>", "It has not seen this summit", "On N hidden nights", "What gets fixed becomes history", "One small answer", "A model adds up many small trees", "Summit tonight", "Tonight becomes one more night", "How many reports tonight?"; gate N\'s removed words; the closing page unchanged. (Ten-part bars and circles standing for a count: reported by shape, judged by eye.)',
    Q3: 'The bridge (R76): press 3 ends on "Reports tonight?" and "Hours to fix?"; press 6 shows the same two; press 5\'s sum shows; our row\'s priority on press 7 equals press 6\'s and the data\'s; press 7\'s eight places sort by priority with BCC Food Court seventh; press 7 opens on press 6\'s rows. One example (C64): the other two reports only on press 1 and press 8.',
    Q5: 'Honest (C78): the model\'s label on every screen; "Sample report(s)" on presses 1 to 3; "Simulated" on the history table, the curve and the tiles; "Crews simulated" on presses 7 and 8; "Measured on N test reports" and "assumed" on press 9; "Our aim" on press 10; none of B14\'s banned words (gate M6, "retrains" among them).',
    Q6: `Pace (R81): no step above rate 1 (loop.json's rate × pace); the chapter's seconds on stage (steps' lengths from window.__scene / rate × pace) at most ${LIMIT_S} s.`,
    Q7: 'Everything else (free parts): every word 18 px or more and inside the frame, one loop per frame (large on the arrival, the closing lap\'s end frame and the closing page, else the thumbnail), no sideways scroll, the closing page in one screen, reduced motion shows end frames, no sound, no page errors, /how and /memory?view=model open clean, `git diff main...HEAD` touches nothing under "Leave alone".',
  };
  const cell = (r, l) => {
    const cs = r.checks.filter((c) => c.line === l && c.status !== 'info');
    if (!cs.length) return 'n/a';
    const bad = cs.filter((c) => c.status === 'FAIL');
    return bad.length ? `**FAIL** (${bad.length} of ${cs.length})` : `pass (${cs.length})`;
  };
  const ev = (r, l) => { const c = r.checks.find((x) => x.line === l && x.status === 'FAIL' && x.shot) || r.checks.find((x) => x.line === l && x.shot); return c ? `[${r.size}](${c.shot})` : ''; };
  const md = [];
  md.push(`# Gate Q (B16, loop4), the free lines on fixtures: ${TAG}`, '');
  md.push(`- URL: ${runs[0]?.base}`, `- Sizes: ${runs.map((r) => r.size).join(', ')}`, `- Presses from the arrival to the closing page (loop.json): ${PRESSES_N}; seconds on stage: ${runs.map((r) => (r.stage_s !== undefined ? `${r.stage_s} s at ${r.size}` : null)).filter(Boolean).join(', ') || 'not read (phone only)'}`,
    `- Made by: docs/verify/loop4-gateQ.mjs (raw results: ${runs.map((r) => `loop4-gateQ-${TAG}-${r.size}.json`).join(', ')})`, '');
  md.push(`| Line | What the script reads | ${runs.map((r) => r.size).join(' | ')} | Evidence |`, `| --- | --- | ${runs.map(() => '---').join(' | ')} | --- |`);
  for (const l of lines) md.push(`| ${l} | ${WHAT[l]} | ${runs.map((r) => cell(r, l)).join(' | ')} | ${runs.map((r) => ev(r, l)).filter(Boolean).join(' ')} |`);
  md.push('', 'Not read by this script:', '',
    '- **Q4 True**: `node scripts/loop/check.mjs URL` and `uv run scripts/loop/figs.py --check` (the two parity checks among them). The walk checks only the bridge\'s figures it draws on (Q3).',
    '- **Q6\'s other tools**: `node scripts/loop/check.mjs --words URL` and `node scripts/loop/pace.mjs` (the word budget and the read times).',
    '- **Q7\'s other parts**: the smoke (`node scripts/gate/smoke.mjs URL`), the 1920x1080 frame budget on a production build.',
    '- **Q8 Clear**: the three reads (the stranger, the back row, the number check) on presses 4 to 10, final frames, by fresh agents; three or more stranger fails keep production on `loop3`.',
    '- The drawings Q2 names (ten-part bars, circles standing for a count): by eye on every end frame; the walk lists what it finds by shape.', '');
  for (const r of runs) {
    const bad = r.checks.filter((c) => c.status === 'FAIL');
    md.push(`## ${r.size}: ${bad.length} FAIL of ${r.checks.filter((c) => c.status !== 'info').length} checks`, '');
    for (const c of bad) md.push(`- **FAIL [${c.line}] ${c.id}**: ${String(typeof c.detail === 'string' ? c.detail : JSON.stringify(c.detail)).slice(0, 500)}${c.shot ? ` ([shot](${c.shot}))` : ''}`);
    const info = r.checks.filter((c) => c.status === 'info');
    for (const c of info) md.push(`- info [${c.line}] ${c.id}: ${String(typeof c.detail === 'string' ? c.detail : JSON.stringify(c.detail)).slice(0, 400)}`);
    for (const n of r.notes || []) md.push(`- note: ${String(n).slice(0, 400)}`);
    md.push('');
  }
  const f = join(OUT, `loop4-gateQ-${TAG}.md`);
  writeFileSync(f, md.join('\n'));
  console.log('wrote', f);
}
