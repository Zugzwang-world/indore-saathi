// B18 LIST: "The forecast moves the chief's list" (beat 4's second screen; docs/briefs/B18-final-polish.md; R94, R95).
// Two bands. The top band, full width: on the left the equation, large, on one line (reports expected × severity × open
// here = priority); on the right the severity branch, every department with its own mark, most severe first. The lower
// band: the chief's list as round 4 had it (kept [F]): our row climbs from 69 to 45. Four blocks, one press each; times in
// climb.cues.ts. Every figure is a round5 (or round4) string, every word a loop.json label. The lead's b4/index.tsx draws
// the sky: no backdrop here.
import type { ReactElement } from 'react'
import WORDS from '../../../../../../content/story/loop.json'
import { alpha } from '../../art'
import { AGENT_COLOR, AGENT_ICON, Icon } from '../../cast/system'
import { round4, round5 } from '../../data'
import type { AgentId } from '../../../../../../shared/types'
import { C, clamp01, ease } from '../../engine/kit'
import type { Part } from '../../engine/parts'
import type { SceneArgs } from '../../engine/types'
import { say as sayBeat } from '../../figs'
import { Bar, Fly, RankList, Slip, type RankSlot } from '../../kit/info'
import { FONT_UI, PT, TONE, WEIGHT, Words, est, write } from '../../kit/plain'
import { hoursOf } from '../../words'
import { ANSWER_AT } from './cues'
// The tree screen's part (the seam b4/index.tsx composes): its last frame is drawn here, fading, as 0.203 leaves it.
import { part as treePart } from './one'
import { BLOCKS, CUE, LEN, endOf } from './climb.cues'

const R = round5
const B = R.bins
/** A label, or '' while a key is not merged (say() throws in dev on a missing key). */
const safe = (f: () => string) => { try { return f() } catch { return '' } }
/** {name} in a label filled from round5's strings (never formatted here). */
const fillVars = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? '')
const NOTE: Record<string, string> = {
  priority_before: B.p_before, places_up: B.up, rank_before: B.rank_before, rank_after: B.rank_after,
  ...((R as unknown as { note?: Record<string, string> }).note ?? {}),
}
const W = WORDS as unknown as { severity_show?: string; place_names?: Record<string, string> }
const SHOW = (R as unknown as { severity_show?: string }).severity_show ?? W.severity_show ?? 'all'
const SEV = R.severity.filter((s) => SHOW !== 'public' || !s.officials_only)
const DEPT: Record<string, string> = Object.fromEntries(R.severity.map((s) => [s.agent, s.name]))
/** est() runs a little short on Nunito (measured: about 8%); columns are sized with this margin. */
const wide = (text: string, size: number, weight: number = WEIGHT.body) => est(text, size, weight) * 1.08

// ---- the list's rows: round5.climb (FIGS, C114 names), else round4's moves with the centre's name mapped -------------------
interface ListRow {
  key: string; agent: AgentId; dept: string; place: string; part?: string; slot: string; ours: boolean
  rank: { before: number; after: number }; s: { before: string; after: string }; p: { before: number; after: number }
}
const R5CLIMB = R.climb?.moves
const PN = W.place_names ?? {}
const CENTRE = PN.centre ?? R.rows.find((r) => r.centre)?.place ?? ''
/** Round 4's place words ("BCC Food Court") as C114 writes them, by loop.json's place_names. */
function placeOf(place: string): { name: string; part?: string } {
  const m = /^BCC (.+)$/.exec(place)
  if (!m || !CENTRE) return { name: place }
  const slug = m[1].toLowerCase().replace(/\s+/g, '_')
  const part = PN[`part_${slug}`] ?? R.rows.find((r) => r.part && r.part.replace(/\s+/g, '_') === slug)?.part
  return part ? { name: CENTRE, part } : { name: place }
}
const MOVES: ListRow[] = R5CLIMB?.length
  ? R5CLIMB.map((m) => ({ key: m.key, agent: m.agent, dept: m.dept, place: m.place, ...(m.part ? { part: m.part } : {}), slot: m.slot, ours: m.ours, rank: m.rank, s: m.priority, p: m.p }))
  : (round4.bins.climb.moves ?? []).map((m) => {
    const P = placeOf(m.place)
    return { key: m.key, agent: m.agent, dept: DEPT[m.agent] ?? m.agent, place: P.name, ...(P.part ? { part: P.part } : {}), slot: hoursOf(m.slot), ours: Boolean(m.ours), rank: m.rank, s: m.s, p: m.priority }
  })
