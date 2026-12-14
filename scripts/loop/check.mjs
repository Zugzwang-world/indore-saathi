#!/usr/bin/env node
// B14 FIGS: the number check (gate M5), by step; B15 FIGS: strict on beats 2 to 4's rebuilt steps (gate N4, "B15" below); and the words gate M6 forbids, and any {{KEY}} left unfilled. Opens chapter 6's arrival, every step's end frame (held) and the closing
// page, collects every number on screen (HTML and SVG text, visible, inside the window) and fails on one that is not in
// numbers.json or loop.figs.json. A number inside one of `summit`'s own strings (a time, a place's name, a decision's
// words) counts as held; a chance of tonight's may be written as a percent beside its ten evenings. Free: no paid call.
//
//   node scripts/loop/check.mjs URL [--size 1920x1080] [--shots DIR] [--wait MS] [--json]
//   node scripts/loop/check.mjs --timing URL [--json]      gate M8: each step's length from the stage's own registry (the
//        dev page's window.__scene.steps, which the store plays: loop/scenes/index.ts, a beat's module or its stub), its
//        rate and hold from loop.json (what the store reads), both totals (at rate 1, and on stage at the steps' rates), the
//        arrival's build (its life clock, the hook line last) and the closing page's build (its CSS build animations, from
//        document.getAnimations(): the last finite one's end, and the time it was seen to settle). Exit 1 when the steps are
//        not loop.json's, when the on-stage total at loop.json's rates is over 100 s as printed, to the tenth (B15 C53: the
//        founder's 5 minutes on stage; the total at rate 1 is reported, not judged, N8; B14 allowed 115 s at rate 1), or the
//        closing page takes more than 8 s. It also counts the presses (N1): a step that holds ends a press, and the closing
//        page is one more.
//
//   URL  the loop's dev page (http://localhost:5403/): each step is opened as ?beat=N&step=K&still (K from 1; the
//        bar is not read), the arrival and the
//        closing page as ?chapter (the closing page through window.__loop.go(7)); or the site (https://…vercel.app,
//        http://localhost:5173): chapter 6 is opened with ?chapter=6 and every screen is reached through window.__loop.go.
//   --size     the window (default 1920x1080).   --shots DIR   a PNG of each screen checked (arrival.png, b1-s1.png …, closing.png).
//   --wait MS  how long the closing page builds before it is read (default 9000).   --json   the full report as JSON.
// A protected preview: `vercel env run -- node scripts/loop/check.mjs URL` (the bypass header, as the smoke does).
// B16 FIGS (11 Dec 2026):
//   node scripts/loop/check.mjs --sums           rule 5 from the file, no browser: every sum loop.figs.json writes for the
//        screen (press 5's two, press 6's eight, the cost's three) multiplies out exactly as shown. Also runs first in
//        every other mode, and fails it.
//   node scripts/loop/check.mjs --words [URL]    the word budget (R79). Without a URL, loop.json: every band line and title
//        eight words at most, every B16 label five (a legend eight); round 3's labels kept until the cleanup are counted,
//        not failed (--old-labels fails them, --verbose lists them). With a URL, also every step's end frame: the band's
//        line eight words, a scene's text run at most eight, one run of six to eight (a legend) a screen, and at most 45
//        words on a rebuilt end frame outside table rows (data-pace="row"); the footer, the sample reports' own words and
//        the honest labels (ALLOW) are not judged.
//        A sentence over several SVG <text> lines is read as one run when the lines share a parent <g>, an anchor and a
//        font size and sit on consecutive baselines; text under data-pace="off" (the sample reports' own words) and the
//        arrival and the closing page (kept as they are) are not judged. Limit: a sentence split across parents, or set as
//        tspans of different <text>s at other anchors, is still read as pieces.
//   The number check on presses 4 to 10 (B16_STEPS) is strict: a number must be a figure the files write (a string's token
//        in numbers.json, loop.figs.json keys, round4, tree.path, the history rows, the step's loop.json words after fig(),
//        or a whole number held exactly); times, dates, slot names and the years 2026, 2027, 2036 are not judged.
//   node scripts/loop/check.mjs --unread [--gone b4/models.tsx,b5/forecast.tsx] [--json]   the cleanup's list: every
//        loop.json label and loop.figs.json key that nothing reads (with the --gone files deleted).
//   --timing now judges 165 s on stage (C80; --limit S to change it) at loop.json's rates × its "pace", and fails any
//        step above rate 1. The strict number sets cover B16's steps: climb, answers, crews (round4.bins), closes, result,
//        aim (round4's curve and result).
// B18 FIGS (13 Dec 2026, docs/briefs/B18-final-polish.md, "Six rules", "Data and words"):
//   node scripts/loop/check.mjs                 (no URL) the static checks, no browser: every sum loop.figs.json writes
//        (round4 and round5: the ten rows, our cell's two sums, the cost's sum, the economics' parts add up to the figure);
//        rule 2's ban list ("0.20", "0.18", "0.5", "4.7", "4.4" as whole tokens) on round5's strings and the B18 words;
//        every screen's first block has a title and every block a name and a screen; gate U2's removed strings in
//        loop.json (round 4's words kept until the cleanup are listed, not failed: --cleanup fails them).
//   With a URL, every block's end frame also: rule 2's bans and gate U2's removed words on screen; an unfilled {name};
//        "BCC" on the answers and crews screens; "→" between two values on the signals screen; ">" beside a number. The
//        strict number sets are keyed by the block's screen (loop.json `screen`), round5 among them.
//   --words URL   also each block's own words: the runs on its end frame that were not on the block before it (same
//        screen), at most 14 (16 on the tree), table rows (data-pace="row") and data-pace="off" counted apart.
//   --timing URL  each block's length from the stage's registry: a block over 4,000 ms at rate 1, or above rate 1, fails;
//        the chapter's presses and seconds are reported (B16's 165 s limit is gone).
// Exit 0: every number is from a file. Exit 1: the strays, each with its screen and its text. Exit 2: no stage.
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, REPO } from '../reel/paths.mjs';

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const url0 = args.find((a) => /^https?:\/\//.test(a));

// ---- B16 FIGS: rule 5, "Rounded once", read from the file (no browser): every sum loop.figs.json writes for the screen must
// multiply out exactly as shown: press 5's two sums, press 6's eight rows, the cost's steps. Exact decimal arithmetic (BigInt),
// the product rounded half up to the shown product's decimals. Runs first in every mode; `--sums` runs only this.
const FIGS0 = JSON.parse(readFileSync(join(REPO, 'web/content/story/loop.figs.json'), 'utf8'));
const WORDS0 = JSON.parse(readFileSync(join(REPO, 'web/content/story/loop.json'), 'utf8'));
const dec = (x) => { const [i, d = ''] = String(x).replace(/,/g, '').split('.'); return { n: BigInt(i + d), d: d.length }; };
/** factors multiplied exactly, rounded half up to product's decimals, equal product as written. */
const multipliesOut = (factors, product) => {
  let n = 1n, sc = 0;
  for (const f of factors) { const v = dec(f); n *= v.n; sc += v.d; }
  const t = dec(product);
  const shift = sc - t.d;
  const got = shift <= 0 ? n * 10n ** BigInt(-shift) : (n + 5n * 10n ** BigInt(shift - 1)) / 10n ** BigInt(shift);
  return got === t.n;
};
const sumsOnScreen = () => {
  const r4 = FIGS0.round4;
  if (!r4) return [{ sum: 'round4', ok: false, why: 'loop.figs.json has no round4' }];
  const out = [];
  const one = (name, factors, product) => out.push({ sum: `${name}: ${factors.join(' × ')} = ${product}`, ok: multipliesOut(factors, product) });
  const b = r4.bins;
  for (const k of ['before', 'after']) { const w = b.sums[k]; one(`press 5 ${k}`, [w.expected, w.severity, w.factor], w.priority); }
  for (const a of b.answers) one(`press 6 ${a.place} ${a.slot}`, [a.s.expected, a.s.severity, a.s.factor], a.s.priority);
  const c = r4.result.cost.s;
  one('cost, rupees', [c.per_report_usd, c.rate], c.per_report_inr);
  one('cost, a month', [c.per_report_inr, c.volume], c.monthly_inr);
  if (c.total_usd_about) one('cost, the ledger', [c.per_report_usd, c.n_reports], c.total_usd_about);
  const ls = b.list_of?.s;
  if (ls) one('press 5 the list', [ls.places, ls.departments, ls.slots], ls.rows);
  else out.push({ sum: 'press 5 the list', ok: false, why: 'round4.bins.list_of has no s' });
  // B18: round5, the sums as the screens write them (C101), and the economics' parts against its figure
  const r5 = FIGS0.round5;
  if (!r5) { out.push({ sum: 'round5', ok: false, why: 'loop.figs.json has no round5' }); return out; }
  for (const r of r5.rows) {
    one(`round5 ${r.dept}, ${r.place}${r.part ? ` ${r.part}` : ''}`, [r.sum.expected, r.sum.severity, r.sum.open], r.sum.priority);
    if (r.reports !== r.sum.expected || r.priority !== r.sum.priority) out.push({ sum: `round5 ${r.key}`, ok: false, why: `the row writes ${r.reports} and ${r.priority}, its sum ${r.sum.expected} and ${r.sum.priority}` });
  }
  const bb = r5.bins;
  one('round5 our cell before', [bb.before, bb.severity, bb.open_before], bb.p_before);
  one('round5 our cell after', [bb.after, bb.severity, bb.open_after], bb.p_after);
  const c5 = r5.cost;
  one(`round5 cost (${c5.ok ? 'measured' : 'fallback'})`, [c5.usd, c5.rate], c5.figure);
  if (c5.ok) {
    const paise = c5.parts.reduce((t, p) => t + dec(p.rupees ?? '0').n * 10n ** BigInt(2 - dec(p.rupees ?? '0').d), 0n);
    const fig = dec(c5.figure);
    out.push({ sum: `round5 the parts: ${c5.parts.map((p) => p.rupees).join(' + ')} = ${c5.figure}`, ok: paise === fig.n * 10n ** BigInt(2 - fig.d) });
  } else if (c5.parts.some((p) => p.rupees)) out.push({ sum: 'round5 the parts', ok: false, why: 'the fallback carries an amount for a part (C106)' });
  return out;
};
{
  const sums = sumsOnScreen();
  const badSums = sums.filter((x) => !x.ok);
  if ((args.includes('--sums') || !url0) && !args.includes('--unread')) {
    for (const x of sums) console.log(`  ${x.ok ? 'ok  ' : 'FAIL'} ${x.sum}${x.why ? ` (${x.why})` : ''}`);
    console.log(badSums.length ? `sums: FAIL: ${badSums.length} of ${sums.length} do not multiply out as shown` : `sums: pass: all ${sums.length} multiply out as shown`);
  } else if (badSums.length) {
    console.error(`sums: FAIL: ${badSums.map((x) => x.sum).join('; ')}`);
  }
  if (badSums.length && !args.includes('--words')) process.exit(1);
  if (args.includes('--sums') && !args.includes('--words')) process.exit(0);
}

// ---- B18 FIGS: the static checks (no URL) ----
// Rule 2 (R94, C101): a figure is written one way. These tokens, whole (not inside 0.203 or 4.73), never stand where our
// cell's or a row's figure is written. Gate U2: what he removed, by word.
const BANNED_FORMS = new Set(['0.20', '0.18', '0.5', '4.7', '4.4']);
const formsIn = (s) => (String(s).match(/(?<![\d.,])\d[\d,]*(?:\.\d+)?(?![\d])/g) ?? []).filter((t) => BANNED_FORMS.has(t));
const REMOVED = [
  [/changed by this report/i, 'signals: "changed by this report"'], [/\b\d+ evenings\b/i, 'tree: the strip\'s "7 evenings", "28 evenings"'],
  // The strip's standalone "7 days" (count_c7_place); the walk's own questions say "last 7 days?" and the history's column
  // "Last 7 days": a "7 days" preceded by "last" or followed by "?" is not the strip's (the lead, 23:14; FIGS's reading).
  [/(?<!last )\b7 days\b(?!\s*\?)/i, 'tree: the strip\'s standalone "7 days"'],
  [/many trees, added/i, 'tree: "many trees, added"'], [/2,352 rows/i, 'list: "2,352 rows"'], [/\bplaces × \d+ departments\b/i, 'list: the list\'s product'],
  [/\bof 560\b/i, 'loop: "of 560"'], [/More history, better forecasts/i, 'loop: "More history, better forecasts"'],
  [/What it achieved/i, 'economics: "What it achieved"'], [/222 against 174/i, 'economics: "222 against 174"'], [/4\.41 h/i, 'economics: "4.41 h"'],
  [/1,00,000/, 'economics: "1,00,000"'], [/\ba month\b/i, 'economics: "a month"'], [/trouble spots named ahead/i, 'loop: "trouble spots named ahead"'],
  [/One tree checks tonight's counts/i, 'tree: the old band line'], [/Called up tonight/i, 'answers: "Called up tonight" (C113)'],
  [/(?<![\w])>\s*\d|\d\s*>(?![\w])/, 'tree: ">" beside a number'],
];
// Round 4's words kept until the cleanup (appendix A's delete list; about 00:28): listed, not failed, unless --cleanup.
const KEPT4 = /^(legend|strip|count_c7|count_c28|count_c7_place|more_than|trees|s_before|list_places|list_departments|list_slots|list_rows|list|called|curve_head|curve_of|days_axis|cost_month|cost_about|cost_a_month|cost_ledger|cost_average|measured|tile_\w+|bar_\w+|basis|cost_under|cost_reports|cost_usd|cost_hear|cost_claude|cost_voice|cost_rate|cost_per_query)$/;
const staticB18 = () => {
  const fails = [], listed = [];
  // rule 2 on round5's strings and the B18 words
  const walkS = (o, path) => {
    if (typeof o === 'string') { for (const t of formsIn(o)) fails.push(`rule 2: "${t}" in ${path}: "${o.slice(0, 80)}"`); return; }
    if (Array.isArray(o)) { o.forEach((x, i) => walkS(x, `${path}[${i}]`)); return; }
    if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) { if (['icon', 'key', 'color', 'place_id', 'model', 'why'].includes(k)) continue; walkS(x, `${path}.${k}`); }
  };
  walkS(FIGS0.round5 ?? {}, 'round5');
  for (const k of ['BINS_EXPECTED_AFTER', 'BINS_EXPECTED_BEFORE']) walkS(FIGS0.keys?.[k] ?? '', `keys.${k}`);
  walkS({ stage: WORDS0.stage, place_names: WORDS0.place_names, tech_names: WORDS0.tech_names }, 'loop.json');
  // every block: a name and a screen; every screen's first block: a title (the band's); a screen's blocks are adjacent
  const seen = new Map();
  WORDS0.beats.forEach((b, bi) => (b.steps ?? []).forEach((st, k) => {
    const at = `beat ${bi + 1} block ${k + 1} ${st.id}`;
    if (!st.name) fails.push(`${at}: no name`);
    if (!st.screen) { fails.push(`${at}: no screen`); return; }
    if (!seen.has(st.screen)) { seen.set(st.screen, at); if (!String(st.title ?? '').trim()) fails.push(`${at}: the first block of screen "${st.screen}" has no title`); }
    for (const t of formsIn(`${st.title ?? ''} ${st.line ?? ''} ${st.name ?? ''}`)) fails.push(`rule 2: "${t}" in ${at}'s words`);
    for (const [re, what] of REMOVED) if (re.test(`${st.title ?? ''} ${st.line ?? ''}`)) fails.push(`U2 ${what}: in ${at}'s title or line`);
  }));
  const screens = WORDS0.beats.flatMap((b) => (b.steps ?? []).map((st) => st.screen));
  screens.forEach((sc, i) => { if (i > 0 && sc !== screens[i - 1] && screens.slice(0, i - 1).includes(sc)) fails.push(`screen "${sc}": its blocks are not together`); });
  // gate U2 in the labels: round 4's kept words listed, every other label failed
  WORDS0.beats.forEach((b, bi) => {
    for (const [k, v] of Object.entries(b.labels ?? {})) {
      if (typeof v !== 'string') continue;
      for (const [re, what] of REMOVED) if (re.test(v)) (KEPT4.test(k) && !args.includes('--cleanup') ? listed : fails).push(`U2 ${what}: beat ${bi + 1} ${k}: "${v.slice(0, 70)}"`);
      for (const t of formsIn(v.replace(/\{\{\w+\}\}/g, ' '))) (KEPT4.test(k) && !args.includes('--cleanup') ? listed : fails).push(`rule 2: "${t}" in beat ${bi + 1} ${k}`);
    }
  });
  return { fails, listed, screens: seen.size, blocks: screens.length };
};
if (!url0 && !args.includes('--words') && !args.includes('--unread')) {
  const { fails, listed, screens, blocks } = staticB18();
  console.log(`b18 (static): ${blocks} blocks on ${screens} screens; rule 2's ban list, titles, gate U2's removed words: ${fails.length ? `FAIL: ${fails.length}` : 'pass'}; round 4's words kept until the cleanup: ${listed.length}`);
  for (const f of fails) console.log(`  FAIL ${f}`);
  if (args.includes('--verbose')) for (const f of listed) console.log(`  kept ${f}`);
  process.exit(fails.length ? 1 : 0);
}

// ---- B16 FIGS: the word budget (R79), static half: every step's band line at most eight words; the B16 labels at most five
// words, a legend (a key with "legend" in it) at most eight. Round 3's labels still in the file until the cleanup are listed,
// not judged (OLD3); after the cleanup every label is judged. The screen half walks the end frames (below, with a URL).
// Counted as scripts/loop/pace.mjs counts (readMs): whitespace tokens with a letter or a digit; signs (× = · → ÷ + −) are not
// words; a {{KEY}} is one word (a number counts as a word).
const countWords = (s) => String(s).replace(/\{\{\w+\}\}/g, 'N').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
// A run joined by " · " is labels side by side (the strip, beat 1's agents label): each part is judged on its own.
const labelWords = (s) => Math.max(0, ...String(s).split(" · ").map(countWords));
// The honest labels and the sample reports' own words (C78): never judged by length.
const ALLOW = new Set([
  ...['words_1', 'words_2', 'words_3', 'words_4', 'words_5', 'words_6'].map((k) => WORDS0.beats[2]?.labels?.[k]),
  ...((FIGS0.summit?.reports ?? []).map((r) => r.text)),
  ...((FIGS0.history?.samples ?? []).map((r) => r.words)),
  WORDS0.beats[5]?.labels?.cost_under, WORDS0.beats[5]?.labels?.cost_under_stage, WORDS0.beats[5]?.labels?.basis, WORDS0.beats[3]?.labels?.strip, WORDS0.beats[2]?.labels?.legend_short,
  // the 18 signals' names are beat 2's table cells (a row label each), not labels over the scene
  ...Object.values(FIGS0.signals?.names ?? {}),
].filter(Boolean).map((s) => s.trim()));
// Round 3's labels the lead keeps until the cleanup (about 01:48): listed, not failed, while --old-labels is not given.
const OLD3 = new Set(['agents_line', 'end', 'legend', 'last', 'fold', 'leaf', 'bridge', 'answer', 'trained_demand', 'trained_ttf', 'trained_doubt',
  'footer', 'chance', 'all_departments', 'next1_place', 'next2_place', 'next3_place', 'next4_place', 'ours', 'fixed', 'label', 'question', 'garbage1',
  'light1', 'crowd', 'garbage', 'garbage_lead', 'light', 'prepare', 'next_summit', 'day1_answer', 'day90_answer', 'honest', 'proof', 'demand', 'ttf', 'doubt',
  'why_recent', 'why_time', 'why_calendar', 'why_weather', 'why_now', 'reads', 'h_week', 'seen1', 'seen90', 'one_model']);
const staticWords = () => {
  const fails = [], listed = [];
  WORDS0.beats.forEach((b, bi) => {
    for (const st of b.steps ?? []) {
      if (st.line && countWords(st.line) > 8) fails.push(`beat ${bi + 1} ${st.id}: the band's line has ${countWords(st.line)} words: "${st.line}"`);
      if (st.title && countWords(st.title) > 8) fails.push(`beat ${bi + 1} ${st.id}: the title has ${countWords(st.title)} words: "${st.title}"`);
    }
    for (const [k, v] of Object.entries(b.labels ?? {})) {
      if (typeof v !== 'string' || ALLOW.has(v.trim()) || /^words_\d$/.test(k)) continue;
      // B18: the history's examples are sample reports, six words at most (R92); the list's note (appendix A [C]) a legend
      const n = labelWords(v), max = /legend|origin|^note_/.test(k) ? 8 : /^ex_\d$/.test(k) ? 6 : 5;
      if (n <= max) continue;
      const line = `beat ${bi + 1} ${k}: ${n} words (at most ${max}): "${v}"`;
      if (OLD3.has(k) && !args.includes('--old-labels')) listed.push(line); else fails.push(line);
    }
  });
  return { fails, listed };
};
if (args.includes('--words')) {
  const { fails, listed } = staticWords();
  console.log(`words (static): ${fails.length ? `FAIL: ${fails.length}` : 'pass'}; round 3's labels over budget, kept until the cleanup: ${listed.length}`);
  for (const f of fails) console.log(`  FAIL ${f}`);
  if (args.includes('--verbose')) for (const f of listed) console.log(`  old  ${f}`);
  if (!url0) process.exit(fails.length ? 1 : 0);
  globalThis.__staticWordFails = fails.length;
}
// ---- B16 FIGS: the cleanup's list (`--unread [--gone a.tsx,b/]`, no browser). Every loop.json label and every loop.figs.json
// key that nothing reads: a label is read when a source names it ('key', "key" or `key`, or a template prefix such as
// `agent_${...}`); a key when a label still read, a step's words, or a source names it. Sources: chapter 6's code
// (web/src/components/story/loop/, the story pages), scripts/loop/ (not this file or figs.py, which only list or write them)
// and the gate walks (docs/verify/loop4-*). `--gone` leaves out files or folders (paths under loop/) the cleanup deletes.
if (args.includes('--unread')) {
  const { readdirSync, statSync } = await import('node:fs');
  const LOOP = 'web/src/components/story/loop';
  const gone = (opt('--gone', '') || '').split(',').filter(Boolean).map((g) => join(LOOP, g));
  const files = [];
  const walkDir = (d) => {
    let names = [];
    try { names = readdirSync(join(REPO, d)); } catch { return; }
    for (const n of names) {
      const f = join(d, n);
      if (gone.some((g) => f === g || f.startsWith(g.endsWith('/') ? g : `${g}/`))) continue;
      const st = statSync(join(REPO, f));
      if (st.isDirectory()) { if (n !== 'node_modules' && n !== 'dev') walkDir(f); } else if (/\.(tsx?|mjs|py|css)$/.test(n)) files.push(f);
    }
  };
  walkDir(LOOP); walkDir('web/src/components/story'); walkDir('web/src/pages'); walkDir('scripts/loop'); walkDir('docs/verify');
  // labels: figs.py reads some (count_*, tile_*, cost_hear, words_*) into the file, so it counts; keys: figs.py only writes them
  const pool = [...new Set(files)].filter((f) => !/scripts\/loop\/check\.mjs$/.test(f) && (!f.startsWith('docs/verify') || /loop4-/.test(f)));
  const text = (fs) => fs.map((f) => readFileSync(join(REPO, f), 'utf8')).join('\n');
  const src = text(pool);
  const srcKeys = text(pool.filter((f) => !/scripts\/loop\/figs\.py$/.test(f)));
  // A beat's label is read when: a say('key') or say(N, 'key') call names it in chapter 6's code; or it is quoted in the
  // beat's own scenes (loop/scenes/bN/: say(side ? 'a' : 'b')); or figs.py or a gate walk quotes it (they read labels by
  // name); or a template prefix in a say() names it (`agent_${...}`). A common word quoted elsewhere ('answer', 'legend',
  // 'label') does not keep a label alive.
  const inLoop = pool.filter((f) => f.startsWith(`${LOOP}/`));
  const shared = text(inLoop.filter((f) => !f.startsWith(`${LOOP}/scenes/`)));
  const py = text(pool.filter((f) => !f.startsWith(`${LOOP}/`)));
  const memo = new Map();
  // figs.py reads labels as b4[f"count_{...}"]: an f-string prefix keeps every label it can name
  const pyPrefixes = new Set([...py.matchAll(/\[f["']([a-z][a-z0-9_]*_)\{/g)].map((m) => m[1]));
  const named = (k, n) => {
    if (!memo.has(n)) {
      const own = text(inLoop.filter((f) => f.startsWith(`${LOOP}/scenes/b${n}/`)));
      const code = `${shared}\n${own}`;
      // a say() template names keys by a prefix (`next${i}_place`, `agent_${id}`) or a suffix (`${word(k)}_name`)
      const prefixes = new Set([...code.matchAll(/say\(\s*(?:\w+\s*,\s*)?`([a-z][a-z0-9_]*)\$\{/g)].map((m) => m[1]));
      const suffixes = new Set([...code.matchAll(/say\(\s*(?:\w+\s*,\s*)?`\$\{[^`]*\}([_a-z][a-z0-9_]*)`/g)].map((m) => m[1]));
      memo.set(n, { own, code, prefixes, suffixes });
    }
    const { own, code, prefixes, suffixes } = memo.get(n);
    const q = `['"\`]${k}['"\`]`;
    return new RegExp(`say\\(\\s*(?:\\d+\\s*,\\s*)?${q}`).test(code) || new RegExp(q).test(own) || new RegExp(`\\[\\s*${q}\\s*\\]|labels\\??\\.${k}\\b`).test(py)
      || [...prefixes].some((p) => k.startsWith(p)) || [...suffixes].some((x) => k.endsWith(x)) || [...pyPrefixes].some((p) => k.startsWith(p));
  };
  const unreadLabels = [], readText = [];
  WORDS0.beats.forEach((b, bi) => {
    for (const st of b.steps ?? []) readText.push(st.line ?? '', st.title ?? '');
    readText.push(b.title ?? '', b.says ?? '');
    for (const [k, v] of Object.entries(b.labels ?? {})) { if (named(k, bi + 1)) readText.push(String(v)); else unreadLabels.push({ beat: bi + 1, key: k, text: v }); }
  });
  for (const k of ['stops', 'arrival', 'future', 'labels']) readText.push(JSON.stringify(WORDS0[k] ?? ''));
  const inWords = new Set(readText.join(' ').match(/\{\{(\w+)\}\}/g)?.map((m) => m.slice(2, -2)) ?? []);
  const unreadKeys = Object.keys(FIGS0.keys ?? {}).filter((k) => !inWords.has(k) && !new RegExp(`['"\`]${k}['"\`]`).test(srcKeys));
  if (args.includes('--json')) console.log(JSON.stringify({ gone, labels: unreadLabels, keys: unreadKeys }, null, 1));
  else {
    console.log(`unread: ${files.length} sources${gone.length ? `, leaving out ${gone.join(', ')}` : ''}`);
    console.log(`  labels nothing reads (${unreadLabels.length}):`);
    // B16's own labels (appendix A, laid down at T+0): unread only until their scene lands; never the cleanup's
    const B16L = /^(agents_label|end_label|legend_short|q_reports|q_fix|h_fix|strip|count_\w+|more_than|expected_here|before_report|trees|s_\w+|list\w*|priority|badge|aside|called|header|fix_tag|ahead|citizen|crews_label|dept_\w+|curve_head|curve_of|simulated|day|closed|cost_\w+|basis|aim|pair\w+|measured|tile_\w+)$/;
    for (const l of unreadLabels) console.log(`    beat ${l.beat} ${l.key}${B16L.test(l.key) ? ' (B16: its scene has not landed)' : ''}: "${String(l.text).slice(0, 70)}"`);
    console.log(`  keys nothing reads (${unreadKeys.length}): ${unreadKeys.join(', ')}`);
  }
  process.exit(0);
}
if (!url0) { console.error('usage: node scripts/loop/check.mjs URL [--size WxH] [--shots DIR] [--wait MS] [--json] [--timing] [--words] | --sums | --words'); process.exit(2); }
const [W, H] = opt('--size', '1920x1080').split('x').map(Number);
const shots = opt('--shots', '');
const closingWait = Number(opt('--wait', '9000'));
const asJson = args.includes('--json');

// ---- what may never be on screen (gate M6, B10's smoke list, B14's "Leave alone") ----
const BANNED = [/whats\s*app/i, /\bcoins?\b/i, /reward points?/i, /\bretrain(s|ed|ing)?\b/i, /\baccura(te|cy)\b/i, /\bcorrect(ly)?\b(?! the| the ones| the last)/i,
  /\bright\b(?! now)/i, /trained on citizens/i, /\bMAE\b/, /chief's answer/i, /chief’s answer/i, /TiE 2027/i, /cleanest city (since|today)/i, /Rang Panchami/i,
  /\b\d+ of 560\b/, /nights kept for the test/i, /hidden from the models/i, /time to fix/i, /Built for/i];

// ---- what the files allow ----
const read = (p) => JSON.parse(readFileSync(join(REPO, p), 'utf8'));
const NUM = /\d[\d,]*(?:\.\d+)?/g;
const canon = (tok) => { const v = Number(String(tok).replace(/,/g, '')); return Number.isFinite(v) ? String(Math.round(v * 1e4) / 1e4) : null; };
const allowed = new Map(); // canonical value -> where it comes from
const allow = (v, from) => { const c = canon(v); if (c !== null && !allowed.has(c)) allowed.set(c, from); };
// Geometry and machinery never drawn as digits: the map's positions, the tree's raw thresholds and leaf sizes, made_at.
// B15: a sample row's simulator index (`report`), the path's leaf in log units (`raw`) and its node ids (`node`) too.
const SKIP = new Set(['x', 'y', 'u', 'v', 'at', 'leaf', 'made_at', 'id', 'yes', 'no', 'index', 'lat', 'lon', 'read', 'report', 'raw', 'node']);
/** walkInto(put): a walk that puts every number it finds through `put`. pct: a chance (0 to 1) may be written as a percent. */
const walkInto = (put) => {
  const w = (o, from, pct = false) => {
    if (typeof o === 'number') {
      put(o, from); put(Math.round(o * 10) / 10, from);
      if (pct && o > 0 && o < 1) put(Math.round(o * 100), `${from} (percent)`);
      return;
    }
    if (typeof o === 'string') { for (const t of o.match(NUM) ?? []) put(t, from); return; }
    if (Array.isArray(o)) { o.forEach((x) => w(x, from, pct)); return; }
    if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) {
      if (SKIP.has(k) && typeof x === 'number') continue;
      if (SKIP.has(k) && k !== 'at' && typeof x === 'object') continue;
      w(x, from, pct);
    }
  };
  return w;
};
const walk = walkInto(allow);
for (const v of Object.values(read('web/content/numbers.json'))) walk(String(v), 'numbers.json');
const FIGS = read('web/content/story/loop.figs.json');
const { summit, ...rest } = FIGS;
walk(rest, 'loop.figs.json');
if (summit) {
  const { tonight, ...s } = summit;
  walk(s, 'loop.figs.json summit');
  walk(tonight, 'loop.figs.json summit.tonight', true);
  for (const r of summit.reports ?? []) walk(r.at, 'loop.figs.json summit.reports'); // the times, "19:10"
}
const WORDS = read('web/content/story/loop.json');
const stepsN = WORDS.beats.map((b) => b.steps?.length ?? 1);

// ---- B15 (gate N4): beats 2 to 4, strict ----
// On the rebuilt steps' end frames a number inside the scene or its band (.lp-scenebox, .lp-band) must come from that step's
// own data, not from anywhere in the files: beat 2, the bins report's 18 values and befores (a share also as a percent),
// its time and the evening; beat 3, the six sample rows and tonight's (their dates, times, slots, week and night counts)
// and the beat's counts; beat 4 step 1, the path (its questions' thresholds and the row's values), the bins row, the ranks
// and the chance; beat 4 step 2, the models' counts. Every step may also show its beat's own words, each {{KEY}} as fig()
// writes it, and the model's label. A number outside the scene (the ring's years, the chapter's head) is held to the
// file-wide set above.
const NUMBERS = read('web/content/numbers.json');
const R4 = FIGS.round4;
const figOf = (k) => NUMBERS[k] ?? FIGS.keys?.[k];
const strictFor = (b, id) => {
  const set = new Map();
  const put = (v, from) => { const c = canon(v); if (c !== null && !set.has(c)) set.set(c, from); };
  const w = walkInto(put);
  const beat = WORDS.beats[b - 1] ?? {};
  const wordsOf = (o) => {
    if (typeof o === 'string') {
      for (const t of o.replace(/\{\{\w+\}\}/g, ' ').match(NUM) ?? []) put(t, `loop.json beat ${b}`);
      for (const m of o.matchAll(/\{\{(\w+)\}\}/g)) { const v = figOf(m[1]); if (v !== undefined) w(String(v), `fig ${m[1]}`); }
    } else if (Array.isArray(o)) o.forEach(wordsOf);
    else if (o && typeof o === 'object') Object.values(o).forEach(wordsOf);
  };
  wordsOf({ title: beat.title, says: beat.says, labels: beat.labels, steps: beat.steps });
  if (NUMBERS.MODEL_LABEL !== undefined) w(String(NUMBERS.MODEL_LABEL), 'numbers.json MODEL_LABEL');
  const bins = (summit?.reports ?? []).find((r) => r.id === 'garbage');
  const evening = () => { w(summit?.evening?.date ?? '', 'summit.evening'); w(figOf('SUMMIT_DATE') ?? '', 'fig SUMMIT_DATE'); w(figOf('SUMMIT_DAY') ?? '', 'fig SUMMIT_DAY'); };
  const binsRow = () => {
    if (!bins) return;
    // a cell's value as the screen writes it (the crowd is a word, "medium"; the numbers in a value, as tokens)
    for (const c of bins.row ?? []) { w(c.value, 'the bins row'); w(c.before ?? 0, 'the bins row (before)', true); w(c.x ?? 0, 'the bins row', true); }
    w(bins.at, 'the bins report'); w(bins.slot, 'the bins report'); w(figOf('SUMMIT_GARBAGE_SLOT') ?? '', 'fig SUMMIT_GARBAGE_SLOT');
  };
  if (b === 2) {
    evening(); binsRow();
    w(FIGS.signals?.names ?? {}, 'signals.names'); // the names carry their windows: "last 7 days", "last 28 days"
    for (const bk of FIGS.signals?.buckets ?? []) put(bk.keys.length, 'signals.buckets');
    put(FIGS.signals?.buckets?.length ?? 0, 'signals.buckets');
    w(figOf('SIGNALS_N') ?? '', 'fig SIGNALS_N');
  } else if (b === 3) {
    evening();
    w(FIGS.history?.samples ?? [], 'history.samples'); w(FIGS.history?.tonight ?? {}, 'history.tonight');
    for (const k of ['MODEL_HISTORY_DAYS', 'MODEL_PLACES_N', 'REPORTS_N', 'HISTORY_FROM', 'HISTORY_TO', 'HISTORY_FROM_SHORT', 'HISTORY_TO_SHORT']) w(String(figOf(k) ?? ''), `fig ${k}`);
  } else if (b === 4 && id === 'one-tree') {
    evening(); binsRow();
    w(FIGS.tree?.path ?? {}, 'tree.path');
    if (R4) { w(R4.bins?.counts ?? [], 'round4.bins.counts'); w(R4.bins?.cell?.s ?? {}, 'round4.bins.cell.s'); }
    for (const k of ['BINS_EXPECTED_AFTER', 'BINS_EXPECTED_BEFORE']) w(String(figOf(k) ?? ''), `fig ${k}`);
    for (const n of FIGS.tree?.nodes ?? []) if (n.q) w(n.q, 'tree.nodes q');
    w(bins?.rank ?? {}, 'the bins report rank'); w(bins?.chance ?? {}, 'the bins report chance', true);
    for (const k of ['SUMMIT_GARBAGE_RANK_BEFORE_TH', 'SUMMIT_GARBAGE_RANK_AFTER_TH', 'SUMMIT_RANK_OF', 'SUMMIT_GARBAGE_IN10', 'EVENINGS_N', 'TREE_PATH_N']) w(String(figOf(k) ?? ''), `fig ${k}`);
  } else if (b === 4 && id === 'seventeen') {
    for (const k of ['MODELS_N', 'MODELS_DEMAND_N', 'MODELS_TTF_N', 'MODELS_DOUBT_N', 'AGENTS_N_WORD']) w(String(figOf(k) ?? ''), `fig ${k}`);
    for (const m of FIGS.models ?? []) if (m.trained_for) w(m.trained_for, 'models.trained_for');
    put((FIGS.agents ?? []).length, 'agents');
  } else if ((b === 4 || b === 5) && R4) {
    // B16 presses 5 to 7 (climb, answers, crews): the one room (C64): round4.bins, its strings; the slots' hours; tonight's
    // row from press 3 (the call-back); the tree's path (press 5 keeps the dim tree)
    evening(); binsRow();
    w(R4.bins ?? {}, 'round4.bins');
    w(FIGS.tree?.path ?? {}, 'tree.path'); w(FIGS.history?.tonight ?? {}, 'history.tonight');
    for (const k of ['LIST_PLACES_N', 'LIST_DEPARTMENTS_N', 'LIST_SLOTS_N', 'LIST_ROWS_N', 'BINS_EXPECTED_AFTER', 'BINS_EXPECTED_BEFORE']) w(String(figOf(k) ?? ''), `fig ${k}`);
    for (const h of ['00:00', '06:00', '10:00', '14:00', '18:00', '21:00', '24:00']) w(h, 'the time slots');
  } else if (b === 6 && R4) {
    // B16 presses 8 to 10 (closes, result, aim): the curve, the result, the history's rows, the summit's three reports
    evening();
    w(R4.curve ?? [], 'round4.curve'); w(R4.curve_baseline ?? {}, 'round4.curve_baseline'); w(R4.result ?? {}, 'round4.result');
    w(FIGS.history?.samples ?? [], 'history.samples'); w(FIGS.history?.tonight ?? {}, 'history.tonight');
    for (const r of summit?.reports ?? []) { w(r.at, 'summit.reports'); w(r.slot, 'summit.reports'); }
    for (const k of ['YEAR_NOW', 'YEAR_HORIZON', 'AIM_HISTORY_YEARS', 'CITIES_NOW_N', 'MODEL_HISTORY_DAYS', 'MODEL_PLACES_N', 'REPORTS_N', 'COST_INR_PER_QUERY',
      'COST_RATE_SHOWN', 'COST_VOLUME_SHOWN', 'COST_MONTHLY_SHOWN', 'COST_TOTAL_USD_ABOUT']) w(String(figOf(k) ?? ''), `fig ${k}`);
  } else return null;
  return set;
};
// ---- B16 (presses 4 to 10, the rebuilt steps): "fails on any number on an end frame that is not in the files". A number in the
// scene or its band must be a figure the files write: a token of a string in numbers.json, in loop.figs.json's `keys`, in
// `round4` (every `s`, `fix_s`, figure, pair, origin) or in tree.path and the history rows (press 4's gauges, press 8's table),
// or of the step's own words in loop.json after fig(); or a whole number those files hold exactly (a rank, a count, a
// threshold). A raw decimal is never allowed by rounding it here: the screen must draw the file's string (rule 5). Not judged
// (skipped before the digits are read): times of day ("18:00"), dates ("14 Dec", "Dec 14"), slot names ("18-21") and the
// years 2026, 2027 and 2036. The climb's ranks (43 to 70) are whole numbers in round4.bins.climb, so they pass as such.
const B16_STEPS = new Set(['one-tree', 'climb', 'answers', 'crews', 'closes', 'result', 'aim']);
const MONTH = '(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*';
const UNJUDGED = [/\b\d{1,2}:\d{2}\b/g, new RegExp(`\\b\\d{1,2} ${MONTH}\\b`, 'g'), new RegExp(`\\b${MONTH} \\d{1,2}\\b`, 'g'), /\b\d{2}-\d{2}\b/g, /\b20(?:26|27|36)\b/g];
const unjudged = (s) => UNJUDGED.reduce((t, re) => t.replace(re, ' '), s);
/** exactInto(put): strings give their tokens; numbers only when whole (written exactly); SKIP's machinery left out. */
const exactInto = (put) => {
  const w = (o, from) => {
    if (typeof o === 'number') { if (Number.isInteger(o)) put(o, from); return; }
    if (typeof o === 'string') { for (const t of o.match(NUM) ?? []) put(t, from); return; }
    if (Array.isArray(o)) { o.forEach((x) => w(x, from)); return; }
    if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) { if (SKIP.has(k)) continue; w(x, from); }
  };
  return w;
};
const strictB16 = (b) => {
  const set = new Map();
  const put = (v, from) => { const c = canon(v); if (c !== null && !set.has(c)) set.set(c, from); };
  const w = exactInto(put);
  for (const v of Object.values(NUMBERS)) w(String(v), 'numbers.json');
  for (const [k, v] of Object.entries(FIGS.keys ?? {})) w(String(v), `fig ${k}`);
  w(R4 ?? {}, 'round4');
  w(FIGS.round5 ?? {}, 'round5');
  w(FIGS.tree?.path ?? {}, 'tree.path');
  w(FIGS.history?.samples ?? [], 'history.samples'); w(FIGS.history?.tonight ?? {}, 'history.tonight');
  const beat = WORDS.beats[b - 1] ?? {};
  const wordsOf = (o) => {
    if (typeof o === 'string') {
      for (const t of unjudged(o.replace(/\{\{\w+\}\}/g, ' ')).match(NUM) ?? []) put(t, `loop.json beat ${b}`);
      for (const m of o.matchAll(/\{\{(\w+)\}\}/g)) { const v = figOf(m[1]); if (v !== undefined) w(String(v), `fig ${m[1]}`); }
    } else if (Array.isArray(o)) o.forEach(wordsOf);
    else if (o && typeof o === 'object') Object.values(o).forEach(wordsOf);
  };
  wordsOf({ title: beat.title, labels: beat.labels, steps: beat.steps });
  set.b16 = true;
  return set;
};
// B18: keyed by the block's screen (loop.json `screen`): the signals and the history keep B15's per-step sets (with round5's
// examples on the history); the tree, the list, the answers, the crews, the loop, the economics and 2036 take the strict
// file set with round5 in it. Beat 1 (the summit) is held to the file-wide set.
const B18_STRICT = new Set(['tree', 'list', 'answers', 'crews', 'loop', 'economics', 'aim']);
const screenOf = (b, k) => WORDS.beats[b - 1]?.steps?.[k]?.screen ?? WORDS.beats[b - 1]?.steps?.[k]?.id;
const strictOf = (b, k) => {
  const sc = screenOf(b, k);
  if (B18_STRICT.has(sc)) return strictB16(b);
  if (sc === 'signals') return strictFor(2, 'signals');
  if (sc === 'history') {
    const set = strictFor(3, 'history');
    const put = (v, from) => { const c = canon(v); if (c !== null && !set.has(c)) set.set(c, from); };
    walkInto(put)(FIGS.round5?.history ?? {}, 'round5.history');
    return set;
  }
  return null;
};

// ---- the page ----
const base = new URL(url0);
const dev = !/vercel\.app$/.test(base.hostname) && !base.searchParams.has('chapter') && base.port !== '5173' && base.port !== '3000';
const urlFor = (q) => { const u = new URL(base); for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v); return u.toString().replace(/=(?=&|$)/g, ''); };
const headers = process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET } : {};
const browser = await launch({ headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H }, extraHTTPHeaders: headers, reducedMotion: 'no-preference' });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
const open = async (u) => {
  await page.goto(u, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForFunction(() => Boolean(window.__loop), null, { timeout: 30000 }).catch(() => {});
  return page.evaluate(() => Boolean(window.__loop));
};
/** window.__loop.go(at, step, play): step from 0; play false lands on its end frame, held. */
const go = (at, step) => page.evaluate(([a, s]) => window.__loop.go(a, s, false), [at, step]);

// ---- gate M8: the timed run ----
if (args.includes('--timing')) {
  // B16 (C80): at most 165 s on stage; the store plays every step at rate × pace (loop.json's "pace", default 1).
  // B18: no chapter limit (the founder sets the pace press by press); a block over 4,000 ms at rate 1 fails (rule 1).
  const BLOCK_MS = Number(opt('--block', '4000')), CLOSING_MS = 8000;
  const PACE = Number(WORDS.pace ?? 1) > 0 ? Number(WORDS.pace ?? 1) : 1;
  const steps = [];
  for (let b = 1; b <= 6; b++) {
    if (!(await open(urlFor({ beat: String(b) })))) { console.error(`timing: no stage on beat ${b}`); await browser.close(); process.exit(2); }
    await page.waitForFunction(() => Boolean(window.__scene?.steps?.length), null, { timeout: 15000 }).catch(() => {});
    const got = await page.evaluate(() => ({
      steps: (window.__scene?.steps ?? []).map((s) => ({ id: s.id, end: s.end })),
      stub: /\bstub\b/.test(document.querySelector('.dv-t')?.textContent ?? ''),
    }));
    let prev = 0;
    got.steps.forEach((st, k) => {
      const w = WORDS.beats[b - 1]?.steps?.[k] ?? {};
      const rate = Number(w.rate ?? 1) > 0 ? Number(w.rate ?? 1) : 1;
      steps.push({ beat: b, step: k + 1, id: st.id, ms: st.end - prev, rate, stage_ms: (st.end - prev) / (rate * PACE), hold: w.hold !== false, stub: got.stub });
      prev = st.end;
    });
  }
  /** The build on screen now: every finite CSS animation outside the dev page's controls; its end (delay + duration),
   *  and the wall time until none of them is still running. */
  const build = async () => page.evaluate(async () => {
    const mine = () => document.getAnimations().filter((a) => {
      const el = a.effect?.target;
      if (el && el.closest && el.closest('.dv-bar, .dv-note, .dv-steps, .dv-links, [data-dev]')) return false;
      const end = a.effect?.getComputedTiming().endTime;
      return Number.isFinite(end);
    });
    const list = mine();
    const end = list.reduce((m, a) => Math.max(m, Number(a.effect.getComputedTiming().endTime)), 0);
    const t0 = performance.now();
    let settled = 0;
    while (performance.now() - t0 < 15000) {
      const running = mine().filter((a) => a.playState === 'running' || a.playState === 'pending');
      if (!running.length) { settled = performance.now() - t0; break; }
      await new Promise((r) => setTimeout(r, 50));
      settled = performance.now() - t0;
    }
    return { animations: list.length, end: Math.round(end), settled: Math.round(settled) };
  });
  const chapter = urlFor({ chapter: '' });
  await open(chapter);
  const arrival = await build();
  await page.evaluate(() => window.__loop.go(7, 0, true));
  await page.waitForTimeout(60);
  const closing = await build();
  closing.settled += 60;
  // The arrival's build runs on the life clock, not in CSS (LOOP's ring draws itself, the chief and his agents step in,
  // the hook line fades in last): on the capture clock, step its life from 0 and find when the hook line is whole.
  await open(urlFor({ chapter: '', capture: '' }));
  const life = await page.evaluate(async () => {
    const op = () => { const e = document.querySelector('.lp-a-hook'); return e ? Number(getComputedStyle(e).opacity) : null; };
    let whole = null;
    for (let t = 0; t <= 6000; t += 50) {
      window.__seek(0, t);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const o = op();
      if (o === null) return { hook: false, built: null };
      if (o >= 0.999) { if (whole === null) whole = t; } else whole = null;
    }
    return { hook: true, built: whole };
  });
  arrival.life = life.built;
  await browser.close();
  const total = steps.reduce((t, s) => t + s.ms, 0);
  const onStage = steps.reduce((t, s) => t + s.stage_ms, 0);
  const closingMs = Math.max(closing.end, closing.settled);
  const fails = [];
  const want = stepsN.reduce((a, n) => a + n, 0);
  const presses = steps.filter((s) => s.hold).length + 1;
  if (steps.length !== want) fails.push(`${steps.length} steps on the stage, loop.json has ${want}`);
  for (const s of steps) if (s.ms > BLOCK_MS) fails.push(`block ${s.beat}.${s.step} ${s.id} is ${(s.ms / 1000).toFixed(2)} s, over ${BLOCK_MS / 1000} s (rule 1)`);
  for (const s of steps) if (s.rate > 1) fails.push(`step ${s.beat}.${s.step} ${s.id} plays at rate ${s.rate}, above 1 (R81)`);
  if (closingMs > CLOSING_MS) fails.push(`the closing page builds in ${(closingMs / 1000).toFixed(1)} s, over ${CLOSING_MS / 1000} s`);
  if (asJson) console.log(JSON.stringify({ url: base.toString(), steps, total_ms: total, stage_ms: onStage, presses, block_limit_ms: BLOCK_MS, arrival, closing, fails }, null, 1));
  else {
    console.log(`timing: ${base} (gate M8), each step's length from the stage's registry, rate and hold from loop.json`);
    console.log('  step  id                 length  rate  on stage  hold   beat');
    for (const s of steps) {
      console.log(`  ${`${s.beat}.${s.step}`.padEnd(5)} ${String(s.id).padEnd(18)} ${(s.ms / 1000).toFixed(1).padStart(5)} s  ${String(s.rate).padStart(4)}  ${(s.stage_ms / 1000).toFixed(1).padStart(6)} s  ${s.hold ? 'hold ' : 'plays'}  ${s.stub ? 'stub' : 'its lane\'s'}`);
    }
    console.log(`  ${steps.length} blocks: ${(total / 1000).toFixed(1)} s at rate 1; ${(onStage / 1000).toFixed(1)} s on stage at the blocks' rates and pace ${PACE}; ${presses} presses from the arrival to the closing page; longest block ${(Math.max(...steps.map((x) => x.ms)) / 1000).toFixed(2)} s (limit ${BLOCK_MS / 1000} s)`);
    const byScreen = new Map();
    for (const x of steps) { const sc = WORDS.beats[x.beat - 1]?.steps?.[x.step - 1]?.screen ?? x.id; const v = byScreen.get(sc) ?? { n: 0, ms: 0 }; v.n += 1; v.ms += x.ms; byScreen.set(sc, v); }
    console.log(`  by screen: ${[...byScreen].map(([sc, v]) => `${sc} ${v.n} presses ${(v.ms / 1000).toFixed(1)} s`).join('; ')}`);
    console.log(`  the arrival's build: ${arrival.life !== null && arrival.life !== undefined ? `${(Math.max(arrival.life, arrival.end) / 1000).toFixed(1)} s (its life clock: the hook line whole at ${(arrival.life / 1000).toFixed(2)} s; its CSS: ${(arrival.end / 1000).toFixed(1)} s)` : `the hook line not found or never whole; its CSS: ${(arrival.end / 1000).toFixed(1)} s`}`);
    console.log(`  the closing page's build: ${(closing.end / 1000).toFixed(1)} s by its ${closing.animations} animations, settled after ${(closing.settled / 1000).toFixed(1)} s (limit ${CLOSING_MS / 1000} s)`);
    console.log(fails.length ? `timing: FAIL: ${fails.join('; ')}` : 'timing: pass');
  }
  process.exit(fails.length ? 1 : 0);
}

/** Every visible text on screen: its numbers, with the text they sit in. */
const onScreen = () => page.evaluate(() => {
  const out = [];
  const vis = (el) => {
    let k = 1;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      k *= Number(cs.opacity || 1);
      const fo = e.getAttribute && e.getAttribute('fill-opacity');
      if (fo !== null && fo !== undefined && e.tagName.toLowerCase() === 'text') k *= Number(fo);
      if (k < 0.05) return false;
    }
    return true;
  };
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const s = n.textContent?.trim();
    if (!s) continue;
    const el = n.parentElement;
    if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TITLE', 'title'].includes(el.tagName)) continue;
    if (el.closest('[data-dev], .dv-bar, .dv-note, .dv-steps, .dv-links, .dv-t')) continue; // the dev page's own controls (scrub bar, beat and step picker)
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) continue;
    if (!vis(el)) continue;
    out.push({ s, scene: Boolean(el.closest('.lp-scenebox, .lp-band')) });
  }
  return out;
});

/** B16 --words: the text runs on screen now, by unit (a whole SVG <text>, or an HTML element's text), with where they sit. */
const runsOnScreen = () => page.evaluate(() => {
  const out = [], seen = new Set();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (!n.textContent?.trim()) continue;
    const el = n.parentElement;
    if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TITLE', 'title'].includes(el.tagName)) continue;
    if (el.closest('[data-dev], .dv-bar, .dv-note, .dv-steps, .dv-links, .dv-t')) continue;
    const unit = el.closest('text') ?? el;
    if (seen.has(unit)) continue;
    seen.add(unit);
    // B18: a halo (an SVG <text> drawn with fill none, stroke only, under its own filled copy: art's Label) is not a word
    // read twice; only the filled text counts
    if (unit.tagName.toLowerCase() === 'text' && getComputedStyle(unit).fill === 'none') continue;
    const r = unit.getBoundingClientRect();
    if ((r.width === 0 && r.height === 0) || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) continue;
    let k = 1, hidden = false;
    for (let e = unit; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') { hidden = true; break; }
      k *= Number(cs.opacity || 1);
      const fo = e.getAttribute && e.getAttribute('fill-opacity');
      if (fo !== null && fo !== undefined && e.tagName.toLowerCase() === 'text') k *= Number(fo);
    }
    if (hidden || k < 0.05) continue;
    const run = {
      s: unit.textContent.replace(/\s+/g, ' ').trim(),
      where: unit.closest('.lp-band') ? 'band' : unit.closest('.lp-foot') ? 'foot' : unit.closest('.lp-scenebox') ? 'scene' : 'other',
      title: Boolean(unit.closest('.lp-title')),
      row: Boolean(unit.closest('[data-pace="row"]')),
      off: Boolean(unit.closest('[data-pace="off"]')),
    };
    // One sentence set over several SVG <text> lines is one run: the next line shares the parent <g>, the anchor (its x as
    // the text anchors it), the font size, and sits on the next baseline (its top within 0.8 of a line below the last).
    if (unit.tagName.toLowerCase() === 'text') {
      const cs = getComputedStyle(unit), fs = parseFloat(cs.fontSize) || r.height;
      const anchor = cs.textAnchor === 'middle' ? (r.left + r.right) / 2 : cs.textAnchor === 'end' ? r.right : r.left;
      const prev = out[out.length - 1];
      if (prev && prev.svg && prev.parent === unit.parentElement && Math.abs(prev.anchor - anchor) < 3 && Math.abs(prev.fs - fs) < 0.5
        && r.top > prev.top && r.top - prev.bottom < 0.8 * fs && prev.where === run.where && prev.row === run.row && prev.off === run.off) {
        prev.s = `${prev.s} ${run.s}`; prev.top = r.top; prev.bottom = r.bottom; prev.lines += 1;
        continue;
      }
      Object.assign(run, { svg: true, parent: unit.parentElement, anchor, fs, top: r.top, bottom: r.bottom, lines: 1 });
    }
    out.push(run);
  }
  return out.map(({ s, where, title, row, off, lines }) => ({ s, where, title, row, off, lines: lines ?? 1 }));
});
// B18: round 4's 45-word end frame stands on every rebuilt screen but the tree's walk (rule 6); a block lands at most 14
// words, 16 on the tree (the runs on its end frame that were not on the block before it, same screen).
const REBUILT = new Set(['signals', 'history', 'list', 'answers', 'crews', 'loop', 'economics', 'aim']);
const wordReport = [];
let prevBlock = { screen: null, runs: [] };
const wordsOfScreen = async (name, id, screen = id) => {
  const runs = await runsOnScreen();
  {
    const before = new Map();
    if (prevBlock.screen === screen) for (const r of prevBlock.runs) before.set(r.s, (before.get(r.s) ?? 0) + 1);
    let landed = 0, landedRows = 0;
    const fresh = [];
    for (const r of runs) {
      const n = before.get(r.s) ?? 0;
      if (n > 0) { before.set(r.s, n - 1); continue; }
      if (r.where === 'foot' || r.where === 'other' || r.where === 'band') continue;
      if (ALLOW.has(r.s) || [...ALLOW].some((a) => a.includes(r.s))) continue;
      if (r.row || r.off) { landedRows += countWords(r.s); continue; }
      landed += countWords(r.s); fresh.push(r.s.slice(0, 40));
    }
    // 14 a block (rule 6); 16 on the tree (a question with its answer, the lead 23:14); 17 on the economics' first block,
    // which is the brief's own words ("₹X per query", "AI cost. Measured on N test reports.", the sum; the lead 23:24)
    const max = screen === 'tree' ? 16 : id === 'econ-figure' ? 17 : 14;
    globalThis.__blockWords = { landed, landedRows, max, fresh, fail: landed > max ? `the block lands ${landed} words (at most ${max}): ${fresh.map((x) => `"${x}"`).join(', ')}` : null };
    prevBlock = { screen, runs };
  }
  const fails = [];
  let legends = 0, total = 0;
  const legendRuns = [];
  // B18 (the lead, 23:14, [D]): on the tree screen the walk's questions (round5.tree.questions, set over two lines) are
  // lines of the walk, not legends: no legend limit; they count in the block's own total (16 on the tree, every block).
  const WALK = (FIGS0.round5?.tree?.questions ?? []).map((q) => String(q.q).replace(/\s+/g, ' ').trim());
  const walkLine = (t) => screen === 'tree' && t.length > 2 && WALK.some((q) => q.includes(t) || t.includes(q));
  for (const r of runs) {
    // a sample sentence wrapped over several lines arrives as pieces: a piece of an allowed text is allowed
    if (r.where === 'foot' || r.where === 'other' || ALLOW.has(r.s) || [...ALLOW].some((a) => a.includes(r.s))) continue;
    if (walkLine(r.s) && r.where !== 'band') { total += countWords(r.s); continue; }
    const n = labelWords(r.s);
    if (r.where === 'band') { if (!r.title && n > 8) fails.push(`the band's line has ${n} words: "${r.s}"`); continue; }
    if (r.row) continue; // a table row's cells and row labels
    if (r.off) continue; // data-pace="off": the sample reports' own words, tiny axis ticks (not read as they land)
    total += countWords(r.s);
    if (n > 8) fails.push(`${n} words, over a legend's eight: "${r.s.slice(0, 100)}"`);
    else if (n > 5) { legends += 1; legendRuns.push(r.s.slice(0, 80)); }
  }
  if (legends > 1) fails.push(`${legends} runs of six to eight words (one legend a screen): ${legendRuns.map((x) => `"${x}"`).join(", ")}`);
  if (REBUILT.has(screen) && total > 45) fails.push(`${total} words on the end frame outside table rows (at most 45 on a rebuilt screen)`);
  const bw = globalThis.__blockWords;
  if (bw?.fail) fails.push(bw.fail);
  wordReport.push({ screen: name, id, words: total, legends, fails, block_words: bw?.landed, block_row_words: bw?.landedRows });
};

const report = [];
let bad = 0;
if (shots) mkdirSync(shots, { recursive: true });
/** strict: B15's per-step set (beats 2 to 4) for the scene's and the band's text, or null. */
const look = async (name, strict = null, screen = null) => {
  const texts = await onScreen();
  const strays = [];
  const seen = [];
  const words = [];
  for (const { s, scene } of texts) {
    const ok = strict && scene ? strict : allowed;
    for (const b of BANNED) { const m = s.match(b); if (m) words.push({ word: m[0], text: s.slice(0, 120) }); }
    if (/\{\{\s*\w*\s*\}\}|\{\{|\}\}/.test(s)) words.push({ word: 'an unfilled {{KEY}}', text: s.slice(0, 120) });
    if (screen) {
      // B18: rule 2's ban list (whole tokens), gate U2's removed words, an unfilled {name} (say() where sayWith() was meant)
      for (const t of formsIn(s)) words.push({ word: `rule 2: ${t}`, text: s.slice(0, 120) });
      for (const [re, what] of REMOVED) if (re.test(s)) words.push({ word: `U2 ${what}`, text: s.slice(0, 120) });
      if (/\{[a-z_]+\}/.test(s)) words.push({ word: 'an unfilled {name}', text: s.slice(0, 120) });
      if ((screen === 'answers' || screen === 'crews') && /\bBCC\b/.test(s)) words.push({ word: 'U2: "BCC" on the answers or crews screen (C114)', text: s.slice(0, 120) });
      if (screen === 'signals' && /\S\s*→\s*\S/.test(s)) words.push({ word: 'U2: "→" between two values on the signals screen', text: s.slice(0, 120) });
      for (const pin of new Set([NUMBERS.TIME_TO_PIN_MEDIAN_S, FIGS.round5?.cost?.to_pin].filter(Boolean))) {
        if (screen !== 'economics' && new RegExp(`\\b${String(pin).replace('.', '\\.')} s\\b`).test(s)) words.push({ word: 'U2: the time to pin outside the Hears part', text: s.slice(0, 120) });
      }
    }
    for (const tok of (ok.b16 ? unjudged(s) : s).match(NUM) ?? []) {
      const c = canon(tok);
      seen.push(tok);
      if (c !== null && !ok.has(c)) strays.push({ number: tok, text: s.slice(0, 120), ...(ok === strict ? { strict: true } : {}) });
    }
  }
  if (shots) await page.screenshot({ path: join(shots, `${name}.png`) });
  bad += strays.length + words.length;
  report.push({ screen: name, numbers: seen.length, strays, words, ...(strict ? { strict: true } : {}) });
};

const chapterUrl = dev ? urlFor({ chapter: '' }) : urlFor({ chapter: '6' });
if (!(await open(chapterUrl))) {
  console.error(`check: no stage on ${chapterUrl} (window.__loop is missing)`);
  await browser.close();
  process.exit(2);
}
await go(0, 0);
await page.waitForTimeout(900);
await look('arrival');
// The arrival's hook and the closing page's words stay "as now" and "unchanged" (the brief): their words are not judged.
if (args.includes('--words')) wordReport.push({ screen: 'arrival', id: 'as now', words: 0, legends: 0, fails: [], exempt: true });
for (let b = 1; b <= 6; b++) {
  for (let k = 0; k < stepsN[b - 1]; k++) {
    if (dev) {
      if (!(await open(urlFor({ beat: String(b), step: String(k + 1), still: '' })))) { report.push({ screen: `b${b}-s${k + 1}`, numbers: 0, strays: [], missing: true }); continue; }
    } else await go(b, k);
    await page.waitForTimeout(dev ? 600 : 900);
    await look(`b${b}-s${k + 1}`, strictOf(b, k), screenOf(b, k));
    if (args.includes('--words')) await wordsOfScreen(`b${b}-s${k + 1}`, WORDS.beats[b - 1]?.steps?.[k]?.id, screenOf(b, k));
  }
}
if (dev) await open(chapterUrl);
await go(7, 0);
await page.waitForTimeout(closingWait);
await look('closing');
if (args.includes('--words')) wordReport.push({ screen: 'closing', id: 'unchanged', words: 0, legends: 0, fails: [], exempt: true });
const snap = await page.evaluate(() => window.__loop.snap());
await browser.close();

const missing = report.filter((r) => r.missing).length;
const wordFails = wordReport.reduce((t, r) => t + r.fails.length, 0) + (globalThis.__staticWordFails ?? 0);
if (args.includes('--words')) {
  if (asJson) console.log(JSON.stringify({ words: wordReport }, null, 1));
  else {
    console.log(`words: ${base} at ${W}x${H} (R79: a label five words, a legend eight and one a screen, the band's line eight, 45 on a rebuilt end frame outside table rows)`);
    for (const r of wordReport) {
      if (r.exempt) { console.log(`  ${r.screen.padEnd(7)} ${String(r.id).padEnd(16)} not judged (the brief keeps it)`); continue; }
      console.log(`  ${r.screen.padEnd(7)} ${String(r.id).padEnd(16)} ${String(r.words).padStart(3)} words${r.block_words !== undefined ? ` (this block lands ${r.block_words}${r.block_row_words ? `, and ${r.block_row_words} in table rows` : ''})` : ''}${r.legends ? `, ${r.legends} legend${r.legends > 1 ? 's' : ''}` : ''}${r.fails.length ? '' : ', within budget'}`);
      for (const f of r.fails) console.log(`          FAIL ${f}`);
    }
    console.log(wordFails ? `words: FAIL: ${wordFails}` : 'words: pass');
  }
  process.exit(wordFails ? 1 : 0);
}
if (asJson) console.log(JSON.stringify({ url: base.toString(), dev, size: `${W}x${H}`, errors, report }, null, 1));
else {
  console.log(`check: ${base} (${dev ? 'the dev page, by step' : 'the site, chapter 6'}) at ${W}x${H}`);
  for (const r of report) {
    console.log(`  ${r.screen.padEnd(9)} ${r.missing ? 'NOT OPENED' : `${String(r.numbers).padStart(3)} numbers${r.strays.length ? `, ${r.strays.length} not from ${r.strict ? 'its own data' : 'a file'}:` : r.strict ? ', all from its own data (strict)' : ', all from the files'}${r.words?.length ? `; ${r.words.length} banned or unfilled` : '; no banned word'}`}`);
    for (const s of r.strays) console.log(`            ${s.number}  in "${s.text}"${s.strict ? ' (strict)' : ''}`);
    for (const w of r.words ?? []) console.log(`            WORD ${w.word}  in "${w.text}"`);
  }
  if (errors.length) console.log(`  page errors: ${errors.length}: ${errors.slice(0, 3).join(' | ')}`);
  console.log(`  ended on screen ${snap.at} (${snap.state})${shots ? `; shots in ${shots}` : ''}`);
}
process.exit(bad || missing ? 1 : 0);
