// B14 KIT: light. `Lights` is a second drawing over the scene, of the light sources only (a lamp's head, a phone's
// screen, a lit window, a spark), blurred as one layer and added to the picture: that is the bloom. `Glow` is a soft
// pool of light drawn as a wide radial gradient, with no filter at all.
import { useId, type ReactNode } from 'react'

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
  if (strength <= 0) return null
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

/**
 * A pool of light at (x, y), `r` units wide to where it fades out: bright at the heart, falling off like real light.
 * `k` (0 to 1, default 1) is how lit it is: a lamp warming up, a glow that breathes.
 */
export function Glow(p: { x: number; y: number; r: number; color: string; k?: number }) {
  const id = useId().replace(/:/g, '')
  const k = Math.max(0, Math.min(1, p.k ?? 1))
  if (k <= 0 || p.r <= 0) return null
  return (
    <g pointerEvents="none" aria-hidden="true">
      <defs>
        <radialGradient id={`gw${id}`}>
          <stop offset="0" stopColor={p.color} stopOpacity={0.9 * k} />
          <stop offset="0.12" stopColor={p.color} stopOpacity={0.62 * k} />
          <stop offset="0.3" stopColor={p.color} stopOpacity={0.3 * k} />
          <stop offset="0.55" stopColor={p.color} stopOpacity={0.1 * k} />
          <stop offset="0.8" stopColor={p.color} stopOpacity={0.025 * k} />
          <stop offset="1" stopColor={p.color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={p.x} cy={p.y} r={p.r} fill={`url(#gw${id})`} />
    </g>
  )
}
