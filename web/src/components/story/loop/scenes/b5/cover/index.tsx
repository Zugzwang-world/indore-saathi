// Press 7, "The crews" (B16 CREWS; beat 5 step 2, `crews`; docs/briefs/B16-loop-round-4.md, "Press 7"). A stranger must be
// able to say: "The places are sorted by priority, most severe first. Crews go to the top of the list before anyone
// complains, and to the place a citizen reported."
//   1. It opens on press 6's end frame, exactly (ANSWER's part at its length), and changes from it: the two answer
//      columns, the factors, the aside and "Called up tonight" leave; the priority (its name, its sum in words, each row's
//      product and bar) slides left beside the places; the called rows keep their mark; our slip goes back from
//      Sanitation's hand to our row. The rows stay where press 6 had them (ANSWER's Row, GEOM, rowTop).
//   2. Beside them, the city of lights (round 3's 5.1 ground): each row's place lit as bright as its priority.
//   3. The rows fly into priority order, largest first, each keeping its bar (RankList). A row's place is its rank.
//   4. The chief sends the crews one at a time, in round4.bins.crews' order (C69): each travels from him to its place on
//      the map; its row gets a tick, the task, the time and the crew's tag "fix in about N h" (the second answer, never
//      part of the rank: C67), and a thin line to its place. "Placed ahead" under the crews placed ahead; then our row,
//      its tick on the citizen's slip: "A citizen reported".
//   5. The rows without a crew stay lit, without a tick. "Crews simulated" stays small at the foot.
// Every time is the cue sheet's (./cues.ts); every number is round4's string; every word is loop.json's (say).
import { memo, type ReactElement } from 'react'
import type { AgentId } from '../../../../../../../shared/types'
import type { Part } from '../../../engine/parts'
import type { SceneArgs } from '../../../engine/types'
import { C, clamp01 } from '../../../engine/kit'
import { CHIEF, LAMP, STAGE, GroundPool, alpha } from '../../../art'
import { Chief, Electrician, Patrol, SanitationCrew, TrafficPolice, Volunteer, chiefPlace, type PersonProps } from '../../../cast'
import { Glow, phase } from '../../../kit'
import { CITY_ANCHORS } from '../../../sets'
import { figs } from '../../../figs'
import { round4, type AnswerRow, type CrewRow } from '../../../data'
import { Bar, RankList, Slip as KitSlip, Tick, type RankSlot } from '../../../kit/info'
import { PT, RULE_HEAD, TONE, WEIGHT, Words, est } from '../../../kit/plain'
import { BccOnMap, CityNight } from './city'
import { PriorityHead } from './formula'
import { Aside, CalledLabel, GEOM, Head, INK, LINE, Looked, ORDER, Row, SCALE, SLIP_H as OPEN_SLIP_H, X_PRIO, handAt, pieceAt, rowTexts, rowTop } from '../answers/table'
import { AHEAD, COMPACT, CREW_T, CUES, FIGURE_AT, KEYS, LAND, LEN, MAP_IN, OPEN, SLIP, SORT, TRAVEL, tagOf } from './cues'

// ---- the data ----------------------------------------------------------------------------------------------------------------

const ROWS = round4.bins.answers
const BY_KEY: Record<string, AnswerRow> = Object.fromEntries(ROWS.map((r) => [r.key, r]))
const MAX_P = SCALE.priority
/** Press 6's order (the cast's department order), and the priority order, largest first (numeric: two rows show 4.7). */
const FROM = ORDER(ROWS)
const SORTED = [...ROWS].sort((a, b) => b.priority - a.priority || a.rank - b.rank).map((r) => r.key)
const TO: RankSlot[] = SORTED
const CREWS = round4.bins.crews
type CrewSlot = CrewRow & { slot?: string }
/** A crew's row: the answer row with its department and place (the citizen's crew: our row). */
const rowOf = (c: CrewSlot): AnswerRow | undefined =>
  ROWS.find((r) => (c.yours ? r.ours : !r.ours && r.agent === c.agent && (r.place_id === c.place_id || r.place === c.place) && (!c.slot || c.slot === r.slot)))
