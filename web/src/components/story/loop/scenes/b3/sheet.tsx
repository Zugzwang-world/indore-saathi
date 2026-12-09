// Beat 3's sheet (B14 S2, list 3): the history as row strips, never square cells. Every strip is the one row's own rail
// and beads, small (b2/rows.tsx's geometry at STRIP.s), laid four across and 31 down in SETS's SHEET_BOX as one
// repeating texture of FIGS's real rows; it fills strip by strip from the first (the one row, shrunk into its place) as
// the counts run. Above it, the ribbon of 180 nights lights in step; tonight is the next night, amber. Batched for the
// frame budget: one pattern tile and two clips, whatever the fill.
import { LAMP, TIME, WOOD } from '../../art'
import { figs } from '../../figs'
import { SHEET_BOX } from '../../sets'
import { cellDx } from '../b2/model'
import { beadState } from './row'

/** A strip: the rail at s 0.22 (173 by 8), its centre; four across, 12 apart down. */
export const STRIP = { s: 0.22, cols: 4, pitchY: 12, colW: SHEET_BOX.w / 4 }
export const STRIP_ROWS = Math.floor(SHEET_BOX.h / STRIP.pitchY)
export const STRIP_N = STRIP.cols * STRIP_ROWS
/** Strip n's rail centre (row-major: across, then down). */
export const stripAt = (n: number) => ({
  x: SHEET_BOX.x + STRIP.colW * ((n % STRIP.cols) + 0.5),
  y: SHEET_BOX.y + STRIP.pitchY * (Math.floor(n / STRIP.cols) + 0.5),
})
/** The ribbon of nights above the sheet: 180 ticks across its width, tonight the 181st just past its end. */
export const RIBBON = { y: SHEET_BOX.y - 22, h: 12, n: 180 }

const ROWS = figs.history.rows
const r1 = (n: number) => Math.round(n * 10) / 10

/** The tile: four strips stacked, each a different real row from FIGS (the texture repeats across the sheet). */
function StripTile({ id }: { id: string }) {
  const s = STRIP.s
  const w = 788 * s, h = 36 * s
  return (
    <pattern id={id} x={SHEET_BOX.x} y={SHEET_BOX.y} width={STRIP.colW} height={STRIP.pitchY * 4} patternUnits="userSpaceOnUse">
      {[0, 1, 2, 3].map((j) => {
        const row = ROWS[(j * 5 + 3) % ROWS.length]
        const cx = STRIP.colW / 2, cy = STRIP.pitchY * (j + 0.5)
        return (
          <g key={j}>
            <rect x={r1(cx - w / 2)} y={r1(cy - h / 2 + 1)} width={r1(w)} height={r1(h - 1)} rx={1.5} fill={WOOD.base} />
            <rect x={r1(cx - w / 2)} y={r1(cy - h / 2 + 1)} width={r1(w)} height={1} fill={WOOD.lit} opacity={0.8} />
            {row.x.map((v, i) => (
              <circle key={i} cx={r1(cx + s * cellDx(i))} cy={r1(cy)} r={2.5} fill={beadState(v, i) === 'lit' ? '#F2EAFF' : '#2A3550'} />
            ))}
          </g>
        )
      })}
    </pattern>
  )
}

/** The ribbon's ticks as one path. */
const TICKS = (() => {
  const step = SHEET_BOX.w / RIBBON.n
  let d = ''
  for (let i = 0; i < RIBBON.n; i++) d += `M${r1(SHEET_BOX.x + step * (i + 0.2))} ${RIBBON.y - RIBBON.h / 2}h${r1(step * 0.6)}v${RIBBON.h}h${r1(-step * 0.6)}z`
  return d
})()

/** The sheet at fill k (0..1 of its strips lit, the first lit at the first strip), the ribbon at the same k; `o` the
 *  whole; `tonight` 0..1 lights tonight's night amber. */
export function Sheet({ k, o = 1, tonight = 0, uid }: { k: number; o?: number; tonight?: number; uid: string }) {
  if (o <= 0) return null
  const n = k * STRIP_N
  const full = Math.floor(n / STRIP.cols) // whole lines of strips lit
  const part = (n - full * STRIP.cols) / STRIP.cols // the share of the next line
  const pid = `s2-strips-${uid}`
  return (
    <g opacity={o}>
      <defs>
        <StripTile id={pid} />
        <clipPath id={`${pid}-lit`}>
          <rect x={SHEET_BOX.x} y={SHEET_BOX.y} width={SHEET_BOX.w} height={full * STRIP.pitchY} />
          <rect x={SHEET_BOX.x} y={SHEET_BOX.y + full * STRIP.pitchY} width={SHEET_BOX.w * part} height={STRIP.pitchY} />
        </clipPath>
        <clipPath id={`${pid}-rib`}><rect x={SHEET_BOX.x} y={RIBBON.y - 10} width={SHEET_BOX.w * Math.min(1, k * 1.0)} height={20} /></clipPath>
      </defs>
      {/* the sheet's backing: dark, its strips waiting faintly */}
      <rect x={SHEET_BOX.x - 8} y={SHEET_BOX.y - 6} width={SHEET_BOX.w + 16} height={STRIP_ROWS * STRIP.pitchY + 12} rx={4} fill={TIME.machine.far} opacity={0.85} />
      <rect x={SHEET_BOX.x} y={SHEET_BOX.y} width={SHEET_BOX.w} height={STRIP_ROWS * STRIP.pitchY} fill={`url(#${pid})`} opacity={0.16} />
      {k > 0 && <rect x={SHEET_BOX.x} y={SHEET_BOX.y} width={SHEET_BOX.w} height={STRIP_ROWS * STRIP.pitchY} fill={`url(#${pid})`} clipPath={`url(#${pid}-lit)`} />}
      {/* the ribbon of 180 nights: dark glass, lighting warm in step with the sheet */}
      <path d={TICKS} fill={TIME.machine.far} stroke={WOOD.shade} strokeWidth={1} />
      {k > 0 && <path d={TICKS} fill={LAMP.glass} clipPath={`url(#${pid}-rib)`} />}
      <rect x={SHEET_BOX.x + SHEET_BOX.w + 4} y={RIBBON.y - RIBBON.h / 2 - 2} width={5} height={RIBBON.h + 4} rx={1} fill={LAMP.amber} opacity={0.25 + 0.75 * tonight} />
    </g>
  )
}
