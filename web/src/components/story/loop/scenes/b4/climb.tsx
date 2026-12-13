// B18 LIST: "The forecast moves the chief's list" (beat 4's second screen; docs/briefs/B18-final-polish.md; R94, R95).
// A full-width top band: on the left the equation, large, on one line (reports expected × severity × open here = priority),
// on the right the severity branch, every department with its own mark, most severe first. Below, the chief's list as round
// 4 had it (kept [F]): our row climbs from 69 to 45. Four blocks, one press each; times in climb.cues.ts. Every figure is a
// round5 / round4 string, every word a loop.json label. The lead's b4/index.tsx draws the sky: no backdrop here.
import type { ReactElement } from 'react'
import WORDS from '../../../../../../content/story/loop.json'
import { alpha } from '../../art'
import { AGENT_COLOR, AGENT_ICON, Icon } from '../../cast/system'
import { round4, round5, type ClimbMove } from '../../data'
import { C, clamp01, ease } from '../../engine/kit'
import type { Part } from '../../engine/parts'
import type { SceneArgs } from '../../engine/types'
import { say as sayBeat } from '../../figs'
import { Bar, Fly, RankList, Slip, type RankSlot } from '../../kit/info'
import { FONT_UI, PT, TONE, WEIGHT, Words, est, write } from '../../kit/plain'
import { hoursOf } from '../../words'
import { ANSWER_AT } from './cues'
import { BLOCKS, CUE, LEN, endOf } from './climb.cues'

const R = round5
const B = R.bins
/** A label, or '' while FIGS's new keys are not merged (say() throws in dev on a missing key). */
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

// ---- C114: a centre row reads "Brilliant Convention Centre", its part after it (quiet) ----------------------------------
const PN = W.place_names ?? {}
const CENTRE = PN.centre ?? R.rows.find((r) => r.centre)?.place ?? ''
function placeOf(place: string): { name: string; part?: string } {
  const m = /^BCC (.+)$/.exec(place)
  if (!m || !CENTRE) return { name: place }
  const slug = m[1].toLowerCase().replace(/\s+/g, '_')
  const part = PN[`part_${slug}`] ?? R.rows.find((r) => r.part && r.part.replace(/\s+/g, '_') === slug)?.part
  return part ? { name: CENTRE, part } : { name: place }
}

// ---- the equation (top band, left) -----------------------------------------------------------------------------------
const EQ = { x: 64, y: 178, size: 64, name: PT.body, gap: 22 }
const VALS = [B.after, B.severity, B.open_after, B.p_after]
function eqLayout(names: string[]) {
  const vw = VALS.map((v, i) => est(v, EQ.size, WEIGHT.big) + (i === 3 ? 24 : 0))
  const nw = names.map((n) => est(n, EQ.name, WEIGHT.body))
  const sw = est('×', EQ.size, WEIGHT.big)
  const centres = [EQ.x + Math.max(vw[0], nw[0]) / 2]
  for (let i = 1; i < VALS.length; i++) {
    const d = Math.max(vw[i - 1] / 2 + EQ.gap * 2 + sw + vw[i] / 2, nw[i - 1] / 2 + 28 + nw[i] / 2)
    centres.push(centres[i - 1] + d)
  }
  const signs = centres.slice(1).map((c, i) => (centres[i] + vw[i] / 2 + c - vw[i + 1] / 2) / 2)
  return { vw, centres, signs }
}
const NAME_Y = EQ.y + 52
const SLIP = { size: 40, y: NAME_Y + 22 + 40 }
const NOTE_Y = [306, 348]

// ---- the severity branch (top band, right) ---------------------------------------------------------------------------
const SV = { top: 14, rowH: 44, spine: 930, icon: 962, name: 992, weight: 1246, pip: 1268, pipGap: 22, tag: 1390 }
const sevY = (i: number) => SV.top + SV.rowH * i + SV.rowH / 2
const PIPS = Math.max(...SEV.map((s) => s.weight_n), 1)
const LIT = SEV.findIndex((s) => s.agent === 'sanitation')

