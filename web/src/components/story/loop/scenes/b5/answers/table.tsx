// The table both of SORT's screens draw (B18 SORT; docs/briefs/B18-final-polish.md, R96, R97, C100, C112, C113, C114).
// "Two answers for every place tonight" builds it block by block (./index.tsx, times in ./cues.ts); "Crews go out before
// the complaints" (../cover/) draws it at this screen's end (sorted, red) and folds it: one component, so the crews screen
// opens on this screen's end frame by construction.
//
// A row is one place, one department, one time slot: the department's agent; the department with its ×severity chip and,
// beneath, the slot; the place (a centre row "Brilliant Convention Centre", its part beneath, smaller); the two answers,
// each a number with a bar on its column's one scale (violet: the model's); the priority, its sum as written and a cream
// bar. Every figure is round5's string (FIGS); every word is loop.json's (say) or round5's. No row is highlighted until the
// sort has landed; then the centre rows turn red (C112: Emergency's red, nothing else red on the screen).
import type { ReactElement, ReactNode } from 'react'
import { alpha } from '../../../art'
import { Agent } from '../../../cast'
import { round5, type R5Row } from '../../../data'
import { C, clamp01, ease } from '../../../engine/kit'
import { say } from '../../../figs'
import { Slip as KitSlip } from '../../../kit/info'
import { FONT_UI, PT, RULE, RULE_HEAD, TONE, WEIGHT, Words, est, write } from '../../../kit/plain'
import { ANS, E4, EM, FIX, HEAD1, HEAD2, HEAD3, MOVES, RED as RED_T, ROWS as ROWS_T, SORT, SORT_END, SUM } from './cues'

/** A word from loop.json beat 5; '' when missing (never throws on screen). */
export const w5 = (k: string): string => { try { return say(5, k) } catch { return '' } }

/** The one red (C112): Emergency's. */
export const RED = C.kind.emergency
export const ROWS: R5Row[] = round5.rows
export const N = ROWS.length
/** Each row's place after the sort (round5.sorted: row indexes in priority order). */
export const POS: number[] = ROWS.map((_, i) => { const p = round5.sorted.indexOf(i); return p >= 0 ? p : i })

/** The table (safe-area units, 1600 x 900 under the band). The head sits high (the band leaves room), so ten rows and
 *  Emergency's line fit with nothing under 30 units but the centre rows' part (28). */
export const GEOM = { x: 30, right: 1580, y: 104, rowH: 72, head: { y1: 46, y2: 84, size: 36, rule: 98 } }
export const rowTop = (i: number) => GEOM.y + i * GEOM.rowH
/** Each column's left edge (text), and the agent's centre. */
export const COL = { fig: 58, dept: 96, place: 346, reports: 800, fix: 966, prio: 1116 }
export const BARW = { reports: 130, fix: 120, prio: 330 }
/** Inside a row: line 1 and line 2 baselines, the numbers' baseline, the bars' centre. */
export const LINE = { one: 32, two: 63, num: 36, bar: 55, barH: 12 }
/** The part under a centre row's name (C114): at the floor (28 drew 17.8 px at 1280x720, under 18), so it steps back from
 *  the name by weight and colour instead of size: the body weight, the soft ink (the red rows: a softer red). */
export const PART_SIZE = PT.min
export const EM_Y = rowTop(N) + 46

const num = (s: string) => Number(s) || 0
/** One scale per column (a bar is a number on its column's scale). */
export const MAX = {
  reports: Math.max(...ROWS.map((r) => num(r.reports)), 0.001),
  fix: Math.max(...ROWS.map((r) => num(r.fix)), 0.001),
  prio: Math.max(...ROWS.map((r) => r.p), 0.001),
}
const INK = { model: C.model, sum: alpha(C.fg, 0.82), soft: alpha(C.fg, 0.9) }

/** The priority's sum as written: "a × b × c =" and the product. */
export const factorsOf = (r: R5Row) => `${r.sum.expected} × ${r.sum.severity} × ${r.sum.open} =`
/** The open-here factor above one: one report already open at this place (a slip). */
const openHere = (r: R5Row) => num(r.sum.open) > 1

/** Where the priority sits once the crews screen has folded the answers away. */
export const FOLDED = { prio: 758, barW: 90 }