const OURS = MOVES.find((m) => m.ours) ?? null
const OURS_BEFORE = OURS?.rank.before ?? 0, OURS_AFTER = OURS?.rank.after ?? 0
const byRank = (which: 'before' | 'after', r: number) => MOVES.find((m) => m.rank[which] === r)?.key
/** The fold between the two groups of rows: a quiet gap (no stripes), with a small vertical ellipsis drawn here. */
const FOLD_GAP = 40
/** The slice as round 4 drew it: from the climb's target to just below it, the rows between folded, then the rows around
 *  the rank it leaves. Ranks are read from the rows, never typed. */
function slots(which: 'before' | 'after'): RankSlot[] {
  const ranks = MOVES.map((m) => m.rank[which]).sort((a, b) => a - b)
  const top = ranks.filter((r) => r <= OURS_AFTER + (which === 'before' ? 1 : 2))
  const low = ranks.filter((r) => r >= OURS_BEFORE - (which === 'before' ? 3 : 2))
  const k = (r: number) => byRank(which, r)
  const foldN = Math.max(0, low[0] - top[top.length - 1] - 1)
  const fold: RankSlot = { fold: foldN, key: 'between', gap: FOLD_GAP }
  return [...top.map(k), fold, ...low.map(k)].filter((s): s is RankSlot => Boolean(s))
}
const FROM = slots('before'), TO = slots('after')
const ROWS: Record<string, ListRow> = Object.fromEntries(MOVES.map((m) => [m.key, m]))
const SHOWN = [...new Set([...FROM, ...TO].filter((s): s is string => typeof s === 'string'))].map((k) => ROWS[k]).filter(Boolean)
const FIRST = typeof FROM[0] === 'string' ? ROWS[FROM[0]]?.rank.before ?? 1 : 1
const topCount = (order: RankSlot[]) => order.findIndex((s) => typeof s !== 'string')

// ---- the vertical rhythm: two bands, equal outer margins, a clear gap between ---------------------------------------------
const M = 24
const SV_ROW = 40
const BAND = { top: M, bottom: M + SV_ROW * SEV.length }
const LIST = { x: 84, rowH: 40, w: 1600 - 84 - 30 }
const LIST_H = 9 * LIST.rowH + FOLD_GAP
const LIST_Y = 900 - M - LIST_H
const LIST_HEAD = LIST_Y - 18
const MARGIN = { line: 62 }

// ---- the list's columns: each as wide as its longest entry, one equal gap between --------------------------------------
const GAP = 30
const ICON_W = 34
function columns() {
  const rankW = Math.max(...SHOWN.flatMap((r) => [String(r.rank.before), String(r.rank.after)]).map((s) => wide(s, PT.body, WEIGHT.head)))
  const deptW = ICON_W + Math.max(...SHOWN.map((r) => wide(r.dept, PT.min)))
  const placeW = Math.max(...SHOWN.map((r) => wide(r.place, PT.min) + (r.part ? 12 + wide(`· ${r.part}`, PT.min) : 0)))
  const slotW = Math.max(...SHOWN.map((r) => wide(r.slot, PT.min)))
  const valueW = Math.max(...SHOWN.flatMap((r) => [r.s.before, r.s.after]).map((s) => wide(s, PT.body, WEIGHT.head)))
  const barW = LIST.w - (rankW + deptW + placeW + slotW + valueW + 5 * GAP)
  const rank = rankW, dept = rank + GAP, place = dept + deptW + GAP, slot = place + placeW + GAP, bar = slot + slotW + GAP
  return { rank, dept, place, slot, bar, barW, value: LIST.w }
}
const COLS = columns()
/** The bars' scale (every row on the slice is under it): a length only, never drawn. */
const SCALE = 0.55