const CREW_OF: Record<string, number> = {}
CREWS.forEach((c, i) => { const r = rowOf(c); if (r) CREW_OF[r.key] = i })
const OURS = ROWS.find((r) => r.ours)
/** Press 6: Sanitation's called row lifts our slip (its agent's arm raised). */
const LIFTER = ROWS.find((r) => !r.ours && r.agent === OURS?.agent && r.called) ?? ROWS.find((r) => !r.ours && r.agent === OURS?.agent)

/** Gaps that open with the sort: under the crews placed ahead ("Placed ahead"), and under ours ("A citizen reported"). */
const GAP = 36
const lastAhead = SORTED.reduce((m, k, i) => (CREW_OF[k] !== undefined && !CREWS[CREW_OF[k]].yours ? i : m), -1)
const oursAt = SORTED.findIndex((k) => BY_KEY[k].ours)
const gapsBefore = (i: number) => (i > lastAhead && lastAhead >= 0 ? 1 : 0) + (i > oursAt && oursAt >= 0 && oursAt < SORTED.length - 1 ? 1 : 0)
/** Row i's top on the sorted list, gaps included. */
const sortedTop = (i: number) => rowTop(i) + gapsBefore(i) * GAP

// ---- the layout (safe-area units, 1600 x 900 under the band) ------------------------------------------------------------------

/** The list keeps press 6's left edge, rows and place column; the priority moves to where the first answer was; the crews'
 *  column follows; the list ends at RIGHT. */
const PRIO = { x: GEOM.x + GEOM.cols.expected + 30, barW: 150 }
const CREW_X = { mark: 815, text: 847 }
const RIGHT = 1180
/** The map: the eight places fitted into this box on the right; the chief stands under it. */
const MAP = { x0: 1240, x1: 1585, y0: 175, y1: 540, clip: 1195 }
const CHIEF_AT = { x: 1400, y: 850, s: 0.46 }
/** Press 6's head (ANSWER's Head): where "Priority" and its sum in words stand, and where they go. */
const H = GEOM.head

const placeId = (r: { place_id: string; place: string }) =>
  CITY_ANCHORS[r.place_id] ? r.place_id : (figs.places.find((p) => p.name === r.place)?.id ?? 'bcc')
const WORLD = ROWS.map((r) => CITY_ANCHORS[placeId(r)])
const FIT = (() => {
  const xs = WORLD.map((p) => p.x), ys = WORLD.map((p) => p.y)
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys)
  const s = Math.min((MAP.x1 - MAP.x0) / Math.max(1, bx1 - bx0), (MAP.y1 - MAP.y0) / Math.max(1, by1 - by0))
  return { s, tx: (MAP.x0 + MAP.x1) / 2 - s * (bx0 + bx1) / 2, ty: (MAP.y0 + MAP.y1) / 2 - s * (by0 + by1) / 2 }
})()
const onMap = (id: string) => { const p = CITY_ANCHORS[id] ?? CITY_ANCHORS.bcc; return { x: FIT.tx + FIT.s * p.x, y: FIT.ty + FIT.s * p.y } }

/** Where each crew stands at its place (two crews at one spot stand apart). */
const CREW_S = 0.26
const STAND = CREWS.map((c, i) => {
  const p = onMap(placeId(c))
  const close = (d: CrewRow) => { const q = onMap(placeId(d)); return Math.hypot(q.x - p.x, q.y - p.y) < 60 }
  const before = CREWS.slice(0, i).filter(close).length
  const after = CREWS.slice(i + 1).some(close)
  return { x: p.x + (before ? 26 + 22 * before : after ? -24 : 0), y: p.y + 6 }
})
const PIECE: Partial<Record<AgentId, (p: PersonProps) => ReactElement | null>> = {
  traffic: TrafficPolice, event_ops: Volunteer, sanitation: SanitationCrew, women_safety: Patrol, streetlights: Electrician,
}
const LIT = { k: 0.8, side: 1, color: CHIEF, rim: 0.9 }

