// The cast's geometry (B13 CAST): each piece drawn once about its own origin (feet, or a thing's centre), painted by
// a Paint (paint.tsx). Pure: no clock. Caricatures, never a real person; faces are two dots at most.
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../../shared/types'
import AGENTS from '../../../../../content/agents.json'
import { C, FONT_TEXT, lerp, tf } from '../engine/kit'
import { box, circ, Glow, Limb, Part, type Paint } from './paint'

const ICON: Record<string, string> = Object.fromEntries(
  (AGENTS as unknown as { agents: { id: string; icon: string }[] }).agents.map((a) => [a.id, a.icon]),
)
export const CHIEF_ICON = (AGENTS as unknown as { chief: { icon: string } }).chief.icon
export const iconOf = (id: AgentId) => ICON[id] ?? ''

// ------------------------------------------------------------------ people

export type Look = 0 | 1 | 2 | 3

/**
 * A citizen, feet at the origin, facing right, about 236 units tall. look 0 kurta and pyjama, 1 saree with its pallu,
 * 2 salwar kameez with a dupatta and a braid, 3 shirt, trousers and a satchel. `phone` 0..1 lifts the phone from the
 * hip to beside the face; `glow` lights its screen. `walk`: a stride's phase in radians (undefined: standing); `nophone`:
 * empty hands.
 */
export function CitizenG({ p, look, phone = 1, glow = 0, walk, nophone }: { p: Paint; look: Look; phone?: number; glow?: number; uid?: string; walk?: number; nophone?: boolean }): ReactElement {
  const woman = look === 1 || look === 2
  const sw = walk === undefined ? 0 : Math.sin(walk)
  const bob = walk === undefined ? 0 : -Math.abs(Math.cos(walk)) * 3
  const fl = -10 + sw * 16, fr = 12 - sw * 16
  const hip = look === 3 ? -110 : -86
  // the front arm: shoulder, elbow, hand, from down (hip) to up (beside the face); it swings with the stride while down
  const swing = sw * 12 * (1 - phone)
  const ex = lerp(20, 36, phone) + swing * 0.5, ey = lerp(-146, -160, phone)
  const hx = lerp(26, 40, phone) + swing, hy = lerp(-112, -204, phone)
  const arm = `M14 -180 L${ex.toFixed(1)} ${ey.toFixed(1)} L${hx.toFixed(1)} ${hy.toFixed(1)}`
  const phoneAt = tf(hx, hy - 2, 1, lerp(172, -8, phone))
  return (
    <g transform={bob ? `translate(0 ${bob.toFixed(1)})` : undefined}>
      {p.glows && glow > 0 && !nophone && <Glow x={hx + 2} y={hy - 16} r={70} o={glow} />}
      {/* behind the body: the satchel, the pallu's fall, the dupatta's ends, the braid */}
      {look === 3 && <Part p={p} r="drape" d={box(-36, -176, 20, 58, 7)} />}
      {look === 1 && <Part p={p} r="drape" d="M-20 -188 Q-38 -150 -42 -94 L-29 -96 Q-25 -146 -9 -190 Z" />}
      {look === 2 && <Part p={p} r="drape" d="M-19 -188 Q-35 -152 -38 -112 L-27 -113 Q-25 -150 -11 -188 Z" />}
      {look === 2 && <Limb p={p} r="hair" d="M-13 -204 Q-21 -180 -18 -150" w={8} />}
      {/* the back arm, down */}
      <Limb p={p} r="cloth" d={`M-12 -180 Q-20 -150 ${(-19 - sw * 12).toFixed(1)} -118`} w={12} />
      <Part p={p} r="skin" d={circ(-19 - sw * 12, -113, 6.5)} />
      {/* legs and feet */}
      {(look === 0 || look === 2 || look === 3) && (
        <>
          <Limb p={p} r="legs" d={`M-9 ${hip} L${fl.toFixed(1)} -6`} w={look === 2 ? 15 : 14} />
          <Limb p={p} r="legs" d={`M9 ${hip} L${fr.toFixed(1)} -6`} w={look === 2 ? 15 : 14} />
        </>
      )}
      <Part p={p} r="dark" d={circ(fl - 1, -3, 9, 4)} />
      <Part p={p} r="dark" d={circ(fr + 3, -3, 9, 4)} />
      {/* the body */}
      {look === 0 && <Part p={p} r="cloth" d="M-21 -190 Q0 -198 21 -190 L26 -82 Q0 -77 -26 -82 Z" />}
      {look === 1 && <Part p={p} r="cloth" d="M-20 -188 Q0 -196 20 -188 L24 -124 Q32 -64 36 -4 L-32 -4 Q-28 -64 -22 -124 Z" />}
      {look === 1 && <Part p={p} r="drape" d="M-31 -16 L35 -16 L36 -4 L-32 -4 Z" />}
      {look === 1 && <Part p={p} r="drape" d="M23 -128 L-20 -190 L-6 -193 L25 -146 Z" />}
      {look === 2 && <Part p={p} r="cloth" d="M-20 -188 Q0 -196 20 -188 L25 -100 L32 -70 L-30 -70 L-24 -100 Z" />}
      {look === 2 && <Part p={p} r="drape" d="M-18 -192 Q2 -176 21 -190 L20 -180 Q2 -166 -17 -182 Z" />}
      {look === 3 && <Part p={p} r="cloth" d="M-20 -190 Q0 -198 20 -190 L22 -108 L-22 -108 Z" />}
      {look === 3 && <Limb p={p} r="drape" d="M14 -188 L-18 -132" w={5} />}
      {/* neck, head, hair, face */}
      <Part p={p} r="skin" d={box(-4, -200, 11, 14)} />
      <Part p={p} r="hair" d={circ(-1, -217, 20)} />
      <Part p={p} r="skin" d={circ(4, -212, 18.5)} />
      {woman && <Part p={p} r="hair" d={look === 1 ? circ(-17, -204, 10) : 'M-16 -222 Q-4 -234 14 -228 Q2 -226 -6 -218 Z'} />}
      {!woman && <Part p={p} r="hair" d="M-15 -220 Q-2 -236 18 -226 Q6 -228 -2 -222 Q-10 -216 -14 -212 Z" />}
      <Part p={p} r="eye" d={circ(11, -214, 2.3)} />
      <Part p={p} r="eye" d={circ(19.5, -213, 2.3)} />
      {/* the front arm and the phone */}
      <Limb p={p} r="cloth" d={arm} w={12} />
      {!nophone && (
        <g transform={phoneAt}>
          <Part p={p} r="dark" d={box(-9.5, -31, 20, 34, 4)} />
          <Part p={p} r={glow > 0.5 ? 'screen' : 'legs'} d={box(-7.5, -28.5, 16, 29, 3)} />
        </g>
      )}
      <Part p={p} r={glow > 0.5 && !nophone ? 'litHand' : 'skin'} d={circ(hx, hy, 7)} />
    </g>
  )
}