/** A slot's top as RankList lays it (a gap is its own height). */
function slotY(order: RankSlot[], key: string): number | undefined {
  let y = LIST_Y
  for (const s of order) {
    if (typeof s === 'string') { if (s === key) return y; y += LIST.rowH } else y += s.gap ?? (Math.min(12, Math.max(1, s.fold)) + 1) * 4
  }
  return undefined
}
/** RankList's in-out (a fold slides with it). */
const inOut = (u: number) => { const k = clamp01(u); return k * k * k * (k * (k * 6 - 15) + 10) }

// ---- the equation (top band, left) -----------------------------------------------------------------------------------
const EQ = { x: 64, y: 150, size: 64, name: PT.body, gap: 22 }
const VALS = [B.after, B.severity, B.open_after, B.p_after]
function eqLayout(names: string[]) {
  const vw = VALS.map((v, i) => est(v, EQ.size, WEIGHT.big) + (i === 3 ? 24 : 0))
  const nw = names.map((n) => wide(n, EQ.name))
  const sw = est('×', EQ.size, WEIGHT.big)
  const centres = [EQ.x + Math.max(vw[0], nw[0]) / 2]
  for (let i = 1; i < VALS.length; i++) {
    const d = Math.max(vw[i - 1] / 2 + EQ.gap * 2 + sw + vw[i] / 2, nw[i - 1] / 2 + 28 + nw[i] / 2)
    centres.push(centres[i - 1] + d)
  }
  const signs = centres.slice(1).map((c, i) => (centres[i] + vw[i] / 2 + c - vw[i + 1] / 2) / 2)
  return { vw, centres, signs, right: centres[3] + Math.max(vw[3], nw[3]) / 2 }
}
const NAME_Y = EQ.y + 52
/** Our report's slip sits above the open-here place (its bottom-left y), so 1.2 drops into the place crossing no words. */
const SLIP = { size: 34, y: EQ.y - EQ.size * 0.84 - 8 }
/** The sum before the report (block 3), then the note of the climb (block 4), under the equation. */
const NOTE_Y = [NAME_Y + 70, NAME_Y + 112]

// ---- the severity branch (top band, right): spine, mark, name, weight, weight bars, the officials' tag -------------------
const PIP = { w: 10, h: 28, gap: 6 }
const PIPS = Math.max(...SEV.map((s) => s.weight_n), 1)
const SV = (() => {
  const spine = 920, icon = spine + 32, name = icon + 30
  const nameW = Math.max(...SEV.map((s) => wide(s.name, PT.min)))
  const weightW = Math.max(...SEV.map((s) => wide(s.weight, PT.body, WEIGHT.head)))
  const weight = name + nameW + 20 + weightW
  const pip = weight + 20
  const tag = pip + PIPS * (PIP.w + PIP.gap) + 14
  return { spine, icon, name, weight, pip, tag }
})()
const sevY = (i: number) => BAND.top + SV_ROW * i + SV_ROW / 2
const LIT = SEV.findIndex((s) => s.agent === 'sanitation')

/** Text in the UI face (a tspan-able <text>, for the note whose tail changes). */
function Line({ x, y, parts, size = PT.body }: { x: number; y: number; size?: number; parts: { text: string; o?: number; tone?: 'quiet' | 'plain' | 'bright'; weight?: number }[] }) {
  if (!parts.some((p) => p.text && (p.o ?? 1) > 0)) return null
  return (
    <text x={x} y={y} fontFamily={FONT_UI} fontSize={size} fontWeight={WEIGHT.body} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {parts.map((p, i) => <tspan key={i} fill={TONE[p.tone ?? 'plain']} fillOpacity={p.o ?? 1} fontWeight={p.weight ?? WEIGHT.body}>{p.text}</tspan>)}
    </text>
  )
}

/** An empty place in the equation: a dashed outline the size of the value that will land there. */
function Place({ cx, w, o, amber }: { cx: number; w: number; o: number; amber?: boolean }) {
  if (o <= 0) return null
  const h = EQ.size * 1.12, ww = Math.max(w, EQ.size * 0.9) + 20
  return <rect x={cx - ww / 2} y={EQ.y - EQ.size * 0.84} width={ww} height={h} rx={10} fill="none" stroke={amber ? alpha(C.accent, 0.5) : alpha(C.fg, 0.36)} strokeWidth={2.5} strokeDasharray="8 8" opacity={o} />
}

