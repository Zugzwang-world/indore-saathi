// "Crews go out before the complaints" (B18 SORT; beat 5, blocks crews-room, crews-ahead, crews-citizen;
// docs/briefs/B18-final-polish.md, R97 [F]: "This gets created by the motion of the first slide, and then the screen
// appears... And hence this become coherent"). A stranger must be able to say: "The same list, now acted on: crews go to
// the most urgent places before anyone complains, and the citizen's report gets its own."
//   Block 1: the answers screen's end frame (../answers/table.tsx at fold 0: drawn by the same component, nothing cut or
//   redrawn) narrows to the left: the two answer columns fold away under the priority, which slides left beside the places
//   (each row keeps its product and its bar); the city of lights comes in on the right with the chief under it.
//   Block 2: the three crews placed ahead go out in order, each from the chief to its place; each row ticks with the task,
//   the time and its hours to fix; "Placed ahead" over them. Block 3: the citizen's crew; "A citizen reported".
// Times: ./cues.ts. Figures: round5.crews (FIGS). Words: loop.json beat 5 (say).
import { memo, type ReactElement } from 'react'
import type { AgentId } from '../../../../../../../shared/types'
import type { Part } from '../../../engine/parts'
import type { SceneArgs } from '../../../engine/types'
import { C } from '../../../engine/kit'
import { CHIEF, LAMP, GroundPool, alpha } from '../../../art'
import { Chief, SanitationCrew, TrafficPolice, Volunteer, Patrol, Electrician, chiefPlace, type PersonProps } from '../../../cast'
import { Glow, phase } from '../../../kit'
import { CITY_ANCHORS } from '../../../sets'
import { figs, say } from '../../../figs'
import { round5, type R5Crew } from '../../../data'
import { Tick } from '../../../kit/info'
import { PT, WEIGHT, Words, est } from '../../../kit/plain'
import { BccOnMap, CityNight } from './city'
import { Ground } from '../answers'
import { END, GEOM, LINE, POS, ROWS, Table, rowTop, w5 } from '../answers/table'
import { AHEAD, BLOCKS, CITIZEN, CREW_T, FADE, FADE_OUT, FOLD, LAND, LEN, MAP_IN, TRAVEL } from './cues'

// ---- the layout (safe-area units) ----------------------------------------------------------------------------------------

/** The list's right edge once folded; the crews' column (tick, then the task over "time · hours to fix"). */
const RIGHT = 1252
const CREW = { mark: 878, text: 904 }
/** The map's box on the right; the chief stands under it. */
const MAP = { x0: 1260, x1: 1485, y0: 200, y1: 600, clip: 1262 } // 75 left of round 5's (the reviewer, 14 Dec): the right-hand names whole in a 16:10 frame with the rail
const CHIEF_AT = { x: 1470, y: 840, s: 0.44 }

const CREWS = round5.crews
/** Each row's crew (index into CREWS), by round5's own link (crew.row: an index into rows). */
const CREW_OF: Record<number, number> = {}
CREWS.forEach((c, j) => { CREW_OF[c.row] = j })
const OURS_I = ROWS.findIndex((r) => r.ours)
const OURS_POS = OURS_I >= 0 ? POS[OURS_I] : -1
const AHEAD_POS = CREWS.filter((c) => !c.citizen).map((c) => POS[c.row] ?? 0)
const LAST_AHEAD_POS = AHEAD_POS.length ? Math.max(...AHEAD_POS) : -1
/** The gap that opens under the citizen's row for "A citizen reported". */
const GAP = 46
/** The crew cell above the citizen's row is empty: "A citizen reported" stands there and no gap opens. */
const CIT_ABOVE = OURS_POS > 0 && !round5.crews.some((c) => POS[c.row] === OURS_POS - 1)

