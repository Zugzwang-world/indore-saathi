// Press 7, "The crews" (B16 CREWS; beat 5 step 2, `crews`; docs/briefs/B16-loop-round-4.md, "Press 7"). A stranger must be
// able to say: "The places are sorted by priority, most severe first. Crews go to the top of the list before anyone
// complains, and to the place a citizen reported."
//   1. It opens on press 6's end frame: the same eight rows in the same place (ANSWER's GEOM, ORDER and Row), department
//      order, priority bars. Press 6's ornaments fade; the rows make room on the left.
//   2. Beside them, the city of lights (round 3's 5.1 ground): each row's place lit as bright as its priority.
//   3. Under the header "expected × severity × open here" the rows fly into priority order, each keeping its bar
//      (RankList). A row's place on the list is its rank: no rank is written.
//   4. The chief sends the crews one at a time, in round4.bins.crews' order (C69): each crew travels from him to its place
//      on the map, and its row gets a tick, the task and a time, and the crew's tag "fix in about N h" (the second answer,
//      never part of the rank: C67). A thin line under the crews placed ahead: "Placed ahead". Then our row, its tick on
//      the report slip: "A citizen reported".
//   5. The rows without a crew stay lit, watched, without a tick. "Crews simulated" stays small at the foot.
// Every time is the cue sheet's (./cues.ts); every number is round4's string; every word is loop.json's (say).
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../../../../shared/types'
import type { Part } from '../../../engine/parts'
import type { SceneArgs } from '../../../engine/types'
import { C, clamp01 } from '../../../engine/kit'
import { CHIEF, LAMP, GroundPool, alpha } from '../../../art'
import { Chief, Electrician, Patrol, SanitationCrew, TrafficPolice, Volunteer, chiefPlace, type PersonProps } from '../../../cast'
import { Glow, phase } from '../../../kit'
import { CITY_ANCHORS } from '../../../sets'
import { figs } from '../../../figs'
import { round4, type AnswerRow, type CrewRow } from '../../../data'
import { Bar, RankList, Slip, Tick, type RankSlot } from '../../../kit/info'
import { PT, WEIGHT, Words, est } from '../../../kit/plain'
import { BccOnMap, CityNight } from '../forecast'
import { part as answers } from '../answers'
import { GEOM, ORDER, Row } from '../answers/table'
import { AHEAD, COMPACT, CREW_T, CUES, FIGURE_AT, HEADER, KEYS, LAND, LEN, MAP_IN, OPEN, SORT, TRAVEL } from './cues'

// ---- the data ----------------------------------------------------------------------------------------------------------------

const ROWS = round4.bins.answers
const BY_KEY: Record<string, AnswerRow> = Object.fromEntries(ROWS.map((r) => [r.key, r]))
const MAX_P = Math.max(...ROWS.map((r) => r.priority))
/** Press 6's order (the cast's department order), and the priority order, largest first. */
const FROM = ORDER(ROWS)
const SORTED = [...ROWS].sort((a, b) => b.priority - a.priority || a.rank - b.rank).map((r) => r.key)
const CREWS = round4.bins.crews
/** A crew's row: the answer row with its department and place (the citizen's crew: our row). */
const rowOf = (c: CrewRow): AnswerRow | undefined =>
  ROWS.find((r) => (c.yours ? r.ours : !r.ours && r.agent === c.agent && (r.place_id === c.place_id || r.place === c.place)
    && (!(c as CrewRow & { slot?: string }).slot || (c as CrewRow & { slot?: string }).slot === r.slot)))
