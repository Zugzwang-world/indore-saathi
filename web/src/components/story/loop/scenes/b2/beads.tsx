// Every bead of beat 2 (B14 S2): the three reports' 18 signals each, dropping into their jars, resting, rising into their
// rows. One path per bead through both steps (model.ts's beadAt), so the same object moves (STUDY 16).
import type { Summit, SummitReportId } from '../../data'
import { sway } from '../../kit'
import { PASSES, beadAt, cellsOf, headY, jarX, spawnOf, type Cell } from './model'
import { AMBER, Bead, BeadLight, Label } from './props'

const IDS: SummitReportId[] = ['dark', 'garbage', 'traffic']
export const stateOf = (c: Cell): 'dark' | 'lit' | 'amber' => (!c.lit ? 'dark' : c.moved ? 'amber' : 'lit')

export interface BeadView { id: SummitReportId; c: Cell; x: number; y: number; s: number; o: number; sx: number; sy: number; state: 'dark' | 'lit' | 'amber'; inVessel: boolean }

/** Every bead at t. */
export function beadsAt(t: number, sm: Summit): BeadView[] {
  const out: BeadView[] = []
  for (const id of IDS) {
    const cells = cellsOf(sm, id)
    const pass = PASSES[id]
    for (const c of cells) {
      const b = beadAt(t, pass, c, cells)
      if (!b.shown) continue
      out.push({ id, c, x: b.x, y: b.y, s: b.s, o: b.o, sx: b.sx, sy: b.sy, state: stateOf(c), inVessel: b.inRow === 0 })
    }
  }
  return out
}

/** When a bead lands in its jar (for its callout or its riding words). */
export function landOf(sm: Summit, id: SummitReportId, key: string): number {
  const cells = cellsOf(sm, id)
  const c = cells.find((q) => q.key === key)
  if (!c) return Infinity
  const sp = spawnOf(PASSES[id], c, cells)
  return sp.at + sp.dur
}

export function Beads({ t, life, sm }: { t: number; life: number; sm: Summit }) {
  const bs = beadsAt(t, sm)
  return (
    <g>
      {bs.map((b) => (
        <Bead key={`${b.id}-${b.c.i}`} x={b.x} y={b.y} s={b.s} o={b.o} sx={b.sx} sy={b.sy} bucket={b.c.bucket} state={b.state}
          glow={1 + 0.25 * sway(b.c.i * 7 + 3, life, 0.3)} />
      ))}
      {/* a few values ride their beads as they drop, then leave: named once */}
      {bs.filter((b) => b.c.ride && b.id === 'dark').map((b) => {
        const land = landOf(sm, b.id, b.c.key)
        const o = Math.min(1, Math.max(0, (t - (land - 200)) / 120)) * Math.max(0, 1 - Math.max(0, t - (land + 600)) / 200)
        if (o <= 0 || b.s < 0.9) return null
        // named once, over its vessel's mouth, one line a value
        return <Label key={`r${b.c.i}`} x={jarX(b.c.bucket)} y={headY(b.c.bucket) - 52 - (b.c.k % 2) * 44} text={b.c.ride ?? ''} size={36} fill={AMBER} weight={800} o={o} />
      })}
    </g>
  )
}

export function BeadLights({ t, sm }: { t: number; sm: Summit }) {
  return <g>{beadsAt(t, sm).map((b) => <BeadLight key={`${b.id}-${b.c.i}`} x={b.x} y={b.y} s={b.s} o={b.o} state={b.state} />)}</g>
}
