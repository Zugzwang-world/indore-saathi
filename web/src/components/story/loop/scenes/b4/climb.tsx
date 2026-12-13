// Press 5, "The climb" (B16 TREE; beat 4 step 2, `climb`; docs/briefs/B16-loop-round-4.md, press 5). Press 4 steps back to
// the top left, dim but whole, as its answer travels into the priority sum; the sum lands whole: reports expected ×
// severity × open here = priority, the 2 sliding up from the seven departments' weights (Sanitation's lit) and the 1.2 from
// our report slip, with the sum before the report, faint, labelled "before". Then the chief's list, the real rows around
// 69th and 45th with the rows between folded; our bar grows from the before priority to the after one as the row climbs
// past the rows between, which slide down one each, its rank ticking 69 to 45. It lands with the faint amber 69 it left
// (in the margin, with its trail) and the list's size as its product. Times: cues.ts (CLIMB).
import type { ReactNode } from 'react'
import { alpha } from '../../art'
import { round4, type ClimbMove } from '../../data'
import { C, clamp01, ease } from '../../engine/kit'
import { Bar, Fly, RankList, Slip, Sum, sumLayout, type RankSlot, type SumFactor } from '../../kit/info'
import { PT, WEIGHT, Words, est, write } from '../../kit/plain'
import { hoursOf } from '../../words'
import { CARRY, CLIMB, ONE, SUM_SLIDE, dept, listSize } from './cues'
import { OneTree, answerLines } from './one'

const B = round4.bins
const say4 = (say: (k: string) => string, k: string) => { try { return say(k) } catch { return '' } }

// ---- the stepped-back picture of press 4: the left third, top ----------------------------------------------------------
const BACK = { x: 22, y: 16, s: 0.34 }

// ---- the sum (top right); each factor's origin under its name --------------------------------------------------------------
const SUM = { x: 604, y: 96, size: PT.big }
/** The sum's names ("reports expected", "severity", "open here", "priority"): a size up from the kit's default, plain. */
const NAME = { size: PT.body, tone: 'plain' as const }
const SA = B.sums.after, SB = B.sums.before
/** Under the sum: the seven departments' weights (severity_of), two lines, Sanitation's lit: where the "2" comes from. */
const SEV = { x: SUM.x, y: 250, lineH: 42, gap: 40 }
const BEFORE_Y = 350
/** The sum before the report: the main sum's size, plain, stepped back only a little; "before" quiet. */
const BEFORE_SIZE = PT.big

// ---- the list (bottom); a margin on its left for the rank our row left and its trail ----------------------------------------
const LIST = { x: 100, y: 418, w: 1470, rowH: 40, foldH: 5, head: 400 }
const COLS = { rank: 92, dept: 122, place: 352, slot: 700, bar: 960, barW: 410, value: 1392 }
/** Our row's value is read from the moment it climbs (it lands as 0.49 with the row at rest). */
const arrivedOrMoving = (t: number) => t > CLIMB.at('climb')
const MARGIN = { label: 62, line: 80 }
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
/** The climb's trail, in the margin left of the list (clear of the row that now holds 69): from the rank our row left, a
 *  faint amber "69", up to its new place, drawn as the row climbs and kept; the 69 lands with the row. */
