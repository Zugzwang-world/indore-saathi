// Beat 2, step 1: "One report, taken apart" (0 to 8,000 ms). The dark road's card comes apart piece by piece (its place,
// its time, then the words Claude reads), each marked red, lifted and dropped into its jar as beads; then the city adds
// what it knows through its window: the calendar page, the dry sky, its board of open issues. The hold: the card an
// outline, the jars holding 6, 3, 3, 3 and 3, the three moved signals with their before and after.
// What is drawn here: the step's own words and the window's acting; the card, its pieces and the beads are card.tsx and
// beads.tsx, shared with step 2.
import type { Summit } from '../../data'
import { phase } from '../../kit'
import { landOf } from './beads'
import { AMBER3, HOVER, PASSES, WINDOW, STEP1_END } from './model'
import { Callout, Label } from './props'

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

export function Apart({ t, sm, say }: { t: number; sm: Summit; say: (k: string) => string }) {
  const dark = sm.reports.find((r) => r.id === 'dark')
  if (!dark) return null
  const leave = 1 - phase(t, STEP1_END, 320, 'in')
  if (leave <= 0) return null
  const words = PASSES.dark.pieces[2]
  return (
    <g>
      <Label x={WINDOW.x - 104} y={206} text={say('from_city')} size={40} anchor="end" weight={800} o={leave * phase(t, PASSES.dark.city - 500, 360, 'out')} />
      {CALLOUTS.map((c) => {
        const m = dark.moved.find((q) => q.key === c.key)
        if (!m) return null
        const land = landOf(sm, 'dark', c.key)
        const held = land + 120 + 420
        return (
          <g key={c.key} opacity={leave * phase(t, held - 200, 300, 'out')}>
            <Label x={c.x} y={c.y - 40} text={m.name} size={32} weight={800} />
            <Callout x={c.x + 34} y={c.y - 42} anchor="start" name="" before={String(m.before)} after={String(m.after)} k={phase(t, held, 500, 'linear')}
              o={c.key === KEEP ? 1 : 1 - phase(t, held + 1300, 400, 'inOut')} pair={c.key === KEEP} />
          </g>
        )
      })}
    </g>
  )
}
