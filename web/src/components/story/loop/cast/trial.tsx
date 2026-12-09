// The style trial (B13 CAST): beat 1's second moment drawn three ways, from the same geometry (draw.tsx) and three
// paints (paint.tsx). A citizen under the old city's street lamp by Rajwada, phone up; the amber chip leaving it.
// `dir`: 1 lamp-lit cut paper, 2 cream line on dusk, 3 block print. Draws inside the 1200 x 900 safe area and fills
// whatever the view shows around it (default: the 16:9 view, x -200 to 1400).
import type { ReactElement } from 'react'
import { C, GROUND, tf, type View } from '../engine/kit'
import { BinG, ChipG, CitizenG, FarCityG, LampG, RajwadaG, StallG } from './draw'
import { blockPrint, creamLine, cutPaper, flat, OCHRE, type Paint } from './paint'

const WORDS = 'Rajwada ke paas khaane ke thelon ke paas dustbin bhar gaye hain'
const V16: View = { x: -200, y: 0, w: 1600, h: 900, narrow: false }

const LAMP = { x: 300, s: 1.15 }
const WHO = { x: 420, s: 1.45 }
const PHONE: [number, number] = [WHO.x + 40 * WHO.s, GROUND - 222 * WHO.s]
const CHIP: [number, number] = [690, 270]

/** A scalloped frame round the picture (the block print's border): the frame's cusps bite into the picture. */
function Scallops({ v, inset = 34, r = 16, color }: { v: View; inset?: number; r?: number; color: string }) {
  const x0 = v.x + inset, y0 = v.y + inset, x1 = v.x + v.w - inset, y1 = v.y + v.h - inset
  const seg = (len: number) => Math.max(1, Math.round(len / (2 * r)))
  const nx = seg(x1 - x0), ny = seg(y1 - y0)
  const rx = (x1 - x0) / nx / 2, ry = (y1 - y0) / ny / 2
  let d = `M${v.x - 400} ${v.y - 400}H${v.x + v.w + 400}V${v.y + v.h + 400}H${v.x - 400}Z M${x0} ${y0}`
  for (let i = 0; i < nx; i++) d += `a${rx} ${rx} 0 0 0 ${2 * rx} 0`
  for (let i = 0; i < ny; i++) d += `a${ry} ${ry} 0 0 0 0 ${2 * ry}`
  for (let i = 0; i < nx; i++) d += `a${rx} ${rx} 0 0 0 ${-2 * rx} 0`
  for (let i = 0; i < ny; i++) d += `a${ry} ${ry} 0 0 0 0 ${-2 * ry}`
  d += 'Z'
  return <path d={d} fill={color} fillRule="evenodd" />
}

function Picture({ dir, p, far, uid }: { dir: 1 | 2 | 3; p: Paint; far: Paint; uid: string }): ReactElement {
  const rim = flat(C.accent, ['screen', 'eye', 'glass'])
  const ochre = flat(OCHRE.color)
  /** The block print's second layer, set slightly off; the cut paper's warm rim on the side of the light. */
  const under = (node: (q: Paint) => ReactElement, k: 'rim' | 'ochre', dx: number, dy: number) =>
    dir === 1 && k === 'rim' ? <g transform={`translate(${dx} ${dy})`}>{node(rim)}</g>
    : dir === 3 && k === 'ochre' ? <g transform="translate(7 6)" opacity={OCHRE.opacity}>{node(ochre)}</g>
    : null
  const raj = (q: Paint) => <g transform={tf(930, GROUND, 0.92)}><RajwadaG p={q} /></g>
  const stall = (q: Paint) => <g transform={tf(640, GROUND, 1.05)}><StallG p={q} uid={`${uid}-st`} /></g>
  const bin = (q: Paint) => <g transform={tf(762, GROUND, 1)}><BinG p={q} /></g>
  const lamp = (q: Paint) => <g transform={tf(LAMP.x, GROUND, LAMP.s)}><LampG p={q} uid={`${uid}-lp`} /></g>
  const who = (q: Paint) => <g transform={tf(WHO.x, GROUND, WHO.s)}><CitizenG p={q} look={1} phone={1} glow={1} uid={`${uid}-ct`} /></g>
  const [px, py] = PHONE
  const [cx, cy] = CHIP
  const trail = `M${px.toFixed(1)} ${(py - 26).toFixed(1)} Q${(px + 40).toFixed(1)} ${(cy - 40).toFixed(1)} ${(cx - 170).toFixed(1)} ${(cy + 6).toFixed(1)}`
  return (
    <g>
      {under(raj, 'ochre', 0, 0)}
      {raj(far)}
      {under(stall, 'ochre', 0, 0)}
      {under(stall, 'rim', -3, -1)}
      {stall(p)}
      {under(bin, 'ochre', 0, 0)}
      {under(bin, 'rim', -3, -1)}
      {bin(p)}
      {under(lamp, 'ochre', 0, 0)}
      {lamp(p)}
      {under(who, 'ochre', 0, 0)}
      {under(who, 'rim', -4, -2)}
      {who(p)}
      <path d={trail} fill="none" stroke={C.accent} strokeWidth={5} strokeLinecap="round" strokeDasharray="0.1 14" opacity={0.85} />
      <g transform={tf(cx, cy, 0.78, -4)}>
        {dir === 3 && <g transform="translate(7 6)" opacity={OCHRE.opacity}><ChipG p={ochre} own words={WORDS} tags={['sanitation']} /></g>}
        <ChipG p={p} own words={WORDS} tags={['sanitation']} />
      </g>
    </g>
  )
}

export function Trial({ dir, view = V16 }: { dir: 1 | 2 | 3; view?: View }): ReactElement {
  const uid = `tr${dir}`
  const v = view
  const p = dir === 1 ? cutPaper(uid) : dir === 2 ? creamLine(uid) : blockPrint(uid)
  const far = dir === 2 ? creamLine(uid, true) : p
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-sky`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor={C.bg} />
          <stop offset={0.62} stopColor={C.bg} />
          <stop offset={1} stopColor={dir === 2 ? C.bg : C.surface} />
        </linearGradient>
        {p.defs}
      </defs>
      <rect x={v.x - 10} y={v.y - 10} width={v.w + 20} height={GROUND - v.y + 10} fill={`url(#${uid}-sky)`} />
      <FarCityG p={dir === 2 ? creamLine(uid, true) : p} x0={v.x} x1={v.x + v.w} base={GROUND} />
      <rect x={v.x - 10} y={GROUND} width={v.w + 20} height={v.y + v.h - GROUND + 10} fill={dir === 3 ? C.surface : C.map.land} />
      {dir === 2 && <path d={`M${v.x} ${GROUND}H${v.x + v.w}`} stroke={C.haze} strokeWidth={2.5} />}
      <Picture dir={dir} p={p} far={far} uid={uid} />
      {dir === 3 && <Scallops v={v} color={C.map.major} />}
    </g>
  )
}
