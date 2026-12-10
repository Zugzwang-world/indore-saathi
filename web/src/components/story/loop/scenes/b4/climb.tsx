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
import { Bar, Fly, RankList, Slips, Sum, type RankSlot } from '../../kit/info'
import { PT, WEIGHT, Words, est, write } from '../../kit/plain'
import { hoursOf } from '../../words'
import { CLIMB, ONE, ROWS_S, dept } from './cues'
import { ANSWER, OneTree } from './one'

const B = round4.bins
const say4 = (say: (k: string) => string, k: string) => { try { return say(k) } catch { return '' } }

// ---- the stepped-back picture of press 4 -----------------------------------------------------------------------------------
const BACK = { x: 24, y: 18, s: 0.34 }

// ---- the sum (top right), laid out as the kit lays it, so each factor's origin sits under its name ---------------------------
const SUM = { x: 640, y: 100, size: PT.big }
const SA = B.sums.after, SB = B.sums.before
const sumCentres = (() => {
  const parts = [SA.expected, SA.severity, SA.factor, SA.priority]
  const gap = SUM.size * 0.5, sign = est('×', SUM.size, WEIGHT.big)
  const widths = parts.map((p) => Math.max(est(p, SUM.size, WEIGHT.big), SUM.size * 1.2))
  let cx = SUM.x
  return widths.map((w) => { const c = cx + w / 2; cx += w + gap + sign + gap; return c })
})()
const NAME_Y = SUM.y + SUM.size * 0.95
/** The seven departments' weights (severity_of), Sanitation's lit: the origin of the "2". */
const SEV = { x: 1296, y: 58, rowH: 34, w: 270 }

// ---- the list (bottom, full width) -------------------------------------------------------------------------------------------
const LIST = { x: 30, y: 404, w: 1540, rowH: 40, foldH: 5, head: 382 }
const COLS = { rank: 96, dept: 122, place: 350, slot: 690, bar: 940, barW: 440, value: 1400 }
const SCALE = 0.55
const moves: ClimbMove[] = B.climb.moves ?? []
const OURS = moves.find((m) => m.ours) ?? null
const byRank = (which: 'before' | 'after', r: number) => moves.find((m) => m.rank[which] === r)?.key
/** The slice as drawn: four or five real rows, the rows between folded, the five around 69th (or 70th). */
function slots(which: 'before' | 'after'): RankSlot[] {
  const top = which === 'before' ? [43, 44, 45, 46] : [43, 44, 45, 46, 47]
  const low = which === 'before' ? [66, 67, 68, 69, 70] : [67, 68, 69, 70]
  const foldN = low[0] - top[top.length - 1] - 1
  const k = (r: number) => byRank(which, r)
  return [...top.map(k), { fold: foldN, key: `fold-${which}` }, ...low.map(k)].filter((s): s is RankSlot => Boolean(s))
}
const FROM = slots('before'), TO = slots('after')
const ROWS: Record<string, ClimbMove> = Object.fromEntries(moves.map((m) => [m.key, m]))
/** A slot's y (top) as RankList places it. */
function yOf(order: RankSlot[], key: string): number | undefined {
  let y = LIST.y
  for (const s of order) {
    if (typeof s === 'string') { if (s === key) return y; y += LIST.rowH } else y += Math.min(12, s.fold) * LIST.foldH + LIST.foldH
  }
  return undefined
}
/** Ranks along the drawn list (the before order): our row's rank read off its place as it climbs. */
const RANK_AT: [number, number][] = (() => {
  const out: [number, number][] = []
  let y = LIST.y
  for (const s of FROM) {
    if (typeof s === 'string') { out.push([y, ROWS[s].rank.before]); y += LIST.rowH } else {
      const h = Math.min(12, s.fold) * LIST.foldH + LIST.foldH, r0 = out.length ? out[out.length - 1][1] + 1 : 0
      out.push([y + 2, r0], [y + h - 2, r0 + s.fold - 1]); y += h
    }
  }
  return out
})()
function rankAt(y: number): number {
  if (y <= RANK_AT[0][0]) return RANK_AT[0][1]
  for (let i = 1; i < RANK_AT.length; i++) {
    const [y0, r0] = RANK_AT[i - 1], [y1, r1] = RANK_AT[i]
    if (y <= y1) return Math.round(r0 + ((y - y0) / Math.max(1, y1 - y0)) * (r1 - r0))
  }
  return RANK_AT[RANK_AT.length - 1][1]
}

