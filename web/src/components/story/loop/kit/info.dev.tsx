// B16 KIT: a sheet that shows every piece of the infographic kit (info.tsx) at a few states, as a picture of `t` (ms,
// 0 to about 16,000, then it holds), inside a 1600x900 viewBox. The lead wires it into the loop's dev page at `?info`.
// Also the paceOf self-test: PACE_SAMPLES (sample cue sheets with their expected problem counts) and paceSelfTest().
import { round4, gauges } from '../data'
import { C } from '../engine/kit'
import { alpha } from '../art'
import { PT, WEIGHT, Words, write } from './plain'
import { Bar, Fly, Gauge, RankList, Slip, Slips, Sum, Tick, Tile, TreeMark, gaugeValueAt, paceOf, readMs, slipsLayout, tileLand, tileSlot, type CueSheet, type RankSlot } from './info'

// ---- the paceOf self-test ----------------------------------------------------------------------------------------------

/** Sample cue sheets with the number of problems paceOf must find in each. */
export const PACE_SAMPLES: { sheet: CueSheet; expect: number; why: string }[] = [
  { why: 'a question, then its answer after its read time', expect: 0, sheet: { id: 'pass', len: 5000, cues: [
    { at: 0, dur: 500, words: 'Reports tonight?', kind: 'text' }, { at: 2000, dur: 300, words: '0.20', kind: 'number' }] } },
  { why: 'the answer lands before the label is read', expect: 1, sheet: { id: 'read', len: 6000, cues: [
    { at: 0, dur: 500, words: 'many trees, added', kind: 'text' }, { at: 1000, dur: 300, words: '0.20', kind: 'number' }] } },
  { why: 'a travel shorter than 900 ms', expect: 1, sheet: { id: 'travel', len: 5000, cues: [
    { at: 0, dur: 600, words: '', kind: 'travel' }] } },
  { why: 'rows: the first gets its read time, later ones 1.4 s; the fourth comes 100 ms early', expect: 1, sheet: { id: 'rows', len: 9000, cues: [
    { at: 0, dur: 400, words: 'Traffic Rajendra Nagar 4.7', kind: 'row', table: 'a' }, { at: 2100, dur: 400, words: 'Event ops BCC 4.7', kind: 'row', table: 'a' },
    { at: 3500, dur: 400, words: 'Sanitation Rajwada 4.4', kind: 'row', table: 'a' }, { at: 4800, dur: 400, words: 'Streetlights Bengali Square 3.1', kind: 'row', table: 'a' }] } },
  { why: 'two things at once: a shape starts before the label lands, and lands inside its read time', expect: 2, sheet: { id: 'overlap', len: 8000, cues: [
    { at: 0, dur: 1000, words: 'Called up tonight', kind: 'text' }, { at: 500, dur: 2000, words: '', kind: 'shape' }] } },
  { why: 'no rest before the end', expect: 1, sheet: { id: 'rest', len: 2000, cues: [{ at: 0, dur: 300, words: '4', kind: 'number' }] } },
  { why: 'out of order, with an `off` cue that would break the rule: sorted, and the off cue ignored', expect: 0, sheet: { id: 'sorted', len: 8000, cues: [
    { at: 3000, dur: 300, words: 'B', kind: 'text' }, { at: 400, dur: 100, words: 'the band line here', kind: 'text', off: true }, { at: 0, dur: 300, words: 'A', kind: 'text' }] } },
  { why: 'a row and its bar land within 150 ms: one landing', expect: 0, sheet: { id: 'group', len: 7000, cues: [
    { at: 0, dur: 400, words: 'Water Chhatri Bagh 0.7', kind: 'row', table: 'w' }, { at: 0, dur: 500, words: '', kind: 'shape' }, { at: 3500, dur: 300, words: '0.20', kind: 'number' }] } },
  { why: 'a travel carries its number: the number lands at its home as the travel ends, no read time owed', expect: 0, sheet: { id: 'carry', len: 7000, cues: [
    { at: 0, dur: 300, words: '4', kind: 'number' }, { at: 1500, dur: 1000, words: '4', kind: 'travel' }, { at: 2500, dur: 380, words: '', kind: 'shape' }, { at: 2900, dur: 450, words: 'No', kind: 'text' }] } },
  { why: 'a Tile lands as one (together): its mark, figure, label and origin read together; the next tile waits its read time', expect: 0, sheet: { id: 'tile', len: 9000, cues: [
    { at: 0, dur: 500, words: 'Simulated 222 against 174 spots named ahead 222 174', kind: 'text' }, { at: 3600, dur: 500, words: 'Measured 2.6 s voice note to pin', kind: 'text' }] } },
  { why: 'the old staggered Tile (together: false, dur 1200): three landings too close, each starting before the last has landed', expect: 5, sheet: { id: 'tile-stagger', len: 9000, cues: [
    { at: 0, dur: 500, words: '', kind: 'shape' }, { at: 300, dur: 500, words: '222 against 174', kind: 'number' },
    { at: 600, dur: 400, words: 'Simulated spots named ahead', kind: 'text' }, { at: 840, dur: 500, words: '222 174', kind: 'text' }] } },
  { why: 'signs are not words: "0.203 × 2 × 1.2 = 0.49" is four words (2,100 ms), not seven', expect: 0, sheet: { id: 'signs', len: 6000, cues: [
    { at: 0, dur: 500, words: '0.203 × 2 × 1.2 = 0.49', kind: 'text' }, { at: 2300, dur: 300, words: 'priority', kind: 'text' }] } },
]