/** Our slip: in Sanitation's raised hand on press 6's end frame (ANSWER's own lift), back to our row's crew mark on press 7. */
const SLIP_FROM = (() => {
  const i = LIFTER ? FROM.indexOf(LIFTER.key) : 0
  const h = handAt(i, 1, LIFTER?.called ? 1 : 0)
  return { x: h.x + 6, y: h.y - 20, h: OPEN_SLIP_H + 8 }
})()
const SLIP_H = 44
/** ANSWER's Row with its own words not yet written (`land.row` never comes): the band, the called edge and the agent only;
 *  and with only the two answers written (they fold away). */
const NO_TEXT = { row: Number.POSITIVE_INFINITY }
const ANSWERS_ONLY = { row: Number.POSITIVE_INFINITY, expected: Number.NEGATIVE_INFINITY, fix: Number.NEGATIVE_INFINITY }
/** Our slip's place in our row: the crew column's mark, the row's middle (its centre; dy from the row's top). */
const SLIP_TO = { x: CREW_X.mark - 45, dy: GEOM.rowH / 2 }
/** Where a crew's tag ends on line 2 (its line to the map starts there). */
const tagX = (c: CrewRow) => CREW_X.text + est(c.from, PT.min) + 22
const tagEnd = (c: CrewRow) => tagX(c) + est(tagOf(c), PT.min, WEIGHT.head) + 12

// ---- the pieces ------------------------------------------------------------------------------------------------------------

/** One row: press 6's row (ANSWER's Row: the agent, the place, the department and slot, the called mark) clipped to the list
 *  as it narrows; its two answers and factors leave; its priority (product and bar) slides from press 6's column to PRIO;
 *  then, once its crew has landed, the tick, the task and time, and the crew's tag. Memoized (gate Q7): the caller passes the
 *  row's own clock (rowClock), which holds still between the row's moving windows, so a still row is not drawn again. */
const ListRow = memo(ListRowNow)
/** The windows in which a row's drawing moves with t (besides the fold and the sort, which move kc and y): our slip's travel
 *  (our row, and the row whose agent held it) and its crew's landing. */
const WINDOWS: Record<string, [number, number][]> = Object.fromEntries(ROWS.map((r) => {
  const w: [number, number][] = []
  if (r.ours || r.key === LIFTER?.key) w.push([SLIP.at, SLIP.at + SLIP.dur])
  const ci = CREW_OF[r.key]
  if (ci !== undefined) w.push([CREW_T[ci].land, CREW_T[ci].land + LAND])
  return [r.key, w.sort((a, b) => a[0] - b[0])]
}))
/** A row's clock: t inside one of its windows; between them, the end of the last window passed (or -1 before the first),
 *  where every phase() of the row reads the same as at t. */
