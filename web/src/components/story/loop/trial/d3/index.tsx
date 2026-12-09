// B14 trial, direction 3: "Ink and marigold". Two frames drawn in React SVG, each a pure function of t (ms) and life (ms).
// Frame a: beat 1 step 1, the parking road at 22:05. Frame b: beat 2 step 1, the dark-road report taken apart in the dak ghar.
// The look: bold ink lines that boil (a seeded wobble redrawn five times a second of life), fills printed a little off the
// line like a wood block, night as an indigo dye wash over warm paper, and light as discharge print: where something shines
// the dye is lifted and the paper's own colours come back. Treatment: docs/loop2/trial/d3.md.
import type { ReactNode } from 'react'

type P = [number, number]

const INK = '#140C1E'
const C = {
  site: '#17112A', paper: '#F4E6C8', paperDk: '#E2CBA0', cream: '#FFF3E6',
  marigold: '#FFA51F', marigoldDk: '#E57712', amber: '#FFB547',
  rani: '#E0287A', safety: '#FF7B8C', street: '#F2E27A',
  indigo: '#34419C', indigoDk: '#1F275F', leaf: '#3F9C57', leafDk: '#2A6E3C',
  skin: '#B8703F', skinLt: '#F0B27A', hair: '#1A1020', red: '#E3262E',
  brass: '#D9A23A', brassDk: '#A8731E', clay: '#C4542C', clayDk: '#8E3519', wood: '#6B3D22', woodLt: '#9A5E33', cane: '#D49A4A',
  glass: '#8FB6C9', wash: '#5A55A8',
}
const FONT = 'Nunito, system-ui, sans-serif'

// ---- small maths -------------------------------------------------------------------------------------------------
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
const lerp = (a: number, b: number, x: number) => a + (b - a) * x
const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const eout = (x: number) => 1 - Math.pow(1 - x, 3)
const ein = (x: number) => x * x
const backOut = (x: number, s = 1.5) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2)
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** A damped wobble after time t0 (s): the overshoot-and-settle of a soft thing. */
const settle = (s: number, t0: number, amp: number, w = 7, k = 3.4) => (s <= t0 ? 0 : amp * Math.exp(-k * (s - t0)) * Math.sin(w * (s - t0)))
const f1 = (x: number) => x.toFixed(1)

// ---- the pen: lines that breathe ----------------------------------------------------------------------------------
type Pen = ReturnType<typeof mkPen>
function crSegs(p: P[]): string {
  let d = ''
  const n = p.length
  const g = (i: number) => p[Math.max(0, Math.min(n - 1, i))]
  for (let i = 0; i < n - 1; i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2)
    d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`
  }
  return d
}
function crClosed(p: P[]): string {
  const n = p.length
  const g = (i: number) => p[((i % n) + n) % n]
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`
  for (let i = 0; i < n; i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2)
    d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`
  }
  return d + 'Z'
}
/** k is the boil frame: floor(life * 5 / 1000). The base wobble comes from the seed; the boil adds a little on top. */
function mkPen(k: number) {
  const jit = (p: P, seed: number, i: number, amp: number): P => [
    p[0] + (hash(seed * 13.7 + i * 3.1) - 0.5) * 2 * amp + (hash(seed * 3.3 + i * 9.1 + k * 17.3) - 0.5) * amp,
    p[1] + (hash(seed * 7.9 + i * 5.3 + 1.7) - 0.5) * 2 * amp + (hash(seed * 5.1 + i * 2.7 + k * 11.9) - 0.5) * amp,
  ]
  /** A smooth closed shape through the points. */
  const blob = (pts: P[], seed: number, amp = 1.8) => crClosed(pts.map((p, i) => jit(p, seed, i, amp)))
  /** A shape with corners: each edge wavers a little, the corners stay corners. */
  const poly = (pts: P[], seed: number, amp = 1.4, closed = true) => {
    const n = pts.length
    const cj = pts.map((p, i) => jit(p, seed, i, amp * 0.6))
    let d = `M${f1(cj[0][0])} ${f1(cj[0][1])}`
    const edges = closed ? n : n - 1
    for (let e = 0; e < edges; e++) {
      const a = cj[e], b = cj[(e + 1) % n]
      const segs = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60))
      const run: P[] = [a]
      for (let i = 1; i < segs; i++) run.push(jit([lerp(a[0], b[0], i / segs), lerp(a[1], b[1], i / segs)], seed + e * 31, i, amp))
      run.push(b)
      d += crSegs(run)
    }
    return closed ? d + 'Z' : d
  }
  const ellPts = (cx: number, cy: number, rx: number, ry: number, n = 14, a0 = 0, a1 = Math.PI * 2): P[] => {
    const out: P[] = []
    const closed = a1 - a0 >= Math.PI * 2 - 1e-6
    const m = closed ? n : n + 1
    for (let i = 0; i < m; i++) { const a = a0 + ((a1 - a0) * i) / n; out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]) }
    return out
  }
  const ell = (cx: number, cy: number, rx: number, ry: number, seed: number, amp = 1.4, n = 14) => blob(ellPts(cx, cy, rx, ry, n), seed, amp)
  /** An open line through the points. */
  const line = (pts: P[], seed: number, amp = 1.2) => { const j = pts.map((p, i) => jit(p, seed, i, amp)); return `M${f1(j[0][0])} ${f1(j[0][1])}` + crSegs(j) }
  return { blob, poly, ell, line, ellPts }
}

// ---- ink: a fill printed a little off its line --------------------------------------------------------------------
const REG: P = [3, 2.2]
function Ink({ d, fill, w = 5.5, stroke = INK, pat, o }: { d: string; fill?: string; w?: number; stroke?: string | null; pat?: string; o?: number }) {
  const tr = `translate(${REG[0]} ${REG[1]})`
  return (
    <g opacity={o}>
      {fill && <path d={d} fill={fill} transform={tr} />}
      {pat && <path d={d} fill={`url(#${pat})`} transform={tr} />}
      {stroke && <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />}
    </g>
  )
}
/** A limb: an ink stroke with a colour stroke inside it. */
function Limb({ d, col, w = 15 }: { d: string; col: string; w?: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 9} />
      <path d={d} stroke={col} strokeWidth={w} transform={`translate(${REG[0] * 0.6} ${REG[1] * 0.6})`} />
    </g>
  )
}