// ---- the chief's list (below), round 4's rows -------------------------------------------------------------------------
const LIST = { x: 88, y: 456, w: 1482, rowH: 42, foldH: 4, head: 436 }
const COLS = { rank: 58, icon: 86, dept: 108, place: 322, slot: 944, bar: 1166, barW: 220, value: 1410 }
const MARGIN = { label: 50, line: 64 }
/** The bars' scale (every row on the slice is under it): a length only, never drawn. */
const SCALE = 0.55
const moves: ClimbMove[] = round4.bins.climb.moves ?? []
const OURS = moves.find((m) => m.ours) ?? null
const byRank = (which: 'before' | 'after', r: number) => moves.find((m) => m.rank[which] === r)?.key
const OURS_BEFORE = OURS?.rank.before ?? 0, OURS_AFTER = OURS?.rank.after ?? 0
/** The slice as round 4 drew it: rows from the climb's target down to the rank before it, the rows between folded, then
 *  the rows around the rank it leaves. Ranks are read from the moves, never typed. */
function slots(which: 'before' | 'after'): RankSlot[] {
  const ranks = moves.map((m) => m.rank[which]).sort((a, b) => a - b)
  const top = ranks.filter((r) => r <= OURS_AFTER + (which === 'before' ? 1 : 2))
  const low = ranks.filter((r) => r >= OURS_BEFORE - (which === 'before' ? 3 : 2))
  const k = (r: number) => byRank(which, r)
  const foldN = Math.max(0, low[0] - top[top.length - 1] - 1)
  return [...top.map(k), { fold: foldN, key: 'between' }, ...low.map(k)].filter((s): s is RankSlot => Boolean(s))
}
const FROM = slots('before'), TO = slots('after')
const ROWS: Record<string, ClimbMove> = Object.fromEntries(moves.map((m) => [m.key, m]))
const FIRST = typeof FROM[0] === 'string' ? ROWS[FROM[0]]?.rank.before ?? 1 : 1
function slotY(order: RankSlot[], key: string): number | undefined {
  let y = LIST.y
  for (const s of order) {
    if (typeof s === 'string') { if (s === key) return y; y += LIST.rowH } else y += (Math.min(12, Math.max(1, s.fold)) + 1) * LIST.foldH
  }
  return undefined
}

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