function Scene(a: SceneArgs): ReactElement {
  const { t, say } = a
  const names = [safe(() => say('s_expected')), safe(() => say('s_severity')), safe(() => say('s_open')), safe(() => say('s_priority'))]
  const L = eqLayout(names)
  const [c0, c1, c2, c3] = L.centres
  const frame = write(t, CUE.frame.at, CUE.frame.dur)
  const arrived = t >= endOf(CUE.arrive)
  const sevLanded = t >= endOf(CUE.sevFly)
  const openLanded = t >= endOf(CUE.openFly)
  const prod = write(t, CUE.product.at, CUE.product.dur)
  const officials = safe(() => sayBeat(5, 'aside'))
  // "before the report": note_before's own words without its figure (the sum after it carries the figures)
  const beforeHead = fillVars(safe(() => say('note_before')), {}).trim()
  const noteRank = fillVars(safe(() => say('note_rank')), NOTE)
  const nk = write(t, CUE.note.at, CUE.note.dur)
  const rk = write(t, CUE.noteRank.at, CUE.noteRank.dur)
  const lit = write(t, CUE.light.at, CUE.light.dur)
  const branch = write(t, CUE.branch.at, CUE.branch.dur)
  const sevRow = LIT >= 0 ? SEV[LIT] : null
  const treeK = 1 - inOut((t - CUE.treeOut.at) / CUE.treeOut.dur)
  const TreeScene = treePart.Scene
  return (
    <g>
      {/* the tree screen's last frame fades as 0.203 leaves its panel: the seam is one motion */}
      {treeK > 0 && <g opacity={treeK}><TreeScene {...a} uid={`${a.uid}-tree`} t={treePart.len} step={(treePart.blocks?.length ?? 1) - 1} /></g>}
      {/* ---- the equation: 0.203 travels in from the tree screen's panel; the other places wait as outlines ---- */}
      <Fly text={B.after} x0={ANSWER_AT.x} y0={ANSWER_AT.y} x1={c0} y1={EQ.y} t={t} at={CUE.arrive.at} dur={CUE.arrive.dur} size={ANSWER_AT.size} size1={EQ.size} weight={WEIGHT.big} arc={90} />
      {arrived && <Words x={c0} y={EQ.y} text={B.after} size={EQ.size} weight={WEIGHT.big} tone="bright" anchor="middle" />}
      <g opacity={frame}>
        {L.signs.map((sx, i) => <Words key={i} x={sx} y={EQ.y} text={i === 2 ? '=' : '×'} size={EQ.size} weight={WEIGHT.big} tone="quiet" anchor="middle" />)}
        {names.map((n, i) => <Words key={n + i} x={L.centres[i]} y={NAME_Y} text={n} size={EQ.name} tone="plain" anchor="middle" />)}
      </g>
      <Place cx={c1} w={L.vw[1]} o={frame * (1 - write(t, endOf(CUE.sevFly) - 200, 200))} />
      <Place cx={c2} w={L.vw[2]} o={frame * (1 - write(t, endOf(CUE.openFly) - 200, 200))} />
      <Place cx={c3} w={L.vw[3] - 24} o={frame * (1 - prod)} amber />
      {sevLanded && <Words x={c1} y={EQ.y} text={B.severity} size={EQ.size} weight={WEIGHT.big} tone="plain" anchor="middle" />}
      {openLanded && <Words x={c2} y={EQ.y} text={B.open_after} size={EQ.size} weight={WEIGHT.big} tone="bright" anchor="middle" />}
      {prod > 0 && (
        <g opacity={prod} transform={`translate(${c3} ${EQ.y}) scale(${0.92 + 0.08 * prod}) translate(${-c3} ${-EQ.y})`}>
          <rect x={c3 - L.vw[3] / 2 - 2} y={EQ.y - EQ.size * 0.84} width={L.vw[3] + 4} height={EQ.size * 1.12} rx={10} fill={alpha(C.accent, 0.12)} stroke={alpha(C.accent, 0.6)} strokeWidth={2.5} />
          <Words x={c3} y={EQ.y} text={B.p_after} size={EQ.size} weight={WEIGHT.big} tone="bright" anchor="middle" />
        </g>
      )}
      {/* our report's slip: the one open issue here, where 1.2 comes from */}
      <g opacity={write(t, CUE.slip.at, CUE.slip.dur)} transform={`translate(0 ${-(1 - write(t, CUE.slip.at, CUE.slip.dur)) * 12})`}>
        <Slip x={c2 - SLIP.size * 0.36} y={SLIP.y} size={SLIP.size} bright />
      </g>
      <Fly text={B.open_after} x0={c2} y0={SLIP.y + PT.head * 0.8} x1={c2} y1={EQ.y} t={t} at={CUE.openFly.at} dur={CUE.openFly.dur} size={PT.head} size1={EQ.size} weight={WEIGHT.big} arc={0} trail={false} tone="bright" />
      {/* the note: what the report changed (block 3), completed by the climb (block 4) */}
      {/* the same sum before the report (round5's own figures): the two parts the report changed lit, the 2 plain */}
      {beforeHead && <Line x={EQ.x} y={NOTE_Y[0]} parts={[{ text: `${beforeHead}:`, o: nk, tone: 'quiet' }]} />}
      {beforeHead && <Line x={EQ.x + est(`${beforeHead}:`, PT.body) + 16} y={NOTE_Y[0]} parts={[
        { text: B.before, o: nk, tone: 'bright', weight: WEIGHT.head }, { text: ' × ', o: nk, tone: 'quiet' }, { text: B.severity, o: nk, tone: 'plain', weight: WEIGHT.head },
        { text: ' × ', o: nk, tone: 'quiet' }, { text: B.open_before, o: nk, tone: 'bright', weight: WEIGHT.head }, { text: ' = ', o: nk, tone: 'quiet' }, { text: B.p_before, o: nk, tone: 'plain', weight: WEIGHT.head },
      ]} />}
      {noteRank && <Line x={EQ.x} y={NOTE_Y[1]} parts={[{ text: `(${noteRank})`, o: rk, tone: 'bright', weight: WEIGHT.head }]} />}

      {/* ---- the severity branch: from the severity place to every department, most severe first ---- */}
      {branch > 0 && (() => {
        const y0 = EQ.y - EQ.size * 0.84 - 6, yb = sevY(0), y8 = sevY(SEV.length - 1)
        const len1 = (y0 - yb) + (SV.spine - c1), len2 = y8 - yb
        const d1 = `M${c1} ${y0} V${yb} H${SV.spine}`
        const d2 = `M${SV.spine} ${yb} V${y8}`
        const k1 = clamp01(branch * 1.6), k2 = clamp01(branch * 1.6 - 0.6)
        return (
          <g fill="none" stroke={alpha(C.fg, 0.42)} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <path d={d1} strokeDasharray={`${len1} ${len1}`} strokeDashoffset={len1 * (1 - k1)} />
            {k2 > 0 && <path d={d2} strokeDasharray={`${len2} ${len2}`} strokeDashoffset={len2 * (1 - k2)} />}
          </g>
        )
      })()}
      {SEV.map((s, i) => {
        const k = write(t, CUE.rows.at + i * CUE.rowGap, CUE.rows.dur)
        if (k <= 0) return null
        const y = sevY(i), by = y + PT.min * 0.36, on = i === LIT
        const d = s.icon || AGENT_ICON[s.agent] || ''
        const col = s.color || AGENT_COLOR[s.agent] || C.fg
        const bright = on && lit > 0.5
        return (
          <g key={s.agent} opacity={k} transform={`translate(${(1 - k) * 10} 0)`} data-pace="row">
            {on && lit > 0 && <rect x={SV.spine + 14} y={y - SV_ROW / 2 + 3} width={SV.tag - SV.spine - 24} height={SV_ROW - 6} rx={8} fill={alpha(C.accent, 0.16 * lit)} stroke={alpha(C.accent, 0.55 * lit)} strokeWidth={2} />}
            <line x1={SV.spine} x2={SV.icon - 17} y1={y} y2={y} stroke={alpha(C.fg, 0.42)} strokeWidth={2.5} strokeLinecap="round" />
            <circle cx={SV.icon} cy={y} r={15} fill={alpha(col, 0.16)} stroke={col} strokeWidth={2} />
            {d ? <g transform={`translate(${SV.icon} ${y})`}><Icon d={d} size={20} color={col} w={1.6} /></g> : <circle cx={SV.icon} cy={y} r={6} fill={col} />}
            <Words x={SV.name} y={by} text={s.name} size={PT.min} tone={bright ? 'bright' : 'plain'} />
            <Words x={SV.weight} y={y + PT.body * 0.36} text={s.weight} size={PT.body} weight={WEIGHT.head} tone={bright ? 'bright' : 'plain'} anchor="end" />
            {Array.from({ length: PIPS }, (_, p) => {
              const on = p < s.weight_n
              return <rect key={p} x={SV.pip + p * (PIP.w + PIP.gap)} y={y - PIP.h / 2} width={PIP.w} height={PIP.h} rx={3} fill={on ? col : 'none'} stroke={on ? 'none' : alpha(C.fg, 0.3)} strokeWidth={1.5} />
            })}
            {s.officials_only && <Words x={SV.tag} y={by} text={officials} size={PT.min} tone="quiet" />}
          </g>
        )
      })}
      {sevRow && <AlongBranch text={sevRow.weight} t={t} c1={c1} />}

      {/* ---- the chief's list: our row climbs ---- */}
      <List t={t} say={say} />
    </g>
  )
}

