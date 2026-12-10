// Press 5, "The climb" (B16 TREE; beat 4 step 2, `climb`; docs/briefs/B16-loop-round-4.md, press 5). The tree and its
// gauges step back to the left third, dim but whole; the answer stays bright and travels into the priority sum: reports
// expected × severity × open here = priority, each factor with its origin (the seven departments' weights, Sanitation's
// lit; our one report slip), the sum before the report faint under it. Then the chief's list, its size once as a product,
// the real rows around 69th and 45th with the rows between folded; our bar grows from the before priority to the after one
// and the row climbs past the rows between, which slide down one each, its rank ticking 69 to 45. Times: cues.ts (CLIMB).
import type { ReactNode } from 'react'
import { alpha } from '../../art'
import { round4, type ClimbMove } from '../../data'
import { C, clamp01, ease } from '../../engine/kit'
import { Bar, Fly, RankList, Slip, Sum, sumLayout, type RankSlot, type SumFactor } from '../../kit/info'
import { PT, WEIGHT, Words, est, write } from '../../kit/plain'
import { hoursOf } from '../../words'
import { CLIMB, ONE, ROWS_S, dept } from './cues'
import { ANSWER, OneTree } from './one'

const B = round4.bins
const say4 = (say: (k: string) => string, k: string) => { try { return say(k) } catch { return '' } }

// ---- the stepped-back picture of press 4: the left third, top ----------------------------------------------------------
const BACK = { x: 22, y: 16, s: 0.34 }

// ---- the sum (top right); each factor's origin under its name --------------------------------------------------------------
const SUM = { x: 604, y: 96, size: PT.big }
const SA = B.sums.after, SB = B.sums.before
/** Under the sum: the seven departments' weights (severity_of), two lines, Sanitation's lit: the origin of the "2". */
const SEV = { x: SUM.x, y: 250, lineH: 38, gap: 40 }
const BEFORE_Y = 340

// ---- the list (bottom, full width) -------------------------------------------------------------------------------------------
const LIST = { x: 30, y: 404, w: 1540, rowH: 40, foldH: 5, head: 386 }
const COLS = { rank: 92, dept: 122, place: 352, slot: 700, bar: 950, barW: 440, value: 1412 }
/** The bars' scale: priority 0 to 0.55 over barW (every row on the slice is under it). */
const SCALE = 0.55
const moves: ClimbMove[] = B.climb.moves ?? []
const OURS = moves.find((m) => m.ours) ?? null
const byRank = (which: 'before' | 'after', r: number) => moves.find((m) => m.rank[which] === r)?.key
/** The slice as drawn: the real rows at 43 to 46 (47 after), the rows between folded, the rows at 66 (67) to 70. */
function slots(which: 'before' | 'after'): RankSlot[] {
  const top = which === 'before' ? [43, 44, 45, 46] : [43, 44, 45, 46, 47]
  const low = which === 'before' ? [66, 67, 68, 69, 70] : [67, 68, 69, 70]
  const foldN = low[0] - top[top.length - 1] - 1
  const k = (r: number) => byRank(which, r)
  return [...top.map(k), { fold: foldN, key: 'between' }, ...low.map(k)].filter((s): s is RankSlot => Boolean(s))
}
const FROM = slots('before'), TO = slots('after')
const ROWS: Record<string, ClimbMove> = Object.fromEntries(moves.map((m) => [m.key, m]))
const FIRST = typeof FROM[0] === 'string' ? ROWS[FROM[0]]?.rank.before ?? 1 : 1

/** A slot's top as the kit lays the list (a fold is (min(12, n) + 1) rows of foldH). */
function slotY(order: RankSlot[], key: string): number | undefined {
  let y = LIST.y
  for (const s of order) {
    if (typeof s === 'string') { if (s === key) return y; y += LIST.rowH } else y += (Math.min(12, Math.max(1, s.fold)) + 1) * LIST.foldH
  }
  return undefined
}
/** The climb's trail: a thin amber line in the list's left margin from our row's old place up to its new one, drawn as the
 *  row climbs and kept, so the end frame shows where it came from (no words: the rows' own ranks say 69 and 45). */