// ---- shared defs: block-print patterns, grain, the discharge hole, the edge that meets the page ------------------------
function Defs({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={`${id}-butti`} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
        <circle cx="6" cy="6" r="3.2" fill={C.marigold} /><circle cx="6" cy="1.2" r="1.3" fill={C.marigold} /><circle cx="6" cy="10.8" r="1.3" fill={C.marigold} />
        <circle cx="1.2" cy="6" r="1.3" fill={C.marigold} /><circle cx="10.8" cy="6" r="1.3" fill={C.marigold} />
        <circle cx="19" cy="19" r="2" fill={C.cream} opacity="0.8" />
      </pattern>
      <pattern id={`${id}-dots`} width="14" height="14" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r="2.1" fill={C.cream} opacity="0.85" /><circle cx="11" cy="11" r="1.3" fill={C.marigold} />
      </pattern>
      <pattern id={`${id}-weave`} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="22" height="22" fill={C.cane} />
        <path d="M0 5.5H22M0 16.5H22" stroke="#9C6424" strokeWidth="5" />
        <path d="M5.5 0V11M16.5 11V22" stroke="#E9B868" strokeWidth="5" />
      </pattern>
      <pattern id={`${id}-arches`} width="40" height="22" patternUnits="userSpaceOnUse">
        <path d="M0 22 Q0 6 10 6 Q20 6 20 22 Q20 6 30 6 Q40 6 40 22" fill="none" stroke={C.cream} strokeWidth="2.4" opacity="0.9" />
        <circle cx="20" cy="4" r="2" fill={C.marigold} />
      </pattern>
      <filter id={`${id}-grain`} x="0" y="0" width="1600" height="900" filterUnits="userSpaceOnUse">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.08  0 0 0 0 0.05  0 0 0 0 0.12  1.9 0 0 0 -0.95" />
      </filter>
      <filter id={`${id}-blot`} x="0" y="0" width="1600" height="900" filterUnits="userSpaceOnUse">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.014" numOctaves="3" seed="3" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.07  0 0 0 0 0.2  1.3 0 0 0 -0.45" />
      </filter>
      <radialGradient id={`${id}-hole`}><stop offset="0" stopColor="#000" stopOpacity="1" /><stop offset="0.45" stopColor="#000" stopOpacity="0.8" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}-glow`}><stop offset="0" stopColor="#FFD27A" stopOpacity="0.95" /><stop offset="0.3" stopColor={C.marigold} stopOpacity="0.45" /><stop offset="1" stopColor={C.marigoldDk} stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}-screen`}><stop offset="0" stopColor="#FFF6DC" stopOpacity="0.9" /><stop offset="0.35" stopColor="#FFD9A0" stopOpacity="0.4" /><stop offset="1" stopColor="#FFB547" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}-red`}><stop offset="0" stopColor="#FF5A47" stopOpacity="0.7" /><stop offset="1" stopColor={C.red} stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}-edge`} cx="0.5" cy="0.5" r="0.72">
        <stop offset="0.7" stopColor={C.site} stopOpacity="0" /><stop offset="0.9" stopColor={C.site} stopOpacity="0.45" /><stop offset="1" stopColor={C.site} stopOpacity="1" />
      </radialGradient>
    </defs>
  )
}
/** Paper over everything; the edge soaks into the site's own violet, so the frame meets the page with no seam. */
function Finish({ id }: { id: string }) {
  return (
    <g pointerEvents="none">
      <rect width="1600" height="900" filter={`url(#${id}-grain)`} opacity="0.55" />
      <rect width="1600" height="900" fill={`url(#${id}-edge)`} />
    </g>
  )
}
type Light = { x: number; y: number; rx: number; ry: number; k: number }
/** Night is a dye wash; each light lifts it off (discharge print). */
function Wash({ id, lights, top, cam }: { id: string; lights: Light[]; top: number; cam: string }) {
  return (
    <g>
      <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900">
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={top} /><stop offset="0.55" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <rect width="1600" height="900" fill="#000" />
        <rect width="1600" height="900" fill={`url(#${id}-sky)`} />
        <g transform={cam}>{lights.map((l, i) => <ellipse key={i} cx={l.x} cy={l.y} rx={l.rx} ry={l.ry} fill={`url(#${id}-hole)`} opacity={l.k} />)}</g>
      </mask>
      <rect width="1600" height="900" fill={C.wash} mask={`url(#${id}-m)`} style={{ mixBlendMode: 'multiply' }} />
      <rect width="1600" height="900" filter={`url(#${id}-blot)`} opacity="0.28" mask={`url(#${id}-m)`} />
    </g>
  )
}
function Glow({ id, x, y, rx, ry, k, g = 'glow' }: { id: string; x: number; y: number; rx: number; ry: number; k: number; g?: string }) {
  return k > 0.001 ? <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id}-${g})`} opacity={k} style={{ mixBlendMode: 'screen' }} /> : null
}

// ---- the report, as a paper chit stamped with its time -----------------------------------------------------------
function Stamp({ pen, x, y, r, time, rot = -9, o = 1 }: { pen: Pen; x: number; y: number; r: number; time: string; rot?: number; o?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <path d={pen.ell(0, 0, r, r, 81, 1)} fill="none" stroke={C.marigoldDk} strokeWidth={r * 0.07} />
      <path d={pen.ell(0, 0, r * 0.8, r * 0.8, 82, 1)} fill="none" stroke={C.marigoldDk} strokeWidth={r * 0.035} strokeDasharray={`${r * 0.12} ${r * 0.07}`} />
      <text x="0" y={r * 0.2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 0.56} fill={C.marigoldDk} style={{ fontVariantNumeric: 'tabular-nums' }}>{time}</text>
    </g>
  )
}

// ---- frame a: the woman under the sleeping lamp ------------------------------------------------------------------
function Eye({ pen, x, y, s, gx, gy, wide, seed }: { pen: Pen; x: number; y: number; s: number; gx: number; gy: number; wide: number; seed: number }) {
  const rx = 10.5 * s, ry = (7 + wide * 2.6) * s
  const ix = x + gx * 4.2 * s, iy = y + gy * 3 * s
  return (
    <g>
      <path d={pen.blob([[x - rx, y + 1], [x - rx * 0.3, y - ry], [x + rx * 0.5, y - ry * 0.9], [x + rx, y], [x + rx * 0.2, y + ry * 0.8], [x - rx * 0.5, y + ry * 0.7]], seed, 0.5)} fill="#FFF8EC" stroke={INK} strokeWidth={2.6} />
      <circle cx={ix} cy={iy} r={5.6 * s} fill="#3A1E12" />
      <circle cx={ix} cy={iy} r={2.8 * s} fill={INK} />
      <circle cx={ix + 1.8 * s} cy={iy - 2 * s} r={1.5 * s} fill="#fff" />
      <path d={pen.line([[x - rx - 2, y - 1], [x - rx * 0.2, y - ry - 1.5], [x + rx + 1, y - 1]], seed + 3, 0.5)} fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
    </g>
  )
}
type Pose = { phase: number; walk: number; turn: number; lift: number; screen: number; dup: number; tote: number; worry: number; gx: number; gy: number; dip: number; clutch: number; life: number }
function Woman({ pen, id, p }: { pen: Pen; id: string; p: Pose }) {
  const bob = -Math.abs(Math.sin(p.phase)) * 6 * p.walk
  const sw = Math.sin(p.phase) * 7 * p.walk
  const breathe = Math.sin(p.life / 1000 * 1.9) * 1.6
  const footN = 30 * Math.sin(p.phase) * p.walk + 6, footF = -30 * Math.sin(p.phase) * p.walk - 6
  const liftN = Math.max(0, Math.cos(p.phase)) * 11 * p.walk, liftF = Math.max(0, -Math.cos(p.phase)) * 11 * p.walk
  // the tote and the dupatta's tail hang from the far shoulder and swing late
  const sh: P = [-24, -238 + bob]
  const ta = (p.tote * Math.PI) / 180
  const toteTop: P = [sh[0] - 10 + Math.sin(ta) * 60, sh[1] + Math.cos(ta) * 60]
  const da = (p.dup * Math.PI) / 180
  const tipX = sh[0] - Math.sin(da) * 165, tipY = sh[1] + Math.cos(da) * 165
  const wave = Math.sin(p.life / 1000 * 2.6) * 5
  // the near arm: from the hip to the phone in front of her face
  const S: P = [24, -236 + bob]
  const L = eio(p.lift)
  const out = Math.sin(Math.PI * L) * 16
  const E: P = [lerp(34 + sw * 0.5, 40, L) + out * 0.4, lerp(-180, -182, L) + bob]
  const Hd: P = [lerp(42 + sw, 78, L) + out, lerp(-122, -246, L) + bob]
  // the far arm swings, then clutches the tote's strap
  const FH: P = [lerp(-20 - sw * 1.4, -34, p.clutch), lerp(-132, -196, p.clutch) + bob]
  const FE: P = [lerp(-26, -44, p.clutch), lerp(-184, -176, p.clutch) + bob]
  const hx = 6 + p.turn * 3, hy = -318 + bob + p.dip
  const t = p.turn, side = t >= 0 ? 1 : -1, fx = hx + t * 15
  const sq = 0.9 + 0.1 * Math.abs(t)
  const headD = pen.ell(hx, hy, 52, 58, 28, 1.6, 18)
  return (
    <g>
      {/* far arm, behind */}
      <Limb d={pen.line([[-22, -232 + bob], FE], 11)} col={C.indigo} w={16} />
      <Limb d={pen.line([FE, FH], 12)} col={C.skin} w={13} />
      {/* tote */}
      <path d={pen.line([[sh[0] + 6, sh[1] + 2], [toteTop[0] + 22, toteTop[1]]], 13)} stroke={INK} strokeWidth={4} fill="none" />
      <g transform={`translate(${toteTop[0]} ${toteTop[1]}) rotate(${p.tote * 0.6})`}>
        <Ink d={pen.poly([[-34, 0], [32, -2], [38, 70], [-38, 72]], 14, 1.6)} fill={C.leaf} />
        <path d={pen.line([[-34, 12], [33, 10]], 15)} stroke={C.marigold} strokeWidth={6} fill="none" />
        <path d={pen.line([[-36, 58], [37, 57]], 16)} stroke={C.marigold} strokeWidth={6} fill="none" />
      </g>
      {/* dupatta tail */}
      <Ink d={pen.blob([[sh[0] + 10, sh[1] - 4], [sh[0] - 14, sh[1] - 2], [tipX - 24 + wave * 0.4, tipY - 6], [tipX - 18 + wave, tipY + 14], [tipX + 22 + wave, tipY + 10], [tipX + 18, tipY - 10]], 17, 1.6)} fill={C.rani} pat={`${id}-dots`} />
      <path d={pen.line([[tipX - 18 + wave, tipY + 8], [tipX + 22 + wave, tipY + 4]], 18)} stroke={C.marigold} strokeWidth={8} fill="none" />
      {/* legs: churidar and juttis */}
      {([[footF, liftF, 21], [footN, liftN, 22]] as const).map(([fxp, lf, s]) => (
        <g key={s}>
          <Limb d={pen.line([[fxp * 0.3, -70], [fxp, -14 - lf]], s)} col={C.cream} w={15} />
          <Ink d={pen.ell(fxp + 9, -7 - lf, 16, 7.5, s + 5, 0.8)} fill={C.marigold} w={4} />
        </g>
      ))}
      {/* kurta, with the lamp behind her catching its back edge */}
      <path d={pen.line([[-36, -232 + bob], [-34, -165 + bob], [-58 + sw, -60]], 41)} transform="translate(-4 0)" fill="none" stroke={C.marigold} strokeWidth={5} opacity={0.7} strokeLinecap="round" />
      <Ink d={pen.poly([[12, -252 + bob], [32, -240 + bob + breathe * 0.3], [36, -206 + bob], [30, -165 + bob], [56 + sw, -62], [-54 + sw, -58], [-32, -165 + bob], [-34, -236 + bob], [-12, -254 + bob]], 23, 1.5)} fill={C.indigo} pat={`${id}-butti`} />
      <path d={pen.line([[-52 + sw, -70], [-2 + sw, -73], [54 + sw, -74]], 24)} stroke={C.marigold} strokeWidth={10} fill="none" />
      <path d={pen.line([[-52 + sw, -70], [-2 + sw, -73], [54 + sw, -74]], 24)} stroke={INK} strokeWidth={2} fill="none" strokeDasharray="2 7" />
      {/* dupatta over the chest */}
      <Limb d={pen.line([[-28, -240 + bob], [2, -206 + bob + breathe], [30, -238 + bob]], 25)} col={C.rani} w={18} />
      {/* neck and head */}
      <Ink d={pen.poly([[-2, -262 + bob], [14, -262 + bob], [15, -240 + bob], [-3, -240 + bob]], 26, 0.8)} fill={C.skin} w={4} />
      <g transform={`translate(${hx} ${hy}) scale(${sq} 1) translate(${-hx} ${-hy})`}>
        <Ink d={pen.ell(hx - side * 40, hy - 26, 26, 24, 27)} fill={C.hair} w={5} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = -2.6 + i * 0.55; return <circle key={i} cx={hx - side * 40 + Math.cos(a) * 26 * side} cy={hy - 26 + Math.sin(a) * 24} r={5.5} fill={C.marigold} stroke={INK} strokeWidth={2} /> })}
        <path d={headD} transform="translate(-5 -1)" fill="none" stroke={C.marigold} strokeWidth={5} opacity={0.75} />
        <Ink d={headD} fill={C.skin} />
        {/* the lit side: the screen's light on her face, inside the head's own line */}
        <clipPath id={`${id}-hd`}><path d={headD} transform={`translate(${REG[0]} ${REG[1]})`} /></clipPath>
        <g clipPath={`url(#${id}-hd)`}><path d={pen.ell(fx + side * 40, hy + 30, 58, 62, 29, 1)} fill={C.skinLt} opacity={p.screen * 0.75} /></g>
        <ellipse cx={hx - side * 24} cy={hy + 2} rx={8} ry={12} fill={C.skin} stroke={INK} strokeWidth={3.5} />
        <circle cx={hx - side * 24} cy={hy + 20} r={5} fill={C.marigold} stroke={INK} strokeWidth={2} />
        <Ink d={pen.blob([[hx - side * 56, hy + 6], [hx - side * 54, hy - 34], [hx - side * 20, hy - 60], [hx + side * 24, hy - 58], [hx + side * 52, hy - 24], [hx + side * 30, hy - 34], [hx + side * 4, hy - 38], [hx - side * 22, hy - 30], [hx - side * 34, hy - 8]], 30, 1.4)} fill={C.hair} w={5} />
        <Eye pen={pen} x={fx - side * 16} y={hy - 6} s={1} gx={p.gx} gy={p.gy} wide={p.worry} seed={31} />
        <Eye pen={pen} x={fx + side * 19} y={hy - 6} s={0.86} gx={p.gx} gy={p.gy} wide={p.worry} seed={32} />
        <path d={pen.line([[fx - side * 27, hy - 21 + p.worry * 2], [fx - side * 10, hy - 26 - p.worry * 5]], 33, 0.6)} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={pen.line([[fx + side * 11, hy - 26 - p.worry * 5], [fx + side * 27, hy - 21 + p.worry * 2]], 34, 0.6)} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={pen.line([[fx + side * 30, hy - 8], [fx + side * 39, hy + 10], [fx + side * 29, hy + 13]], 35, 0.5)} stroke={INK} strokeWidth={3.4} fill="none" strokeLinecap="round" />
        <ellipse cx={fx + side * 12} cy={hy + 28} rx={6 - p.worry * 1.5} ry={2.5 + p.worry * 2.5} fill="#5A1A24" stroke={INK} strokeWidth={2.6} />
        <ellipse cx={fx - side * 22} cy={hy + 16} rx={9} ry={5} fill={C.rani} opacity={0.35} />
      </g>
      {/* near arm with the phone */}
      <Limb d={pen.line([S, E], 36)} col={C.indigo} w={17} />
      <Limb d={pen.line([E, Hd], 37)} col={C.skin} w={13} />
      <path d={pen.line([[lerp(E[0], Hd[0], 0.78) - 7, lerp(E[1], Hd[1], 0.78)], [lerp(E[0], Hd[0], 0.78) + 7, lerp(E[1], Hd[1], 0.78) - 1]], 38, 0.5)} stroke={C.marigold} strokeWidth={4} />
      <g transform={`translate(${Hd[0]} ${Hd[1]}) rotate(${lerp(10, -22, L)})`}>
        <Ink d={pen.poly([[-12, -24], [12, -24], [12, 22], [-12, 22]], 39, 0.6)} fill="#241B3B" w={4} />
        <path d={`M-13 -20 V18`} stroke="#FFF3D6" strokeWidth={4} opacity={p.screen} strokeLinecap="round" />
        <Ink d={pen.ell(4, 6, 11, 9, 40, 0.6)} fill={C.skin} w={3.6} />
      </g>
    </g>
  )
}
function Lamp({ pen, x, base, h, lit, sleep = 0, seed }: { pen: Pen; x: number; base: number; h: number; lit: number; sleep?: number; seed: number }) {
  const k = h / 400, top = base - h
  const ax = x + 120 * k, ay = top + 18 * k
  const tilt = sleep * 9
  return (
    <g>
      <Ink d={pen.poly([[x - 16 * k, base], [x + 16 * k, base], [x + 11 * k, base - 40 * k], [x + 5 * k, base - 50 * k], [x + 4 * k, top], [x - 4 * k, top], [x - 5 * k, base - 50 * k], [x - 11 * k, base - 40 * k]], seed, 1)} fill="#2B2447" w={Math.max(3, 5 * k)} />
      <path d={pen.line([[x, top + 4 * k], [x + 40 * k, top - 22 * k], [x + 92 * k, top - 22 * k], [ax, ay - 10 * k]], seed + 1, 0.8)} fill="none" stroke={INK} strokeWidth={Math.max(3, 7 * k)} strokeLinecap="round" />
      <path d={pen.line([[x + 6 * k, top + 30 * k], [x + 34 * k, top + 2 * k], [x + 30 * k, top - 14 * k]], seed + 2, 0.6)} fill="none" stroke={INK} strokeWidth={Math.max(2, 4 * k)} />
      <g transform={`translate(${ax} ${ay}) rotate(${tilt}) scale(${k})`}>
        <Ink d={pen.poly([[-26, 0], [26, 0], [36, 14], [-36, 14]], seed + 3, 0.8)} fill="#2B2447" w={5} />
        <Ink d={pen.poly([[-32, 14], [32, 14], [22, 92], [-22, 92]], seed + 4, 0.9)} fill={lit > 0 ? '#FFD98A' : '#262A5C'} w={5} />
        {lit > 0 && <path d={pen.poly([[-14, 26], [14, 26], [9, 80], [-9, 80]], seed + 5, 0.6)} fill="#FFF4D2" opacity={0.8 * lit} />}
        <path d={`M0 14 V92`} stroke={INK} strokeWidth={3} />
        <Ink d={pen.poly([[-24, 92], [24, 92], [14, 104], [-14, 104]], seed + 6, 0.6)} fill="#2B2447" w={5} />
        <circle cx={0} cy={-8} r={7} fill="#2B2447" stroke={INK} strokeWidth={4} />
        {sleep > 0 && (
          <g opacity={sleep}>
            <path d={pen.line([[-22, 46], [-15, 52], [-7, 46]], seed + 7, 0.4)} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d={pen.line([[7, 46], [15, 52], [22, 46]], seed + 8, 0.4)} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d={pen.line([[-6, 66], [0, 64], [6, 66]], seed + 9, 0.3)} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  )
}
/** BCC from its real ground plan (bcc.json's landmark), stood up in an oblique view: north goes up and to the right. */
const BCC_PLAN: P[] = [[-108.8, -31.4], [71.6, -67.1], [96.1, 30.4], [-50.7, 58.7]]
function Bcc({ pen }: { pen: Pen }) {
  const pr = (x: number, y: number, h: number): P => [470 + x * 3.05 + y * 0.95, 455 - y * 0.55 - h * 2.5]
  const g = BCC_PLAN.map(([x, y]) => pr(x, y, 0)), r = BCC_PLAN.map(([x, y]) => pr(x, y, 34))
  const walls = [0, 1, 2, 3].map((i) => ({ i, y: (g[i][1] + g[(i + 1) % 4][1]) / 2 })).sort((a, b) => a.y - b.y)
  const front = 0 // D -> A faces the parking road
  const win = (i: number) => {
    const a = g[i], b = g[(i + 1) % 4], ra = r[i], rb = r[(i + 1) % 4]
    const n = i === front ? 13 : 5
    const out: ReactNode[] = []
    for (let j = 0; j < n; j++) {
      const u0 = (j + 0.2) / n, u1 = (j + 0.8) / n
      const at = (u: number, v: number): P => [lerp(lerp(a[0], b[0], u), lerp(ra[0], rb[0], u), v), lerp(lerp(a[1], b[1], u), lerp(ra[1], rb[1], u), v)]
      const pts = [at(u0, 0.12), at(u1, 0.12), at(u1, 0.58), at((u0 + u1) / 2, 0.7), at(u0, 0.58)]
      out.push(<path key={j} d={pen.poly(pts, 300 + i * 20 + j, 0.5)} fill={i === front ? '#FFC560' : '#C98A3A'} stroke={INK} strokeWidth={2.4} />)
    }
    return out
  }
  return (
    <g>
      {walls.map(({ i }) => (
        <g key={i}>
          <Ink d={pen.poly([g[i], g[(i + 1) % 4], r[(i + 1) % 4], r[i]], 200 + i, 1)} fill={i === front ? '#3B2C5E' : '#2B2147'} w={4} />
          {win(i)}
        </g>
      ))}
      <Ink d={pen.poly(r, 210, 1.2)} fill="#5B4A86" w={4} />
      <path d={pen.poly([r[0], r[1], [r[1][0], r[1][1] + 16], [r[0][0], r[0][1] + 16]], 211, 0.8)} fill={C.rani} />
      <path d={pen.poly([r[0], r[1], [r[1][0], r[1][1] + 16], [r[0][0], r[0][1] + 16]], 211, 0.8)} fill={`url(#d3a-arches)`} />
      <path d={pen.line([r[0], r[1]], 212)} stroke={INK} strokeWidth={4} fill="none" />
    </g>
  )
}
function Auto({ pen, x, y }: { pen: Pen; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Ink d={pen.blob([[-70, -8], [-64, -62], [-30, -84], [52, -84], [66, -52], [70, -8]], 401, 1.2)} fill={C.marigold} w={4.5} />
      <Ink d={pen.poly([[-74, -34], [72, -34], [74, 6], [-78, 6]], 402, 1)} fill={C.leaf} w={4.5} />
      <path d={pen.poly([[-48, -72], [-14, -72], [-14, -38], [-54, -38]], 403, 0.6)} fill="#241B3B" stroke={INK} strokeWidth={3} />
      <circle cx={-80} cy={-16} r={7} fill="#FFF0C0" stroke={INK} strokeWidth={3} />
      {[-48, 46].map((wx, i) => <path key={i} d={pen.ell(wx, 8, 15, 15, 404 + i, 0.6)} fill={INK} stroke={INK} strokeWidth={3} />)}
    </g>
  )
}
function Stall({ pen, life }: { pen: Pen; life: number }) {
  const sway = Math.sin(life / 1000 * 1.4) * 1.5
  const scal: P[] = []
  for (let i = 0; i <= 8; i++) { scal.push([1290 + i * 32, 520 + sway]); if (i < 8) scal.push([1306 + i * 32, 540 + sway]) }
  return (
    <g>
      <Ink d={pen.poly([[1300, 520], [1540, 520], [1540, 640], [1300, 640]], 501, 1)} fill="#3B2C5E" w={4} />
      <Ink d={pen.poly([[1320, 590], [1520, 590], [1520, 650], [1320, 650]], 502, 1)} fill={C.woodLt} w={4} />
      <path d={pen.line([[1330, 612], [1510, 612]], 503)} stroke={C.marigold} strokeWidth={5} />
      <Ink d={pen.ell(1420, 548, 18, 20, 504)} fill={C.skin} w={3.5} />
      <Ink d={pen.ell(1420, 538, 19, 12, 505)} fill={C.hair} w={3.5} />
      <Ink d={pen.poly([[1398, 566], [1442, 566], [1450, 592], [1390, 592]], 506, 0.8)} fill={C.leaf} w={3.5} />
      <Ink d={pen.poly([[1280, 470], [1560, 470], [1566, 520], [1276, 520]], 507, 1.2)} fill={C.rani} w={4.5} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={pen.poly([[1296 + i * 40, 472], [1314 + i * 40, 472], [1316 + i * 40, 518], [1294 + i * 40, 518]], 510 + i, 0.5)} fill={C.marigold} />)}
      <path d={pen.line(scal, 520, 0.6)} fill={C.rani} stroke={INK} strokeWidth={3.5} />
      <circle cx={1468} cy={556} r={8} fill="#FFF0C0" stroke={INK} strokeWidth={3} />
    </g>
  )
}
function FrameA({ t, life, id }: { t: number; life: number; id: string }) {
  const s = t / 1000
  const pen = mkPen(Math.floor(life / 200))
  // her walk slows to a stop under the dead lamp
  const u = eout(ramp(s, 0, 1.5))
  const x = 840 + 240 * u
  const v = Math.pow(1 - ramp(s, 0, 1.5), 2)
  const walk = 1 - eio(ramp(s, 0.85, 1.5))
  const phase = ((x - 840) / 104) * Math.PI * 2
  const lb = eio(ramp(s, 1.15, 1.45)) - eio(ramp(s, 2.1, 2.4))
  const turn = 1 - 2 * lb
  const lift = ramp(s, 1.95, 2.6)
  const screen = s < 2.5 ? 0 : clamp01(eout(ramp(s, 2.5, 2.8)) - (s > 2.56 && s < 2.62 ? 0.5 : 0))
  const look = ramp(s, 2.2, 2.5)
  const pose: Pose = {
    phase, walk, turn, lift, screen,
    dup: 26 * v + settle(s, 1.25, -15, 6.5, 3) + 9 * Math.sin(Math.PI * ramp(s, 1.15, 1.7)) + 2 * Math.sin(life / 1000 * 2.3),
    tote: 10 * Math.sin(phase) * walk + settle(s, 1.3, 8, 7, 3.6),
    worry: eout(ramp(s, 1.15, 1.6)), gx: lerp(lb > 0.5 ? -1 : 0.6, 0.7, look), gy: lerp(0, 0.9, look),
    dip: 5 * Math.sin(Math.PI * ramp(s, 1.02, 1.2)) - 4 * Math.sin(Math.PI * ramp(s, 2.05, 2.25)), clutch: eio(ramp(s, 1.2, 1.7)), life,
  }
  const feetY = 812
  const fy = feetY - 276
  // the report rises from the phone on an arc and settles, a paper with a little flutter
  const rk = ramp(s, 2.85, 3.75)
  const re = eout(rk)
  const p0: P = [x + 92, fy - 8], p2: P = [1356, 214], p1: P = [x + 150, 300]
  const rx = (1 - re) * (1 - re) * p0[0] + 2 * (1 - re) * re * p1[0] + re * re * p2[0]
  const ry = (1 - re) * (1 - re) * p0[1] + 2 * (1 - re) * re * p1[1] + re * re * p2[1]
  const rs = lerp(0.08, 1, backOut(rk, 1.2))
  const rr = lerp(-24, -3, re) + settle(s, 3.75, 4, 6, 3) + Math.sin(life / 1000 * 1.6) * 0.8 * re
  const cz = 1 + 0.06 * eio(ramp(s, 0, 4.2))
  const pan = -34 * eio(ramp(s, 0, 4.2))
  const cam = (depth: number) => `translate(${1110 + pan * depth} 560) scale(${1 + (cz - 1) * depth}) translate(-1110 -560)`
  const glowK = (i: number) => 0.9 + 0.1 * Math.sin(life / 1000 * 1.3 + i)
  const lamps = [
    { x: 70, base: 602, h: 150 }, { x: 228, base: 618, h: 196 }, { x: 430, base: 640, h: 262 }, { x: 680, base: 668, h: 350 },
  ]
  const dead = { x: 938, base: 704, h: 470 }
  const lights: Light[] = [
    ...lamps.map((l, i) => ({ x: l.x + 120 * l.h / 400, y: l.base - l.h + 60 * l.h / 400, rx: 120 * l.h / 400, ry: 120 * l.h / 400, k: glowK(i) })),
    ...lamps.map((l, i) => ({ x: l.x + 110 * l.h / 400, y: l.base + 40 * l.h / 400, rx: 260 * l.h / 400, ry: 70 * l.h / 400, k: 0.85 * glowK(i) })),
    { x: 440, y: 430, rx: 420, ry: 90, k: 0.6 }, { x: 1440, y: 590, rx: 170, ry: 110, k: 0.7 },
    { x: x + 50, y: fy - 50, rx: 160, ry: 160, k: screen },
    { x: rx, y: ry, rx: 260 * rs, ry: 160 * rs, k: re },
  ]
  return (
    <g>
      {/* sky: the site's violet at the top, ember behind the hall */}
      <linearGradient id={`${id}-skyc`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.site} /><stop offset="0.3" stopColor="#261C49" /><stop offset="0.46" stopColor="#4A2656" /><stop offset="0.54" stopColor="#8A3E4E" /><stop offset="0.6" stopColor="#1F1838" />
      </linearGradient>
      <rect width="1600" height="900" fill={`url(#${id}-skyc)`} />
      <g transform={cam(0.3)}>
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={60 + hash(i * 3.7) * 1480} cy={30 + hash(i * 5.1) * 300} r={1.4 + hash(i * 7.3) * 2} fill={C.cream} opacity={0.35 + 0.35 * Math.sin(life / 1000 * (0.6 + hash(i)) + i)} />)}
        <Glow id={id} x={450} y={440} rx={620} ry={170} k={0.55} />
        <path d={pen.poly([[780, 470], [800, 440], [860, 440], [866, 420], [930, 420], [936, 446], [1010, 446], [1020, 430], [1100, 430], [1110, 452], [1220, 452], [1226, 436], [1300, 436], [1310, 460], [1600, 460], [1600, 520], [780, 520]], 601, 1)} fill="#1E1736" stroke={INK} strokeWidth={3} />
        {[[896, 432], [1060, 444], [1250, 450], [1150, 462]].map(([wx, wy], i) => <rect key={i} x={wx} y={wy} width={8} height={9} fill="#FFC560" opacity={0.75} />)}
        <Bcc pen={pen} />
        {Array.from({ length: 7 }, (_, i) => { const px = 250 + i * 52 + hash(i) * 30, py = 498 + hash(i + 9) * 8; return <g key={i}><circle cx={px} cy={py - 22} r={6} fill={INK} /><path d={`M${px - 6} ${py} L${px} ${py - 16} L${px + 6} ${py}Z`} fill={INK} /></g> })}
      </g>
      {/* ground, footpath, the parking road */}
      <g transform={cam(0.7)}>
        <path d="M0 505 L1600 515 L1600 900 L0 900Z" fill="#2A2240" />
        <Ink d={pen.poly([[0, 584], [1600, 676], [1600, 746], [0, 606]], 602, 1.4)} fill="#5E5470" w={4} />
        <path d={pen.poly([[0, 606], [1600, 746], [1600, 900], [0, 900]], 603, 1.4)} fill="#3A3150" />
        <path d={pen.line([[0, 606], [800, 668], [1600, 746]], 604)} stroke={INK} strokeWidth={5} fill="none" />
        {Array.from({ length: 9 }, (_, i) => { const a = i / 9, b = a + 0.05; return <path key={i} d={pen.poly([[a * 1600, 700 + a * 150], [b * 1600, 700 + b * 150], [b * 1600, 706 + b * 158], [a * 1600, 706 + a * 150]], 605 + i, 0.6)} fill={C.cream} opacity={0.5} /> })}
        <Auto pen={pen} x={300} y={660} />
        <Stall pen={pen} life={life} />
      </g>
      <g transform={cam(1)}>
        {lamps.map((l, i) => <Lamp key={i} pen={pen} x={l.x} base={l.base} h={l.h} lit={glowK(i)} seed={700 + i * 20} />)}
        <Lamp pen={pen} x={dead.x} base={dead.base} h={dead.h} lit={0} sleep={1} seed={800} />
        <ellipse cx={x} cy={feetY + 4} rx={70} ry={12} fill={INK} opacity={0.45} />
        <g transform={`translate(${x} ${feetY}) scale(1.12)`}><Woman pen={pen} id={id} p={pose} /></g>
      </g>
      <Wash id={id} lights={lights} top={0.4} cam={cam(1)} />
      <g transform={cam(1)}>
        {lamps.map((l, i) => <Glow key={i} id={id} x={l.x + 120 * l.h / 400} y={l.base - l.h + 66 * l.h / 400} rx={130 * l.h / 400} ry={130 * l.h / 400} k={0.85 * glowK(i)} />)}
        {lamps.map((l, i) => <Glow key={`p${i}`} id={id} x={l.x + 110 * l.h / 400} y={l.base + 40 * l.h / 400} rx={230 * l.h / 400} ry={60 * l.h / 400} k={0.3 * glowK(i)} />)}
        <Glow id={id} x={x + 80} y={fy - 34} rx={86} ry={92} k={screen * 0.6} g="screen" />
        {rk > 0 && (
          <g transform={`translate(${rx} ${ry}) rotate(${rr}) scale(${rs})`}>
            <Glow id={id} x={0} y={0} rx={260} ry={150} k={0.5} g="screen" />
            <Chit pen={pen} id={id} w={430} h={166} size={22.5} />
          </g>
        )}
      </g>
    </g>
  )
}
/** The small chit that rises from her phone. */
function Chit({ pen, id, w, h, size }: { pen: Pen; id: string; w: number; h: number; size: number }) {
  const x0 = -w / 2, y0 = -h / 2
  return (
    <g>
      <Ink d={pen.poly([[x0, y0], [x0 + w - 30, y0], [x0 + w, y0 + 30], [x0 + w, y0 + h], [x0, y0 + h]], 901, 1.6)} fill={C.cream} />
      <path d={pen.poly([[x0 + w - 30, y0], [x0 + w - 30, y0 + 30], [x0 + w, y0 + 30]], 902, 0.6)} fill={C.paperDk} stroke={INK} strokeWidth={3.5} />
      <path d={pen.poly([[x0 + 4, y0 + 4], [x0 + 22, y0 + 4], [x0 + 22, y0 + h - 4], [x0 + 4, y0 + h - 4]], 903, 0.6)} fill={C.safety} />
      <path d={pen.poly([[x0 + 4, y0 + 4], [x0 + 22, y0 + 4], [x0 + 22, y0 + h - 4], [x0 + 4, y0 + h - 4]], 903, 0.6)} fill={`url(#${id}-dots)`} />
      <g fontFamily={FONT} fontWeight={800} fontSize={size} fill={INK}>
        <text x={x0 + 40} y={y0 + 46}>Street lights are off on the</text>
        <text x={x0 + 40} y={y0 + 46 + size * 1.3}>BCC parking road. It feels</text>
        <text x={x0 + 40} y={y0 + 46 + size * 2.6}>unsafe to walk.</text>
      </g>
      <Stamp pen={pen} x={x0 + w - 62} y={y0 + h - 44} r={34} time="22:05" />
    </g>
  )
}

