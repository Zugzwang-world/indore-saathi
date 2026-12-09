// Beat 2, step 1: "One report, taken apart" (0 to 8,000 ms). The dark road's card comes apart piece by piece (its place,
// its time, then the words Claude reads), each marked red, lifted and dropped into its jar as beads; then the city adds
// what it knows through its window: the calendar page, the dry sky, its board of open issues. The hold: the card an
// outline, the jars holding 6, 3, 3, 3 and 3, the three moved signals with their before and after.
// What is drawn here: the step's own words and the window's acting; the card, its pieces and the beads are card.tsx and
// beads.tsx, shared with step 2.
import type { Summit } from '../../data'
import { phase } from '../../kit'
import { landOf } from './beads'
import { CARD, PASSES, WINDOW, slotAt, STEP1_END } from './model'
import { Callout, Label, MUTED } from './props'

/** The staging light: the room dims while the dark road's pieces lead, and comes back after the city has spoken. */
export const dimAt = (t: number) => 1 - 0.4 * phase(t, 500, 300, 'inOut') + 0.4 * phase(t, 6000, 400, 'inOut')

/** The window's acting: the page tips forward as it gives its beads, the board gains its stroke. */
export function windowAt(t: number, sm: Summit): { tip: number; ticks: number } {
  // each pass's city side: the page tips just before its beads leave, then settles back
  let tip = 0
  for (const id of ['dark', 'garbage', 'traffic'] as const) {
    const c = PASSES[id].city
    tip = Math.max(tip, phase(t, c - 120, 220, 'out') - phase(t, c + 500, 400, 'inOut'))
  }
  const backlog = landOf(sm, 'dark', 'backlog')
  const ticks = phase(t, backlog - 420, 300, 'out')
  return { tip, ticks }
}

/** The three moved signals the brief names, each with its before and after, landing as its bead does. */
const CALLOUTS: { key: string; x: number; y: number }[] = [
  { key: 'c1', x: 300, y: 486 },
  { key: 'lights_out', x: 1170, y: 486 },
  { key: 'backlog', x: 1432, y: 486 },
]

export function Apart({ t, sm, say }: { t: number; sm: Summit; say: (k: string) => string }) {
  const dark = sm.reports.find((r) => r.id === 'dark')
  if (!dark) return null
  const leave = 1 - phase(t, STEP1_END, 320, 'in')
  if (leave <= 0) return null
  const place = PASSES.dark.pieces[0]
  const words = PASSES.dark.pieces[2]
  return (
    <g>
      <Label x={CARD.x - 260} y={160} text={say('from_report')} size={34} anchor="start" o={leave * phase(t, place.lift, 320, 'out')} />
      <Label x={WINDOW.x - 210} y={150} text={say('from_city')} size={34} anchor="end" o={leave * phase(t, PASSES.dark.city - 100, 320, 'out')} />
      <Label x={CARD.x + 260} y={CARD.y + 152} text={say('reads')} size={30} anchor="end" fill={MUTED} o={leave * phase(t, words.red - 200, 320, 'out')} />
      {CALLOUTS.map((c) => {
        const m = dark.moved.find((q) => q.key === c.key)
        if (!m) return null
        const land = landOf(sm, 'dark', c.key)
        const cells = sm.row
        const cell = cells.findIndex((q) => q.key === c.key)
        if (cell < 0) return null
        const bucket = cells[cell].bucket
        const k = cells.filter((q, i) => q.bucket === bucket && i < cell).length
        const slot = slotAt(bucket, k)
        return (
          <Callout key={c.key} x={c.key === 'c1' ? c.x : slot.x + (c.key === 'lights_out' ? 96 : -96)} y={c.y} name={m.name} before={String(m.before)} after={String(m.after)}
            k={phase(t, land, 700, 'linear')} o={leave} to={slot} />
        )
      })}
    </g>
  )
}