/** Runs PACE_SAMPLES: the failures, one line each ([] when paceOf behaves). */
export function paceSelfTest(): { pass: number; total: number; fail: string[] } {
  const fail: string[] = []
  for (const s of PACE_SAMPLES) {
    const got = paceOf(s.sheet)
    if (got.length !== s.expect) fail.push(`${s.sheet.id}: expected ${s.expect}, got ${got.length} (${s.why})${got.length ? ': ' + got.join(' | ') : ''}`)
  }
  // the kit's own landing times agree with the samples above
  const lands: [string, number, number][] = [
    ['tileLand, together', tileLand({ at: 0 }), 500], ['tileLand, slide 600', tileLand({ at: 1000, slide: 600 }), 1600],
    ['tileLand, staggered', tileLand({ at: 0, together: false, dur: 1200 }), 1340],
    ['readMs, signs', readMs('0.203 × 2 × 1.2 = 0.49'), 2100],
  ]
  for (const [what, got, want] of lands) if (got !== want) fail.push(`${what}: expected ${want}, got ${got}`)
  const total = PACE_SAMPLES.length + lands.length
  return { pass: total - fail.length, total, fail }
}

// ---- the sheet ---------------------------------------------------------------------------------------------------------

const B = round4.bins
const Head = ({ x, y, text }: { x: number; y: number; text: string }) => <Words x={x} y={y} text={text} size={PT.min} tone="quiet" weight={WEIGHT.head} />

/** The climb's slice, keyed by the before ranks: our row from 69th to 45th, the rows between folded. */
interface Row { rank: number; place: string; dept: string; p: number; s: string; ours?: boolean }
const CLIMB_ROWS: Record<string, Row> = {}
const ours = B.cell
const before = B.climb.before, after = B.climb.after
before.forEach((r) => { CLIMB_ROWS[`b${r.rank}`] = { rank: r.rank, place: r.place, dept: r.agent, p: r.priority, s: r.s, ours: r.ours } })
after.forEach((r) => { if (!r.ours) CLIMB_ROWS[`a${r.rank}`] = { rank: r.rank, place: r.place, dept: r.agent, p: r.priority, s: r.s } })
CLIMB_ROWS.b65 = { rank: 65, place: '(folded)', dept: '', p: 0.36, s: '0.36' }
const OURS = before.find((r) => r.ours) ? `b${before.find((r) => r.ours)!.rank}` : 'b69'
const aKeys = after.filter((r) => !r.ours).map((r) => `a${r.rank}`)
const bKeys = before.filter((r) => !r.ours).map((r) => `b${r.rank}`)
// before: 43..47 as they stood (after's 43 and 44; after's 46 and 47, which were 45 and 46; the row that was 47th, which
// slides into the fold), a fold of 18, then 66..70 with ours at 69. After: ours at 45, the fold, then 66..70 one down each.
const FROM: RankSlot[] = [aKeys[0], aKeys[1], aKeys[2], aKeys[3], 'x47', { fold: 18, key: 'mid' }, ...bKeys.slice(0, 3), OURS, bKeys[3]]
const TO: RankSlot[] = [aKeys[0], aKeys[1], OURS, aKeys[2], aKeys[3], { fold: 18, key: 'mid' }, 'b65', ...bKeys.slice(0, 3), bKeys[3]]
CLIMB_ROWS.x47 = { rank: 47, place: '(was 47th)', dept: '', p: 0.477, s: '0.48' }

