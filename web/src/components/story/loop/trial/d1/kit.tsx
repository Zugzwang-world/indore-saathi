// B14 trial, direction 1 "Lamp-light": the small shared kit. Every picture is a pure function of t (ms) and life.
// Easing, a seeded random, colour mixing, a damped spring for soft things, and the defs every frame shares
// (grain, the rim filter, the bloom blur, bead and glow gradients).

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
/** In and out, cubic. */
export const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
export const out3 = (x: number) => 1 - Math.pow(1 - x, 3)
export const in2 = (x: number) => x * x
/** Out with a small overshoot: soft things only, never text or numbers. */
export const softOut = (x: number, c = 1.3) => 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2)

/** A damped swing that starts at t0: what cloth and hair do after a body stops or turns. */
export const swing = (t: number, t0: number, amp: number, period = 520, decay = 420) => {
  if (t < t0) return 0
  const u = t - t0
  return amp * Math.exp(-u / decay) * Math.sin((u / period) * Math.PI * 2)
}

export function rng(seed: number) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let r = Math.imul(s ^ (s >>> 15), 1 | s)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
export function mix(a: string, b: string, k: number): string {
  const x = hex(a)
  const y = hex(b)
  const kk = clamp(k)
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, '0')).join('')}`
}

export const FONT = 'Nunito, system-ui, sans-serif'

/** The look's own colours (the site's tokens stay as they are; these are the scene's palette built from them). */
export const C = {
  cream: '#FFF3E6',
  amber: '#FFB547',
  ember: '#E9784A',
  rose: '#FF7B8C',
  red: '#FF3B4E',
  violet: '#B89CFF',
  rim: '#FFC27A',
  night: '#0E0A1C',
}

/** Shared defs. Ids are prefixed d1- so two frames on one page never clash. */
export function Defs() {
  return (
    <>
      <filter id="d1-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.55" />
        </feComponentTransfer>
      </filter>
      <filter id="d1-rim" x="-20%" y="-20%" width="140%" height="140%">
        <feFlood floodColor={C.rim} />
        <feComposite in2="SourceAlpha" operator="in" />
      </filter>
      <filter id="d1-bloom" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
      <filter id="d1-soft" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
      <filter id="d1-shadow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
      <radialGradient id="d1-glow-amber">
        <stop offset="0" stopColor="#FFE2A8" stopOpacity="0.9" />
        <stop offset="0.25" stopColor={C.amber} stopOpacity="0.45" />
        <stop offset="1" stopColor={C.ember} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="d1-glow-rose">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
        <stop offset="0.18" stopColor="#FFC1CB" stopOpacity="0.9" />
        <stop offset="0.45" stopColor={C.rose} stopOpacity="0.45" />
        <stop offset="1" stopColor={C.rose} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="d1-glow-red">
        <stop offset="0" stopColor="#FFD0D4" stopOpacity="0.95" />
        <stop offset="0.35" stopColor={C.red} stopOpacity="0.55" />
        <stop offset="1" stopColor={C.red} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="d1-glow-cool">
        <stop offset="0" stopColor="#F4F8FF" stopOpacity="0.95" />
        <stop offset="0.3" stopColor="#CFDDFF" stopOpacity="0.45" />
        <stop offset="1" stopColor="#9FB4FF" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="d1-bead-amber" cx="0.4" cy="0.38" r="0.6">
        <stop offset="0" stopColor="#FFFBEF" />
        <stop offset="0.35" stopColor="#FFD27A" />
        <stop offset="1" stopColor="#E07A2A" />
      </radialGradient>
      <radialGradient id="d1-bead-pale" cx="0.4" cy="0.38" r="0.6">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.4" stopColor="#E6DCFF" />
        <stop offset="1" stopColor="#8E78D8" />
      </radialGradient>
      <linearGradient id="d1-brass" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5E431E" />
        <stop offset="0.35" stopColor="#E3B566" />
        <stop offset="0.55" stopColor="#B8843C" />
        <stop offset="1" stopColor="#4A3216" />
      </linearGradient>
    </>
  )
}

/** Grain over the whole frame: one layer, fine, so cut shapes read as printed rather than vector-flat. */
export function Grain({ o = 0.09 }: { o?: number }) {
  return <rect x="-40" y="-40" width="1680" height="980" filter="url(#d1-grain)" opacity={o} style={{ mixBlendMode: 'overlay' }} />
}

/** A soft light halo (no filter: a radial gradient is cheap). */
export function Halo({ x, y, r, id = 'd1-glow-amber', o = 1, sy = 1 }: { x: number; y: number; r: number; id?: string; o?: number; sy?: number }) {
  return <ellipse cx={x} cy={y} rx={r} ry={r * sy} fill={`url(#${id})`} opacity={o} />
}

/** A ribbon (cloth, a braid's line) from a centre line and widths. */
export function ribbon(pts: [number, number][], w: (u: number) => number): string {
  const n = pts.length
  const L: string[] = []
  const R: string[] = []
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(n - 1, i + 1)]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const hw = w(i / (n - 1)) / 2
    L.push(`${(pts[i][0] + nx * hw).toFixed(1)},${(pts[i][1] + ny * hw).toFixed(1)}`)
    R.unshift(`${(pts[i][0] - nx * hw).toFixed(1)},${(pts[i][1] - ny * hw).toFixed(1)}`)
  }
  return `M${L.join(' L')} L${R.join(' L')} Z`
}

/** A point on a quadratic curve. */
export const quad = (p0: [number, number], c: [number, number], p1: [number, number], u: number): [number, number] => [
  (1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * c[0] + u * u * p1[0],
  (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * c[1] + u * u * p1[1],
]