const CREW_OF: Record<string, number> = {}
CREWS.forEach((c, i) => { const r = rowOf(c); if (r) CREW_OF[r.key] = i })
/** Gaps in the sorted list: under the last row placed ahead ("Placed ahead"), and under ours ("A citizen reported"). */
const GAP = 44
const lastAhead = SORTED.reduce((m, k, i) => (CREW_OF[k] !== undefined && !CREWS[CREW_OF[k]].yours ? i : m), -1)
const oursAt = SORTED.findIndex((k) => BY_KEY[k].ours)
/** The gaps open as the rows sort (each row eases its own share in with RankList's k): no fold, no line. */
const gapsBefore = (i: number) => (i > lastAhead && lastAhead >= 0 ? 1 : 0) + (i > oursAt && oursAt >= 0 && oursAt < SORTED.length - 1 ? 1 : 0)
const TO: RankSlot[] = SORTED

// ---- the layout (safe-area units, 1600 x 900 under the band) ------------------------------------------------------------------

/** The list on the left: its rows' top, height, width; the columns inside a row. */
const LIST = { x: 0, y: 78, w: 1010, rowH: 80 }
const COL = { tick: 22, place: 46, bar: 486, barW: 150, crew: 660 }
const rowTop = (i: number) => LIST.y + i * LIST.rowH + gapsBefore(i) * GAP
/** Press 6's rows: where ANSWER's Row writes row i (its baseline), on press 6's end frame. */
const WIDE_BASE = (i: number) => GEOM.y + i * GEOM.rowH + GEOM.rowH * 0.55
/** The map: the eight places fitted into this box on the right; the chief stands under it. */
const MAP = { x0: 1110, x1: 1585, y0: 120, y1: 540, clip: 1030 }
const CHIEF_AT = { x: 1340, y: 845, s: 0.48 }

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
const CREW_S = 0.27
const STAND = CREWS.map((c, i) => {
  const p = onMap(placeId(c))
  const near = CREWS.slice(0, i).filter((d) => { const q = onMap(placeId(d)); return Math.hypot(q.x - p.x, q.y - p.y) < 60 }).length
  return { x: p.x + (near ? 40 * near : CREWS.some((d, j) => j > i && Math.hypot(onMap(placeId(d)).x - p.x, onMap(placeId(d)).y - p.y) < 60) ? -26 : 0), y: p.y + 6 }
})
const PIECE: Partial<Record<AgentId, (p: PersonProps) => ReactElement | null>> = {
  traffic: TrafficPolice, event_ops: Volunteer, sanitation: SanitationCrew, women_safety: Patrol, streetlights: Electrician,
}
const LIT = { k: 0.8, side: 1, color: CHIEF, rim: 0.9 }

const slotText = (s: string) => `${s.slice(0, 2)}:00–${s.slice(3, 5)}:00`

// ---- the pieces ------------------------------------------------------------------------------------------------------------

/** One row as press 7 draws it: tick slot, place over department and slot, the priority bar with its value under it, and
 *  (once its crew has landed) the task and time over the crew's tag. */
