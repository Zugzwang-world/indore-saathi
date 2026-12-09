// Beat 2, step 1: "One report, taken apart" (0 to 8,000 ms). The dark road's card comes apart piece by piece (its place,
// its time, then the words Claude reads), each marked red, lifted and dropped into its jar as beads; then the city adds
// what it knows through its window: the calendar page, the dry sky, its board of open issues. The hold: the card an
// outline, the jars holding 6, 3, 3, 3 and 3, the three moved signals with their before and after.
// What is drawn here: the step's own words and the window's acting; the card, its pieces and the beads are card.tsx and
// beads.tsx, shared with step 2.
import type { ReactNode } from 'react'
import type { Summit } from '../../data'
import { phase } from '../../kit'
import { landOf } from './beads'
import { AMBER3, CARD, HOVER, PASSES, TARGET, WINDOW, STEP1_END, arcPt, fall, flyEnd, jarX, mouth } from './model'
import { GLASS, PAPER } from '../../art'
import { Callout, Label, MUTED, RED } from './props'

/** The card's own words (its labels): the camera pulls back rather than panning, so they stay whole in frame throughout. */
export const cardWordsAt = (_t: number) => 1

/** The staging light: the room dims while the dark road's pieces lead, and comes back after the city has spoken. */
export const dimAt = (t: number) => 1 - 0.4 * phase(t, 500, 300, 'inOut') + 0.4 * phase(t, PASSES.dark.city - 400, 400, 'inOut')

/** The window's acting: its own light comes up for the city's act; the page tips forward as it gives its beads, the
 *  moon brightens as the dry sky gives its, the board gains its stroke. */
export function windowAt(t: number, sm: Summit): { tip: number; ticks: number; light: number; moon: number } {
  // each pass's city side: the page tips just before its beads leave, then settles back
  let tip = 0
  for (const id of ['dark', 'garbage', 'traffic'] as const) {
    const c = PASSES[id].city
    tip = Math.max(tip, phase(t, c - 120, 220, 'out') - phase(t, c + 500, 400, 'inOut'))
  }
  const backlog = landOf(sm, 'dark', 'backlog')
  const ticks = phase(t, backlog - 420, 300, 'out')
  const c = PASSES.dark.city
  let light = phase(t, c - 650, 450, 'out') * (1 - 0.55 * phase(t, 7300, 600, 'inOut'))
  for (const id of ['garbage', 'traffic'] as const) light = Math.max(light, 0.6 * (phase(t, PASSES[id].city - 200, 200, 'out') - phase(t, PASSES[id].city + 500, 400, 'inOut')))
  const moon = phase(t, c + 450 - 180, 220, 'out') - phase(t, c + 450 + 350, 400, 'inOut')
  return { tip, ticks, light, moon }
}

/** The three moved signals the brief names, each with its before and after, landing as its bead does. */
/** Each moved token, held up above its vessel, carries its own before and after: its name over it, its value beside it. */
const CALLOUTS = AMBER3.map((key) => ({ key, ...HOVER[key] }))
/** The one comparison kept at the hold (the lead's list 3): the city's own act, the last to land. The other two tick
 *  from before to after as they land, then their numbers go and their amber beads keep the change. */
const KEEP = 'backlog'
/** "From the city" captions the window the city's things leave from (list 8: it names the tokens, not a vessel). */
const CITY_CAP = { x: WINDOW.x - 80, y: 178 }
/** The two headings, one size (list 9). */
const HEAD = 40
const HEAD_Y = CARD.y + 164

/** The city adds what it knows, as an act (the lead's list 4): an object leaves the window on an arc, lands on its
 *  vessel's mouth with a small squash and bounce, and sinks in. `dur` the flight; `lift` the arc; `drift` eases it like
 *  a cloud instead of a fall. */