function Trail({ t }: { t: number }) {
  if (!OURS || t < CLIMB.at('climb')) return null
  const y0 = (slotY(FROM, OURS.key) ?? LIST.y) + LIST.rowH / 2, y1 = (slotY(TO, OURS.key) ?? LIST.y) + LIST.rowH / 2
  const k = ease(clamp01((t - CLIMB.at('climb')) / CLIMB.cue('climb').dur))
  const yt = y0 + (y1 - y0) * k, x = LIST.x + 22
  return (
    <g opacity={0.75}>
      <line x1={x} x2={x} y1={y0} y2={yt} stroke={C.accent} strokeWidth={3} strokeLinecap="round" />
      <rect x={x - 5} y={y0 - 5} width={10} height={10} rx={2} fill="none" stroke={C.accent} strokeWidth={2} />
      {k > 0.2 && <path d={`M${x - 7} ${yt + 10} L${x} ${yt} L${x + 7} ${yt + 10}`} fill="none" stroke={C.accent} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  )
}

/** Our sum's factors land when the cue sheet says, through the kit's even schedule: a warp of t. Inside each landing the
 *  kit's slide runs on (0 to 500 ms real is 0 to 300 of its own), then its value, its sign and its name all settle in the
 *  next 100 ms, so the three land as one (the probe reads runs 150 ms apart as two landings). KIT request: land them
 *  together in the kit, and take a time per factor. */
const STEP = 1200
const LANDS = [CLIMB.at('land0'), CLIMB.at('sev'), CLIMB.at('open'), CLIMB.at('product')]
const inner = (u: number) => (u <= 500 ? u * 0.6 : Math.min(STEP - 1, 300 + (u - 500) * 5))
function warp(t: number): number {
  let i = -1
  for (let j = 0; j < LANDS.length; j++) if (t >= LANDS[j]) i = j
  if (i < 0) return t - LANDS[0]
  return i * STEP + inner(t - LANDS[i])
}
/** The before sum lands whole in 100 ms (its parts' fades, five times as fast). */
const quick = (t: number, at: number) => (t < at ? t - at : (t - at) * 5)

export function Climb({ t, say }: { t: number; say: (k: string) => string }) {
  const kb = write(t, CLIMB.at('back'), CLIMB.cue('back').dur)
  const tx = BACK.x * kb, ty = BACK.y * kb, s = 1 - (1 - BACK.s) * kb
  const words = 1 - write(t, 0, 450)
  const kc = clamp01((t - CLIMB.at('climb')) / CLIMB.cue('climb').dur)
  const list = write(t, CLIMB.at('list'), 500)
  const listHead = say4(say, 'list')
  const product = `${B.list_of.places} ${say4(say, 'list_places')} × ${B.list_of.departments} ${say4(say, 'list_departments')} × ${B.list_of.slots} ${say4(say, 'list_slots')} = ${ROWS_S} ${say4(say, 'list_rows')}`
  const factors: SumFactor[] = [
    { value: SA.expected, name: say4(say, 's_expected'), tone: 'bright' },
    { value: SA.severity, name: say4(say, 's_severity') },
    { value: SA.factor, name: say4(say, 's_open'), origin: <Slip x={-16} y={48} size={44} bright /> },
  ]
  const L = sumLayout({ x: SUM.x, factors, product: SA.priority, productName: say4(say, 's_priority'), size: SUM.size })
  factors[0].from = { x: L.centres[0], y: SUM.y }
  const fig = B.cell.s.expected.after
  return (
    <g>
      {/* Press 4, stepping back: its words fade, its drawing stays, dim but whole. */}
      <g transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(4)})`}>
        {words > 0 && <g opacity={words}><OneTree t={ONE.len} say={say} /></g>}
        <g opacity={(1 - words) * (1 - 0.5 * kb)}><OneTree t={ONE.len} say={say} bare /></g>
      </g>
      {/* The answer stays bright and travels into the sum. */}
      {t < CLIMB.at('carry') && <Words x={ANSWER.x} y={ANSWER.y} text={fig} size={PT.title} weight={WEIGHT.big} tone="bright" />}
      <Fly text={fig} x0={ANSWER.x + est(fig, PT.title, WEIGHT.big) / 2} y0={ANSWER.y} x1={L.centres[0]} y1={SUM.y} t={t} at={CLIMB.at('carry')} dur={CLIMB.cue('carry').dur} size={PT.title} size1={SUM.size} weight={WEIGHT.big} arc={60} />
      {/* where it landed, until the sum's first factor has taken its place */}
      {t >= CLIMB.end('carry') && <Words x={L.centres[0]} y={SUM.y} text={fig} size={SUM.size} weight={WEIGHT.big} tone="bright" anchor="middle" o={1 - write(t, CLIMB.at('land0') + 250, 300)} pace="off" />}
      <Sum x={SUM.x} y={SUM.y} size={SUM.size} t={warp(t)} at={0} step={STEP} factors={factors} product={SA.priority} productName={say4(say, 's_priority')} />
      <Severity t={t} sevX={L.centres[1]} />
      <Sum x={SUM.x} y={BEFORE_Y} size={PT.head} t={quick(t, CLIMB.at('before'))} at={0} step={0} slide={1} back={1}
        factors={[{ value: SB.expected, name: '' }, { value: SB.severity, name: '' }, { value: SB.factor, name: '' }]} product={SB.priority} />
      {/* The chief's list. */}
      {list > 0 && (
        <g opacity={list}>
          <Words x={LIST.x} y={LIST.head} text={listHead} size={PT.head} weight={WEIGHT.head} tone="plain" />
          <Words x={LIST.x + est(listHead, PT.head, WEIGHT.head) + 36} y={LIST.head} text={product} size={PT.min} tone="quiet" />
        </g>
      )}
      {list > 0 && OURS && (
        <RankList x={LIST.x} y={LIST.y} w={LIST.w} rowH={LIST.rowH} foldH={LIST.foldH} rows={ROWS} from={FROM} to={TO} k={kc} hold={OURS.key} first={FIRST} o={list}
          draw={(r, key, pos) => <Row r={r} t={t} y={pos.y} x={pos.x} ours={key === OURS.key} rank={pos.rank ?? r.rank.before} />} />
      )}
      <Trail t={t} />
    </g>
  )
}

/** The seven departments' weights, two lines, Sanitation's lit, with a line up to "severity". */
function Severity({ t, sevX }: { t: number; sevX: number }) {
  // lands with its factor (the warp settles the factor 500 to 600 ms after its cue)
  const k = write(t, CLIMB.at('sev') + 300, 300)
  if (k <= 0) return null
  const items = B.severity_of.map((d) => ({ ...d, name: dept(d.agent), on: d.agent === B.cell.agent }))
  const half = Math.ceil(items.length / 2)
  let lit: { x: number; y: number; w: number } | null = null
  const out = items.map((d, i) => {
    const line = i < half ? 0 : 1
    const before = items.slice(line ? half : 0, i)
    const x = SEV.x + before.reduce((s, e) => s + est(e.name, PT.min, WEIGHT.body) + 14 + est(String(e.severity), PT.min, WEIGHT.head) + SEV.gap, 0)
    const y = SEV.y + line * SEV.lineH
    const nw = est(d.name, PT.min, WEIGHT.body), w = nw + 14 + est(String(d.severity), PT.min, WEIGHT.head)
    if (d.on) lit = { x, y, w }
    const pace = d.on ? undefined : 'off'
    return (
      <g key={d.agent}>
        {d.on && <rect x={x - 10} y={y - 27} width={w + 20} height={36} rx={8} fill={alpha(C.accent, 0.16)} stroke={alpha(C.accent, 0.5)} strokeWidth={1.5} />}
        <Words x={x} y={y} text={d.name} size={PT.min} tone={d.on ? 'bright' : 'quiet'} pace={pace} />
        <Words x={x + nw + 14} y={y} text={String(d.severity)} size={PT.min} weight={WEIGHT.head} tone={d.on ? 'bright' : 'quiet'} pace={pace} />
      </g>
    )
  })
  const nameY = SUM.y + SUM.size * 0.95
  const L = lit as { x: number; y: number; w: number } | null
  return (
    <g opacity={k}>
      {L && <path d={`M${L.x + L.w / 2} ${L.y - 28} V${L.y - 44} H${sevX} V${nameY + 10}`} fill="none" stroke={alpha(C.accent, 0.6)} strokeWidth={2} strokeLinejoin="round" />}
      {out}
    </g>
  )
}

/** One row of the list: rank, department, place, time slot, a bar as long as its priority, the priority. */
function Row({ r, t, x, y, ours, rank }: { r: ClimbMove; t: number; x: number; y: number; ours: boolean; rank: number }): ReactNode {
  const dx = x - LIST.x
  const by = y + LIST.rowH / 2, ty = by + PT.min * 0.36
  const tone = ours ? 'bright' : 'plain'
  const pace = ours ? undefined : 'off'
  const grow = CLIMB.at('grow'), grown = t >= CLIMB.end('grow')
  const value = ours ? (grown ? r.s.after : r.s.before) : r.s.after
  const X = (c: number) => LIST.x + dx + c
  const moving = ours && t > CLIMB.at('climb') && t < CLIMB.end('climb')
  return (
    <g opacity={moving ? 0.9 : 1}>
      {ours && <rect x={X(0)} y={y + 2} width={LIST.w} height={LIST.rowH - 4} rx={8} fill={alpha(C.accent, 0.14)} />}
      <Words x={X(COLS.rank)} y={ty} text={String(rank)} size={PT.min} weight={WEIGHT.head} tone={ours ? 'bright' : 'quiet'} anchor="end" pace={pace} />
      <Words x={X(COLS.dept)} y={ty} text={dept(r.agent)} size={PT.min} tone={tone} pace={pace} />
      <Words x={X(COLS.place)} y={ty} text={r.place} size={PT.min} tone={tone} pace={pace} />
      <Words x={X(COLS.slot)} y={ty} text={hoursOf(r.slot)} size={PT.min} tone={ours ? 'bright' : 'quiet'} pace={pace} />
      {ours && t >= grow
        ? <Bar x={X(COLS.bar)} y={by} w={COLS.barW} h={16} value={r.priority.after} from={r.priority.before} max={SCALE} t={t} at={grow} dur={CLIMB.cue('grow').dur} track />
        : <Bar x={X(COLS.bar)} y={by} w={COLS.barW} h={16} value={r.priority.before} max={SCALE} t={t} at={CLIMB.at('list')} dur={600} color={ours ? C.accent : alpha(C.fg, 0.5)} track />}
      <Words x={X(COLS.value)} y={ty} text={value} size={PT.min} weight={WEIGHT.head} tone={tone} pace={pace} />
    </g>
  )
}