/** Our sum's factors land when the cue sheet says, through the kit's even schedule: a warp of t. */
const STEP = 1200
const LANDS = [CLIMB.end('carry'), CLIMB.at('sev'), CLIMB.at('open'), CLIMB.at('product')]
function warp(t: number): number {
  let i = -1
  for (let j = 0; j < LANDS.length; j++) if (t >= LANDS[j]) i = j
  if (i < 0) return t - LANDS[0]
  return i * STEP + Math.min(t - LANDS[i], STEP - 1)
}

export function Climb({ t, say }: { t: number; say: (k: string) => string }) {
  const kb = write(t, CLIMB.at('back'), CLIMB.cue('back').dur)
  const tx = BACK.x * kb, ty = BACK.y * kb, s = 1 - (1 - BACK.s) * kb
  const words = 1 - write(t, 0, 450)
  const kc = clamp01((t - CLIMB.at('climb')) / CLIMB.cue('climb').dur)
  const oursKey = OURS?.key ?? ''
  const yA = yOf(FROM, oursKey) ?? LIST.y, yB = yOf(TO, oursKey) ?? LIST.y
  const kOf = (key: string) => {
    if (key === oursKey) return kc
    const y0 = yOf(FROM, key)
    if (y0 === undefined || yA === yB) return kc
    const f = (yA - y0) / (yA - yB)
    return clamp01((ease(kc) - f + 0.1) / 0.2)
  }
  const list = write(t, CLIMB.at('list'), 500)
  const sevX = sumCentres[1], openX = sumCentres[2]
  const listHead = say4(say, 'list')
  const product = `${B.list_of.places} ${say4(say, 'list_places')} × ${B.list_of.departments} ${say4(say, 'list_departments')} × ${B.list_of.slots} ${say4(say, 'list_slots')} = ${ROWS_S} ${say4(say, 'list_rows')}`
  return (
    <g>
      {/* Press 4, stepping back: its words fade, its drawing stays, dim but whole. */}
      <g transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(4)})`}>
        {words > 0 && <g opacity={words}><OneTree t={ONE.len} say={say} /></g>}
        <g opacity={(1 - words) * (1 - 0.5 * kb)}><OneTree t={ONE.len} say={say} bare /></g>
      </g>
      {/* The answer stays bright and travels into the sum. */}
      {t < CLIMB.at('carry') && <Words x={ANSWER.x} y={ANSWER.y} text={B.cell.s.expected.after} size={PT.title} weight={WEIGHT.big} tone="bright" />}
      <Fly text={B.cell.s.expected.after} x0={ANSWER.x + est(B.cell.s.expected.after, PT.title, WEIGHT.big) / 2} y0={ANSWER.y} x1={sumCentres[0]} y1={SUM.y} t={t} at={CLIMB.at('carry')} dur={CLIMB.cue('carry').dur} size={PT.big} weight={WEIGHT.big} arc={60} />
      <Sum x={SUM.x} y={SUM.y} size={SUM.size} t={warp(t)} at={0} step={STEP}
        factors={[
          { value: SA.expected, name: say4(say, 's_expected'), tone: 'bright' },
          { value: SA.severity, name: say4(say, 's_severity') },
          { value: SA.factor, name: say4(say, 's_open') },
        ]}
        product={SA.priority} productName={say4(say, 's_priority')} />
      <Severity t={t} sevX={sevX} />
      {/* Open here: our one report, open at this place. */}
      <Slips x={openX - 14} y={236} before={B.cell.open.before} after={B.cell.open.after} t={t} at={CLIMB.at('open')} dur={500} size={36} number={false} />
      <Sum x={SUM.x} y={300} size={PT.head} t={t} at={CLIMB.at('before')} step={0} tone="quiet" o={0.75}
        factors={[{ value: SB.expected, name: '' }, { value: SB.severity, name: '' }, { value: SB.factor, name: '' }]} product={SB.priority} />
      {/* The chief's list. */}
      {list > 0 && (
        <g opacity={list}>
          <Words x={LIST.x} y={LIST.head} text={listHead} size={PT.head} weight={WEIGHT.head} tone="plain" />
          <Words x={LIST.x + est(listHead, PT.head, WEIGHT.head) + 36} y={LIST.head} text={product} size={PT.min} tone="quiet" />
        </g>
      )}
      {list > 0 && (
        <RankList x={LIST.x} y={LIST.y} w={LIST.w} rowH={LIST.rowH} foldH={LIST.foldH} rows={ROWS} from={FROM} to={TO} k={kOf} hold={oursKey} o={list}
          draw={(r, key, pos) => <Row r={r} t={t} y={pos.y} ours={key === oursKey} k={kOf(key)} />} />
      )}
    </g>
  )
}

function Severity({ t, sevX }: { t: number; sevX: number }) {
  const k = write(t, CLIMB.at('sev'), 500)
  if (k <= 0) return null
  const lit = B.severity_of.findIndex((d) => d.agent === B.cell.agent)
  const ly = SEV.y + lit * SEV.rowH - 10
  return (
    <g opacity={k}>
      <path d={`M${SEV.x - 10} ${ly} H${SEV.x - 30} V${NAME_Y + 30} H${sevX} V${NAME_Y + 10}`} fill="none" stroke={alpha(C.accent, 0.6)} strokeWidth={2} strokeLinejoin="round" />
      {B.severity_of.map((d, i) => {
        const on = i === lit, y = SEV.y + i * SEV.rowH
        return (
          <g key={d.agent}>
            {on && <rect x={SEV.x - 8} y={y - 26} width={SEV.w + 16} height={SEV.rowH} rx={8} fill={alpha(C.accent, 0.16)} />}
            <Words x={SEV.x} y={y} text={dept(d.agent)} size={PT.min} tone={on ? 'bright' : 'quiet'} pace={on ? undefined : 'off'} />
            <Words x={SEV.x + SEV.w} y={y} text={String(d.severity)} size={PT.min} weight={WEIGHT.head} tone={on ? 'bright' : 'quiet'} anchor="end" pace={on ? undefined : 'off'} />
          </g>
        )
      })}
    </g>
  )
}

/** One row of the list: rank, department, place, time slot, a bar as long as its priority, the priority. */
function Row({ r, t, y, ours, k }: { r: ClimbMove; t: number; y: number; ours: boolean; k: number }): ReactNode {
  const by = y + LIST.rowH / 2, ty = by + PT.min * 0.36
  const tone = ours ? 'bright' : 'plain'
  const pace = ours ? undefined : 'off'
  const grow = CLIMB.at('grow'), grown = t >= CLIMB.end('grow')
  const rank = ours ? (t < CLIMB.at('climb') ? r.rank.before : rankAt(y)) : (k > 0.5 ? r.rank.after : r.rank.before)
  const value = ours ? (grown ? r.s.after : r.s.before) : r.s.after
  return (
    <g>
      {ours && <rect x={LIST.x} y={y + 2} width={LIST.w} height={LIST.rowH - 4} rx={8} fill={alpha(C.accent, 0.16)} stroke={alpha(C.accent, 0.5)} strokeWidth={1.5} />}
      <Words x={LIST.x + COLS.rank} y={ty} text={String(rank)} size={PT.min} weight={WEIGHT.head} tone={ours ? 'bright' : 'quiet'} anchor="end" pace={pace} />
      <Words x={LIST.x + COLS.dept} y={ty} text={dept(r.agent)} size={PT.min} tone={tone} pace={pace} />
      <Words x={LIST.x + COLS.place} y={ty} text={r.place} size={PT.min} tone={tone} pace={pace} />
      <Words x={LIST.x + COLS.slot} y={ty} text={hoursOf(r.slot)} size={PT.min} tone={ours ? 'bright' : 'quiet'} pace={pace} />
      {ours && t >= grow
        ? <Bar x={LIST.x + COLS.bar} y={by} w={COLS.barW} h={16} value={r.priority.after} from={r.priority.before} max={SCALE} t={t} at={grow} dur={CLIMB.cue('grow').dur} track />
        : <Bar x={LIST.x + COLS.bar} y={by} w={COLS.barW} h={16} value={r.priority.before} max={SCALE} t={t} at={CLIMB.at('list')} dur={600} color={ours ? C.accent : alpha(C.fg, 0.5)} track />}
      <Words x={LIST.x + COLS.value} y={ty} text={value} size={PT.min} weight={WEIGHT.head} tone={tone} pace={pace} />
    </g>
  )
}
