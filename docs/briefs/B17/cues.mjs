// B17's two cue sheets, laid by the chapter's own pacing rule before anything is drawn (the brief's "Words and pace"
// and appendix D). The rule is copied from the repo as it stands on main 507ef6f: lay() from
// web/src/components/story/loop/scenes/b4/cues.ts, readMs() and paceOf() from web/src/components/story/loop/kit/info.tsx.
// It reads no file and changes nothing.
//
//   node docs/briefs/B17/cues.mjs
//
// Why it exists: in round 4 the rule, applied as written to the screens as briefed, gave 259 s against a cap of 165 s,
// and the words went (docs/loop4/LOG.md, 00:25). These two screens are sized the other way round: the words first, then
// the time the rule gives them. The lanes' own sheets (b4/grow.cues.ts, b4/cues.ts) replace this file; it is a start.
const PACE = { base: 900, perWord: 300, row: 1400, travel: 900, rest: 2000, group: 150 }
const wordCount = (text) => (text.match(/\S+/g) ?? []).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
const readMs = (text) => { const n = wordCount(text ?? ''); return n ? PACE.base + PACE.perWord * n : 0 }

function lay(id, specs, rest = PACE.rest) {
  const cues = []
  let free = 0, landed = 0
  for (const s of specs) {
    const w = s.with ? cues.find((c) => c.id === s.with) : undefined
    const at = w ? w.at : s.tail ? Math.max(landed + (s.lead ?? 0), free - s.dur) + (s.hold ?? 0) : free + (s.hold ?? 0)
    const c = { id: s.id, at, dur: s.dur, words: s.words ?? '', kind: s.kind, ...(s.table ? { table: s.table } : {}), ...(s.off ? { off: true } : {}), note: s.note ?? '' }
    cues.push(c)
    if (!s.off) { landed = at + s.dur; free = landed + (c.words && c.kind !== 'travel' ? readMs(c.words) : 0) }
  }
  const last = cues.filter((c) => !c.off).reduce((m, c) => Math.max(m, c.at + c.dur), 0)
  return { id, len: Math.ceil((last + rest) / 100) * 100, cues }
}

function paceOf(sheet) {
  const out = [], id = sheet.id
  const say = (w, kind) => (w ? `"${w.length > 40 ? w.slice(0, 38) + '…' : w}"` : `the ${kind}`)
  const cues = sheet.cues.filter((c) => !c.off).map((c, i) => ({ c, i, land: c.at + c.dur })).sort((a, b) => a.land - b.land || a.c.at - b.c.at || a.i - b.i)
  for (const { c } of cues) if (c.kind === 'travel' && c.dur < PACE.travel) out.push(`${id}: the travel at ${c.at} ms takes ${c.dur} ms`)
  const groups = []
  for (const { c, land } of cues) {
    const g = groups[groups.length - 1]
    const w = c.kind === 'travel' ? '' : c.words.trim()
    if (g && land - g.land <= PACE.group) {
      g.at = Math.min(g.at, c.at); g.words = [g.words, w].filter(Boolean).join(' ')
      if (c.kind === 'row' && c.table) { g.kind = 'row'; g.table = c.table }
      g.carried = g.carried && c.kind === 'travel'
      continue
    }
    groups.push({ at: c.at, land, words: w, kind: c.kind, table: c.kind === 'row' ? c.table : undefined, carried: c.kind === 'travel' })
  }
  const seen = new Set()
  let prev = null, prevNeed = 0
  for (const g of groups) {
    if (prev) {
      const gap = g.land - prev.land
      if (prevNeed > 0 && gap < prevNeed) out.push(`${id}: ${say(g.words, g.kind)} lands ${gap} ms after ${say(prev.words, prev.kind)} (needs ${prevNeed})`)
      if (g.at < prev.land) out.push(`${id}: ${say(g.words, g.kind)} starts before ${say(prev.words, prev.kind)} has landed`)
    }
    const laterRow = g.kind === 'row' && !!g.table && seen.has(g.table)
    prevNeed = g.carried ? 0 : laterRow ? PACE.row : readMs(g.words)
    if (g.kind === 'row' && g.table) seen.add(g.table)
    prev = g
  }
  const last = groups.reduce((m, g) => Math.max(m, g.land), 0)
  if (groups.length && last > sheet.len - PACE.rest) out.push(`${id}: the last arrival lands ${sheet.len - last} ms before the end`)
  return out
}

// ---- the words, as appendix A has them (the numbers are today's, appendix B) ---------------------------------------------
const Q = 'More than 9 garbage reports here at this time of day, last 7 days?'

