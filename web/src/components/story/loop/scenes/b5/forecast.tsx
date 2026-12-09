// Beat 5, step 1: "Tonight's forecast" (8 s). Where a report is likely tonight, and how likely. The models (beat 4's
// lanterns) pour their light on the city: first the four places that are likely on any evening like this one, in the models'
// violet-white; then "Summit tonight" lands and BCC's pool grows from nothing, in amber, because the reports and the summit
// changed it; the parking road's chance goes from about one evening in ten to about three. The legend says it once, large.
// Every number is summit's own (summit.tonight) or fig(). Timeline: docs/loop2/lanes/S1.md. Blocking: the rank climb is
// hidden until the storyboard.
import type { SceneArgs } from '../../engine/types'
import { C, FONT_DISPLAY } from '../../engine/kit'
import { CalendarPage, Lantern, Pool, StreetLamp, TenEvenings } from '../../cast'
import { Camera, phase, sway, type Shot } from '../../kit'
import { CITY_ANCHORS, CitySet } from '../../sets'

export const LEN = 8000
export const FIGURE_AT = 6000
export const KEYS = [1500, 4400, 5600]

export const MODEL_LIGHT = '#DCD2FF'
export const AMBER = C.accent

/** A tilt down from the lanterns to the city. */
export const SHOTS: Shot[] = [
  { at: 0, x: 800, y: 360, zoom: 1 },
  { at: 200, x: 800, y: 360, zoom: 1 },
  { at: 1400, x: 800, y: 470, zoom: 1, ease: 'inOut' },
]

export const LANTERNS = [
  { x: 560, y: 40, kind: 'demand' as const, agent: 'event_ops' as const },
  { x: 800, y: 20, kind: 'ttf' as const, agent: 'sanitation' as const },
  { x: 1040, y: 40, kind: 'demand' as const, agent: 'women_safety' as const },
]

const place = (id: string) => CITY_ANCHORS[id] ?? CITY_ANCHORS.bcc
const CAL = { x: 1330, y: 250 }

/** The forecast's picture at t (step 1's ms); `fade` takes its extras (lanterns, calendar, legend) away in step 2. */
export function Forecast({ a, t, fade = 0 }: { a: SceneArgs; t: number; fade?: number }) {
  const tn = a.summit.tonight
  const shared = tn.with.filter((w) => w.place_id !== 'bcc' && tn.without.some((o) => o.place_id === w.place_id))
  const bcc = tn.with.find((w) => w.place_id === 'bcc')
  const B = place('bcc')
  const road = tn.road
  const keep = 1 - fade
  const day = a.fig('SUMMIT_DAY').split(' ')
  const cal = phase(t, 3300, 300, 'snap') * keep
  const ribbon = phase(t, 3600, 400, 'out')
  const toBcc = phase(t, 4000, 400, 'inOut')
  const drop = phase(t, 5000, 300, 'in')
  return (
    <g>
      {LANTERNS.map((l, i) => (
        <Lantern key={i} x={l.x} y={l.y + 4 * sway(30 + i, a.life, 0.3)} s={0.9} kind={l.kind} agent={l.agent}
          lit={0.4 + 0.6 * phase(t, 200 + i * 120, 1200, 'inOut')} k={keep} />
      ))}
      {shared.map((w, i) => {
        const p = place(w.place_id)
        const start = 1400 + i * 150
        return (
          <g key={w.place_id}>
            <Pool x={p.x} y={p.y} s={p.s} chance={w.in10 / 10} k={phase(t, start, 700, 'out')} tilt={1} color={MODEL_LIGHT} />
            <TenEvenings x={p.x} y={p.y + 52 * p.s} s={0.42 * p.s} rows={2} lit={w.in10 * phase(t, 2400 + i * 120, 600, 'inOut')} color={MODEL_LIGHT} o={phase(t, 2400 + i * 120, 200)} />
          </g>
        )
      })}
      {bcc && (
        <g>
          <Pool x={B.x} y={B.y} s={B.s} chance={bcc.in10 / 10} k={phase(t, 4400, 500, 'snap')} tilt={1} color={AMBER} />
          <TenEvenings x={B.x} y={B.y + 52 * B.s} s={0.42 * B.s} rows={2} lit={bcc.in10 * phase(t, 4600, 800, 'inOut')} color={AMBER} o={phase(t, 4600, 200)} />
        </g>
      )}
      {/* The three report lights drop onto BCC; the parking road's evenings warm from before to after. */}
      {drop > 0 && drop < 1 && (['garbage', 'traffic', 'dark'] as const).map((id, i) => (
        <circle key={id} cx={B.x - 20 + i * 20} cy={B.y - 200 * (1 - drop)} r={7} fill={C.agent[id === 'garbage' ? 'sanitation' : id === 'traffic' ? 'traffic' : 'women_safety']} />
      ))}
      {t >= 5000 && (
        <g opacity={phase(t, 5000, 300)}>
          <StreetLamp x={B.x - 150} y={B.y + 6} s={0.16} on={0} pool={false} />
          <TenEvenings x={B.x - 150} y={B.y + 52 * B.s} s={0.42 * B.s} rows={2} color={AMBER}
            lit={(road.in10_before ?? 0) + ((road.in10_after ?? 0) - (road.in10_before ?? 0)) * phase(t, 5300, 400, 'snap')} />
        </g>
      )}
      {cal > 0 && (
        <g opacity={cal * (1 - 0.5 * toBcc)}>
          <CalendarPage x={CAL.x + (B.x + 90 - CAL.x) * toBcc} y={CAL.y + (B.y - 120 - CAL.y) * toBcc} s={0.8 - 0.3 * toBcc} r={-4 * (1 - toBcc)}
            day={day[0]} month={day[1]} weekday={a.fig('SUMMIT_WEEKDAY')} mark={ribbon} />
          <text x={CAL.x + (B.x + 90 - CAL.x) * toBcc} y={CAL.y + 110 + (B.y - 40 - CAL.y - 110) * toBcc} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={34} fill={AMBER} opacity={ribbon}>{a.say('summit_tonight')}</text>
        </g>
      )}
    </g>
  )
}

export function TonightsForecast(a: SceneArgs) {
  const t = a.t
  return (
    <g>
      <Camera t={t} view={a.view} shots={SHOTS} life={a.life} drift={t >= FIGURE_AT ? 2 : 0}>
        <CitySet time="night" view={a.view} uid="s1-b5" />
        <Forecast a={a} t={t} />
      </Camera>
      <text x={800} y={836} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={36} fill={C.fg} opacity={phase(t, 5400, 600, 'out')}>{a.say('legend')}</text>
      <text x={1560} y={876} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={28} fill={C.muted}>{a.say('label')}</text>
    </g>
  )
}