// ------------------------------------------------------------------ the city

/** The old city's street lamp: a plinth, a fluted post, a lantern under a cap. Base at the origin, 316 units tall. */
export function LampG({ p, on = 1, uid }: { p: Paint; on?: number; uid?: string }): ReactElement {
  return (
    <g>
      {p.glows && on > 0 && (
        <>
          <Glow x={0} y={0} r={190} ry={34} o={on * 0.8} />
          <Glow x={0} y={-276} r={130} o={on} />
        </>
      )}
      <Part p={p} r="metal" d="M-16 0 V-20 Q-16 -28 -9 -30 H9 Q16 -28 16 -20 V0 Z" />
      <Part p={p} r="metal" d="M-6 -30 L-4 -252 H4 L6 -30 Z" />
      <Part p={p} r="metal" d={box(-9, -152, 18, 9, 3)} />
      <Part p={p} r="metal" d={box(-14, -260, 28, 9, 2)} />
      <Part p={p} r={on > 0.5 ? 'glass' : 'win'} d="M-11 -260 L-16 -294 H16 L11 -260 Z" />
      <Part p={p} r="metal" d="M-1.5 -260 V-294 H1.5 V-260 Z" />
      <Part p={p} r="metal" d="M-21 -293 L0 -312 L21 -293 Z" />
      <Part p={p} r="metal" d={circ(0, -317, 4.5)} />
    </g>
  )
}

/** Rajwada's façade: seven storeys, three of stone under four of wood with their windows, the great arch, two wings and the
 * small pavilions on top. Base at the origin, about 520 wide and 470 tall. Copied in spirit from GameSlider's Palace. */