function ListRow({ a, row, y, t, o }: { a: SceneArgs; row: AnswerRow; y: number; t: number; o: number }) {
  const ci = CREW_OF[row.key]
  const crew = ci !== undefined ? CREWS[ci] : undefined
  const T = ci !== undefined ? CREW_T[ci] : undefined
  const landed = T ? phase(t, T.land, LAND, 'out') : 0
  const x = LIST.x
  // rule 1: the newest is the brightest; a crewed row stays plain, the rest step back a little once the crews go
  const watch = crew ? 1 : 1 - 0.22 * phase(t, CREW_T[0]?.at ?? LEN, 600, 'inOut')
  const tone = row.ours ? 'bright' : 'plain'
  return (
    <g opacity={o * watch}>
      {row.ours && <rect x={x} y={y + 4} width={LIST.w} height={LIST.rowH - 8} rx={10} fill={alpha(C.accent, 0.08)} stroke={alpha(C.accent, 0.4)} strokeWidth={2} />}
      <Words x={x + COL.place} y={y + 34} text={row.place} size={PT.body} weight={WEIGHT.head} tone={tone} pace="off" />
      <Words x={x + COL.place} y={y + 67} text={`${a.say(`dept_${row.agent}`)} · ${slotText(row.slot)}`} size={PT.min} tone="quiet" pace="off" />
      <Bar x={x + COL.bar} y={y + 25} w={COL.barW} h={16} value={row.priority} max={MAX_P} t={t} at={-1} dur={0} color={row.ours ? C.accent : alpha(C.fg, 0.7)} track />
      <Words x={x + COL.bar} y={y + 67} text={row.s.priority} size={PT.min} weight={WEIGHT.head} tone={tone} pace="off" />
      {crew && T && landed > 0 && (
        <g opacity={landed}>
          {crew.yours
            ? <Slip x={x + COL.tick - 16} y={y + 62} size={44} ticked={phase(t, T.land, LAND, 'out')} />
            : <Tick x={x + COL.tick} y={y + 38} s={0.85} t={t} at={T.land} dur={LAND} />}
          <Words x={x + COL.crew} y={y + 34} text={crew.short} size={PT.min} weight={WEIGHT.head} tone="bright" pace="row" />
          {/* the time, then the crew's tag (the second answer), apart: no separator to read */}
          <Words x={x + COL.crew} y={y + 67} text={crew.from} size={PT.min} tone="plain" pace="row" />
          <Words x={x + COL.crew + est(crew.from, PT.min) + 22} y={y + 67} text={`${a.say('fix_tag')} ${crew.fix_s} h`} size={PT.min} tone="plain" pace="row" />
        </g>
      )}
    </g>
  )
}

/** The city of lights: round 3's night ground, the 56 places as small lights, each row's place as a pool as bright as its
 *  priority, BCC's hall. Clipped to the right of the list, with a soft left edge. */
function City({ a, t, uid }: { a: SceneArgs; t: number; uid: string }) {
  const k = phase(t, MAP_IN.at, MAP_IN.dur, 'out')
  if (k <= 0) return null
  const B = onMap('bcc')
  return (
    <g opacity={k}>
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
          return <GroundPool key={r.key} x={q.x} y={q.y} r={62} cell={14} k={0.25 + 0.75 * (r.priority / MAX_P)} />
        })}
        <BccOnMap x={B.x} y={B.y} z={2.6 / 0.42} lit={1} />
      </g>
      <Words x={1580} y={870} text={a.say('crews_label')} size={PT.min} tone="quiet" anchor="end" pace="off" />
    </g>
  )
}