/** Sanitation's weight travelling back along the branch: from the spine at its row, up the spine, along the top and down
 *  into the severity place, growing to the equation's size. The branch's own path, so it crosses no words. */
function AlongBranch({ text, t, c1 }: { text: string; t: number; c1: number }) {
  const { at, dur } = CUE.sevFly
  if (t < at || t >= at + dur || LIT < 0) return null
  const yb = sevY(0), yr = sevY(LIT), yEnd = EQ.y - EQ.size * 0.36
  const pts: [number, number][] = [[SV.spine, yr], [SV.spine, yb], [c1, yb], [c1, yEnd]]
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]))
  const total = seg.reduce((x, y) => x + y, 0)
  const k = inOut((t - at) / dur)
  let d = k * total, i = 0
  while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i += 1 }
  const f = seg[i] > 0 ? Math.min(1, d / seg[i]) : 1
  const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f
  const size = PT.body + (EQ.size - PT.body) * k
  const o = Math.min(1, (t - at) / CUE.sevCopy.dur)
  return <Words x={x} y={y + size * 0.36} text={text} size={size} weight={WEIGHT.big} tone="bright" anchor="middle" o={o} pace="off" />
}

function List({ t, say }: { t: number; say: (k: string) => string }) {
  // the list comes in over 400 ms, in-out, with a small rise (the kit's write() eases out hard: it popped)
  const lk = inOut((t - CUE.list.at) / CUE.list.dur)
  if (lk <= 0 || !OURS) return null
  const kc = clamp01((t - CUE.climb.at) / CUE.climb.dur)
  // the fold: a quiet gap with a small vertical ellipsis under the ranks; it slides one row as the rows between make way
  const fa = LIST_Y + topCount(FROM) * LIST.rowH, fb = LIST_Y + topCount(TO) * LIST.rowH
  const fy = fa + (fb - fa) * inOut(kc) + FOLD_GAP / 2
  const fx = LIST.x + COLS.rank - 12
  return (
    <g transform={`translate(0 ${((1 - lk) * 16).toFixed(1)})`}>
      <Words x={LIST.x} y={LIST_HEAD} text={safe(() => say('list'))} size={PT.head} weight={WEIGHT.head} tone="plain" o={lk} />
      <g opacity={lk}>{[-10, 0, 10].map((d) => <circle key={d} cx={fx} cy={fy + d} r={3} fill={alpha(C.fg, 0.45)} />)}</g>
      <RankList x={LIST.x} y={LIST_Y} w={LIST.w} rowH={LIST.rowH} rows={ROWS} from={FROM} to={TO} k={kc} hold={OURS.key} first={FIRST} o={lk}
        draw={(r, key, pos) => <Row r={r} t={t} y={pos.y} x={pos.x} ours={key === OURS.key} rank={pos.rank ?? r.rank.before} />} />
      <Trail t={t} />
    </g>
  )
}