export function RajwadaG({ p, lit = 0.6 }: { p: Paint; lit?: number }): ReactElement {
  const storeys = [-170, -236, -302, -368, -434]
  const wins: string[] = []
  for (let k = 0; k < 4; k++) {
    const y0 = storeys[k + 1] + 18
    for (let i = -3; i <= 3; i++) wins.push(`M${i * 40 - 8} ${y0 + 40}V${y0 + 12}Q${i * 40} ${y0} ${i * 40 + 8} ${y0 + 12}V${y0 + 40}Z`)
  }
  for (let k = 0; k < 2; k++) {
    const y0 = -150 + k * 56
    for (const i of [-3, -2, 2, 3]) wins.push(box(i * 40 - 7, y0 + 6, 14, 22, 3))
  }
  return (
    <g>
      <Part p={p} r="stone" d={box(-262, -112, 96, 112)} />
      <Part p={p} r="stone" d={box(166, -112, 96, 112)} />
      <Part p={p} r="trim" d={box(-268, -120, 108, 10)} />
      <Part p={p} r="trim" d={box(160, -120, 108, 10)} />
      <Part p={p} r="wood" d={box(-160, -436, 320, 268)} />
      <Part p={p} r="stone" d={box(-172, -172, 344, 172)} />
      {storeys.map((y) => <Part key={y} p={p} r="trim" d={box(-176, y - 4, 352, 8)} />)}
      <Part p={p} r="trim" d={box(-168, -444, 336, 10)} />
      <g opacity={0.3 + 0.45 * lit}>{wins.map((d, i) => <Part key={i} p={p} r="win" d={d} />)}</g>
      <Part p={p} r="gate" d="M-40 0V-98Q0 -150 40 -98V0Z" />
      <Part p={p} r="wood" d={box(-172, -478, 42, 36)} />
      <Part p={p} r="wood" d={box(130, -478, 42, 36)} />
      <Part p={p} r="trim" d={box(-178, -484, 54, 8)} />
      <Part p={p} r="trim" d={box(124, -484, 54, 8)} />
      <Part p={p} r="wood" d={box(-26, -466, 52, 24)} />
      <Part p={p} r="trim" d={box(-32, -472, 64, 8)} />
    </g>
  )
}

/** A food stall at night: a counter, two posts, a striped awning with a scalloped edge and its one bulb. Base at the origin. */
export function StallG({ p, uid, bulb = 1 }: { p: Paint; uid?: string; bulb?: number }): ReactElement {
  const stripes: string[] = []
  for (let i = 0; i < 8; i++) {
    if (i % 2) continue
    const x0 = -84 + i * 21, x1 = x0 + 21
    stripes.push(`M${x0 + (i - 4) * -0.6} -202H${x1 + (i - 3) * -0.6}L${x1} -172H${x0}Z`)
  }
  const scallops = Array.from({ length: 8 }, (_, i) => `M${-84 + i * 21} -172a10.5 10.5 0 0 0 21 0Z`)
  return (
    <g>
      {p.glows && bulb > 0 && <Glow x={0} y={-150} r={90} o={bulb * 0.7} />}
      <Part p={p} r="metal" d={box(-74, -172, 7, 108)} />
      <Part p={p} r="metal" d={box(67, -172, 7, 108)} />
      <Part p={p} r="awn1" d="M-86 -172L-80 -202H80L86 -172Z" />
      {stripes.map((d, i) => <Part key={i} p={p} r="awn2" d={d} />)}
      {scallops.map((d, i) => <Part key={`s${i}`} p={p} r={i % 2 ? 'awn1' : 'awn2'} d={d} />)}
      <Part p={p} r="glass" d={circ(0, -150, 6)} />
      <Part p={p} r="counter" d={box(-72, -64, 144, 64, 3)} />
      <Part p={p} r="trim" d={box(-78, -72, 156, 10, 3)} />
      <Part p={p} r="dark" d={circ(-30, -76, 26, 6)} />
      <Part p={p} r="trim" d={box(18, -88, 36, 16, 4)} />
    </g>
  )
}