function Trail({ t }: { t: number }) {
  if (!OURS || t < CLIMB.at('climb')) return null
  const y0 = (slotY(FROM, OURS.key) ?? LIST.y) + LIST.rowH / 2, y1 = (slotY(TO, OURS.key) ?? LIST.y) + LIST.rowH / 2
  const k = ease(clamp01((t - CLIMB.at('climb')) / CLIMB.cue('climb').dur))
  const yt = y0 + (y1 - y0) * k, x = MARGIN.line
  const lab = write(t, CLIMB.end('arrive') - 450, 450)
  return (
    <g>
      <g opacity={0.75}>
        <line x1={x} x2={x} y1={y0} y2={yt} stroke={C.accent} strokeWidth={3} strokeLinecap="round" />
        <line x1={x - 6} x2={x + 6} y1={y0} y2={y0} stroke={C.accent} strokeWidth={3} strokeLinecap="round" />
        {k > 0.2 && <path d={`M${x - 7} ${yt + 10} L${x} ${yt} L${x + 7} ${yt + 10}`} fill="none" stroke={C.accent} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
      </g>
      {lab > 0 && <Words x={MARGIN.label} y={y0 + PT.min * 0.36} text={String(OURS.rank.before)} size={PT.min} weight={WEIGHT.head} anchor="end" fill={alpha(C.accent, 0.7)} o={lab} />}
    </g>
  )
}

export function Climb({ t, say }: { t: number; say: (k: string) => string }) {
  const carryAt = CLIMB.at('carry'), carryEnd = CLIMB.end('carry')
  const kb = write(t, carryAt, CARRY.after)
  const tx = BACK.x * kb, ty = BACK.y * kb, s = 1 - (1 - BACK.s) * kb
  const words = 1 - write(t, 0, 450)
  // once both figures have left it, the stepped-back panel fades away
  const panel = 1 - write(t, CLIMB.end('before'), 700)
  const kc = clamp01((t - CLIMB.at('climb')) / CLIMB.cue('climb').dur)
  const list = write(t, CLIMB.end('list') - 450, 450)
  const listHead = say4(say, 'list')
  const sumAt = CLIMB.at('sum'), landed = CLIMB.end('sum')
  const factors: SumFactor[] = [
    { value: SA.expected, name: say4(say, 's_expected'), tone: 'bright', at: sumAt },
    { value: SA.severity, name: say4(say, 's_severity'), at: sumAt },
    { value: SA.factor, name: say4(say, 's_open'), at: sumAt, origin: <Slip x={-16} y={48} size={44} bright /> },
  ]
  const L = sumLayout({ x: SUM.x, factors, product: SA.priority, productName: say4(say, 's_priority'), size: SUM.size, nameSize: NAME.size })
  const nameY = SUM.y + SUM.size * 0.95
  factors[0].from = { x: L.centres[0], y: SUM.y }
  factors[1].from = sevFrom()
  factors[2].from = { x: L.centres[2], y: nameY + 18 + (NAME.size - PT.min) * 0.3 + 30 }
  // the sum before the report: 0.18 travels into its first place, then it lands whole
  const bAt = CLIMB.at('before') + CARRY.before, bLanded = CLIMB.end('before')
  const bFactors: SumFactor[] = [{ value: SB.expected, name: '', at: bAt }, { value: SB.severity, name: '', at: bAt }, { value: SB.factor, name: '', at: bAt }]
  const BL = sumLayout({ x: SUM.x, factors: bFactors, product: SB.priority, size: BEFORE_SIZE })
  const A = answerLines(say)
  const before = say4(say, 's_before')
  return (
    <g>
      {/* Press 4, stepping back: its words fade, its drawing stays, dim but whole, until both figures have left it. */}
      {panel > 0 && (
        <g transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(4)})`} opacity={panel}>
          {words > 0 && <g opacity={words}><OneTree t={ONE.len} say={say} held /></g>}
          <g opacity={(1 - words) * (1 - 0.5 * kb)}><OneTree t={ONE.len} say={say} bare /></g>
        </g>
      )}
      {/* Press 4's answer lines stay where they were, whole, until their figures have landed in the sums. */}
      <Words x={A.labelX} y={A.labelY} text={A.label} size={PT.head} weight={WEIGHT.head} tone="plain" o={1 - write(t, landed, 400)} />
      {t < CLIMB.at('before') && <Words x={A.b0X} y={A.beforeY} text={A.b0} size={A.bSize} weight={WEIGHT.head} tone="plain" />}
      <Words x={A.restX} y={A.beforeY} text={A.rest} size={A.bSize} tone="plain" o={1 - write(t, bLanded, 400)} />
      <Slip x={A.slipX} y={A.slipY} size={42} bright o={1 - write(t, bLanded, 400)} />
      {/* 0.20 travels into the sum as the picture steps back, and gains its third decimal as the sum lands. */}
      <Fly text={A.fig} x0={A.figX + A.figW / 2} y0={A.figY} x1={L.centres[0]} y1={SUM.y} t={t} at={carryAt} dur={carryEnd - carryAt} size={PT.title} size1={SUM.size} weight={WEIGHT.big} arc={60} />
      {t >= carryEnd && <Words x={L.centres[0]} y={SUM.y} text={A.fig} size={SUM.size} weight={WEIGHT.big} tone="bright" anchor="middle" o={1 - write(t, sumAt, 250)} pace="off" />}
      <Severity t={t} sevX={L.centres[1]} />
      <Sum x={SUM.x} y={SUM.y} size={SUM.size} t={t} at={sumAt} productAt={sumAt} slide={SUM_SLIDE} factors={factors} product={SA.priority} productName={say4(say, 's_priority')} nameSize={NAME.size} nameTone={NAME.tone} />
      {/* Then 0.18 travels into the sum before the report, and gains its third decimal as that sum lands, labelled. */}
      <Fly text={A.b0} x0={A.b0X + A.b0W / 2} y0={A.beforeY} x1={BL.centres[0]} y1={BEFORE_Y} t={t} at={CLIMB.at('before')} dur={CARRY.before} size={A.bSize} size1={BEFORE_SIZE} weight={WEIGHT.head} arc={50} />
      {t >= bAt && <Words x={BL.centres[0]} y={BEFORE_Y} text={A.b0} size={BEFORE_SIZE} weight={WEIGHT.big} tone="plain" anchor="middle" o={1 - write(t, bAt, 250)} pace="off" />}
      <Words x={SUM.x - 18} y={BEFORE_Y} text={before} size={BEFORE_SIZE} tone="quiet" anchor="end" o={write(t, bLanded - 450, 450)} />
      <Sum x={SUM.x} y={BEFORE_Y} size={BEFORE_SIZE} t={t} at={bAt} productAt={bAt} slide={SUM_SLIDE} back={0.15} factors={bFactors} product={SB.priority} />
      {/* The chief's list; its size, as a product, lands with the row at rest. */}
      {list > 0 && <Words x={LIST.x} y={LIST.head} text={listHead} size={PT.head} weight={WEIGHT.head} tone="plain" o={list} />}
      <Words x={LIST.x + est(listHead, PT.head, WEIGHT.head) + 36} y={LIST.head} text={listSize()} size={PT.head} tone="plain" o={write(t, CLIMB.end('arrive') - 450, 450)} />
      {list > 0 && OURS && (
        <RankList x={LIST.x} y={LIST.y} w={LIST.w} rowH={LIST.rowH} foldH={LIST.foldH} rows={ROWS} from={FROM} to={TO} k={kc} hold={OURS.key} first={FIRST} o={list}
          draw={(r, key, pos) => <Row r={r} t={t} y={pos.y} x={pos.x} ours={key === OURS.key} rank={pos.rank ?? r.rank.before} />} />
      )}
      <Trail t={t} />
    </g>
  )
}

/** Where Sanitation's weight sits in the severity lines (the "2" the sum's factor slides up from). */
function sevLayout() {
  const items = B.severity_of.map((d) => ({ ...d, name: dept(d.agent), on: d.agent === B.cell.agent }))
  const half = Math.ceil(items.length / 2)
  return items.map((d, i) => {
    const line = i < half ? 0 : 1
    const before = items.slice(line ? half : 0, i)
    const x = SEV.x + before.reduce((s, e) => s + est(e.name, PT.body, WEIGHT.body) + 14 + est(String(e.severity), PT.body, WEIGHT.head) + SEV.gap, 0)
    const y = SEV.y + line * SEV.lineH
    const nw = est(d.name, PT.body, WEIGHT.body), w = nw + 14 + est(String(d.severity), PT.body, WEIGHT.head)
    return { ...d, x, y, nw, w }
  })
}
const SEV_ITEMS = sevLayout()
function sevFrom() {
  const d = SEV_ITEMS.find((e) => e.on)
  return d ? { x: d.x + d.nw + 14 + est(String(d.severity), PT.body, WEIGHT.head) / 2, y: d.y } : { x: SUM.x, y: SEV.y }
}

/** The seven departments' weights, two lines, Sanitation's lit, with a line up to "severity": context (data-pace off). */
function Severity({ t, sevX }: { t: number; sevX: number }) {
  const k = write(t, CLIMB.at('sevrow'), CLIMB.cue('sevrow').dur)
  if (k <= 0) return null
  const lit = SEV_ITEMS.find((d) => d.on) ?? null
  const nameY = SUM.y + SUM.size * 0.95
  const lk = write(t, CLIMB.end('sum') - 300, 300)
  return (
    <g opacity={k}>
      {lit && lk > 0 && <path d={`M${lit.x + lit.w / 2} ${lit.y - 30} V${lit.y - 44} H${sevX} V${nameY + 10}`} fill="none" stroke={alpha(C.accent, 0.6)} strokeWidth={2} strokeLinejoin="round" opacity={lk} />}
      {SEV_ITEMS.map((d) => (
        <g key={d.agent}>
          {d.on && <rect x={d.x - 10} y={d.y - 29} width={d.w + 20} height={39} rx={8} fill={alpha(C.accent, 0.16)} stroke={alpha(C.accent, 0.5)} strokeWidth={1.5} />}
          <Words x={d.x} y={d.y} text={d.name} size={PT.body} tone={d.on ? 'bright' : 'plain'} pace="off" />
          <Words x={d.x + d.nw + 14} y={d.y} text={String(d.severity)} size={PT.body} weight={WEIGHT.head} tone={d.on ? 'bright' : 'plain'} pace="off" />
        </g>
      ))}
    </g>
  )
}

/** One row of the list: rank, department, place, time slot, a bar as long as its priority, the priority. Ours: its rank
 *  and its priority are read (data-pace row); its place words, and every other row, are context (off). */
function Row({ r, t, x, y, ours, rank }: { r: ClimbMove; t: number; x: number; y: number; ours: boolean; rank: number }): ReactNode {
  const dx = x - LIST.x
  const by = y + LIST.rowH / 2, ty = by + PT.min * 0.36, tb = by + PT.body * 0.36, th = by + PT.head * 0.36
  const tone = ours ? 'bright' : 'plain'
  const read = ours ? 'row' : 'off'
  // our row's 0.36 is the before sum's, just read: context until it lands as 0.49
  const readValue = ours && arrivedOrMoving(t) ? 'row' : 'off'
  const climb = CLIMB.at('climb'), arrived = t >= CLIMB.end('climb')
  const value = ours ? (arrived ? r.s.after : r.s.before) : r.s.after
  const X = (c: number) => LIST.x + dx + c
  const moving = ours && t > climb && !arrived
  return (
    <g opacity={moving ? 0.9 : 1}>
      {ours && <rect x={X(0)} y={y + 2} width={LIST.w} height={LIST.rowH - 4} rx={8} fill={alpha(C.accent, 0.14)} />}
      <Words x={X(COLS.rank)} y={tb} text={String(rank)} size={PT.body} weight={WEIGHT.head} tone={ours ? 'bright' : 'plain'} anchor="end" pace={read} />
      <Words x={X(COLS.dept)} y={ty} text={dept(r.agent)} size={PT.min} tone={tone} pace="off" />
      <Words x={X(COLS.place)} y={ty} text={r.place} size={PT.min} tone={tone} pace="off" />
      <Words x={X(COLS.slot)} y={th} text={hoursOf(r.slot)} size={PT.head} tone={ours ? 'bright' : 'plain'} pace="off" />
      {ours && t >= climb
        ? <Bar x={X(COLS.bar)} y={by} w={COLS.barW} h={16} value={r.priority.after} from={r.priority.before} max={SCALE} t={t} at={climb} dur={CLIMB.cue('climb').dur} track />
        : <Bar x={X(COLS.bar)} y={by} w={COLS.barW} h={16} value={r.priority.before} max={SCALE} t={t} at={CLIMB.end('list') - 450} dur={450} color={ours ? C.accent : alpha(C.fg, 0.5)} track />}
      <Words x={X(COLS.value)} y={tb} text={value} size={PT.body} weight={WEIGHT.head} tone={tone} pace={readValue} />
    </g>
  )
}

// ---- B18 (the lead's stand-in until LIST lands): the screen as a Part; b4/index.tsx imports only this. ----------------
import type { Part } from '../../engine/parts'
import type { SceneArgs } from '../../engine/types'
export const part: Part = { id: 'climb', len: CLIMB.len, Scene: ({ t, say }: SceneArgs) => <Climb t={t} say={say} /> }
