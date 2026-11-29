// Chapter 6's two chart forms, drawn in plain SVG (no chart library): a line chart over the checkpoints with a
// crosshair readout, and a dumbbell (first come, first served against the chief). Thin marks, hairline grid, one axis,
// the emphasised series in the accent and the rest in greys, each labelled at its end; values in text tokens.
import { useId, useState, type CSSProperties } from 'react'
import { useWidth } from './reveal'

export interface Series { id: string; name: string; values: number[]; color: string; strong?: boolean }

const PAD = { l: 44, r: 112, t: 18, b: 40 }

function niceTicks(lo: number, hi: number, n = 4): number[] {
  const span = hi - lo || 1
  const raw = span / n
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const a = Math.floor(lo / step) * step
  const z = Math.ceil(hi / step - 1e-9) * step
  const out: number[] = []
  for (let v = a; v <= z + step * 0.001; v += step) out.push(Math.round(v * 1e6) / 1e6)
  return out
}

/** Lines over evenly spaced checkpoints. `fmt` prints a value; `lowerIsBetter` only words the axis note. */
export function LineChart({ x, xLabel, series, fmt, axisFmt = fmt, label, zero = false }: {
  x: (string | number)[]
  xLabel: string
  series: Series[]
  fmt: (v: number) => string
  axisFmt?: (v: number) => string
  label: string
  zero?: boolean
}) {
  const uid = useId()
  const [box, W] = useWidth<HTMLDivElement>(520)
  const H = W < 420 ? 230 : 260
  const [hover, setHover] = useState<number | null>(null)
  const all = series.flatMap((s) => s.values)
  let lo = zero ? 0 : Math.min(...all)
  let hi = Math.max(...all)
  const padv = (hi - lo) * 0.12 || 0.1
  lo = zero ? 0 : lo - padv
  hi += padv
  const ticks = niceTicks(lo, hi)
  lo = Math.min(lo, ticks[0])
  hi = Math.max(hi, ticks[ticks.length - 1])
  const px = (i: number) => PAD.l + (x.length === 1 ? 0 : (i * (W - PAD.l - PAD.r)) / (x.length - 1))
  const py = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b)
  const path = (vs: number[]) => vs.map((v, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join(' ')
  // End labels: spread so they never overlap (leader lines from the line's end to the label).
  const ends = series.map((s) => ({ s, y: py(s.values[s.values.length - 1]) })).sort((a, b) => a.y - b.y)
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 17) ends[i].y = ends[i - 1].y + 17
  const xEnd = px(x.length - 1)
  return (
    <div className="ln-chart" ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={label} onPointerLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="ln-grid" x1={PAD.l} x2={xEnd} y1={py(t)} y2={py(t)} />
            <text className="ln-tick" x={PAD.l - 8} y={py(t) + 4} textAnchor="end">{axisFmt(t)}</text>
          </g>
        ))}
        {x.map((v, i) => <text key={i} className="ln-tick" x={px(i)} y={H - PAD.b + 20} textAnchor="middle">{v}</text>)}
        <text className="ln-axis" x={(PAD.l + xEnd) / 2} y={H - 4} textAnchor="middle">{xLabel}</text>
        {hover !== null && <line className="ln-cross" x1={px(hover)} x2={px(hover)} y1={PAD.t} y2={H - PAD.b} />}
        {[...series].sort((a, b) => Number(a.strong ?? false) - Number(b.strong ?? false)).map((s) => (
          <g key={s.id} className={`ln-series${s.strong ? ' strong' : ''}`} style={{ '--c': s.color } as CSSProperties}>
            <path className="ln-line" d={path(s.values)} pathLength={1} />
            {s.values.map((v, i) => <circle key={i} className="ln-dot" cx={px(i)} cy={py(v)} r={s.strong ? 5 : 3.5} style={{ '--d': `${0.25 + (i / Math.max(1, x.length - 1)) * 0.9}s` } as CSSProperties} />)}
          </g>
        ))}
        {ends.map(({ s, y }) => {
          const y0 = py(s.values[s.values.length - 1])
          return (
            <g key={s.id} className={`ln-end${s.strong ? ' strong' : ''}`} style={{ '--c': s.color } as CSSProperties}>
              {Math.abs(y - y0) > 2 && <path className="ln-leader" d={`M${xEnd + 7} ${y0} L${xEnd + 14} ${y}`} />}
              <text x={xEnd + 16} y={y + 4}>{s.strong ? `${s.name} ${fmt(s.values[s.values.length - 1])}` : s.name}</text>
            </g>
          )
        })}
        {x.map((_, i) => (
          <rect key={i} className="ln-hit" x={px(i) - (W - PAD.l - PAD.r) / Math.max(1, x.length - 1) / 2} y={PAD.t} width={(W - PAD.l - PAD.r) / Math.max(1, x.length - 1)} height={H - PAD.t - PAD.b}
            tabIndex={0} aria-label={`${x[i]} ${xLabel}: ${series.map((s) => `${s.name} ${fmt(s.values[i])}`).join(', ')}`}
            onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} />
        ))}
      </svg>
      {hover !== null && (
        <div className="ln-tip" role="status" id={uid} style={{ left: `${(px(hover) / W) * 100}%` }}>
          <p className="ln-tip-x">{x[hover]} {xLabel}</p>
          {[...series].sort((a, b) => Number(b.strong ?? false) - Number(a.strong ?? false)).map((s) => (
            <p key={s.id} style={{ '--c': s.color } as CSSProperties}><i /><b>{fmt(s.values[hover])}</b><span>{s.name}</span></p>
          ))}
        </div>
      )}
    </div>
  )
}

