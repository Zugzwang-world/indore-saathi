// Beat 3, step 1: "What we put in" (0 to 8,000 ms). Inside the great arch the six ingredients of the simulation arrive one
// by one, each a small thing and its words: the 56 real places, the real festival dates, the monsoon's rain, the events at
// the venues, how a city behaves, the people and the crews. They hold, three over three, until step 2 pours them in.
import { NightTile, Pin, Token } from '../../cast'
import { phase } from '../../kit'
import { SHEET_BOX } from '../../sets'
import { Label } from '../b2/props'

const COLS = [SHEET_BOX.x + 80, SHEET_BOX.x + SHEET_BOX.w / 2, SHEET_BOX.x + SHEET_BOX.w - 80]
const ROWS = [SHEET_BOX.y + 70, SHEET_BOX.y + 250]

/** The six, in the order they arrive (the group-arrival offsets of STUDY 11, over 2,400 ms from 1,700). */
export const INGREDIENTS = [
  { key: 'places_real', at: 1700 },
  { key: 'festivals', at: 2470 },
  { key: 'monsoon', at: 2710 },
  { key: 'events', at: 2900 },
  { key: 'behaves', at: 3070 },
  { key: 'people', at: 4100 },
] as const

export const ingredientAt = (i: number) => ({ x: COLS[i % 3], y: ROWS[Math.floor(i / 3)] })

/** How far step 2 has poured an ingredient in (0 resting, 1 gone into the sheet). */
export const pourOf = (t: number, i: number) => phase(t, 8100 + i * 160, 600, 'in')

function Thing({ k, x, y }: { k: string; x: number; y: number }) {
  switch (k) {
    case 'places_real':
      return <g>{[-40, 0, 40].map((dx, j) => <Pin key={j} x={x + dx} y={y + (j === 1 ? -10 : 6)} s={0.8} />)}</g>
    case 'festivals':
      return <g>{[-30, 0, 30].map((dx, j) => <NightTile key={j} x={x + dx} y={y} s={1.2} kind={j === 1 ? 'festival' : 'plain'} />)}</g>
    case 'monsoon':
      return <Token x={x} y={y} bucket="weather" changed={0} />
    case 'events':
      return <g>{[-30, 0, 30].map((dx, j) => <NightTile key={j} x={x + dx} y={y} s={1.2} kind={j === 2 ? 'large' : 'event'} />)}</g>
    case 'behaves':
      return <Token x={x} y={y} bucket="now" changed={0} />
    default:
      return <Token x={x} y={y} bucket="time" changed={0} />
  }
}

export function PutIn({ t, say }: { t: number; say: (k: string) => string }) {
  if (t > 9600) return null
  return (
    <g>
      {INGREDIENTS.map((g, i) => {
        const p = phase(t, g.at, 500, 'out')
        if (p <= 0) return null
        const pour = pourOf(t, i)
        const { x, y } = ingredientAt(i)
        const lift = (1 - p) * 24
        return (
          <g key={g.key} opacity={p * (1 - pour)}>
            <g transform={`translate(0 ${lift + pour * 200})`}>
              <Thing k={g.key} x={x} y={y} />
              <Label x={x} y={y + 74} text={say(g.key)} size={30} />
            </g>
          </g>
        )
      })}
    </g>
  )
}