function rowClock(key: string, t: number): number {
  let held = -1
  for (const [a, b] of WINDOWS[key] ?? []) {
    if (t >= a && t <= b) return t
    if (t > b) held = b
  }
  return held
}
function ListRowNow({ row, y, t, kc, clip }: { row: AnswerRow; y: number; t: number; kc: number; clip: string }) {
  const ci = CREW_OF[row.key]
  const crew = ci !== undefined ? CREWS[ci] : undefined
  const T = ci !== undefined ? CREW_T[ci] : undefined
  const landed = T ? phase(t, T.land, LAND, 'out') : 0
  const called = row.called ? 1 : 0
  // press 6 dims the rows it did not call up; press 7 lights them all again as the table makes room
  const dim = !row.called && !row.ours ? 1 - kc : 0
  // press 6's dim, as ANSWER's Row draws it: words to 0.94, shapes to 0.45
  const textO = 1 - 0.06 * dim
  const shapeO = 1 - 0.55 * dim
  const X = rowTexts(row)
  const P = pieceAt(row, GEOM.x, y)
  const fx = GEOM.x + GEOM.cols.priority + 10
  const px0 = fx + est(X.factors, PT.min) + PT.min * 0.45
  const tone = row.ours ? 'bright' : 'plain'
  const raise = row.key === LIFTER?.key ? 1 - phase(t, SLIP.at, SLIP.dur, 'inOut') : 0
  const kSlip = phase(t, SLIP.at, SLIP.dur, 'inOut')
  const slipTick = T ? phase(t, T.land, LAND, 'out') : 0
  // line 2 (department, slot) in ANSWER's values (INK.soft; ours the citizen's amber)
  const soft = row.ours ? alpha(C.accent, textO) : alpha(C.fg, (0.94 + 0.06 * kc) * textO)
  const sw = OPEN_SLIP_H * 0.72
  // the back row (rounds 3 and 4): line 2 (department, chip outline, window) to full cream and the severity chip from 30 to
  // 34 (growing downward, clear of line 1), as the table makes room; at the opening all are press 6's (pieceAt, INK.soft)
  const chipS = PT.min + (34 - PT.min) * kc
  const chipK = chipS / PT.min
  const chipW = est(X.sev, chipS, WEIGHT.head) + 16 + 4 * kc
  // a crewed row's hours (press 6's second answer) rise from their folding cell into the tag's place and wait there, faint,
  // until the crew lands and the tag ("2.1 h to fix") lands round them
  const h0 = { x: GEOM.x + GEOM.cols.fix + 10, y: y + LINE.num }
  const h1 = crew ? { x: tagX(crew), y: y + LINE.two } : h0
  const hoursFill = row.ours ? INK.ours : C.fg
  return (
    <g>
      <g clipPath={`url(#${clip})`}>
        <Row row={row} x={GEOM.x} y={y} show={{}} forward={called} dim={dim} raise={raise} slip={0} t={0} land={NO_TEXT} />
      </g>
      {/* The row's own pieces as press 6 draws them (ANSWER's pieceAt): the place, one slip for each report open here (ours:
          the dashed outline it was lifted from), our badge's words, the department, its severity chip, the slot. Drawn here,
          not by Row: Row's words are read as a table row, and carried words must not land again as the rows move. The dim
          is in the fill, not the opacity (the probe reads opacity). */}
      <Words x={P.place.x} y={y + LINE.one} text={X.place} size={PT.min} weight={WEIGHT.head} fill={alpha(TONE[tone], textO)} pace="off" />
      {P.slips.map((s, k) => (row.ours && k === 0
        ? (kSlip < 1 ? <rect key={k} x={s.x} y={s.y - OPEN_SLIP_H} width={sw} height={OPEN_SLIP_H} rx={3} fill={alpha(C.accent, 0.1)} stroke={alpha(C.accent, 0.8)} strokeWidth={2} strokeDasharray="5 4" opacity={textO * (1 - kSlip)} /> : null)
        : <KitSlip key={k} x={s.x} y={s.y} size={OPEN_SLIP_H} bright={false} o={textO} />))}
      {row.ours && round4.bins.doubt && kc < 1 && (
        <Words x={P.badge.x} y={y + LINE.one} text={X.badge} size={PT.min} fill={C.accent} o={1 - kc} pace="off" />
      )}
      <Words x={P.dept.x} y={y + LINE.two} text={X.dept} size={PT.min} fill={soft} pace="off" />
      <rect x={P.chip.x} y={y + LINE.two - 26} width={chipW} height={33 + (chipK - 1) * PT.min * 0.75} rx={8} fill={alpha(C.fg, 0.04)} stroke={row.ours ? alpha(C.accent, 0.75 + 0.25 * kc) : alpha(C.fg, 0.55 + 0.4 * kc)} strokeWidth={1.5 + 0.5 * kc} opacity={textO} />
      <Words x={P.chip.x + chipW / 2} y={y + LINE.two + (chipK - 1) * PT.min * 0.4} text={X.sev} size={chipS} weight={WEIGHT.head} fill={alpha(row.ours ? C.accent : C.fg, textO)} anchor="middle" pace="off" />
      <Words x={P.chip.x + chipW + 10} y={y + LINE.two} text={X.slot} size={PT.min} fill={row.ours ? alpha(C.accent, textO) : alpha(C.fg, (0.94 + 0.06 * kc) * textO)} pace="off" />
      {kc < 1 && (
        <g opacity={1 - kc}>
          <g clipPath={`url(#${clip}-ans)`}>
            <Row row={row} x={GEOM.x} y={y} show={{ expected: true, fix: !crew }} figure={false} dim={dim} t={0} land={ANSWERS_ONLY} />
            {crew && <Bar x={h0.x} y={y + LINE.bar} w={GEOM.colW.fix - 30} h={LINE.barH} value={row.fix_h} max={SCALE.fix} t={t} at={-1} dur={0} color={row.ours ? INK.ours : INK.model} o={shapeO} />}
          </g>
          <Words x={fx} y={y + LINE.num} text={X.factors} size={PT.min} fill={row.ours ? C.accent : INK.soft} o={textO * clamp01(1 - kc * 1.8)} pace="off" />
        </g>
      )}
      {crew && landed < 1 && (
        <Words x={h0.x + (h1.x - h0.x) * kc} y={h0.y + (h1.y - h0.y) * kc} text={X.fix} size={PT.head + (PT.min - PT.head) * kc} weight={WEIGHT.head}
          fill={hoursFill} o={textO * (1 - 0.6 * kc) * (1 - landed)} pace="off" />
      )}
      <Words x={px0 + (PRIO.x - px0) * kc} y={y + LINE.num} text={X.product} size={PT.head} weight={WEIGHT.big} fill={alpha(TONE[tone], textO)} pace="off" />
      <Bar x={fx + (PRIO.x - fx) * kc} y={y + LINE.bar} w={(GEOM.colW.priority - 30) + (PRIO.barW - (GEOM.colW.priority - 30)) * kc} h={LINE.barH}
        value={row.priority} max={MAX_P} t={t} at={-1} dur={0} color={row.ours ? INK.ours : INK.sum} o={shapeO} />
      {crew && T && landed > 0 && (
        <g opacity={landed}>
          <Tick x={CREW_X.mark} y={y + 36} s={0.8} t={t} at={T.land} dur={LAND} />
          <Words x={CREW_X.text} y={y + LINE.one} text={crew.short} size={PT.min} weight={WEIGHT.head} tone="bright" pace="row" />
          <Words x={CREW_X.text} y={y + LINE.two} text={crew.from} size={PT.min} tone="plain" pace="row" />
          <Words x={tagX(crew)} y={y + LINE.two} text={tagOf(crew)} size={PT.min} weight={WEIGHT.head} fill={hoursFill} pace="row" />
        </g>
      )}
      {/* our slip, back in our row beside its crew's mark (the same tick as the other crews lands beside it, not on it): it
          carries the doubt check's magnifier until that tick lands (only the tick means fixed) */}
      {row.ours && kSlip >= 1 && (
        <g>
          <KitSlip x={SLIP_TO.x - (SLIP_H * 0.72) / 2} y={y + SLIP_TO.dy + SLIP_H / 2} size={SLIP_H} />
          {round4.bins.doubt && <Looked x={SLIP_TO.x} y={y + SLIP_TO.dy} s={SLIP_H / OPEN_SLIP_H} o={1 - slipTick} />}
        </g>
      )}
    </g>
  )
}