const placeId = (name: string) => figs.places.find((p) => p.name === name)?.id ?? 'bcc'
const rowPlace = (i: number) => (ROWS[i]?.centre ? 'bcc' : placeId(ROWS[i]?.place ?? ''))
const PLACES = [...new Set(ROWS.map((_, i) => rowPlace(i)))]
/** The map is fitted to the places the crews go to (so they stand apart); the other rows' places light where they fall. */
const FIT = (() => {
  const P = [...new Set(round5.crews.map((c) => rowPlace(c.row)))].map((id) => CITY_ANCHORS[id] ?? CITY_ANCHORS.bcc)
  const xs = P.map((p) => p.x), ys = P.map((p) => p.y)
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys)
  const s = Math.min((MAP.x1 - MAP.x0) / Math.max(1, bx1 - bx0), (MAP.y1 - MAP.y0) / Math.max(1, by1 - by0))
  return { s, tx: (MAP.x0 + MAP.x1) / 2 - s * (bx0 + bx1) / 2, ty: (MAP.y0 + MAP.y1) / 2 - s * (by0 + by1) / 2 }
})()
const onMap = (id: string) => { const p = CITY_ANCHORS[id] ?? CITY_ANCHORS.bcc; return { x: FIT.tx + FIT.s * p.x, y: FIT.ty + FIT.s * p.y } }
/** Where each crew stands at its place (two crews at one place stand apart). */
const STAND = CREWS.map((c, j) => {
  const p = onMap(rowPlace(c.row))
  const close = (d: R5Crew) => { const q = onMap(rowPlace(d.row)); return Math.hypot(q.x - p.x, q.y - p.y) < 50 }
  const before = CREWS.slice(0, j).filter(close).length
  const after = CREWS.slice(j + 1).some(close)
  // two crews at one place stand well apart, so each figure, its name and its line read alone: the first to the left, the
  // second a little right and lower (its name whole inside the map's side: the overlap check)
  return { x: p.x + (before ? 44 * before : after ? -100 : 0), y: p.y + 6 + (before ? 40 : 0) }
})
const PIECE: Partial<Record<AgentId, (p: PersonProps) => ReactElement | null>> = {
  traffic: TrafficPolice, event_ops: Volunteer, sanitation: SanitationCrew, women_safety: Patrol, streetlights: Electrician,
}
const LIT = { k: 0.8, side: 1, color: CHIEF, rim: 0.9 }
/** The crew's second line: its start time and its hours to fix ("18:00 · 2.1 h to fix"). */
const lineTwo = (c: R5Crew) => `${c.from} · ${c.fix} h ${w5('fix_tag')}`
/** How many people the crew is (round5's `crew`, one or two drawn). */
const nOf = (c: R5Crew) => Math.max(1, Math.min(2, (c as R5Crew & { crew?: number }).crew ?? 1))
/** A crew's short name on the map: round5's `short` when FIGS adds it, else its `unit` ("marshal", "volunteers",
 *  "sweeper"). */
const nameOf = (c: R5Crew) => { const x = c as R5Crew & { short?: string; unit?: string }; return x.short ?? x.unit ?? '' }
/** "The chief" (beat 1's word). */
const CHIEF_WORD = (() => { try { return say(1, 'chief') } catch { return '' } })()
const inkOf = (c: R5Crew) => (c.citizen ? C.accent : CHIEF)

// ---- the pieces ------------------------------------------------------------------------------------------------------------

/** A row's crew in the crews' column: its tick, the task, the time and hours to fix (once its crew has landed). */
function CrewCell({ j, y, t }: { j: number; y: number; t: number }): ReactElement | null {
  const c = CREWS[j]
  const T = CREW_T[j]
  const k = phase(t, T.land, LAND, 'out')
  if (k <= 0) return null
  return (
    <g>
      <Tick x={CREW.mark} y={y + 36} s={0.8} t={t} at={T.land} dur={LAND} color={inkOf(c)} />
      <g opacity={k}>
        <Words x={CREW.text} y={y + LINE.one} text={c.what} size={PT.min} weight={WEIGHT.body} tone="plain" pace="row" />
        <Words x={CREW.text} y={y + LINE.two} text={lineTwo(c)} size={PT.min} weight={WEIGHT.head} fill={inkOf(c)} pace="row" />
      </g>
    </g>
  )
}

/** The city of lights: mounted from the screen's start, still; it arrives by a cover of the answers screen's ground fading
 *  off it (round 4's gate Q7 fix: the map's own opacity never moves). */