/** The chief under the map, and each crew: from him along an arc to its place (TRAVEL ms), set down there. */
function Crews({ t, life }: { t: number; life: number }) {
  const sent = CREW_T.map((c, i) => ({ c, i })).filter(({ c }) => t >= c.at - 300)
  const now = sent[sent.length - 1]
  const act = now ? chiefPlace(t, now.c.at - 300, CHIEF_AT, STAND[now.i], 900) : null
  const head = { x: CHIEF_AT.x, y: CHIEF_AT.y - 230 * CHIEF_AT.s }
  const o = phase(t, MAP_IN.at, MAP_IN.dur, 'out')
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
  const kc = phase(t, COMPACT.at, COMPACT.dur, 'inOut')
  const ks = clamp01((t - SORT.at) / SORT.dur)
  const before = t < SORT.at
  // During the opening the list is press 6's, then the compact list; RankList draws both moves.
  const y0 = GEOM.y + (LIST.y - GEOM.y) * kc
  const rowH = GEOM.rowH + (LIST.rowH - GEOM.rowH) * kc
  return (
    <g>
      {/* Press 6's end frame, whole, until the rows start to move; then its ornaments fade under them. */}
      {t < COMPACT.at + 300 && (
        <g opacity={1 - phase(t, COMPACT.at - 100, 400, 'inOut')}>
          <answers.Scene {...a} t={answers.len} step={0} />
        </g>
      )}
      <City a={a} t={t} uid={`${a.uid}-cover`} />
      {/* A crewed row's thin line to its place on the map, as its crew lands: this row is that place. */}
      {CREWS.map((c, i) => {
        const r = rowOf(c)
        const k = phase(t, CREW_T[i].land, LAND, 'out')
        if (!r || k <= 0) return null
        const y0 = rowTop(SORTED.indexOf(r.key)) + LIST.rowH / 2
        const x0 = LIST.x + LIST.w + 8, p = { x: STAND[i].x, y: STAND[i].y - 34 }
        return <path key={i} d={`M${x0} ${y0} C${x0 + 70} ${y0} ${p.x - 60} ${p.y} ${p.x - 14} ${p.y}`} fill="none" stroke={alpha(CHIEF, 0.42)} strokeWidth={2} strokeDasharray="3 7" strokeLinecap="round" opacity={k} />
      })}
      <Crews t={t} life={a.life} />
      {/* The header: "Priority" came from press 6's column; the sum it is lands over the bars. */}
      <g opacity={kc}>
        <Words x={LIST.x + COL.bar - 14} y={LIST.y - 22} text={a.say('priority')} size={PT.min} weight={WEIGHT.head} tone="plain" anchor="end" pace="off" />
      </g>
      <Words x={LIST.x + COL.bar} y={LIST.y - 22} text={HEADER.words} size={PT.min} tone="bright" o={phase(t, HEADER.at, HEADER.dur, 'out')} />
      {t >= COMPACT.at && (
        <RankList x={LIST.x} y={before ? y0 : LIST.y} w={LIST.w} rowH={before ? rowH : LIST.rowH} rows={BY_KEY}
          from={FROM} to={before ? FROM : TO} k={before ? 0 : ks}
          draw={(row, key, pos) => {
            const i = FROM.indexOf(key)
            // the two gaps open with the sort: each row eases in its share as it moves (pos.k: RankList's own ease)
            const dy = before ? 0 : (pos.k ?? ks) * gapsBefore(SORTED.indexOf(key)) * GAP
            return (
              <g>
                {kc < 0.4 && <Row row={row} x={GEOM.x} y={WIDE_BASE(i)} o={1 - clamp01(kc / 0.4)} />}
                <ListRow a={a} row={row} y={pos.y + dy} t={t} o={clamp01((kc - 0.35) / 0.65)} />
              </g>
            )
          }} />
      )}
      {/* "Placed ahead": a thin line under the crews placed ahead, and its label. */}
      {lastAhead >= 0 && (() => {
        const k = phase(t, AHEAD.at, AHEAD.dur, 'out')
        if (k <= 0) return null
        const y = rowTop(lastAhead) + LIST.rowH + GAP / 2
        const lw = est(AHEAD.words, PT.min, WEIGHT.head)
        return (
          <g opacity={k}>
            <Words x={LIST.x + COL.place} y={y + 10} text={AHEAD.words} size={PT.min} weight={WEIGHT.head} tone="bright" />
            <line x1={LIST.x + COL.place + lw + 18} x2={(LIST.x + COL.place + lw + 18) + (LIST.w - COL.place - lw - 18) * k} y1={y} y2={y} stroke={alpha(C.accent, 0.6)} strokeWidth={2} />
          </g>
        )
      })()}
      {/* "A citizen reported", under our row, as its crew lands. */}
      {oursAt >= 0 && (() => {
        const ci = CREWS.findIndex((c) => c.yours)
        if (ci < 0) return null
        const k = phase(t, CREW_T[ci].land, LAND, 'out')
        if (k <= 0) return null
        const y = rowTop(oursAt) + LIST.rowH + GAP / 2 + 10
        return <Words x={LIST.x + COL.crew} y={y} text={a.say('citizen')} size={PT.min} weight={WEIGHT.head} tone="bright" o={k} />
      })()}
    </g>
  )
}

export const part: Part = { id: 'crews', len: LEN, keys: KEYS, figureAt: FIGURE_AT, Scene }
export { CUES }
void OPEN