/** The climb's trail in the margin: from the rank our row left (a faint amber number) up to its new place. */
function Trail({ t }: { t: number }) {
  if (!OURS || t < CUE.climb.at) return null
  const y0 = (slotY(FROM, OURS.key) ?? LIST_Y) + LIST.rowH / 2, y1 = (slotY(TO, OURS.key) ?? LIST_Y) + LIST.rowH / 2
  const k = ease(clamp01((t - CUE.climb.at) / CUE.climb.dur))
  const yt = y0 + (y1 - y0) * k, x = MARGIN.line
  return (
    <g>
      <g opacity={0.75}>
        <line x1={x} x2={x} y1={y0} y2={yt} stroke={C.accent} strokeWidth={3} strokeLinecap="round" />
        <line x1={x - 6} x2={x + 6} y1={y0} y2={y0} stroke={C.accent} strokeWidth={3} strokeLinecap="round" />
        {k > 0.2 && <path d={`M${x - 7} ${yt + 10} L${x} ${yt} L${x + 7} ${yt + 10}`} fill="none" stroke={C.accent} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
      </g>
    </g>
  )
}

/** One row: rank, the department (its mark and name), the place (C114 for a centre row), the slot, a bar, the priority. */
function Row({ r, t, x, y, ours, rank }: { r: ListRow; t: number; x: number; y: number; ours: boolean; rank: number }) {
  const X = (c: number) => x + c
  const by = y + LIST.rowH / 2, ty = by + PT.min * 0.36, tb = by + PT.body * 0.36
  const tone = ours ? 'bright' : 'plain'
  const col = AGENT_COLOR[r.agent] ?? C.fg
  const climbing = ours && t >= CUE.climb.at
  const swap = ours ? write(t, endOf(CUE.climb) - 300, 300) : 0
  return (
    <g data-pace="row">
      {ours && <rect x={X(-10)} y={y + 2} width={LIST.w + 20} height={LIST.rowH - 4} rx={8} fill={alpha(C.accent, 0.14)} />}
      <Words x={X(COLS.rank)} y={tb} text={String(rank)} size={PT.body} weight={WEIGHT.head} tone={tone} anchor="end" />
      <circle cx={X(COLS.dept + 12)} cy={by} r={12} fill={alpha(col, 0.16)} stroke={col} strokeWidth={1.5} />
      {AGENT_ICON[r.agent] && <g transform={`translate(${X(COLS.dept + 12)} ${by})`}><Icon d={AGENT_ICON[r.agent]} size={15} color={col} w={1.6} /></g>}
      <Words x={X(COLS.dept + ICON_W)} y={ty} text={r.dept} size={PT.min} tone={tone} />
      <Line x={X(COLS.place)} y={ty} size={PT.min} parts={[{ text: r.place, tone }, ...(r.part ? [{ text: ` · ${r.part}`, tone: ours ? 'bright' as const : 'quiet' as const }] : [])]} />
      <Words x={X(COLS.slot)} y={ty} text={r.slot} size={PT.min} tone={tone} />
      {climbing
        ? <Bar x={X(COLS.bar)} y={by} w={COLS.barW} h={14} value={r.p.after} from={r.p.before} max={SCALE} t={t} at={CUE.climb.at} dur={CUE.climb.dur} track />
        : <Bar x={X(COLS.bar)} y={by} w={COLS.barW} h={14} value={r.p.before} max={SCALE} t={t} at={CUE.list.at} dur={CUE.list.dur} color={ours ? C.accent : alpha(C.fg, 0.5)} track />}
      {ours && swap > 0 && swap < 1 && <Words x={X(COLS.value)} y={tb} text={r.s.before} size={PT.body} weight={WEIGHT.head} tone={tone} o={1 - swap} anchor="end" />}
      <Words x={X(COLS.value)} y={tb} text={ours ? (swap > 0 ? r.s.after : r.s.before) : r.s.after} size={PT.body} weight={WEIGHT.head} tone={tone} o={ours && swap > 0 ? swap : 1} anchor="end" />
    </g>
  )
}

export const part: Part = { id: BLOCKS[0].id, len: LEN, blocks: BLOCKS, Scene }