/** An overflowing bin (the sample report's subject): a tub and its spill. Base at the origin. */
export function BinG({ p }: { p: Paint }): ReactElement {
  return (
    <g>
      <Part p={p} r="trim" d="M-30 -6 Q-20 -24 0 -14 Q16 -26 40 -8 L40 0 H-34 Z" />
      <Part p={p} r="legs" d="M-22 0 L-26 -62 H26 L22 0 Z" />
      <Part p={p} r="drape" d="M-30 -60 Q-22 -86 -2 -76 Q10 -92 28 -66 L30 -60 Z" />
      <Part p={p} r="dark" d={box(-29, -66, 58, 8, 3)} />
    </g>
  )
}

/** The old city behind, far: low roofs across the horizon at every width (each block fixed by where it stands). */
export function FarCityG({ p, x0, x1, base }: { p: Paint; x0: number; x1: number; base: number }): ReactElement {
  let d = ''
  let w = ''
  const step = 70
  for (let i = Math.floor(x0 / step) - 1; i * step < x1 + step; i++) {
    const h = 60 + ((((i * 7919) % 11) + 11) % 11) * 9
    const bw = 52 + ((((i * 104729) % 5) + 5) % 5) * 7
    const x = i * step
    d += `M${x} ${base}V${base - h}h${bw}V${base}Z`
    if ((((i * 31) % 3) + 3) % 3 === 0) w += `M${x + 14} ${base - h + 18}h8v10h-8Z`
  }
  return (
    <g>
      <Part p={p} r="far" d={d} />
      {w && <Part p={p} r="farWin" d={w} />}
    </g>
  )
}

// ------------------------------------------------------------------ the report

/** Words for a chip: at most three lines of about `n` characters. */
export function wrap(words: string, n = 24, max = 3): string[] {
  const out: string[] = []
  let line = ''
  for (const w of words.split(/\s+/)) {
    if (!w) continue
    if ((line + ' ' + w).trim().length > n && line) {
      out.push(line)
      line = w
    } else line = (line + ' ' + w).trim()
  }
  if (line) out.push(line)
  if (out.length > max) {
    const cut = out.slice(0, max)
    cut[max - 1] = cut[max - 1].replace(/\s*\S*$/, '') + '…'
    return cut
  }
  return out
}

/** A report chip, about its centre. `own`: amber with its agent tags and his words. Else a plain small chip. */
export function ChipG({ p, own, words, tags = [] }: { p: Paint; own?: boolean; words?: string; tags?: AgentId[] }): ReactElement {
  if (!own || !words) {
    // small: his (amber, with his agents' tags when given) or another's (plain); no words
    const n = own ? Math.min(2, tags.length) : 0
    const w = 92 + n * 44
    const lx = -w / 2 + 18 + n * 44
    return (
      <g>
        <Part p={p} r={own ? 'chip' : 'chipPlain'} d={box(-w / 2, -26, w, 52, 16)} />
        {tags.slice(0, n).map((id, i) => (
          <g key={id} transform={tf(-w / 2 + 28 + i * 44, 0)}>
            <circle r={19} fill={C.accentInk} />
            <path d={iconOf(id)} transform="translate(-15 -15) scale(1.875)" fill="none" stroke={C.agent[id]} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
        <Part p={p} r={own ? 'ink' : 'win'} d={box(lx, -11, 56, 7, 3.5)} />
        <Part p={p} r={own ? 'ink' : 'win'} d={box(lx, 4, 38, 7, 3.5)} />
      </g>
    )
  }
  const lines = wrap(words)
  const lh = 34
  const w = 420
  const h = lines.length * lh + 34
  const tx = -w / 2 + 82
  return (
    <g>
      <Part p={p} r="chip" d={box(-w / 2, -h / 2, w, h, 22)} />
      {tags.slice(0, 2).map((id, i) => (
        <g key={id} transform={tf(-w / 2 + 42, -h / 2 + 40 + i * 54)}>
          <circle r={25} fill={C.accentInk} />
          <path d={iconOf(id)} transform="translate(-20 -20) scale(2.5)" fill="none" stroke={C.agent[id]} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <text fontFamily={FONT_TEXT} fontWeight={800} fontSize={28} fill={C.accentInk}>
        {lines.map((l, i) => (
          <tspan key={i} x={tx} y={-h / 2 + 17 + lh * (i + 0.78)}>{l}</tspan>
        ))}
      </text>
    </g>
  )
}
