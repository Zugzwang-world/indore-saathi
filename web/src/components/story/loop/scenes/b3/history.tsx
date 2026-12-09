// Beat 3, step 2: "The history" (8,000 to 16,000 ms). The six ingredients pour into the arch; a ribbon of the 180 nights
// runs along the floor (festival nights gold, event nights violet, the monsoon's nights blue); the sheet fills with rows,
// a few dozen strips over a texture of the thousands behind them; tonight's three rows land at its foot. The hold: the
// full sheet, its three figures, "Tonight" at the foot.
import type { Summit } from '../../data'
import { AGENT_COLOR, RowStrip } from '../../cast'
import { PAL } from '../../cast/things/base'
import { figs } from '../../figs'
import { Count, phase, rush } from '../../kit'
import { MACHINE_BAYS, SHEET_BOX } from '../../sets'
import { Label, MUTED } from '../b2/props'

const RS = 0.8
const PITCH = 36
const FOOT = SHEET_BOX.y + SHEET_BOX.h - 26
const SHOWN = 7
const RIBBON = { x0: 200, x1: 1400, y: MACHINE_BAYS.history.ribbon.y, at: 9000, dur: 2600 }

/** Tonight's three rows at the foot of the sheet (beat 4 takes them from here). */
export const TONIGHT = {
  at: 12600,
  row: (i: number) => ({ x: SHEET_BOX.x + SHEET_BOX.w / 2, y: FOOT - (2 - i) * PITCH, s: RS }),
}

function Ribbon({ t, sm }: { t: number; sm: Summit }) {
  const k = phase(t, RIBBON.at, RIBBON.dur, 'linear')
  if (k <= 0) return null
  const cal = figs.history.calendar
  const n = cal.length
  const w = (RIBBON.x1 - RIBBON.x0) / n
  const ev = new Set((sm.history.events ?? []).map((e) => e.date))
  const paths: Record<string, string> = { plain: '', festival: '', event: '', rain: '' }
  const upto = Math.floor(n * k)
  for (let i = 0; i < upto; i++) {
    const d = cal[i]
    const kind = d.festival ? 'festival' : ev.has(d.date) ? 'event' : d.monsoon ? 'rain' : 'plain'
    const x = RIBBON.x0 + i * w
    paths[kind] += `M${x.toFixed(1)} ${RIBBON.y - 9}h${(w - 1.4).toFixed(2)}v18h${(-(w - 1.4)).toFixed(2)}z`
  }
  const fill: Record<string, string> = { plain: '#6E5D92', festival: '#F2C230', event: AGENT_COLOR.event_ops, rain: AGENT_COLOR.water }
  return <g>{Object.entries(paths).map(([kind, d]) => d && <path key={kind} d={d} fill={fill[kind]} opacity={kind === 'plain' ? 0.6 : 0.95} />)}</g>
}

/** A texture of thousands of rows: fine lines filling the sheet from the top, under the strips. */
function Texture({ k, uid }: { k: number; uid: string }) {
  if (k <= 0) return null
  const h = (SHEET_BOX.h - 3 * PITCH - 30) * k
  return (
    <g>
      <defs>
        <pattern id={`${uid}-rows`} width={14} height={7} patternUnits="userSpaceOnUse">
          <rect x={0} y={0} width={10} height={3} rx={1.5} fill="#B8A8D0" opacity={0.18} />
        </pattern>
      </defs>
      <rect x={SHEET_BOX.x + 6} y={SHEET_BOX.y + 6} width={SHEET_BOX.w - 12} height={h} fill={`url(#${uid}-rows)`} />
    </g>
  )
}

export function History({ t, say, sm, uid = 's2b3' }: { t: number; say: (k: string) => string; sm: Summit; uid?: string }) {
  if (t < 8000) return null
  const rows = figs.history.rows
  const stack = phase(t, 9400, 3200, 'linear')
  const counts = phase(t, 11600, 1300, 'linear')
  const tonight = phase(t, TONIGHT.at, 500, 'out')
  return (
    <g>
      <Ribbon t={t} sm={sm} />
      <Label x={800} y={RIBBON.y + 62} text={say('days')} size={34} o={phase(t, RIBBON.at + RIBBON.dur - 300, 300, 'out')} />
      <Texture k={stack} uid={uid} />
      {Array.from({ length: SHOWN }, (_, j) => {
        const at = 9400 + rush(j, SHOWN, 2400, 7)
        const p = phase(t, at, 500, 'out')
        if (p <= 0) return null
        const r = rows[j % rows.length]
        const y = SHEET_BOX.y + 30 + j * PITCH
        const changed = r ? r.x.map((v, i) => (v > 0 && i < 6 ? i : -1)).filter((i) => i >= 0) : []
        return <RowStrip key={j} x={SHEET_BOX.x + SHEET_BOX.w / 2} y={y - (1 - p) * 40} s={RS} o={p} shown={18} changed={changed} count={r?.y ?? 0} />
      })}
      <Label x={SHEET_BOX.x + SHEET_BOX.w / 2 + 366 * RS} y={SHEET_BOX.y - 14} text={say('col')} size={30} anchor="end" fill={MUTED} o={phase(t, 10000, 400, 'out')} />
      {counts > 0 && (
        <g>
          <Count to={say('places')} k={counts} x={1300} y={420} size={36} anchor="start" />
          <Count to={say('reports')} k={phase(t, 11900, 1300, 'linear')} x={1300} y={480} size={36} anchor="start" />
        </g>
      )}
      <Label x={SHEET_BOX.x - 20} y={TONIGHT.row(1).y + 10} text={say('tonight')} size={34} anchor="end" fill={PAL.amber} o={tonight} />
    </g>
  )
}