function Dropped({ t, at, dur, from, to, lift, drift = false, children }: {
  t: number; at: number; dur: number; from: { x: number; y: number }; to: { x: number; y: number }; lift: number; drift?: boolean; children: ReactNode
}) {
  const u = (t - at) / dur
  if (u <= 0) return null
  const bounce = Math.min(1, Math.max(0, (t - at - dur) / 280))
  const sink = Math.min(1, Math.max(0, (t - at - dur - 280) / 320))
  if (sink >= 1) return null
  const e = drift ? phase(t, at, dur, 'inOut') : fall(u)
  const p = u >= 1 ? to : arcPt(from, to, e, lift)
  const sq = 1 - 0.26 * Math.sin(Math.PI * bounce)
  return (
    <g opacity={phase(t, at, 160, 'out') * (1 - sink)}
      transform={`translate(${p.x} ${p.y - 6 * Math.sin(Math.PI * bounce) + 30 * sink}) scale(${(1 / Math.sqrt(sq)) * (1 - 0.4 * sink)} ${sq * (1 - 0.4 * sink)})`}>
      {children}
    </g>
  )
}

/** The calendar's page for the evening (a sheet with its ruled days) and the night's cloud. Drawn with their foot at 0. */
const Page = () => (
  <g>
    <rect x={-26} y={-58} width={52} height={58} rx={5} fill={PAPER.base} />
    <rect x={-26} y={-58} width={52} height={14} rx={5} fill={MUTED} />
    <path d="M-17 -32H17M-17 -21H17M-17 -10H8" stroke={MUTED} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
  </g>
)
const Cloud = () => (
  <g fill={GLASS.reflect}>
    <circle cx={-22} cy={-16} r={16} /><circle cx={2} cy={-26} r={22} /><circle cx={26} cy={-15} r={15} />
    <rect x={-38} y={-16} width={78} height={16} rx={8} />
  </g>
)

function CityAct({ t }: { t: number }) {
  const c = PASSES.dark.city
  const cal = mouth('calendar'), sky = mouth('weather')
  return (
    <g>
      <Dropped t={t} at={c - 150} dur={650} from={{ x: WINDOW.x - 40, y: WINDOW.y + 60 }} to={{ x: cal.x, y: cal.y + 6 }} lift={0.3}><Page /></Dropped>
      <Dropped t={t} at={c + 200} dur={900} from={{ x: WINDOW.x + 44, y: WINDOW.y - 48 }} to={{ x: sky.x, y: sky.y + 4 }} lift={0.12} drift><Cloud /></Dropped>
    </g>
  )
}

export function Apart({ t, sm, say }: { t: number; sm: Summit; say: (k: string) => string }) {
  const dark = sm.reports.find((r) => r.id === 'dark')
  if (!dark) return null
  const leave = 1 - phase(t, STEP1_END, 320, 'in')
  if (leave <= 0) return null
  const words = PASSES.dark.pieces[2]
  return (
    <g>
      <CityAct t={t} />
      {/* the two headings over their own vessels only (list 11): the report's over Recent reports and Time, the city's over
          its calendar and Weather; The city right now holds both kinds, so it keeps its own name and no heading */}
      <Label x={(jarX('recent') + jarX('time')) / 2} y={HEAD_Y} text={say('from_report')} size={HEAD} weight={900} o={leave * phase(t, 2700, 400, 'out')} />
      <Label x={(jarX('calendar') + jarX('weather')) / 2} y={HEAD_Y} text={say('from_city')} size={HEAD} weight={900} o={leave * phase(t, PASSES.dark.city - 500, 360, 'out')} />
      {/* the card's three red tags stay, resting on the lips of the vessels their pieces went into */}
      {PASSES.dark.pieces.map((p) => {
        const m = mouth(TARGET[p.from])
        const k = leave * phase(t, flyEnd(p) + 120, 300, 'out')
        return k > 0 ? <rect key={p.from} x={m.x - 26} y={m.y - 7 - 8 * (1 - k)} width={52} height={12} rx={6} fill={RED} opacity={k} /> : null
      })}
      {CALLOUTS.map((c) => {
        const m = dark.moved.find((q) => q.key === c.key)
        if (!m) return null
        const land = landOf(sm, 'dark', c.key)
        const held = land + 120 + 420
        return (
          <g key={c.key} opacity={leave * phase(t, held - 200, 300, 'out')}>
            {/* the brief's two sub-captions only: a moved signal is named only where it is the one comparison */}
            {c.key === KEEP && <Label x={c.x} y={c.y - 52} text={m.name} size={32} weight={800} />}
            {c.key === KEEP && <Callout x={c.x + 46} y={c.y - 42} anchor="start" name="" before={String(m.before)} after={String(m.after)} k={phase(t, held, 500, 'linear')} />}
          </g>
        )
      })}
    </g>
  )
}