/** Text at a size under PT.min (the part line only): Words clamps to PT.min. */
function Small({ x, y, text, size, fill, o = 1, weight = WEIGHT.body }: { x: number; y: number; text: string; size: number; fill: string; o?: number; weight?: number }) {
  if (o <= 0 || !text) return null
  return <text x={x} y={y} fontFamily={FONT_UI} fontSize={size} fontWeight={weight} fill={fill} opacity={o} style={{ fontVariantNumeric: 'tabular-nums' }}>{text}</text>
}

/** The doubt check's mark on our slip (C61, "Looks real"): a magnifier, the report looked at (not a tick: a tick means fixed). */
export function Looked({ x, y, s = 1, o = 1 }: { x: number; y: number; s?: number; o?: number }): ReactElement | null {
  if (o <= 0) return null
  const r = 6 * s, d = r * 0.7071
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r} fill={alpha(C.bg, 0.35)} stroke={C.fg} strokeWidth={2.4 * s} />
      <line x1={x + d} y1={y + d} x2={x + d + 6 * s} y2={y + d + 6 * s} stroke={C.fg} strokeWidth={3.2 * s} strokeLinecap="round" />
    </g>
  )
}

/** The state of the screen at `t` (ms from the answers screen's start), each piece's progress 0..1. */
export function stateAt(t: number) {
  return {
    rule: write(t, HEAD1.at, HEAD1.dur),
    head: [write(t, HEAD1.at, HEAD1.dur), write(t, HEAD2.at, HEAD2.dur), write(t, HEAD3.at, HEAD3.dur)] as const,
    row: (i: number) => write(t, ROWS_T.at + i * ROWS_T.step, ROWS_T.dur),
    rep: (i: number) => write(t, ROWS_T.at + i * ROWS_T.step + ANS.lag, ANS.dur),
    repBar: (i: number) => write(t, ROWS_T.at + i * ROWS_T.step + ANS.lag + 100, ANS.bar),
    fix: (i: number) => write(t, FIX.at + i * FIX.step, FIX.dur),
    fixBar: (i: number) => write(t, FIX.at + i * FIX.step + 100, FIX.bar),
    sum: (i: number) => write(t, SUM.at + i * SUM.step, SUM.dur),
    sumBar: (i: number) => write(t, SUM.at + i * SUM.step + SUM.barLag, SUM.bar),
    em: write(t, EM.at, EM.dur),
    /** Row i's place now, in rows from the top (fractional): its first place plus each move's share so far (its own
     *  flight, and a step down for each row that passed it). */
    slot: (i: number) => MOVES.reduce((x, m, j) => {
      const k = ease(clamp01((t - SORT.at - j * SORT.step) / SORT.dur))
      return x + (m.row === i ? (m.to - m.from) * k : m.between.includes(i) ? (m.to < m.from ? k : -k) : 0)
    }, i),
    /** Row i's own flight (0..1; 0 if it never flies). */
    fly: (i: number) => { const j = MOVES.findIndex((m) => m.row === i); return j < 0 ? 0 : ease(clamp01((t - SORT.at - j * SORT.step) / SORT.dur)) },
    /** The sort as a whole: 0 before the first flight, 1 once the last has landed. */
    sort: t <= SORT.at ? 0 : t >= SORT_END ? 1 : clamp01((t - SORT.at) / (SORT_END - SORT.at)),
    red: write(t, RED_T.at, RED_T.dur),
  }
}
export type TableState = ReturnType<typeof stateAt>
/** The answers screen's end: everything landed. */
export const END = stateAt(E4)

/** A text written in from the left by a widening clip (the type itself stays still). */
function Writes({ k, x, y, w, h, children }: { k: number; x: number; y: number; w: number; h: number; children: ReactNode }) {
  if (k <= 0) return null
  if (k >= 1) return <>{children}</>
  return (
    <svg x={x} y={y} width={Math.max(0.01, w * k)} height={h} overflow="hidden">
      <g transform={`translate(${-x} ${-y})`}>{children}</g>
    </svg>
  )
}

/** One row at top `y`. `fold` (0..1, the crews screen): the two answers and the sum's factors leave, the product and its bar
 *  slide to FOLDED. */