export default function InfoSheet({ t }: { t: number }) {
  const test = paceSelfTest()
  const g = gauges
  // the strip's three counts, born one at a time
  const counts = B.counts.map((c, i) => ({ ...c, x: 60, y: 140 + i * 100, at: 300 + i * 1500 }))
  // two gauges: the first check (No), the fourth (Yes); their values fly in from the counts
  const GW = 440, GX = 660
  const gs = [
    { step: g[0], y: 150, at: 700, fly: 2200, count: counts[0] },
    { step: g[3], y: 310, at: 4200, fly: 5200, count: counts[1] },
  ]
  const sumAt = 7200
  const sumF = [
    { value: B.sums.after.expected, name: 'reports expected', from: { x: 1235, y: 465 } },
    { value: B.sums.after.severity, name: 'severity', origin: <Words x={0} y={PT.min * 0.9} text="Sanitation 2" size={PT.min} tone="bright" anchor="middle" /> },
    { value: B.sums.after.factor, name: 'open here', origin: <Slip x={-16} y={46} size={44} /> },
  ]
  const SX = 770
  // RankList eases k itself (in-out): give it linear progress
  const climbK = () => Math.min(1, Math.max(0, (t - 9800) / 2600))
  const tile1 = { x: 770, y: 650, w: 360, h: 240 }, tile2 = { x: 1160, y: 650, w: 400, h: 240 }
  const slot2 = tileSlot({ ...tile2, size: 48 })
  // the tiles land as one each (Tile's `together`), the second after the first's read time (its ten words: 3,900 ms)
  const TILE_AT = [10600, 10600 + 600 + readMs('Measured 2.6 s voice note to pin median, 30 reports')]
  const [n222, n174] = round4.result.tiles[1]?.values ?? [222, 174]
  return (
    <svg viewBox="0 0 1600 900" width="100%" height="100%" style={{ background: C.bg, display: 'block' }}>
      <Words x={60} y={46} text="info.tsx: every piece" size={PT.body} weight={WEIGHT.head} tone="plain" />
      <Words x={1560} y={46} text={`paceOf self-test: ${test.pass} of ${test.total} pass`} size={PT.min} tone={test.fail.length ? 'bright' : 'quiet'} anchor="end" />
      <Words x={1100} y={46} text={`t ${Math.round(t)} ms`} size={PT.min} tone="quiet" anchor="end" />

      {/* Slips: the three counts, earlier reports faint, tonight's bright */}
      <Head x={60} y={86} text="Slips" />
      {counts.map((c, i) => <Slips key={c.key} x={c.x} y={c.y} before={c.before} after={c.after} t={t} at={c.at} label={c.name} back={i < 2 ? write(t, counts[i + 1].at, 500) : 0} />)}

      {/* Gauge, with Fly: a count travels to its gauge, the notch lands, the answer lights; the first steps back */}
      <Head x={GX} y={86} text="Gauge, Fly" />
      {gs.map((q, i) => {
        const L = slipsLayout({ x: q.count.x, y: q.count.y, before: q.count.before, after: q.count.after })
        const land = q.fly + 1000
        const V = gaugeValueAt({ x: GX, y: q.y, w: GW, max: q.step?.scale_max ?? 12, value: q.count.after, valueAt: i === 1 ? 'left' : 'under' })
        return (
          <g key={q.step?.key ?? i}>
            <Gauge x={GX} y={q.y} w={GW} max={q.step?.scale_max ?? 12} threshold={q.step?.more_than ?? 9} thresholdLabel={`more than ${q.step?.more_than ?? 9}`}
              value={q.count.after} t={t} at={q.at} landAt={land} answerAt={land + 600} yes="Yes" no="No" ends={i === 0} back={i === 0 ? write(t, gs[1].at, 600) : 0} valueAt={i === 1 ? 'left' : 'under'} />
            <Fly text={String(q.count.after)} x0={L.numberX + 12} y0={L.numberY} x1={V.x} y1={V.y} t={t} at={q.fly} dur={1000} size={PT.big} size1={PT.head} />
          </g>
        )
      })}

      {/* TreeMark: plain, and drawing itself with its path lit; Tick: the done mark, three times */}
      <Head x={1290} y={86} text="TreeMark, Tick" />
      <TreeMark x={1330} y={120} />
      <TreeMark x={1480} y={120} s={1.2} o={0.9} t={t} at={1200} lit={write(t, 2000, 500)} leaf={2} />
      <Tick x={1320} y={280} t={t} at={600} />
      <Tick x={1400} y={280} t={t} at={3000} dur={600} />
      <Slip x={1460} y={306} size={56} ticked={write(t, 4000, 400)} />

      {/* Sum: the before sum stepped back, the after sum sliding together, its first factor flying in from its answer */}
      <Head x={SX} y={410} text="Sum" />
      <Sum x={SX} y={455} factors={[{ value: B.sums.before.expected, name: '' }, { value: B.sums.before.severity, name: '' }, { value: B.sums.before.factor, name: '' }]} product={B.sums.before.priority} t={t} at={6400} step={0} size={PT.head} back={1} />
      <Words x={1200} y={465} text={`${ours.s.expected.after} reports expected`} size={PT.body} tone="bright" o={write(t, 6600, 400) * (1 - write(t, sumAt, 200))} />
      <Sum x={SX} y={545} factors={sumF} product={B.sums.after.priority} productName="priority" t={t} at={sumAt} step={1300} />

      {/* RankList: our row climbs from 69th to 45th; the rows it passes make way; the rows between folded */}
      <Head x={60} y={440} text="RankList" />
      <RankList x={60} y={452} w={640} rowH={36} foldH={4} rows={CLIMB_ROWS} from={FROM} to={TO} k={climbK} hold={OURS} first={43}
        draw={(r, key, p) => {
          const me = key === OURS
          const grow = me ? ours.priority.before + (ours.priority.after - ours.priority.before) * (p.k ?? 0) : r.p
          return (
            <g>
              <Words x={p.x + 8} y={p.y + 28} text={String(p.rank ?? r.rank)} size={PT.min} weight={WEIGHT.head} tone={me ? 'bright' : 'quiet'} />
              <Words x={p.x + 74} y={p.y + 28} text={r.place} size={PT.min} tone={me ? 'bright' : 'plain'} />
              <Bar x={p.x + 400} y={p.y + 18} w={150} h={14} value={grow} max={0.6} t={1} at={0} dur={0} color={me ? C.accent : alpha(C.fg, 0.4)} />
              <Words x={p.x + 635} y={p.y + 28} text={me ? (p.k ?? 0) < 0.5 ? ours.s.priority.before : ours.s.priority.after : r.s} size={PT.min} tone={me ? 'bright' : 'quiet'} anchor="end" />
            </g>
          )
        }} />

      {/* Tile: a figure, its label, its origin drawn in the slot, its mark */}
      <Tile {...tile1} figure={round4.result.tiles[0]?.figure ?? '2.6 s'} label="voice note to pin" mark="Measured" t={t} at={TILE_AT[0]} slide={600} size={48} tone={t >= TILE_AT[1] ? 'quiet' : 'bright'}
        origin={<Words x={0} y={PT.min} text="median, 30 reports" size={PT.min} tone="quiet" />} />
      <Tile {...tile2} figure={round4.result.tiles[1]?.figure ?? '222 against 174'} label="spots named ahead" mark="Simulated" t={t} at={TILE_AT[1]} slide={600} size={48} tone="bright"
        origin={<g>
          <Bar x={0} y={12} w={slot2.w - 60} value={n222} max={560} t={1000} at={0} dur={0} h={14} label={String(n222)} labelSize={PT.min} labelTone="bright" />
          <Bar x={0} y={46} w={slot2.w - 60} value={n174} max={560} t={1000} at={0} dur={0} h={14} color={C.rule} label={String(n174)} labelSize={PT.min} labelTone="quiet" />
        </g>} />
      {test.fail.length > 0 && <Words x={60} y={890} text={test.fail[0].slice(0, 110)} size={PT.min} tone="bright" />}
    </svg>
  )
}