/** The city of lights: round 3's night ground, the 56 places as small lights, each row's place as a pool as bright as its
 *  priority, BCC's hall. Right of the list, with a soft left edge. */
function City({ a, t, uid }: { a: SceneArgs; t: number; uid: string }) {
  const k = phase(t, MAP_IN.at, MAP_IN.dur, 'out')
  const v = a.view
  // Gate Q7: the map is mounted at the step's start and never changes; it arrives by a cover of press 6's own ground (its
  // dark and its lamp) fading off it, so the 2,500 masked nodes are neither created nor repainted mid-step (fading the map's
  // own opacity cost 40 to 90 ms a frame). Over the ground, the cover at 1 - k is the map at k.
  return (
    <g>
      <CityLayer uid={uid} />
      <Words x={1585} y={880} text={a.say('crews_label')} size={PT.min} tone="quiet" anchor="end" pace="off" />
      {k < 1 && (
        <g opacity={1 - k} clipPath={`url(#${uid}-cover)`}>
          <rect x={v.x} y={v.y} width={v.w} height={v.h} fill={STAGE.machine.bg} />
          <rect x={v.x} y={v.y} width={v.w} height={v.h} fill={`url(#${uid}-lamp)`} />
        </g>
      )}
    </g>
  )
}

/** The map's still layer (gate Q7): the ground, the 56 lights, the eight pools (about 2,450 cells) and BCC's hall never
 *  change after they arrive, so they are drawn once and memoized; only the parent's opacity moves. */