export function TableRow({ r, y, s, i, fold = 0, fade = fold, plate = 0, right = GEOM.right }: { r: R5Row; y: number; s: TableState; i: number; fold?: number; fade?: number; plate?: number; right?: number }): ReactElement | null {
  const kRow = s.row(i)
  if (kRow <= 0) return null
  const kr = s.red
  const nameFill = kr > 0 && r.centre ? mix(C.fg, RED, kr) : C.fg
  const partFill = kr > 0 && r.centre ? mix(INK.soft, RED, kr) : INK.soft
  const partX = COL.place
  const partW = r.part ? est(r.part, PART_SIZE) : 0
  const slipX = r.part ? partX + partW * 1.1 + 16 : partX
  const fx = COL.prio
  const factors = factorsOf(r)
  /** The sum is the screen's proof (the back-row read): plain cream, one size up from the floor. */
  const fw = est(factors, PT.body)
  const px0 = fx + fw * 1.04 + 16
  const px = px0 + (FOLDED.prio - px0) * fold
  const bx = fx + (FOLDED.prio - fx) * fold
  const bw = BARW.prio + (FOLDED.barW - BARW.prio) * fold
  const kAns = 1 - fade
  const kc = r.centre ? kr : 0
  return (
    <g>
      {plate > 0 && <rect x={GEOM.x - 8} y={y + 2} width={right - GEOM.x + 16} height={GEOM.rowH - 4} rx={8} fill={alpha(C.bg, 0.94 * plate)} />}
      {/* the red (C112): a band and an edge on the centre rows, once the sort has landed */}
      {kc > 0 && <rect x={GEOM.x - 8} y={y + 3} width={right - GEOM.x + 16} height={GEOM.rowH - 6} rx={8} fill={alpha(RED, 0.13 * kc)} />}
      {kc > 0 && <rect x={GEOM.x - 8} y={y + 3} width={6} height={GEOM.rowH - 6} rx={3} fill={alpha(RED, kc)} />}
      <g opacity={kRow}>
        <Agent x={COL.fig} y={y + GEOM.rowH - 6} s={0.34} id={r.agent} lit={0.55} gear o={0.95} />
        <Words x={COL.dept} y={y + LINE.one} text={r.dept} size={PT.min} weight={WEIGHT.head} tone="plain" pace="row" />
        <Words x={COL.dept} y={y + LINE.two} text={r.slot} size={PT.min} fill={INK.soft} pace="row" />
        <Words x={COL.place} y={y + LINE.one} text={r.place} size={PT.min} weight={WEIGHT.head} fill={nameFill} pace="row" />
        {r.part && <Small x={partX} y={y + LINE.two} text={r.part} size={PART_SIZE} fill={partFill} weight={WEIGHT.body} />}
        {/* open here: one slip for the report already open at this place; ours, the citizen's, with the doubt check */}
        {openHere(r) && <KitSlip x={slipX} y={y + LINE.two + 4} size={28} bright={false} />}
        {openHere(r) && r.ours && kr > 0 && <KitSlip x={slipX} y={y + LINE.two + 4} size={28} bright o={kr} />}
        {r.ours && (
          <g>
            <Looked x={slipX + 10} y={y + LINE.two - 10} s={0.8} />
            <Words x={slipX + 34} y={y + LINE.two} text={w5('badge')} size={PT.min} fill={alpha(C.fg, 0.78)} pace="row" />
          </g>
        )}
      </g>
      {kAns > 0 && (
        <g opacity={kAns}>
          <Words x={COL.reports} y={y + LINE.num} text={r.reports} size={PT.head} weight={WEIGHT.head} tone="plain" o={s.rep(i)} pace="row" />
          <BarR x={COL.reports} y={y + LINE.bar} w={BARW.reports} v={num(r.reports)} max={MAX.reports} k={s.repBar(i)} color={INK.model} />
          <Words x={COL.fix} y={y + LINE.num} text={`${r.fix} h`} size={PT.head} weight={WEIGHT.head} tone="plain" o={s.fix(i)} pace="row" />
          <BarR x={COL.fix} y={y + LINE.bar} w={BARW.fix} v={num(r.fix)} max={MAX.fix} k={s.fixBar(i)} color={INK.model} />
          <Writes k={s.sum(i)} x={fx - 4} y={y} w={px0 - fx + est(r.priority, PT.head, WEIGHT.big) + 12} h={GEOM.rowH}>
            <Words x={fx} y={y + LINE.num} text={factors} size={PT.body} fill={TONE.plain} pace="row" />
          </Writes>
        </g>
      )}
      <Writes k={s.sum(i)} x={fx - 4} y={y} w={px0 - fx + est(r.priority, PT.head, WEIGHT.big) + 12} h={GEOM.rowH}>
        <Words x={px} y={y + LINE.num} text={r.priority} size={PT.head} weight={WEIGHT.big} tone="plain" pace="row" />
      </Writes>
      <BarR x={bx} y={y + LINE.bar} w={bw} v={r.p} max={MAX.prio} k={s.sumBar(i)} color={INK.sum} />
    </g>
  )
}

