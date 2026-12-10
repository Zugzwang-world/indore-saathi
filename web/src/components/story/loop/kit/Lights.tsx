// B14 KIT: light. `Lights` is a second drawing over the scene, of the light sources only (a lamp's head, a phone's
// screen, a lit window, a spark), blurred as one layer and added to the picture: that is the bloom. `Glow` is a soft
// pool of light drawn as a wide radial gradient, with no filter at all.
import { useId, type ReactNode } from 'react'
import { OFF } from './diag'

/** `add`: plus-lighter adds light to light (Chrome, Safari; screen where it is missing). It clips bright things to white. */
const ADD = typeof CSS !== 'undefined' && CSS.supports?.('mix-blend-mode', 'plus-lighter') ? 'plus-lighter' : 'screen'

/**
 * Bloom: draw the light sources again inside it, at the same places; they come out blurred by `blur` (units of the
 * picture, default 14) and laid over the picture at `strength` (0 to 1, default 0.9). One blur for the whole layer,
 * never one per thing. Put it last inside the Camera, so it moves with what it lights. `mode`: 'screen' (default: soft,
 * a cream card stays cream) or 'add' (plus-lighter: hot, a bright thing burns to white; for lamps and sparks only).
 */
export function Lights(p: { blur?: number; strength?: number; mode?: 'screen' | 'add'; children: ReactNode }) {
  const id = useId().replace(/:/g, '')
  const blur = p.blur ?? 14
  const strength = p.strength ?? 0.9
  if (strength <= 0 || OFF.has('lights')) return null
  return (
    <g style={{ mixBlendMode: p.mode === 'add' ? ADD : 'screen', opacity: strength }} pointerEvents="none" aria-hidden="true">
      <defs>
        <filter id={`lt${id}`} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={blur} edgeMode="none" />
        </filter>
      </defs>
      <g filter={`url(#lt${id})`}>{p.children}</g>
    </g>
  )
}

/** The glow's fall-off, the same for every colour: [offset, opacity at full strength]. */
const FALL: [number, number][] = [[0, 0.9], [0.12, 0.62], [0.3, 0.3], [0.55, 0.1], [0.8, 0.025], [1, 0]]
const GLOWS = new Map<string, string>()
let glowDefs: SVGDefsElement | null = null

/**
 * One radial gradient per colour for the whole page, kept in a hidden <svg> outside React (a Glow is then one circle,
 * not eight elements drawn again each frame). Returns the fill, or the plain colour where there is no document.
 */
function glowFill(color: string): string {
  if (typeof document === 'undefined') return color
  if (!glowDefs || !glowDefs.isConnected) {
    const host = document.createElementNS(SVGNS, 'svg')
    host.setAttribute('aria-hidden', 'true')
    host.setAttribute('width', '0')
    host.setAttribute('height', '0')
    host.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none'
    glowDefs = document.createElementNS(SVGNS, 'defs')
    host.appendChild(glowDefs)
    document.body.appendChild(host)
    GLOWS.clear()
  }
  const hit = GLOWS.get(color)
  if (hit) return hit
  const id = `kglow-${GLOWS.size}`
  const g = document.createElementNS(SVGNS, 'radialGradient')
  g.setAttribute('id', id)
  for (const [o, a] of FALL) {
    const st = document.createElementNS(SVGNS, 'stop')
    st.setAttribute('offset', String(o))
    st.setAttribute('stop-color', color)
    st.setAttribute('stop-opacity', String(a))
    g.appendChild(st)
  }
  glowDefs.appendChild(g)
  const fill = `url(#${id})`
  GLOWS.set(color, fill)
  return fill
}
const SVGNS = 'http://www.w3.org/2000/svg'

/**
 * A pool of light at (x, y), `r` units wide to where it fades out: bright at the heart, falling off like real light.
 * `k` (0 to 1, default 1) is how lit it is: a lamp warming up, a glow that breathes. One circle: its gradient is shared
 * by every Glow of the same colour.
 */
export function Glow(p: { x: number; y: number; r: number; color: string; k?: number }) {
  const k = Math.max(0, Math.min(1, p.k ?? 1))
  if (k <= 0 || p.r <= 0 || OFF.has('glow')) return null
  if (OFF.has('sharedglow')) return <GlowEach {...p} k={k} />
  return <circle cx={p.x} cy={p.y} r={p.r} fill={glowFill(p.color)} fillOpacity={k < 1 ? +k.toFixed(4) : undefined} pointerEvents="none" aria-hidden="true" />
}

/** The Glow before B14's frame budget (its own gradient, the strength in the stops): ?kitoff=sharedglow, to compare. */
function GlowEach(p: { x: number; y: number; r: number; color: string; k: number }) {
  const id = useId().replace(/:/g, '')
  return (
    <g pointerEvents="none" aria-hidden="true">
      <defs>
        <radialGradient id={`gw${id}`}>
          {FALL.map(([o, a]) => <stop key={o} offset={o} stopColor={p.color} stopOpacity={a * p.k} />)}
        </radialGradient>
      </defs>
      <circle cx={p.x} cy={p.y} r={p.r} fill={`url(#gw${id})`} />
    </g>
  )
}

/**
 * A soft shadow on the ground at (x, y) under a thing `w` units wide that is `lift` units above the ground: it shrinks
 * and fades as the thing rises, so a shadow answers the thing that casts it. `k` (0 to 1) is how strong the light is.
 */
export function Shadow(p: { x: number; y: number; w: number; lift?: number; k?: number }) {
  const lift = Math.max(0, p.lift ?? 0)
  const f = 1 / (1 + lift / Math.max(1, p.w))
  const k = Math.max(0, Math.min(1, p.k ?? 1))
  if (k <= 0) return null
  return <ellipse cx={p.x} cy={p.y} rx={(p.w / 2) * (0.55 + 0.45 * f)} ry={(p.w / 9) * (0.55 + 0.45 * f)} fill="#07040D" opacity={0.42 * k * f} pointerEvents="none" />
}