function Scene({ t, say }: SceneArgs): ReactElement {
  const names = [safe(() => say('s_expected')), safe(() => say('s_severity')), safe(() => say('s_open')), safe(() => say('s_priority'))]
  const L = eqLayout(names)
  const [c0, c1, c2, c3] = L.centres
  const frame = write(t, CUE.frame.at, CUE.frame.dur)
  const arrived = t >= endOf(CUE.arrive)
  const sevLanded = t >= endOf(CUE.sevFly)
  const openLanded = t >= endOf(CUE.openFly)
  const prod = write(t, CUE.product.at, CUE.product.dur)
  const officials = safe(() => sayBeat(5, 'aside'))
  const noteBefore = fillVars(safe(() => say('note_before')), NOTE)
  const noteRank = fillVars(safe(() => say('note_rank')), NOTE)
  const nk = write(t, CUE.note.at, CUE.note.dur)
  const rk = write(t, CUE.noteRank.at, CUE.noteRank.dur)
  const lit = write(t, CUE.light.at, CUE.light.dur)
  const branch = write(t, CUE.branch.at, CUE.branch.dur)
  const sevRow = LIT >= 0 ? SEV[LIT] : null
  return (
    <g>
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
      <g opacity={write(t, CUE.slip.at, CUE.slip.dur)} transform={`translate(0 ${(1 - write(t, CUE.slip.at, CUE.slip.dur)) * 14})`}>
        <Slip x={c2 - SLIP.size * 0.36} y={SLIP.y} size={SLIP.size} bright />
      </g>
      <Fly text={B.open_after} x0={c2} y0={SLIP.y - SLIP.size - 8} x1={c2} y1={EQ.y} t={t} at={CUE.openFly.at} dur={CUE.openFly.dur} size={PT.head} size1={EQ.size} weight={WEIGHT.big} arc={16} trail={false} tone="bright" />
      {/* the note: what the report changed (block 3), completed by the climb (block 4) */}
      {noteBefore && <Line x={EQ.x} y={NOTE_Y[0]} parts={[{ text: `(${noteBefore}`, o: nk, tone: 'plain' }, noteRank && rk >= 0.5 ? { text: ':', o: rk * 2 - 1 } : { text: ')', o: nk * (1 - Math.min(1, rk * 2)) }]} />}
      {noteBefore && noteRank && <Line x={EQ.x} y={NOTE_Y[1]} parts={[{ text: `${noteRank})`, o: rk, tone: 'bright', weight: WEIGHT.head }]} />}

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
        return (
          <g key={s.agent} opacity={k} transform={`translate(${(1 - k) * 10} 0)`}>
            {on && lit > 0 && <rect x={SV.spine + 14} y={y - SV.rowH / 2 + 3} width={SV.tag - SV.spine - 18} height={SV.rowH - 6} rx={8} fill={alpha(C.accent, 0.16 * lit)} stroke={alpha(C.accent, 0.55 * lit)} strokeWidth={2} />}
            <line x1={SV.spine} x2={SV.icon - 17} y1={y} y2={y} stroke={alpha(C.fg, 0.42)} strokeWidth={2.5} strokeLinecap="round" />
            <circle cx={SV.icon} cy={y} r={15} fill={alpha(col, 0.16)} stroke={col} strokeWidth={2} />
            {d ? <g transform={`translate(${SV.icon} ${y})`}><Icon d={d} size={20} color={col} w={1.6} /></g> : <circle cx={SV.icon} cy={y} r={6} fill={col} />}
            <Words x={SV.name} y={by} text={s.name} size={PT.min} tone={on && lit > 0.5 ? 'bright' : 'plain'} />
            <Words x={SV.weight} y={by} text={s.weight} size={PT.body} weight={WEIGHT.head} tone={on && lit > 0.5 ? 'bright' : 'plain'} anchor="end" />
            {Array.from({ length: PIPS }, (_, p) => (
              <circle key={p} cx={SV.pip + p * SV.pipGap} cy={y} r={6.5} fill={p < s.weight_n ? col : 'none'} stroke={p < s.weight_n ? 'none' : alpha(C.fg, 0.28)} strokeWidth={1.5} />
            ))}
            {s.officials_only && <Words x={SV.tag} y={by} text={officials} size={PT.min} tone="quiet" />}
          </g>
        )
      })}
      {sevRow && <Fly text={sevRow.weight} x0={SV.weight - est(sevRow.weight, PT.body, WEIGHT.head) / 2} y0={sevY(LIT) + PT.body * 0.36} x1={c1} y1={EQ.y} t={t} at={CUE.sevFly.at} dur={CUE.sevFly.dur} size={PT.body} size1={EQ.size} weight={WEIGHT.big} arc={60} />}

      {/* ---- the chief's list: our row climbs ---- */}
      <List t={t} say={say} />
    </g>
  )
}

function List({ t, say }: { t: number; say: (k: string) => string }) {
  const lk = write(t, CUE.list.at, CUE.list.dur)
  if (lk <= 0 || !OURS) return null
  const kc = clamp01((t - CUE.climb.at) / CUE.climb.dur)
  return (
    <g>
      <Words x={LIST.x} y={LIST.head} text={safe(() => say('list'))} size={PT.head} weight={WEIGHT.head} tone="plain" o={lk} />
      <RankList x={LIST.x} y={LIST.y} w={LIST.w} rowH={LIST.rowH} foldH={LIST.foldH} rows={ROWS} from={FROM} to={TO} k={kc} hold={OURS.key} first={FIRST} o={lk}
        draw={(r, key, pos) => <Row r={r} t={t} y={pos.y} x={pos.x} ours={key === OURS.key} rank={pos.rank ?? r.rank.before} />} />
      <Trail t={t} />
    </g>
  )
}

