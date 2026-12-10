// The horizon behind the loop (B14 LOOP list 3): Indore's skyline low on the horizon, with the BCC hall lit, in the ring's
// own units (the same viewBox as the Ring, so it sits exactly behind it), drawn outside the ring's box so ENGINE's move
// between sizes leaves it in place. Dusk on the arrival (the hall lit, the windows on); sunrise on the closing page (the
// sky going from indigo to peach, the sun's rim breaking above the horizon behind the loop, the night windows going out).
// The closing page's motion is CSS (ring.css: .lk-*), so the capture sets it to each frame's time. Fixed seeds, no clock.
import { useId, type CSSProperties, type ReactElement } from 'react'
import { LAMP, NIGHT, TIME, mixLab } from '../art'
import { Glow } from '../kit'

/** The horizon's height in the ring's units: level with the back of the ring, so the back stations stand against the city. */
export const HORIZON = -262
const H = HORIZON
/** BCC's door on the horizon, in the ring's units: over Forecast, so Forecast's beam and the crews reach it. */
const HALL_DX = -610
export const HALL = { x: 330 + HALL_DX, y: H - 8 }

/** A fixed far skyline: blocks of the city, low, as one silhouette row (a seed, the same every time). */
const FAR = (() => {
  const out: [number, number, number][] = []
  let x = -2600
  let i = 0
  while (x < 2600) {
    const w = 26 + ((i * 37) % 5) * 9
    const h = 12 + ((i * 53 + 7) % 9) * 5
    out.push([x, w, h])
    x += w + ((i * 11) % 3) * 4
    i++
  }
  return out
})()

/** The near row: a few blocks with windows, Rajwada's tiers on the left, a mast; x, width, height, windows across. */
const NEAR: [number, number, number, number][] = [
  [-1180, 70, 62, 3], [-1080, 54, 88, 2], [-940, 90, 48, 4], [-760, 60, 104, 2], [-600, 76, 70, 3],
  [-160, 58, 74, 2], [-70, 70, 56, 3], [560, 64, 92, 2], [660, 52, 60, 2], [820, 84, 78, 3], [1000, 60, 112, 2], [1140, 90, 54, 4],
]