/** One row per checkpoint: the grey dot is first come, first served, the accent dot the chief; the gap between them is
 *  what the chief saves. */
export function Dumbbell({ rows, fmt, label, unit, lowerIsBetter = true }: {
  rows: { key: string; label: string; a: number; b: number }[]
  fmt: (v: number) => string
  label: string
  unit: string
  lowerIsBetter?: boolean
}) {
  const [box, w] = useWidth<HTMLDivElement>(520)
  const vals = rows.flatMap((r) => [r.a, r.b])
  const lo0 = Math.min(...vals)
  const hi0 = Math.max(...vals)
  const ticks = niceTicks(Math.max(0, lo0 - (hi0 - lo0) * 0.25), hi0 + (hi0 - lo0) * 0.1, 4)
  const lo = ticks[0]
  const hi = ticks[ticks.length - 1]
  const L = 70
  const Rr = 58
  const row = 34
  const h = rows.length * row + 40
  const px = (v: number) => L + ((v - lo) / (hi - lo || 1)) * (w - L - Rr)
  return (
    <div className="ln-chart" ref={box}>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={label}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="ln-grid" x1={px(t)} x2={px(t)} y1={6} y2={h - 30} />
            <text className="ln-tick" x={px(t)} y={h - 12} textAnchor="middle">{fmt(t)}</text>
          </g>
        ))}
        <text className="ln-axis" x={w - 4} y={h - 12} textAnchor="end">{unit}</text>
        {rows.map((r, i) => {
          const y = 22 + i * row
          const better = lowerIsBetter ? r.b < r.a : r.b > r.a
          const bLeft = r.b <= r.a
          return (
            <g key={r.key} className="ln-db" style={{ '--d': `${0.15 + i * 0.12}s` } as CSSProperties}>
              <text className="ln-db-l" x={L - 12} y={y + 4} textAnchor="end">{r.label}</text>
              <line className="ln-db-bar" x1={px(r.a)} x2={px(r.b)} y1={y} y2={y} />
              <circle className="ln-db-a" cx={px(r.a)} cy={y} r={5}><title>{`First come, first served: ${fmt(r.a)} ${unit}`}</title></circle>
              <circle className="ln-db-b" cx={px(r.b)} cy={y} r={6}><title>{`The chief: ${fmt(r.b)} ${unit}`}</title></circle>
              <text className="ln-db-va" x={px(r.a) + (bLeft ? 10 : -10)} y={y + 4} textAnchor={bLeft ? 'start' : 'end'}>{fmt(r.a)}</text>
              {Math.abs(px(r.a) - px(r.b)) > 26 && <text className={`ln-db-v${better ? ' good' : ''}`} x={px(r.b) + (bLeft ? -11 : 11)} y={y + 4} textAnchor={bLeft ? 'end' : 'start'}>{fmt(r.b)}</text>}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