const CityLayer = memo(function CityLayer({ uid }: { uid: string }) {
  const B = onMap('bcc')
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-edge`} x1={MAP.clip} x2={MAP.clip + 90} y1={0} y2={0} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor="#fff" stopOpacity={0} /><stop offset={1} stopColor="#fff" stopOpacity={1} />
        </linearGradient>
        <mask id={`${uid}-mask`} maskUnits="userSpaceOnUse" x={MAP.clip} y={-400} width={2000} height={1800}>
          <rect x={MAP.clip} y={-400} width={2000} height={1800} fill={`url(#${uid}-edge)`} />
        </mask>
      </defs>
      <g mask={`url(#${uid}-mask)`}>
        <g transform={`translate(${FIT.tx} ${FIT.ty}) scale(${FIT.s})`}><CityNight /></g>
        {figs.places.map((p) => {
          const q = onMap(p.id)
          return q.x > MAP.clip + 20 ? <ellipse key={p.id} cx={q.x} cy={q.y} rx={3.2} ry={2.5} fill={LAMP.core} opacity={0.55} /> : null
        })}
        {ROWS.map((r) => {
          const q = onMap(placeId(r))
          return <GroundPool key={r.key} x={q.x} y={q.y} r={56} cell={13} k={0.25 + 0.75 * (r.priority / MAX_P)} />
        })}
        <BccOnMap x={B.x} y={B.y} z={2.6 / 0.4} lit={1} />
      </g>
    </g>
  )
})

/** The chief under the map, and each crew: from him along an arc to its place (TRAVEL ms), set down there. */
function Crews({ t, life }: { t: number; life: number }) {
  const sent = CREW_T.map((c, i) => ({ c, i })).filter(({ c }) => t >= c.at - 300)
  const now = sent[sent.length - 1]
  const act = now ? chiefPlace(t, now.c.at - 300, CHIEF_AT, STAND[now.i], 900) : null
  const head = { x: CHIEF_AT.x, y: CHIEF_AT.y - 230 * CHIEF_AT.s }
  const o = phase(t, MAP_IN.at, MAP_IN.dur, 'out')
  if (o <= 0) return null
  return (
    <g opacity={o}>
      <Chief x={CHIEF_AT.x} y={CHIEF_AT.y} s={CHIEF_AT.s} pose={act ? act.pose : { look: -0.3, glow: 0.7 + 0.05 * Math.sin(life / 900) }} />
      {CREWS.map((crew, i) => {
        const T = CREW_T[i]
        if (t < T.at) return null
        const end = STAND[i]
        const q = phase(t, T.at, TRAVEL, 'inOut')
        const ctl = { x: (head.x + end.x) / 2 + (end.x < head.x ? -40 : 40), y: Math.min(head.y, end.y) - 90 }
        const at = (k: number) => { const m = 1 - k; return { x: m * m * head.x + 2 * m * k * ctl.x + k * k * end.x, y: m * m * head.y + 2 * m * k * ctl.y + k * k * end.y } }
        let route = ''
        for (let j = 0; j <= 24; j++) { const b = at((j / 24) * q); route += `${j ? 'L' : 'M'}${b.x.toFixed(1)} ${b.y.toFixed(1)}` }
        const p = at(q)
        const landed = t >= T.land
        const Piece = PIECE[crew.agent] ?? Volunteer
        const n = Math.max(1, Math.min(2, crew.crew))
        const s = CREW_S * (0.6 + 0.4 * q)
        const fade = 1 - phase(t, T.land, 900, 'inOut')
        return (
          <g key={i}>
            {fade > 0 && <path d={route} fill="none" stroke={CHIEF} strokeWidth={3} strokeLinecap="round" opacity={0.6 * fade} />}
            <Glow x={p.x} y={p.y - 30 * s} r={70} color={landed ? LAMP.warm : CHIEF} k={landed ? 0.35 + 0.35 * fade : 0.7} />
            {Array.from({ length: n }, (_, j) => (
              <Piece key={j} x={p.x + (j - (n - 1) / 2) * 22} y={p.y} s={s} light={LIT} life={life} seed={i * 3 + j} />
            ))}
          </g>
        )
      })}
    </g>
  )
}