export function Skyline(p: { tone: 'dusk' | 'dawn'; span?: [number, number]; sky?: [number, number]; at?: number; style?: CSSProperties; hall?: boolean; pulse?: number; panes?: number; sun?: boolean; skyTop?: number }): ReactElement {
  const id = useId().replace(/:/g, '')
  const dawn = p.tone === 'dawn'
  const D = TIME.arrival.sky
  const S = TIME.sunrise.sky
  const far = dawn ? mixLab(S[2][1], S[1][1], 0.45) : mixLab(D[2][1], D[1][1], 0.35)
  const near = dawn ? mixLab(S[1][1], NIGHT, 0.45) : mixLab(D[1][1], NIGHT, 0.4)
  const ground = dawn ? mixLab(S[1][1], NIGHT, 0.3) : mixLab(D[1][1], NIGHT, 0.2)
  const win = LAMP.glass
  const [x0, x1] = p.span ?? [-2600, 2600]
  const [s0, s1] = p.sky ?? [x0, x1]
  const delay = (ms: number): CSSProperties => ({ animationDelay: `${(p.at ?? 0) + ms}ms` })
  // the sun stands behind the loop, clear of the buildings (SUN_X in ring/index.tsx)
  const sunX = -40
  const pulse = p.pulse ?? 0
  // the closing page builds (at given): CSS motion; built (still, coming back): the morning as it ends, windows out
  const anim = dawn && p.at !== undefined
  const out = (ms: number) => (anim ? { className: 'lk-out', style: delay(ms) } : {})
  const winO = dawn && !anim ? 0 : 0.75
  // a near block with a few lit windows; at dawn they go out
  const block = ([x, w, h, n]: [number, number, number, number], i: number) => (
    <g key={i}>
      <rect x={x} y={H - h} width={w} height={h + 2} fill={near} />
      {Array.from({ length: n * Math.floor(h / 22) }, (_, j) => {
        const c = j % n, r = Math.floor(j / n)
        const on = (i * 7 + j * 5) % 3 !== 0
        return on ? <rect key={j} x={x + 8 + c * ((w - 16) / n)} y={H - h + 10 + r * 22} width={(w - 16) / n - 6} height={9} fill={win}
          opacity={winO} {...out(1300 + ((i * 3 + j) % 6) * 160)} /> : null
      })}
    </g>
  )
  return (
    <svg viewBox="-500 -500 1000 1000" className="lk" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none', ...p.style }}>
      <defs>
        <linearGradient id={`fade${id}`} x1={x0} x2={x1} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.14" stopColor="#fff" /><stop offset="0.86" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id={`m${id}`} maskUnits="userSpaceOnUse" x={x0} y={-3000} width={x1 - x0} height={6000}>
          <rect x={x0} y={-3000} width={x1 - x0} height={6000} fill={`url(#fade${id})`} />
        </mask>
        <linearGradient id={`sky${id}`} x1={0} x2={0} y1={p.skyTop ?? -1500} y2={H} gradientUnits="userSpaceOnUse">
          {(dawn ? S : D).map(([o, c], i) => <stop key={i} offset={p.skyTop === undefined ? o : o < 0.4 ? o * 0.5 : 0.2 + (o - 0.4) * (0.8 / 0.6)} stopColor={c} stopOpacity={o < 0.4 ? 0 : 1} />)}
        </linearGradient>
        <linearGradient id={`gr${id}`} x1={0} x2={0} y1={H} y2={H + 700} gradientUnits="userSpaceOnUse">
          {dawn && <stop offset="0" stopColor={mixLab(S[3][1], ground, 0.45)} />}
          <stop offset={dawn ? 0.14 : 0} stopColor={ground} /><stop offset="1" stopColor={ground} stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`sun${id}`}>
          <stop offset="0" stopColor={S[5][1]} /><stop offset="0.55" stopColor={S[4][1]} /><stop offset="1" stopColor={S[3][1]} />
        </radialGradient>
        <clipPath id={`up${id}`}><rect x={-3000} y={-3000} width={6000} height={3000 + H} /></clipPath>
      </defs>
      {/* the sky: at dusk its last light on the horizon; at sunrise it goes from indigo to peach, top down */}
      <rect x={s0} y={-1500} width={s1 - s0} height={1500 + H} fill={`url(#sky${id})`} className={anim ? 'lk-sky' : undefined}
          style={anim ? delay(0) : undefined} opacity={dawn ? 1 : 0.55} />
      {/* the sun: its rim breaks above the horizon behind the loop */}
      {dawn && p.sun !== false && (
          <g clipPath={`url(#up${id})`}>
            <g className={anim ? 'lk-sun' : undefined} style={anim ? delay(200) : undefined}>
              <Glow x={sunX} y={H - 60} r={680} color={S[4][1]} k={0.8} />
              <circle cx={sunX} cy={H - 70} r={130} fill={`url(#sun${id})`} />
            </g>
          </g>
        )}
      {dawn && p.sun !== false && <g className={anim ? 'lk-sun' : undefined} style={anim ? delay(200) : undefined}><Glow x={sunX} y={H + 10} r={520} color={S[4][1]} k={0.45} /></g>}
      {!dawn && <Glow x={0} y={H} r={900} color={D[4][1]} k={0.35} />}
      {/* the ground below the horizon */}
      <rect x={s0} y={H} width={s1 - s0} height={700} fill={`url(#gr${id})`} />
      <g mask={`url(#m${id})`}>
        {/* the far city */}
        {FAR.map(([x, w, h], i) => <rect key={i} x={x} y={H - h} width={w} height={h + 1} fill={far} />)}
        {/* Rajwada, the old palace's tiers, on the right */}
        <g fill={near} transform="translate(700 0)">
          {[0, 1, 2, 3, 4, 5, 6].map((t) => <rect key={t} x={-440 + t * 6} y={H - 24 - t * 17} width={150 - t * 12} height={19} />)}
          <rect x={-470} y={H - 30} width={210} height={32} />
        </g>
        {NEAR.filter(([x, w]) => !dawn || x + w < sunX - 150 || x > sunX + 170).map(block)}
        {/* the mast */}
        <path d={`M ${150} ${H} L ${160} ${H - 150} L ${170} ${H} Z`} fill={near} />
        <circle cx={160} cy={H - 152} r={4} fill={LAMP.ember} opacity={winO ? 1 : 0} {...out(1500)} />
        {/* BCC: the hall, long and low under its curved roof, its glass front lit tonight */}
        {p.hall !== false && <g transform={`translate(${HALL_DX} 0)`}>
          {!dawn && <Glow x={330} y={H - 40} r={300 + 80 * pulse} color={LAMP.amber} k={p.panes === undefined ? 0.8 + 0.2 * pulse : 0.25 + 0.55 * Math.min(1, p.panes / 12) + 0.2 * pulse} />}
          <path d={`M 170 ${H - 52} Q 330 ${H - 104} 490 ${H - 52} L 490 ${H - 44} Q 330 ${H - 92} 170 ${H - 44} Z`} fill={near} />
          <rect x={186} y={H - 52} width={288} height={54} fill={near} />
          <rect x={198} y={H - 40} width={264} height={26} rx={3} fill={pulse > 0.01 ? mixLab(LAMP.glass, '#FFFFFF', 0.45 * pulse) : LAMP.glass} opacity={dawn ? winO : p.panes === undefined ? 0.95 : 0.3} {...out(1700)} />
          {!dawn && p.panes !== undefined && Array.from({ length: 12 }, (_, k) => {
            const on = Math.max(0, Math.min(1, p.panes! - k)), j = 11 - k
            const x0 = j === 0 ? 198 : 211 + 24 * (j - 1), x1 = j === 11 ? 462 : 208 + 24 * j
            return on > 0.002 ? <rect key={`p${k}`} x={x0} y={H - 40} width={x1 - x0} height={26} fill={mixLab(LAMP.glass, '#FFFFFF', 0.25 * on + 0.3 * pulse)} opacity={0.95 * on} /> : null
          })}
          {Array.from({ length: 11 }, (_, i) => <rect key={i} x={208 + i * 24} y={H - 40} width={3} height={26} fill={near} />)}
          {!dawn && <rect x={198} y={H - 14} width={264} height={8} fill={LAMP.amber} opacity={0.5 + 0.5 * pulse} />}
        </g>}
      </g>
    </svg>
  )
}