// ---- frame b: the dak ghar, where a report comes apart ------------------------------------------------------------
type Piece = { text: string; x: number; y: number; w: number; at: number; to: P; n: number }
const CARD = { x: 380, y: 112, w: 840, h: 280 }
const PIECES: Piece[] = [
  { text: 'BCC parking road', x: 424, y: 244, w: 336, at: 0, to: [232, 548], n: 6 },
  { text: '22:05', x: 0, y: 0, w: 0, at: 2.35, to: [545, 478], n: 3 },
  { text: 'Street lights are off', x: 424, y: 186, w: 400, at: 4.2, to: [1390, 486], n: 3 },
]
function Hole({ pen, x, y, w, h, seed }: { pen: Pen; x: number; y: number; w: number; h: number; seed: number }) {
  const pts: P[] = []
  for (let i = 0; i <= 8; i++) pts.push([x + (w * i) / 8, y + (hash(seed + i) - 0.5) * 6])
  for (let i = 8; i >= 0; i--) pts.push([x + (w * i) / 8, y + h + (hash(seed + 20 + i) - 0.5) * 6])
  return <path d={pen.poly(pts, seed, 0.8)} fill="#CDB68A" stroke={INK} strokeWidth={3} strokeDasharray="10 7" />
}
function RedRing({ pen, cx, cy, rx, ry, k, seed }: { pen: Pen; cx: number; cy: number; rx: number; ry: number; k: number; seed: number }) {
  if (k <= 0) return null
  const pts = pen.ellPts(cx, cy, rx, ry, 18, -2.6, -2.6 + Math.PI * 2.25)
  const d = pen.line(pts, seed, 2.4)
  const len = Math.PI * (rx + ry) * 1.15
  return <path d={d} fill="none" stroke={C.red} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${len}`} strokeDashoffset={len * (1 - eio(k))} />
}
function Token({ pen, x, y, moved, sq, seed }: { pen: Pen; x: number; y: number; moved: boolean; sq: number; seed: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${1 + (1 - sq) * 0.5} ${sq})`}>
      <Ink d={pen.ell(0, 0, 24, 21, seed, 0.6, 10)} fill={moved ? C.amber : C.paper} w={4.5} />
      <path d={pen.ell(0, 0, 13, 11, seed + 1, 0.4, 8)} fill="none" stroke={moved ? C.marigoldDk : '#B79A6A'} strokeWidth={2.4} />
    </g>
  )
}
function Basket({ pen, id, cx, base, gulp }: { pen: Pen; id: string; cx: number; base: number; gulp: number }) {
  return (
    <g transform={`translate(${cx} ${base}) scale(${1 + gulp * 0.05} ${1 - gulp * 0.07}) translate(${-cx} ${-base})`}>
      <Ink d={pen.poly([[cx - 128, base - 140], [cx + 128, base - 140], [cx + 104, base], [cx - 104, base]], 1001, 1.4)} fill={C.cane} pat={`${id}-weave`} />
      <Ink d={pen.blob([[cx - 136, base - 150], [cx, base - 158], [cx + 136, base - 150], [cx + 132, base - 128], [cx, base - 136], [cx - 132, base - 128]], 1002, 1)} fill="#B97A30" />
      <path d={pen.line([[cx - 128, base - 140], [cx, base - 147], [cx + 128, base - 140]], 1003, 0.8)} stroke={C.marigold} strokeWidth={3} strokeDasharray="10 6" fill="none" />
    </g>
  )
}
function Lota({ pen, cx, base }: { pen: Pen; cx: number; base: number }) {
  const cy = base - 80
  return (
    <g>
      <Ink d={pen.blob([[cx - 34, base - 150], [cx - 46, base - 196], [cx, base - 204], [cx + 46, base - 196], [cx + 34, base - 150], [cx + 84, cy - 10], [cx + 70, base - 18], [cx, base], [cx - 70, base - 18], [cx - 84, cy - 10]], 1101, 1.4)} fill={C.brass} />
      <path d={pen.ell(cx - 44, cy - 24, 10, 30, 1102, 0.8)} fill="#F6D58A" opacity={0.8} transform={`rotate(20 ${cx - 44} ${cy - 24})`} />
      <Ink d={pen.ell(cx + 6, cy + 4, 40, 40, 1103, 0.8)} fill={C.cream} w={4} />
      <path d={pen.line([[cx + 6, cy + 4], [cx - 16, cy - 8]], 1104, 0.4)} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d={pen.line([[cx + 6, cy + 4], [cx + 12, cy - 28]], 1105, 0.4)} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  )
}
function Peti({ pen, cx, base }: { pen: Pen; cx: number; base: number }) {
  return (
    <g>
      <Ink d={pen.poly([[cx - 104, base - 150], [cx + 96, base - 168], [cx + 108, base - 214], [cx - 92, base - 198]], 1201, 1.2)} fill="#7A4626" />
      <Ink d={pen.poly([[cx - 104, base - 150], [cx + 100, base - 150], [cx + 100, base], [cx - 104, base]], 1202, 1.2)} fill={C.woodLt} />
      {[[cx - 104, base - 150], [cx + 100, base - 150], [cx + 100, base], [cx - 104, base]].map(([a, b], i) => <rect key={i} x={a - 9} y={b - 9} width={18} height={18} fill={C.brass} stroke={INK} strokeWidth={3} />)}
      <Ink d={pen.poly([[cx - 46, base - 128], [cx + 44, base - 128], [cx + 44, base - 20], [cx - 46, base - 20]], 1203, 0.8)} fill={C.cream} w={4} />
      <path d={pen.poly([[cx - 46, base - 128], [cx + 44, base - 128], [cx + 44, base - 100], [cx - 46, base - 100]], 1204, 0.6)} fill={C.rani} stroke={INK} strokeWidth={3} />
      <text x={cx} y={base - 40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={INK}>14</text>
    </g>
  )
}
function Matka({ pen, cx, base }: { pen: Pen; cx: number; base: number }) {
  const cy = base - 92
  return (
    <g>
      <Ink d={pen.blob([[cx - 40, base - 176], [cx - 50, base - 196], [cx, base - 202], [cx + 50, base - 196], [cx + 40, base - 176], [cx + 96, cy - 6], [cx + 74, base - 18], [cx, base], [cx - 74, base - 18], [cx - 96, cy - 6]], 1301, 1.4)} fill={C.clay} />
      <path d={pen.line([[cx - 94, cy - 10], [cx, cy - 20], [cx + 94, cy - 10]], 1302, 0.8)} stroke={C.cream} strokeWidth={4} fill="none" />
      <path d={pen.line([[cx - 88, cy + 34], [cx, cy + 26], [cx + 88, cy + 34]], 1303, 0.8)} stroke={C.cream} strokeWidth={4} fill="none" />
      <circle cx={cx - 18} cy={cy + 8} r={15} fill={C.marigold} stroke={C.cream} strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4; return <path key={i} d={`M${cx - 18 + Math.cos(a) * 20} ${cy + 8 + Math.sin(a) * 20}L${cx - 18 + Math.cos(a) * 27} ${cy + 8 + Math.sin(a) * 27}`} stroke={C.cream} strokeWidth={3} strokeLinecap="round" /> })}
      <path d={pen.blob([[cx + 10, cy + 16], [cx + 18, cy + 2], [cx + 34, cy], [cx + 46, cy + 8], [cx + 50, cy + 18]], 1304, 0.6)} fill={C.cream} />
    </g>
  )
}
function Barni({ pen, cx, base }: { pen: Pen; cx: number; base: number }) {
  return (
    <g>
      <Ink d={pen.blob([[cx - 70, base - 168], [cx + 70, base - 168], [cx + 82, base - 120], [cx + 80, base - 20], [cx + 60, base], [cx - 60, base], [cx - 80, base - 20], [cx - 82, base - 120]], 1401, 1.2)} fill={C.glass} o={0.95} />
      <path d={pen.line([[cx - 58, base - 140], [cx - 62, base - 40]], 1402, 0.6)} stroke="#E8F4FA" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      <Ink d={pen.poly([[cx - 62, base - 196], [cx + 62, base - 196], [cx + 66, base - 166], [cx - 66, base - 166]], 1403, 0.8)} fill={C.brassDk} />
      <Ink d={pen.poly([[cx - 52, base - 118], [cx + 52, base - 118], [cx + 52, base - 50], [cx - 52, base - 50]], 1404, 0.6)} fill={C.cream} w={3.5} />
      <path d={pen.poly([[cx - 44, base - 58], [cx - 44, base - 86], [cx - 26, base - 86], [cx - 26, base - 98], [cx - 8, base - 98], [cx - 8, base - 80], [cx + 12, base - 80], [cx + 12, base - 92], [cx + 30, base - 92], [cx + 30, base - 74], [cx + 44, base - 74], [cx + 44, base - 58]], 1405, 0.5)} fill={C.indigo} stroke={INK} strokeWidth={2.5} />
      <circle cx={cx + 38} cy={base - 104} r={5} fill={C.marigold} stroke={INK} strokeWidth={2} />
    </g>
  )
}
const BUCKETS = [
  { name: ['Recent reports'], cx: 232 }, { name: ['Time'], cx: 545 }, { name: ["The city's", 'calendar'], cx: 828 },
  { name: ['Weather'], cx: 1112 }, { name: ['The city', 'right now'], cx: 1390 },
]
function FrameB({ t, life, id }: { t: number; life: number; id: string }) {
  const s = t / 1000
  const pen = mkPen(Math.floor(life / 200))
  const base = 690
  const sway = Math.sin(life / 1000 * 0.9) * 2.5
  // each piece: ring (0 to 0.5 s), hold, a peel (anticipation), the arc, the burst into tokens
  const st = PIECES.map((pc) => {
    const r = s - pc.at
    return { ring: ramp(r, 0, 0.5), peel: ramp(r, 0.75, 0.95), fly: ramp(r, 0.95, 1.75), burst: ramp(r, 1.78, 2.05), r }
  })
  const stagger = [0, 0.07, 0.11, 0.14, 0.18, 0.34]
  const tokens: ReactNode[] = []
  let gulp = 0
  PIECES.forEach((pc, pi) => {
    const r = st[pi].r - 1.72
    if (r < 0) return
    for (let j = 0; j < pc.n; j++) {
      const tj = ramp(r - stagger[j], 0, 0.32)
      if (r - stagger[j] < 0) continue
      const col = j % 3, row = Math.floor(j / 3)
      const lx = pc.to[0] - 56 + col * 56 + (row ? 28 : 0), ly = pc.to[1] + 4 - row * 30
      const sx = pc.to[0] + (j - pc.n / 2) * 22, sy = pc.to[1] - 120
      const fx = lerp(sx, lx, tj), fy = lerp(sy, ly, ein(tj)) - Math.sin(Math.PI * tj) * 30
      const land = r - stagger[j] - 0.32
      const sq = land > 0 ? 1 - 0.3 * Math.exp(-14 * land) * Math.cos(18 * land) : 1
      tokens.push(<Token key={`${pi}-${j}`} pen={pen} x={fx} y={fy} moved={j < 3 || pi > 0} sq={sq} seed={1500 + pi * 10 + j} />)
      if (pi === 0 && land > 0) gulp = Math.max(gulp, Math.exp(-6 * land) * Math.sin(Math.min(Math.PI, land * 9)))
    }
  })
  const flying = PIECES.map((pc, pi) => {
    const k = st[pi]
    if (pi === 1 || k.peel <= 0 || k.burst >= 1) return null
    const e = eio(k.fly)
    const sx = pc.x + pc.w / 2, sy = pc.y - 14
    const c1: P = [lerp(sx, pc.to[0], 0.3), Math.min(sy, pc.to[1]) - 200]
    const ex = pc.to[0], ey = pc.to[1] - 120
    const px = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * c1[0] + e * e * ex
    const py = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * c1[1] + e * e * ey - k.peel * 10 * (1 - k.fly)
    const sc = (1 + k.peel * 0.08) * lerp(1, 0.82, e)
    const rot = Math.sin(Math.PI * e) * -16 + e * 8
    const vx = 2 * (1 - e) * (c1[0] - sx) + 2 * e * (ex - c1[0]), vy = 2 * (1 - e) * (c1[1] - sy) + 2 * e * (ey - c1[1])
    const vl = Math.hypot(vx, vy) || 1
    const speed = Math.sin(Math.PI * k.fly)
    return (
      <g key={pi}>
      {speed > 0.15 && [-18, 0, 18].map((o, i) => {
        const nx = -vy / vl, ny = vx / vl, bx = px - (vx / vl) * (pc.w * 0.3 * sc + 30) + nx * o, by = py - (vy / vl) * (pc.w * 0.3 * sc + 30) + ny * o
        const len = 40 + 50 * speed - Math.abs(o)
        return <path key={i} d={pen.line([[bx, by], [bx - (vx / vl) * len, by - (vy / vl) * len]], 1620 + i, 0.6)} stroke={C.cream} strokeWidth={5} strokeLinecap="round" opacity={0.8 * speed} />
      })}
      <g transform={`translate(${px} ${py}) rotate(${rot}) scale(${sc * (1 - k.burst)} ${sc * (1 - k.burst * 0.6)})`}>
        <path d={pen.poly([[-pc.w / 2 - 12, -30], [pc.w / 2 + 12, -30], [pc.w / 2 + 12, 22], [-pc.w / 2 - 12, 22]], 1600 + pi, 2.2)} fill={INK} opacity={0.35 * (1 - e)} transform="translate(8 14)" />
        <Ink d={pen.poly([[-pc.w / 2 - 12, -30], [pc.w / 2 + 12, -30], [pc.w / 2 + 12, 22], [-pc.w / 2 - 12, 22]], 1610 + pi, 2.2)} fill={C.cream} w={4} />
        <text x={0} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={C.red} textLength={pc.w} lengthAdjust="spacingAndGlyphs">{pc.text}</text>
      </g>
      </g>
    )
  })
  const trails = PIECES.map((pc, pi) => {
    const k = st[pi]
    if (pi === 1 || k.fly <= 0) return null
    const fade = 1 - ramp(k.r, 2.4, 3.0)
    if (fade <= 0) return null
    const sx = pc.x + pc.w / 2, sy = pc.y - 14
    const c1: P = [lerp(sx, pc.to[0], 0.3), Math.min(sy, pc.to[1]) - 200]
    const ex = pc.to[0], ey = pc.to[1] - 120
    const e = eio(k.fly)
    const dots: ReactNode[] = []
    for (let i = 1; i < 22; i++) {
      const u = i / 22
      if (u > e - 0.06) break
      const x = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * c1[0] + u * u * ex, y = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * c1[1] + u * u * ey
      if (x > CARD.x - 14 && y < CARD.y + CARD.h + 10) continue
      dots.push(<circle key={i} cx={x} cy={y} r={4.5} fill={C.cream} />)
    }
    return <g key={pi} opacity={0.75 * fade}>{dots}</g>
  })
  const lantern: P = [600, -8]
  const lights: Light[] = [
    { x: 800, y: 260, rx: 620, ry: 260, k: 0.95 }, { x: 800, y: 600, rx: 820, ry: 200, k: 0.75 },
    ...PIECES.map((pc, pi) => ({ x: pc.to[0], y: pc.to[1] - 40, rx: 190, ry: 150, k: st[pi].burst > 0 ? 1 : st[pi].fly })),
  ]
  const ring0 = st[0].ring, ring1 = st[1].ring, ring2 = st[2].ring
  return (
    <g>
      <rect width="1600" height="900" fill="#241C44" />
      {/* the wall of pigeonholes: where the nights are kept (beat 3) */}
      {Array.from({ length: 4 * 12 }, (_, i) => {
        const c = i % 12, r = Math.floor(i / 12)
        const x = -20 + c * 138, y = 30 + r * 142
        const full = hash(i * 1.7) > 0.45
        return (
          <g key={i}>
            <path d={pen.poly([[x, y + 118], [x, y + 40], [x + 20, y + 12], [x + 59, y], [x + 98, y + 12], [x + 118, y + 40], [x + 118, y + 118]], 2000 + i, 1.2)} fill="#120D26" stroke={INK} strokeWidth={4} />
            {full && <path d={pen.poly([[x + 18, y + 116], [x + 22, y + 74], [x + 100, y + 70], [x + 98, y + 116]], 2100 + i, 1.4)} fill={hash(i * 2.9) > 0.5 ? C.paper : C.paperDk} stroke={INK} strokeWidth={3} />}
            {full && <path d={pen.line([[x + 58, y + 72], [x + 60, y + 116]], 2200 + i)} stroke={C.red} strokeWidth={3} />}
          </g>
        )
      })}
      {/* the counter */}
      <Ink d={pen.poly([[-20, 640], [1620, 640], [1620, 712], [-20, 712]], 2301, 1.5)} fill="#8C5530" />
      <Ink d={pen.poly([[-20, 712], [1620, 712], [1620, 920], [-20, 920]], 2302, 1.5)} fill="#4A2A18" />
      <path d={pen.line([[-20, 726], [1620, 726]], 2303)} stroke={C.marigold} strokeWidth={6} strokeDasharray="22 10" />
      {/* the hanging lantern */}
      <path d={`M${lantern[0]} -10 V${lantern[1]}`} stroke={INK} strokeWidth={4} />
      <g transform={`translate(${lantern[0]} ${lantern[1]}) rotate(${sway * 0.6})`}>
        <Ink d={pen.poly([[-30, 0], [30, 0], [40, 16], [-40, 16]], 2310, 0.8)} fill="#2B2447" />
        <Ink d={pen.poly([[-36, 16], [36, 16], [26, 74], [-26, 74]], 2311, 0.8)} fill="#FFE1A0" />
      </g>
      {/* the card, pinned, and the five vessels */}
      <g transform={`rotate(-1.2 800 250)`}>
        <Ink d={pen.poly([[CARD.x, CARD.y], [CARD.x + CARD.w - 44, CARD.y], [CARD.x + CARD.w, CARD.y + 44], [CARD.x + CARD.w, CARD.y + CARD.h], [CARD.x, CARD.y + CARD.h]], 2401, 2)} fill={C.cream} w={6} />
        <path d={pen.poly([[CARD.x + CARD.w - 44, CARD.y], [CARD.x + CARD.w - 44, CARD.y + 44], [CARD.x + CARD.w, CARD.y + 44]], 2402, 0.8)} fill={C.paperDk} stroke={INK} strokeWidth={4} />
        <path d={pen.poly([[CARD.x + 6, CARD.y + 6], [CARD.x + 26, CARD.y + 6], [CARD.x + 26, CARD.y + CARD.h - 6], [CARD.x + 6, CARD.y + CARD.h - 6]], 2403, 0.8)} fill={C.safety} />
        <path d={pen.poly([[CARD.x + 6, CARD.y + 6], [CARD.x + 26, CARD.y + 6], [CARD.x + 26, CARD.y + CARD.h - 6], [CARD.x + 6, CARD.y + CARD.h - 6]], 2403, 0.8)} fill={`url(#${id}-dots)`} />
        {[CARD.x + 80, CARD.x + CARD.w - 110].map((px, i) => <g key={i}><circle cx={px} cy={CARD.y + 6} r={11} fill={C.brass} stroke={INK} strokeWidth={4} /><circle cx={px - 3} cy={CARD.y + 3} r={3} fill="#FFF0C0" /></g>)}
        <g fontFamily={FONT} fontWeight={800} fontSize={40} fill={INK}>
          {st[2].peel > 0 ? <Hole pen={pen} x={PIECES[2].x - 8} y={PIECES[2].y - 38} w={PIECES[2].w + 16} h={50} seed={2410} /> : <text x={PIECES[2].x} y={PIECES[2].y} textLength={PIECES[2].w} lengthAdjust="spacingAndGlyphs" fill={ring2 > 0 ? C.red : INK}>{PIECES[2].text}</text>}
          <text x={PIECES[2].x + PIECES[2].w + 12} y={186}>on the</text>
          {st[0].peel > 0 ? <Hole pen={pen} x={PIECES[0].x - 8} y={PIECES[0].y - 38} w={PIECES[0].w + 16} h={50} seed={2420} /> : <text x={PIECES[0].x} y={PIECES[0].y} textLength={PIECES[0].w} lengthAdjust="spacingAndGlyphs" fill={ring0 > 0 ? C.red : INK}>{PIECES[0].text}</text>}
          <text x={PIECES[0].x + PIECES[0].w + 4} y={244}>. It feels unsafe</text>
          <text x={424} y={302}>to walk.</text>
        </g>
        <Stamp pen={pen} x={1110} y={312} r={56} time="22:05" o={st[1].peel > 0 ? 1 - st[1].peel : 1} />
        <RedRing pen={pen} cx={PIECES[0].x + PIECES[0].w / 2} cy={PIECES[0].y - 13} rx={PIECES[0].w / 2 + 30} ry={40} k={ring0} seed={2430} />
        <RedRing pen={pen} cx={1110} cy={312} rx={78} ry={74} k={ring1} seed={2431} />
        <RedRing pen={pen} cx={PIECES[2].x + PIECES[2].w / 2} cy={PIECES[2].y - 13} rx={PIECES[2].w / 2 + 30} ry={40} k={ring2} seed={2432} />
      </g>
      <Basket pen={pen} id={id} cx={BUCKETS[0].cx} base={base} gulp={gulp} />
      <Lota pen={pen} cx={BUCKETS[1].cx} base={base} />
      <Peti pen={pen} cx={BUCKETS[2].cx} base={base} />
      <Matka pen={pen} cx={BUCKETS[3].cx} base={base} />
      <Barni pen={pen} cx={BUCKETS[4].cx} base={base} />
      {tokens}
      <Wash id={id} lights={lights} top={1} cam="" />
      <path d={`M${lantern[0] - 30} ${lantern[1] + 70} L${lantern[0] + 30} ${lantern[1] + 70} L1180 640 L340 640Z`} fill="#FFD27A" opacity={0.07} style={{ mixBlendMode: 'screen' }} />
      <Glow id={id} x={lantern[0]} y={lantern[1] + 46} rx={190} ry={150} k={0.9 + 0.08 * Math.sin(life / 1000 * 1.7)} />
      {trails}
      {flying}
      {PIECES.map((pc, pi) => st[pi].ring > 0 && st[pi].peel < 1 && pi !== 1 ? <Glow key={pi} id={id} x={pc.x + pc.w / 2} y={pc.y - 14} rx={pc.w / 2 + 90} ry={80} k={0.5 * st[pi].ring} g="red" /> : null)}
      {/* the labels on the counter's face */}
      <g fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.cream} textAnchor="middle">
        {BUCKETS.map((b) => b.name.map((ln, i) => <text key={`${b.cx}-${i}`} x={b.cx} y={(b.name.length > 1 ? 770 : 788) + i * 36}>{ln}</text>))}
      </g>
    </g>
  )
}

/** The trial frame: a picture of t (ms). life (ms) drives only the idle motion: the line boil, glows breathing, cloth. */
export default function TrialFrame({ frame, t, life }: { frame: 'a' | 'b'; t: number; life?: number }) {
  const id = `d3${frame}`
  const lv = life ?? t
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style={{ display: 'block', background: C.site }} role="img"
      aria-label={frame === 'a' ? 'A woman on the dark BCC parking road lifts her phone; her report rises from it.' : 'The dark-road report comes apart into five vessels.'}>
      <Defs id={id} />
      {frame === 'a' ? <FrameA t={t} life={lv} id={id} /> : <FrameB t={t} life={lv} id={id} />}
      <Finish id={id} />
    </svg>
  )
}