/** The climb's trail in the margin: from the rank our row left (a faint amber number) up to its new place. */
function Trail({ t }: { t: number }) {
  if (!OURS || t < CUE.climb.at) return null
  const y0 = (slotY(FROM, OURS.key) ?? LIST.y) + LIST.rowH / 2, y1 = (slotY(TO, OURS.key) ?? LIST.y) + LIST.rowH / 2
  const k = ease(clamp01((t - CUE.climb.at) / CUE.climb.dur))
  const yt = y0 + (y1 - y0) * k, x = MARGIN.line
  const lab = write(t, CUE.noteRank.at, CUE.noteRank.dur)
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

/** One row: rank, the department (its mark and name), the place (C114 for a centre row), the slot, a bar, the priority. */
function Row({ r, t, x, y, ours, rank }: { r: ClimbMove; t: number; x: number; y: number; ours: boolean; rank: number }) {
  const X = (c: number) => x + c
  const by = y + LIST.rowH / 2, ty = by + PT.min * 0.36, tb = by + PT.body * 0.36
  const tone = ours ? 'bright' : 'plain'
  const P = placeOf(r.place)
  const col = AGENT_COLOR[r.agent] ?? C.fg
  const climbing = ours && t >= CUE.climb.at
  const swap = ours ? write(t, endOf(CUE.climb) - 300, 300) : 0
  return (
    <g>
      {ours && <rect x={X(0)} y={y + 2} width={LIST.w} height={LIST.rowH - 4} rx={8} fill={alpha(C.accent, 0.14)} />}
      <Words x={X(COLS.rank)} y={tb} text={String(rank)} size={PT.body} weight={WEIGHT.head} tone={tone} anchor="end" />
      <circle cx={X(COLS.icon)} cy={by} r={12} fill={alpha(col, 0.16)} stroke={col} strokeWidth={1.5} />
      {AGENT_ICON[r.agent] && <g transform={`translate(${X(COLS.icon)} ${by})`}><Icon d={AGENT_ICON[r.agent]} size={15} color={col} w={1.6} /></g>}
      <Words x={X(COLS.dept)} y={ty} text={DEPT[r.agent] ?? r.agent} size={PT.min} tone={tone} />
      <Words x={X(COLS.place)} y={ty} text={P.name} size={PT.min} tone={tone} />
      {P.part && <Words x={X(COLS.place) + est(P.name, PT.min) + 14} y={ty} text={`· ${P.part}`} size={PT.min} tone={ours ? 'bright' : 'quiet'} />}
      <Words x={X(COLS.slot)} y={ty} text={hoursOf(r.slot)} size={PT.min} tone={tone} />
      {climbing
        ? <Bar x={X(COLS.bar)} y={by} w={COLS.barW} h={14} value={r.priority.after} from={r.priority.before} max={SCALE} t={t} at={CUE.climb.at} dur={CUE.climb.dur} track />
        : <Bar x={X(COLS.bar)} y={by} w={COLS.barW} h={14} value={r.priority.before} max={SCALE} t={t} at={CUE.list.at} dur={CUE.list.dur} color={ours ? C.accent : alpha(C.fg, 0.5)} track />}
      {ours && swap > 0 && swap < 1 && <Words x={X(COLS.value)} y={tb} text={r.s.before} size={PT.body} weight={WEIGHT.head} tone={tone} o={1 - swap} />}
      <Words x={X(COLS.value)} y={tb} text={ours ? (swap > 0 ? r.s.after : r.s.before) : r.s.after} size={PT.body} weight={WEIGHT.head} tone={tone} o={ours && swap > 0 ? swap : 1} />
    </g>
  )
}

export const part: Part = { id: BLOCKS[0].id, len: LEN, blocks: BLOCKS, Scene }