/** Press 4, `grow`. */
const GROW = lay('grow', [
  { id: 'bar', kind: 'text', dur: 900, words: 'Simulated history 60,480 past time slots 56 places × 6 slots a day × 180 days', note: 'the hatched bar draws across; its three labels land as one, as it completes' },
  { id: 'card', kind: 'text', dur: 600, tail: true, words: `The computer's first question ${Q}`, note: 'the question card drops from the bar\'s middle; its tag and the question land as one' },
  { id: 'split', kind: 'travel', dur: 900, tail: true, note: 'the bar parts at its true proportion and its two pieces travel into the two panels under No and Yes' },
  { id: 'quiet', kind: 'text', dur: 300, words: 'No Quiet 59,821 slots 0.06 reports each', note: 'the long piece at rest; No and the quiet panel\'s three labels land as one' },
  { id: 'busy', kind: 'text', dur: 300, tail: true, words: 'Yes Busy 659 slots 2.8 reports each', note: 'the sliver lights amber; Yes and the busy panel\'s three labels land as one' },
  { id: 'grows', kind: 'shape', dur: 1200, tail: true, note: 'the rest of the tree grows down from both panels, a level at a time, to the fifteen group marks' },
  { id: 'again', kind: 'text', dur: 300, words: 'Again, inside each group', note: 'the label beside the growing tree' },
  { id: 'range', kind: 'text', dur: 300, tail: true, words: '0.02 quietest group busiest: festival days 9.6 Learned from history', note: 'the two ends of the group row and reason 1, as one landing' },
])

/** Press 5, `one-tree`. The card, its tag, No and Yes, and reason 1 are carried from press 4 (off: not read again). */
const ONE = lay('one-tree', [
  { id: 'open', kind: 'travel', dur: 900, note: 'press 4\'s tree grows to fill the left two thirds; the bar and the two panels leave; the card stays above the root' },
  { id: 'carried', kind: 'text', dur: 0, with: 'open', off: true, words: `${Q} No Yes quiet busy Learned from history`, note: 'carried words, and the two ends of the group row' },
  { id: 'tonight', kind: 'text', dur: 300, words: 'Tonight Bins · BCC Food Court Tree 1 of 199', note: 'the strip with its report slip, and the tag' },
  { id: 'chip', kind: 'travel', dur: 900, tail: true, note: 'tonight\'s count travels from the slip to the card' },
  { id: 'answer', kind: 'text', dur: 200, words: 'Tonight: 1 → No', note: 'the chip at rest beside the card; the No branch lights' },
  { id: 'path', kind: 'shape', dur: 2400, tail: true, note: 'the light runs down four more questions and stops on one group, which glows' },
  { id: 'like', kind: 'text', dur: 300, words: '5 questions → 5,132 past slots like tonight Every answer can be traced', note: 'the landing chip from the glowing group, and reason 2' },
  { id: 'more', kind: 'text', dur: 300, tail: true, words: '198 more trees correct it', note: 'the heading of the right column' },
  { id: 'line', kind: 'shape', dur: 1200, tail: true, note: 'the stepped line draws from tree 1 to tree 199 ("tree 1" and "tree 199" are axis ticks: off)' },
  { id: 'expected', kind: 'text', dur: 300, words: '0.20 garbage reports expected here tonight Milliseconds. No paid AI call.', note: 'the answer from the line\'s end, its label, and reason 3' },
  { id: 'yard', kind: 'text', dur: 800, tail: true, words: 'Expected here An ordinary Monday here 0.07 Tonight 0.20', note: 'the panel: two bars in proportion, growing as their labels land' },
  { id: 'times', kind: 'text', dur: 300, tail: true, words: 'about 3×', note: 'the last landing: what 0.20 means' },
])

const LIVE_PRESS_4 = 22.8 // s, the live `one-tree` (docs/verify/loop4-gateQ-live-1440x900.json, the timing line)
const LIVE_CHAPTER = 163.9 // s on stage, eleven presses (the same line)
for (const sheet of [GROW, ONE]) {
  const bad = paceOf(sheet)
  console.log(`\n${sheet.id}: ${(sheet.len / 1000).toFixed(1)} s   paceOf: ${bad.length ? bad.join(' | ') : '[] (passes)'}`)
  for (const c of sheet.cues) console.log(`  ${(c.at / 1000).toFixed(1).padStart(5)} to ${((c.at + c.dur) / 1000).toFixed(1).padStart(5)} s  ${c.kind.padEnd(6)} ${c.off ? 'off ' : '    '}${c.id.padEnd(9)} ${String(wordCount(c.words)).padStart(2)} words  ${c.note}`)
}
const both = (GROW.len + ONE.len) / 1000
console.log(`\nboth: ${both.toFixed(1)} s, against ${LIVE_PRESS_4} s for the live press 4: ${(both - LIVE_PRESS_4).toFixed(1)} s more; the chapter ${LIVE_CHAPTER} s → about ${(LIVE_CHAPTER - LIVE_PRESS_4 + both).toFixed(0)} s`)
if (paceOf(GROW).length || paceOf(ONE).length) process.exit(1)