const CityLayer = memo(function CityLayer({ uid }: { uid: string }) {
  const B = onMap('bcc')
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-edge`} x1={MAP.clip} x2={MAP.clip + 70} y1={0} y2={0} gradientUnits="userSpaceOnUse">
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
        {PLACES.map((id) => {
          const q = onMap(id)
          const top = Math.max(...ROWS.map((r, i) => (rowPlace(i) === id ? r.p : 0)))
          const max = Math.max(...ROWS.map((r) => r.p), 0.001)
          return <GroundPool key={id} x={q.x} y={q.y} r={48} cell={12} k={0.25 + 0.75 * (top / max)} />
        })}
        <BccOnMap x={B.x} y={B.y} z={2.6 / 0.36} lit={1} />
      </g>
    </g>
  )
})

/** The chief under the map, and each crew: from him along an arc to its place (TRAVEL ms), set down there. */
function Crews({ t, life, o }: { t: number; life: number; o: number }) {
  if (o <= 0) return null
  const sent = CREW_T.map((c, j) => ({ c, j })).filter(({ c }) => t >= c.at).sort((a, b) => a.c.at - b.c.at)
  const now = sent[sent.length - 1]
  const act = now ? chiefPlace(t, now.c.at, CHIEF_AT, STAND[now.j], TRAVEL) : null
  const head = { x: CHIEF_AT.x, y: CHIEF_AT.y - 230 * CHIEF_AT.s }
  return (
    <g opacity={o}>
      <Chief x={CHIEF_AT.x} y={CHIEF_AT.y} s={CHIEF_AT.s} pose={act ? act.pose : { look: -0.3, glow: 0.7 + 0.05 * Math.sin(life / 900) }} />
      {CREWS.map((crew, j) => {
        const T = CREW_T[j]
        if (t < T.at) return null
        const end = STAND[j]
        const q = phase(t, T.at, TRAVEL, 'inOut')
        const ctl = { x: (head.x + end.x) / 2 + (end.x < head.x ? -40 : 40), y: Math.min(head.y, end.y) - 90 }
        const at = (k: number) => { const m = 1 - k; return { x: m * m * head.x + 2 * m * k * ctl.x + k * k * end.x, y: m * m * head.y + 2 * m * k * ctl.y + k * k * end.y } }
        let route = ''
        for (let i = 0; i <= 24; i++) { const b = at((i / 24) * q); route += `${i ? 'L' : 'M'}${b.x.toFixed(1)} ${b.y.toFixed(1)}` }
        const p = at(q)
        const landed = t >= T.land
        const Piece = PIECE[crew.agent] ?? Volunteer
        const s = 0.26 * (0.6 + 0.4 * q)
        const fade = 1 - phase(t, T.land, FADE, 'inOut')
        return (
          <g key={j}>
            {fade > 0 && <path d={route} fill="none" stroke={inkOf(crew)} strokeWidth={3} strokeLinecap="round" opacity={0.6 * fade} />}
            <Glow x={p.x} y={p.y - 30 * s} r={60} color={landed ? LAMP.warm : CHIEF} k={landed ? 0.35 + 0.35 * fade : 0.7} />
            {Array.from({ length: nOf(crew) }, (_, i) => <Piece key={i} x={p.x + (i - (nOf(crew) - 1) / 2) * 20} y={p.y} s={s} light={LIT} life={life} seed={j * 3 + i} />)}
            {/* which crew this is (the round 1 reads): its short name under its figure, in its line's ink */}
            {nameOf(crew) && (
              <g opacity={phase(t, T.land, LAND, 'out')}>
                <rect x={end.x - est(nameOf(crew), PT.min, WEIGHT.head) / 2 - 8} y={end.y + 10} width={est(nameOf(crew), PT.min, WEIGHT.head) + 16} height={34} rx={8} fill={alpha(C.bg, 0.82)} />
                <Words x={end.x} y={end.y + 36} text={nameOf(crew)} size={PT.min} weight={WEIGHT.head} fill={inkOf(crew)} anchor="middle" pace="off" />
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

// ---- the screen ----------------------------------------------------------------------------------------------------------------

function Scene(a: SceneArgs): ReactElement {
  const t = a.t
  const v = a.view
  const uid = `${a.uid}-crews`
  const kf = phase(t, FADE_OUT.at, FADE_OUT.dur, 'inOut')
  const kc = phase(t, FOLD.at, FOLD.dur, 'inOut')
  const km = phase(t, MAP_IN.at, MAP_IN.dur, 'out')
  const right = GEOM.right + (RIGHT - GEOM.right) * kc
  const kGap = phase(t, CITIZEN.gap.at, CITIZEN.gap.dur, 'inOut')
  const dy = (p: number) => (!CIT_ABOVE && OURS_POS >= 0 && p > OURS_POS ? GAP * kGap : 0)
  const yOf = (i: number) => rowTop(POS[i]) + dy(POS[i])
  const kAhead = phase(t, AHEAD.at, AHEAD.dur, 'out')
  const kCit = phase(t, CITIZEN.at, CITIZEN.dur, 'out')
  return (
    <g>
      <defs>
        <clipPath id={`${uid}-list`}><rect x={v.x - 10} y={v.y - 10} width={right + 12 - v.x + 10} height={v.h + 20} /></clipPath>
        <clipPath id={`${uid}-cover`}><rect x={MAP.clip - 2} y={v.y - 10} width={v.x + v.w - MAP.clip + 12} height={v.h + 20} /></clipPath>
      </defs>
      <Ground view={v} id={`${a.uid}-answers-lamp`} />
      {/* the city of lights, mounted from the start under a cover of the answers screen's own ground */}
      <CityLayer uid={uid} />
      {km < 1 && (
        <g opacity={1 - km} clipPath={`url(#${uid}-cover)`}>
          <Ground view={v} id={`${uid}-cover-lamp`} />
        </g>
      )}
      <Words x={MAP.x1 + 20} y={150} text={w5('crews_label')} size={PT.min} tone="quiet" anchor="end" o={km} pace="off" />
      <Words x={CHIEF_AT.x} y={CHIEF_AT.y + 42} text={CHIEF_WORD} size={PT.min} weight={WEIGHT.head} fill={CHIEF} anchor="middle" o={km} pace="off" />

      {/* a crewed row's line, from its time and hours to its crew standing at its place: this row is that place */}
      {CREWS.map((c, j) => {
        const k = phase(t, CREW_T[j].land, LAND + 200, 'out')
        if (k <= 0) return null
        const y0 = yOf(c.row) + LINE.two - 9
        const x0 = CREW.text + est(lineTwo(c), PT.min, WEIGHT.head) + 12, x1 = RIGHT + 6
        const p = { x: STAND[j].x - 14, y: STAND[j].y - 24 }
        const d = `M${x0} ${y0} H${x1} C${x1 + 50} ${y0} ${p.x - 50} ${p.y} ${p.x} ${p.y}`
        return <path key={j} d={d} pathLength={1} fill="none" stroke={inkOf(c)} strokeWidth={2.5} strokeLinecap="round" strokeDasharray={`${k} 1`} opacity={0.85} />
      })}
      <Crews t={t} life={a.life} o={km} />

      {/* the answers screen's table, sorted and red-marked, folding to the list */}
      <g clipPath={`url(#${uid}-list)`}>
        <Table s={END} fold={kc} fade={kf} right={right} dy={dy} emO={1 - kf}
          extra={(_, i, y) => (CREW_OF[i] !== undefined ? <CrewCell j={CREW_OF[i]} y={y} t={t} /> : null)} />
      </g>

      {/* "Placed ahead": over the crews' column, a bracket down the crews placed ahead */}
      {kAhead > 0 && LAST_AHEAD_POS >= 0 && (
        <g opacity={kAhead}>
          <Words x={CREW.text} y={GEOM.head.y2} text={w5('ahead')} size={PT.body} weight={WEIGHT.head} fill={CHIEF} />
          <path d={`M${CREW.mark - 26} ${GEOM.head.rule + 8} V${rowTop(LAST_AHEAD_POS + 1) - 8} H${CREW.mark - 14}`} fill="none" stroke={alpha(CHIEF, 0.9)} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M${CREW.mark - 14} ${GEOM.head.rule + 8} H${CREW.mark - 26}`} fill="none" stroke={alpha(CHIEF, 0.9)} strokeWidth={3} strokeLinecap="round" />
        </g>
      )}
      {/* "A citizen reported", over the citizen's crew as "Placed ahead" is over theirs (in the empty crew cell above, so no row
          moves: the press read), else in a gap under its row */}
      {kCit > 0 && OURS_POS >= 0 && (
        <Words x={CREW.text} y={CIT_ABOVE ? rowTop(OURS_POS) - 10 : rowTop(OURS_POS + 1) + 33} text={w5('citizen')} size={PT.min} weight={WEIGHT.head} fill={C.accent} o={kCit} />
      )}
    </g>
  )
}

export const part: Part = { id: BLOCKS[0].id, len: LEN, blocks: BLOCKS, Scene }