// ---- the step ----------------------------------------------------------------------------------------------------------------

function Scene(a: SceneArgs): ReactElement {
  const t = a.t
  // Press 6's end frame until the table starts to change: drawn by this scene itself (at k 0 every piece is ANSWER's; checked
  // against press 6's end frame), so no tree is swapped at 500 ms (gate Q7: one mount, at the step's start).
  const kc = phase(t, COMPACT.at, COMPACT.dur, 'inOut')
  const ks = clamp01((t - SORT.at) / SORT.dur)
  const before = t < SORT.at
  const uid = `${a.uid}-cover`
  const v = a.view
  // the list's clip narrows from press 6's table to the list; the answers fold under the priority as it slides over them
  const right = GEOM.x + GEOM.w + 12 + (RIGHT - (GEOM.x + GEOM.w + 12)) * kc
  const ansX = GEOM.x + GEOM.cols.expected
  const prioX = X_PRIO + (PRIO.x - X_PRIO) * kc
  // our slip: from Sanitation's raised hand back to our row's crew column (rows still in press 6's order); then it rides
  // with our row (ListRow draws it)
  const oursIdxFrom = OURS ? FROM.indexOf(OURS.key) : 0
  const kSlip = phase(t, SLIP.at, SLIP.dur, 'inOut')
  const slipTo = { x: SLIP_TO.x, y: rowTop(oursIdxFrom) + SLIP_TO.dy }
  const slip = {
    x: SLIP_FROM.x + (slipTo.x - SLIP_FROM.x) * kSlip,
    y: SLIP_FROM.y + (slipTo.y - SLIP_FROM.y) * kSlip - Math.sin(kSlip * Math.PI) * 40,
    h: SLIP_FROM.h + (SLIP_H - SLIP_FROM.h) * kSlip,
  }
  const oc = OURS ? CREW_OF[OURS.key] : undefined
  const slipTick = oc !== undefined ? phase(t, CREW_T[oc].land, LAND, 'out') : 0
  const badge = round4.bins.doubt
  return (
    <g>
      <defs>
        <clipPath id={uid}><rect x={v.x - 10} y={v.y - 10} width={right - v.x + 10} height={v.h + 20} /></clipPath>
        <clipPath id={`${uid}-ans`}><rect x={ansX} y={v.y - 10} width={Math.max(0, prioX - 10 - ansX)} height={v.h + 20} /></clipPath>
        {/* the two questions fold under the priority's head as it slides over them */}
        <clipPath id={`${uid}-head`}>
          <rect x={v.x - 10} y={v.y - 10} width={Math.max(0, prioX - 10 - v.x + 10)} height={H.rule - 3 - v.y + 10} />
          <rect x={v.x - 10} y={H.rule + 3} width={v.w + 20} height={v.y + v.h - H.rule} />
        </clipPath>
        {/* the map's region: what the cover of press 6's ground hides until the map arrives */}
        <clipPath id={`${uid}-cover`}><rect x={MAP.clip - 2} y={v.y - 10} width={v.x + v.w - MAP.clip + 12} height={v.h + 20} /></clipPath>
        <radialGradient id={`${uid}-lamp`} cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor={LAMP.warm} stopOpacity={0.08} />
          <stop offset="1" stopColor={LAMP.warm} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* press 6's ground, kept */}
      <rect x={v.x} y={v.y} width={v.w} height={v.h} fill={STAGE.machine.bg} />
      <rect x={v.x} y={v.y} width={v.w} height={v.h} fill={`url(#${uid}-lamp)`} />
      <City a={a} t={t} uid={uid} />
      {/* A crewed row's line, unbroken, from its tag to its crew standing at its place: this row is that place. */}
      {CREWS.map((c, i) => {
        const r = rowOf(c)
        const k = phase(t, CREW_T[i].land, LAND + 200, 'out')
        if (!r || k <= 0) return null
        const y0 = sortedTop(SORTED.indexOf(r.key)) + LINE.two - 8
        const x0 = tagEnd(c), x1 = RIGHT + 12
        const p = { x: STAND[i].x - 16, y: STAND[i].y - 26 }
        const d = `M${x0} ${y0} H${x1} C${x1 + 70} ${y0} ${p.x - 70} ${p.y} ${p.x} ${p.y}`
        return <path key={i} d={d} pathLength={1} fill="none" stroke={c.yours ? C.accent : CHIEF} strokeWidth={2.5} strokeLinecap="round" strokeDasharray={`${k} 1`} opacity={0.9} />
      })}
      <Crews t={t} life={a.life} />

      {/* press 6's head: the two questions and the rules leave; "Priority" and its sum in words slide beside the places */}
      <g clipPath={`url(#${uid}-head)`}><Head k={1} kPrio={0} lit={[0.25, 0.25]} o={1 - kc} /></g>
      <line x1={GEOM.x} x2={right - 12} y1={H.rule} y2={H.rule} stroke={RULE_HEAD} strokeWidth={2} />
      {/* "Priority" and its formula with its legend by shape (the chip round "severity", a slip after "open here"): press 7's
          copy of ANSWER's (./formula.tsx), identical at the opening, sliding left one size up and full cream */}
      <PriorityHead x={prioX} k={kc} />
      <Aside o={1 - kc} />
      <CalledLabel o={1 - kc} />

      <RankList x={GEOM.x} y={GEOM.y} w={RIGHT - GEOM.x} rowH={GEOM.rowH} rows={BY_KEY}
        from={FROM} to={before ? FROM : TO} k={before ? 0 : ks}
        draw={(row, key, pos) => {
          // the two gaps open with the sort: each row eases in its share as it moves (pos.k: RankList's own ease)
          const dy = before ? 0 : (pos.k ?? ks) * gapsBefore(SORTED.indexOf(key)) * GAP
          return <ListRow row={row} y={pos.y + dy} t={rowClock(key, t)} kc={kc} clip={uid} />
        }} />

      {/* our slip, the citizen's report, in Sanitation's hand (press 6) and back to our row */}
      {kSlip < 1 && <KitSlip x={slip.x - (slip.h * 0.72) / 2} y={slip.y + slip.h / 2} size={slip.h} />}
      {/* the doubt check's magnifier rides on our slip (press 6) all the way to our row (a tick will mean fixed) */}
      {badge && kSlip < 1 && <Looked x={slip.x} y={slip.y} s={slip.h / OPEN_SLIP_H} />}

      {/* "Placed ahead": a bracket along the crews placed ahead, closed by the line under the last of them, and its label */}
      {lastAhead >= 0 && (() => {
        const k = phase(t, AHEAD.at, AHEAD.dur, 'out')
        if (k <= 0) return null
        const top = sortedTop(0) + 8
        const y = sortedTop(lastAhead) + GEOM.rowH + GAP / 2
        const bx = 14
        const x0 = GEOM.x + GEOM.cols.who + 10
        const lw = est(AHEAD.words, PT.body, WEIGHT.head)
        const ink = alpha(CHIEF, 0.9)
        return (
          <g opacity={k}>
            <path d={`M${bx + 12} ${top} H${bx} V${y}`} fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M${bx} ${y} H${x0 - 14}`} fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />
            <Words x={x0} y={y + 11} text={AHEAD.words} size={PT.body} weight={WEIGHT.head} fill={CHIEF} />
            <line x1={x0 + lw + 18} x2={x0 + lw + 18 + (RIGHT - x0 - lw - 18) * k} y1={y} y2={y} stroke={ink} strokeWidth={2} />
          </g>
        )
      })()}
      {/* "A citizen reported", under our row, as its crew lands */}
      {oc !== undefined && oursAt >= 0 && slipTick > 0 && (
        <Words x={CREW_X.text} y={sortedTop(oursAt) + GEOM.rowH + GAP / 2 + 10} text={a.say('citizen')} size={PT.min} weight={WEIGHT.head} tone="bright" o={slipTick} />
      )}
    </g>
  )
}

export const part: Part = { id: 'crews', len: LEN, keys: KEYS, figureAt: FIGURE_AT, Scene }
export { CUES }