function BarR({ x, y, w, v, max, k, color }: { x: number; y: number; w: number; v: number; max: number; k: number; color: string }) {
  if (k <= 0) return null
  const bw = Math.max(0, w * clamp01(v / max) * k)
  return bw > 0 ? <rect x={x} y={y - LINE.barH / 2} width={Math.max(bw, 4)} height={LINE.barH} rx={Math.min(4, LINE.barH / 2)} fill={color} /> : null
}

/** A colour between two (sRGB, enough for a fill). */
function mix(a: string, b: string, k: number): string {
  const p = (c: string) => { const m = c.match(/^#([0-9a-f]{6})$/i); if (!m) return null; const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }
  const A = p(a), B = p(b)
  if (!A || !B) return k < 0.5 ? a : b
  const c = A.map((v, j) => Math.round(v + (B[j] - v) * clamp01(k)))
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`
}

/** The head: the two questions over their columns, "Priority" and its formula; the rule under them. `fold` (crews): the
 *  questions leave, "Priority" and its formula slide to the folded column. */
export function TableHead({ s, fold = 0, fade = fold, right = GEOM.right }: { s: TableState; fold?: number; fade?: number; right?: number }): ReactElement | null {
  const H = GEOM.head
  const q = [w5('q_reports'), w5('q_fix')]
  const lines = (text: string) => { const sp = text.indexOf(' '); return sp > 0 ? [text.slice(0, sp), text.slice(sp + 1)] : [text] }
  const px = COL.prio + (FOLDED.prio - COL.prio) * fold
  return (
    <g>
      {[COL.reports, COL.fix].map((x, j) => (
        <g key={j} opacity={s.head[j] * (1 - fade)}>
          {lines(q[j]).map((l, k) => <Words key={k} x={x} y={k === 0 ? H.y1 : H.y2} text={l} size={H.size} weight={WEIGHT.big} tone="plain" pace="off" />)}
        </g>
      ))}
      <g opacity={s.head[2]}>
        <Words x={px} y={H.y1} text={w5('priority')} size={H.size} weight={WEIGHT.big} tone="plain" pace="off" />
        <g opacity={1 - fade}><Formula x={px} y={H.y2} /></g>
      </g>
      <line x1={GEOM.x} x2={GEOM.x + (right - GEOM.x) * s.rule} y1={H.rule} y2={H.rule} stroke={RULE_HEAD} strokeWidth={2} />
    </g>
  )
}

/** The priority's formula, with a small slip after "open here" (the rows' open slips). */
function Formula({ x, y }: { x: number; y: number }): ReactElement {
  const text = w5('header')
  const parts = text.split(' × ')
  if (parts.length !== 3) return <Words x={x} y={y} text={text} size={PT.min} fill={INK.soft} pace="off" />
  const a = `${parts[0]} ×`, b = `× ${parts[2]}`
  const sx = x + est(a, PT.min) + 9
  const bx = sx + est(parts[1], PT.min) + 5
  return (
    <g>
      <Words x={x} y={y} text={a} size={PT.min} fill={INK.soft} pace="off" />
      <Words x={sx} y={y} text={parts[1]} size={PT.min} fill={INK.soft} pace="off" />
      <Words x={bx} y={y} text={b} size={PT.min} fill={INK.soft} pace="off" />
      <KitSlip x={bx + est(b, PT.min) + 12} y={y + 4} size={26} bright={false} />
    </g>
  )
}

/** The rules between rows (fixed; the rows slide over them in the sort). */
export function Rules({ s, right = GEOM.right, n = N }: { s: TableState; right?: number; n?: number }): ReactElement {
  return <g>{Array.from({ length: n }, (_, i) => <line key={i} x1={GEOM.x} x2={GEOM.x + (right - GEOM.x) * s.row(i)} y1={rowTop(i + 1)} y2={rowTop(i + 1)} stroke={RULE} strokeWidth={1.5} />)}</g>
}

/** Emergency stands aside, dim: ranked for officials only (C68). */
export function Aside({ o = 1, y = EM_Y }: { o?: number; y?: number }): ReactElement | null {
  if (o <= 0) return null
  const name = w5('dept_emergency')
  return (
    <g opacity={o}>
      <Agent x={COL.fig} y={y + 14} s={0.3} id="emergency" lit={0} gear o={0.45} />
      <Words x={COL.dept} y={y} text={name} size={PT.min} weight={WEIGHT.head} fill={alpha(C.fg, 0.78)} pace="off" />
      <Words x={COL.dept + est(name, PT.min, WEIGHT.head) + 20} y={y} text={w5('aside')} size={PT.min} fill={alpha(C.fg, 0.78)} pace="off" />
    </g>
  )
}

/** Row i's top at sort progress k (round5.rows' order at 0, round5.sorted's at 1). */
export const rowYAt = (i: number, k: number) => rowTop(i) + (rowTop(POS[i]) - rowTop(i)) * k

/** The whole table at state `s`: head, rules, rows (moving rows on plates, drawn last), Emergency. `fold` and `dy` belong to
 *  the crews screen (dy: extra offset for the row at sorted position p). `extra` draws beside each row (the crews). */
export function Table({ s, fold = 0, fade = fold, right = GEOM.right, dy, extra, emO = 1 }: { s: TableState; fold?: number; fade?: number; right?: number; dy?: (p: number) => number; extra?: (r: R5Row, i: number, y: number) => ReactNode; emO?: number }): ReactElement {
  // the rows in flight draw over the rows at rest; of those in flight, the later ones over the earlier
  const flying = (i: number) => { const k = s.fly(i); return k > 0 && k < 1 }
  const order = ROWS.map((r, i) => ({ r, i, d: Math.abs(POS[i] - i) })).sort((a, b) => (flying(a.i) ? 1 : 0) - (flying(b.i) ? 1 : 0) || a.d - b.d)
  return (
    <g>
      <TableHead s={s} fold={fold} fade={fade} right={right} />
      <Rules s={s} right={right} />
      {order.map(({ r, i }) => {
        const k = s.fly(i)
        const lift = flying(i) ? Math.sin(k * Math.PI) : 0
        const y = GEOM.y + s.slot(i) * GEOM.rowH + (dy ? dy(POS[i]) : 0)
        return (
          <g key={r.key} transform={lift > 0 ? `translate(${(24 * lift).toFixed(1)} 0)` : undefined}>
            <TableRow r={r} y={y} s={s} i={i} fold={fold} fade={fade} right={right} plate={clamp01(4 * lift)} />
            {extra?.(r, i, y)}
          </g>
        )
      })}
      <Aside o={s.em * emO} />
      <RedKey o={s.red} />
    </g>
  )
}

/** The key to the red (the round 1 reads: "Why are some rows red?"): a swatch of the rows' red and loop.json's `red_key`
 *  ("Red: Brilliant Convention Centre"); until FIGS's word lands, the centre rows' own place name. It lands with the red
 *  and stays on the crews screen, in the head's free corner over the department and place columns. */
const CENTRE_NAME = ROWS.find((r) => r.centre)?.place ?? ''
export function RedKey({ o = 1 }: { o?: number }): ReactElement | null {
  if (o <= 0) return null
  const text = w5('red_key') || CENTRE_NAME
  if (!text) return null
  const y = GEOM.head.y2
  return (
    <g opacity={o}>
      {/* the swatch is a piece of a red row: its band and its edge */}
      <rect x={COL.dept - 12} y={y - 27} width={46} height={34} rx={6} fill={alpha(RED, 0.2)} />
      <rect x={COL.dept - 12} y={y - 27} width={6} height={34} rx={3} fill={RED} />
      <Words x={COL.dept + 48} y={y} text={text} size={PT.min} weight={WEIGHT.head} fill={RED} pace="off" />
    </g>
  )
}
