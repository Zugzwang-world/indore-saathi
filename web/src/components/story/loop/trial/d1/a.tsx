// Frame a: beat 1 step 1, 22:05 on the BCC parking road. She slows under the dead lamp, looks behind her, lifts her
// phone; its screen is the only light on her face; her report rises from it as a spark that keeps its colour.
// The camera sits low on the road, looking west along it: BCC's real footprint (web/public/3d/bcc.json's landmark)
// stands lit to the right, the working lamps recede towards it, and the lamp over her is dead.
import { memo } from 'react'
import { C, FONT, Halo, clamp, in2, io, lerp, out3, quad, rng, seg, softOut, swing } from './kit'
import { Woman, handAt, type Pose } from './woman'

const VPX = 1130
const HOR = 468
const F = 950
const CAMH = 1.35
/** Camera space (metres): x to the right, z ahead, h up. */
const P = (x: number, z: number, h = 0): [number, number] => [VPX + (F * x) / z, HOR + (F * (CAMH - h)) / z]

// BCC's landmark outline (metres east, north of the place's point), placed in camera space.
const BCC: [number, number][] = [[71.6, -67.1], [96.1, 30.4], [-50.7, 58.7], [-108.8, -31.4]]
const PHI = 0.35
const BX = 45
const BZ = 300
const toCam = ([e, n]: [number, number]): [number, number] => [BX + e * Math.cos(PHI) - n * Math.sin(PHI), BZ + e * Math.sin(PHI) + n * Math.cos(PHI)]
const BCC_H = 24

const pts = (a: [number, number][]) => a.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')

const Sky = memo(function Sky() {
  const r = rng(11)
  const stars = Array.from({ length: 70 }, () => ({ x: r() * 1600, y: r() * 300, s: 0.5 + r() * 1.3, o: 0.25 + r() * 0.6 }))
  const r2 = rng(5)
  const city: [number, number, number][] = []
  for (let x = -20; x < 1640; ) {
    const w = 18 + r2() * 46
    city.push([x, w, 8 + r2() * (x > 860 && x < 1560 ? 18 : 46)])
    x += w + r2() * 6
  }
  return (
    <g>
      <defs>
        <linearGradient id="d1a-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120C2E" />
          <stop offset="0.3" stopColor="#24184A" />
          <stop offset="0.52" stopColor="#4A2458" />
          <stop offset="0.66" stopColor="#8C3D5C" />
          <stop offset="0.74" stopColor="#D2694A" />
          <stop offset="0.8" stopColor="#3A2240" />
          <stop offset="1" stopColor="#140E22" />
        </linearGradient>
        <linearGradient id="d1a-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9784A" stopOpacity="0" />
          <stop offset="0.55" stopColor="#E07A5A" stopOpacity="0.32" />
          <stop offset="1" stopColor="#4A2458" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={-40} y={-40} width={1680} height={980} fill="url(#d1a-sky)" />
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#FFF3E6" opacity={s.o * (1 - s.y / 330)} />
      ))}
      {/* The far city: Indore beyond BCC, a few windows lit. */}
      {city.map(([x, w, h], i) => (
        <g key={i}>
          <rect x={x} y={HOR - h} width={w} height={h + 4} fill="#3A2048" />
          {h > 20 && <rect x={x + w * 0.3} y={HOR - h + 6} width={3} height={4} fill="#FFC27A" opacity={0.7} />}
          {h > 34 && <rect x={x + w * 0.65} y={HOR - h + 14} width={3} height={4} fill="#FFC27A" opacity={0.5} />}
        </g>
      ))}
      <rect x={-40} y={330} width={1680} height={180} fill="url(#d1a-haze)" />
    </g>
  )
})

const Hall = memo(function Hall() {
  const cam = BCC.map(toCam)
  const faces: { d: string; lit: number; z: number; mull: string[]; bands: string[] }[] = []
  for (let i = 0; i < 4; i++) {
    const a = cam[i]
    const b = cam[(i + 1) % 4]
    const A0 = P(a[0], a[1], 0)
    const B0 = P(b[0], b[1], 0)
    const A1 = P(a[0], a[1], BCC_H)
    const B1 = P(b[0], b[1], BCC_H)
    // Facing the camera when the edge runs right to left in camera space (counter-clockwise footprint).
    const cross = a[0] * b[1] - a[1] * b[0]
    if (cross <= 0) continue
    const mull: string[] = []
    for (let k = 1; k < 26; k++) {
      const u = k / 26
      const x = lerp(a[0], b[0], u)
      const z = lerp(a[1], b[1], u)
      const p0 = P(x, z, 0.5)
      const p1 = P(x, z, BCC_H - 3)
      mull.push(`M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`)
    }
    const bands = [6, 12, 18].map((h) => {
      const p0 = P(a[0], a[1], h)
      const p1 = P(b[0], b[1], h)
      return `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`
    })
    faces.push({ d: `M${pts([A0, B0, B1, A1])} Z`, lit: i === 3 ? 1 : 0.7, z: (a[1] + b[1]) / 2, mull, bands })
  }
  faces.sort((p, q) => q.z - p.z)
  // The roof slab, overhanging.
  const roof = cam.map(([x, z]) => P(x * 1.04, z, BCC_H + 2.5))
  const roofLow = cam.map(([x, z]) => P(x * 1.04, z, BCC_H))
  const r = rng(3)
  const crowd = Array.from({ length: 46 }, () => {
    const u = r()
    const a = cam[3]
    const b = cam[0]
    const x = lerp(a[0], b[0], 0.08 + u * 0.84)
    const z = lerp(a[1], b[1], 0.08 + u * 0.84) - 6 - r() * 18
    return { p: P(x, z, 0), h: (F * (1.5 + r() * 0.3)) / z, c: ['#B89CFF', '#FF7B8C', '#FFB547', '#7ED8B2', '#F58BD0', '#E8C7A0'][Math.floor(r() * 6)] }
  })
  return (
    <g>
      <defs>
        <linearGradient id="d1a-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFB45E" />
          <stop offset="0.55" stopColor="#FFD69A" />
          <stop offset="1" stopColor="#FFF0CF" />
        </linearGradient>
      </defs>
      {faces.map((f, i) => (
        <g key={i}>
          <path d={f.d} fill="url(#d1a-glass)" opacity={f.lit} />
          <path d={f.mull.join(' ')} stroke="#5A2E2A" strokeWidth={1.4} opacity={0.55} />
          <path d={f.bands.join(' ')} stroke="#4A2430" strokeWidth={2.2} opacity={0.7} />
        </g>
      ))}
      <path d={`M${pts(roof)} Z`} fill="#22142C" />
      <path d={`M${pts([roofLow[3], roofLow[0], roof[0], roof[3]])} Z`} fill="#2E1A36" />
      <path d={`M${roofLow[3][0]} ${roofLow[3][1]} L${roofLow[0][0]} ${roofLow[0][1]}`} stroke="#FFC27A" strokeWidth={2} opacity={0.75} />
      {crowd.map((c, i) => (
        <g key={i} transform={`translate(${c.p[0].toFixed(1)} ${c.p[1].toFixed(1)})`}>
          <rect x={-c.h * 0.13} y={-c.h * 0.78} width={c.h * 0.26} height={c.h * 0.5} rx={2} fill={c.c} opacity={0.85} />
          <rect x={-c.h * 0.08} y={-c.h * 0.32} width={c.h * 0.16} height={c.h * 0.32} fill="#2A1830" />
          <circle cx={0} cy={-c.h * 0.88} r={c.h * 0.11} fill="#2A1830" />
        </g>
      ))}
    </g>
  )
})

/** An old-city street lantern on a cast-iron pole: s is the lantern's height in px. */
function Lantern({ x, y, s, on }: { x: number; y: number; s: number; on: number }) {
  const w = s * 0.62
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-w * 0.65} ${-s * 0.5} L0 ${-s * 0.82} L${w * 0.65} ${-s * 0.5} Z`} fill="#1A1220" />
      <circle cx={0} cy={-s * 0.88} r={s * 0.07} fill="#1A1220" />
      <path d={`M${-w / 2} ${-s * 0.5} L${w / 2} ${-s * 0.5} L${w * 0.38} ${s * 0.3} L${-w * 0.38} ${s * 0.3} Z`} fill={on > 0.05 ? '#FFD98C' : '#2A2434'} opacity={on > 0.05 ? 0.5 + on * 0.5 : 1} />
      <path d={`M0 ${-s * 0.5} L0 ${s * 0.3}`} stroke="#1A1220" strokeWidth={Math.max(1, s * 0.05)} />
      <path d={`M${-w * 0.45} ${s * 0.3} L${w * 0.45} ${s * 0.3} L${w * 0.2} ${s * 0.45} L${-w * 0.2} ${s * 0.45} Z`} fill="#1A1220" />
    </g>
  )
}

const LAMPS = [24, 46, 68, 90, 112, 134]

const Street = memo(function Street() {
  const road = [P(-4, 2.4), P(-4, 420), P(4.2, 420), P(4.2, 2.4)]
  const kerbL = [P(-4, 2.4), P(-4, 420), P(-4.5, 420, 0.15), P(-4.5, 2.4, 0.15)]
  const dashes: string[] = []
  for (let z = 6; z < 200; z += 9) {
    const a = P(0.1, z)
    const b = P(0.1, z + 4)
    dashes.push(`M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`)
  }
  const r = rng(21)
  const treesL = Array.from({ length: 8 }, (_, i) => ({ z: 30 + i * 13 + r() * 5, x: -7.5 - r() * 4, h: 7 + r() * 4, s: r() }))
  const treesR = Array.from({ length: 8 }, (_, i) => ({ z: 40 + i * 16 + r() * 6, x: 10 + r() * 5, h: 6 + r() * 3, s: r() }))
  const tree = (t: { z: number; x: number; h: number; s: number }, i: number, rimDir: number) => {
    const base = P(t.x, t.z, 0)
    const top = P(t.x, t.z, t.h)
    const rad = (F * (t.h * 0.42)) / t.z
    const blobs = [[0, 0, 1], [-0.55, 0.25, 0.7], [0.55, 0.2, 0.75], [0.1, -0.45, 0.7], [-0.3, -0.3, 0.6]]
    return (
      <g key={i}>
        <path d={`M${base[0] - rad * 0.06} ${base[1]} L${top[0] - rad * 0.03} ${top[1] + rad * 0.5} L${top[0] + rad * 0.03} ${top[1] + rad * 0.5} L${base[0] + rad * 0.06} ${base[1]} Z`} fill="#1A1018" />
        {blobs.map(([dx, dy, k], j) => (
          <g key={j}>
            <circle cx={top[0] + dx * rad + rimDir * rad * 0.05} cy={top[1] + dy * rad - rad * 0.03} r={rad * k * 0.62} fill="#8A5A3A" opacity={0.55} />
            <circle cx={top[0] + dx * rad} cy={top[1] + dy * rad} r={rad * k * 0.62} fill={j % 2 ? '#142A2A' : '#18302E'} />
          </g>
        ))}
      </g>
    )
  }
  // The food stall, Gate side: an awning with its scallops, a bulb, a counter.
  const sb = P(6.6, 21, 0)
  const sw = (F * 3.2) / 21
  const sh = (F * 2.5) / 21
  const scallops = Array.from({ length: 7 }, (_, i) => {
    const x0 = sb[0] - sw / 2 + (i * sw) / 7
    return `M${x0.toFixed(1)} ${(sb[1] - sh).toFixed(1)} Q${(x0 + sw / 14).toFixed(1)} ${(sb[1] - sh + sw / 10).toFixed(1)} ${(x0 + sw / 7).toFixed(1)} ${(sb[1] - sh).toFixed(1)}`
  })
  return (
    <g>
      <defs>
        <linearGradient id="d1a-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A2440" />
          <stop offset="0.12" stopColor="#24182E" />
          <stop offset="1" stopColor="#0E0A16" />
        </linearGradient>
        <linearGradient id="d1a-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A1A30" />
          <stop offset="1" stopColor="#0B0812" />
        </linearGradient>
      </defs>
      <rect x={-40} y={HOR} width={1680} height={500} fill="url(#d1a-ground)" />
      {treesR.map((t, i) => tree(t, i, -1))}
      <path d={`M${pts(road)} Z`} fill="url(#d1a-road)" />
      <path d={`M${pts(kerbL)} Z`} fill="#20172A" />
      <path d={dashes.join(' ')} stroke="#8E7A86" strokeWidth={2} opacity={0.35} />
      {/* Pools under the working lamps. */}
      {LAMPS.map((z, i) => {
        const c = P(-2.2, z + 1.5)
        const rx = (F * 8.5) / z
        const ry = (F * CAMH * 8.5) / (z * z) + 3
        return <ellipse key={i} cx={c[0]} cy={c[1]} rx={rx} ry={Math.max(ry, 2)} fill="url(#d1-glow-amber)" opacity={0.95} />
      })}
      {/* The stall. */}
      <rect x={sb[0] - sw / 2} y={sb[1] - sh} width={sw} height={sh} fill="#2A1424" />
      <rect x={sb[0] - sw / 2 + 4} y={sb[1] - sh * 0.45} width={sw - 8} height={sh * 0.45} fill="#C9763C" />
      <rect x={sb[0] - sw / 2 + 4} y={sb[1] - sh * 0.45} width={sw - 8} height={4} fill="#FFD98C" />
      <path d={`M${sb[0] - sw / 2 - 6} ${sb[1] - sh} L${sb[0] - sw / 2 + 8} ${sb[1] - sh - sw * 0.28} L${sb[0] + sw / 2 - 8} ${sb[1] - sh - sw * 0.28} L${sb[0] + sw / 2 + 6} ${sb[1] - sh} Z`} fill="#E8A548" />
      {[1, 3, 5].map((k) => (
        <path key={k} d={`M${sb[0] - sw / 2 + (k * sw) / 7} ${sb[1] - sh} L${sb[0] - sw / 2 + 8 + (k * (sw - 16)) / 7} ${sb[1] - sh - sw * 0.28} L${sb[0] - sw / 2 + 8 + ((k + 1) * (sw - 16)) / 7} ${sb[1] - sh - sw * 0.28} L${sb[0] - sw / 2 + ((k + 1) * sw) / 7} ${sb[1] - sh} Z`} fill="#C8436A" />
      ))}
      <path d={scallops.join(' ')} stroke="#E8A548" strokeWidth={3} fill="#E8A548" />
      <g transform={`translate(${sb[0] - sw * 0.2} ${sb[1] - sh * 0.45})`}>
        <circle cx={0} cy={-sh * 0.42} r={sh * 0.1} fill="#2A1830" />
        <path d={`M${-sh * 0.14} 0 L${-sh * 0.12} ${-sh * 0.3} Q0 ${-sh * 0.36} ${sh * 0.12} ${-sh * 0.3} L${sh * 0.14} 0 Z`} fill="#7ED8B2" opacity={0.8} />
      </g>
      <Halo x={sb[0]} y={sb[1] - sh + 8} r={sw * 0.7} o={0.8} />
      {/* A compound wall beyond the footpath, its coping catching the lamps. */}
      {(() => {
        const w = [P(-10, 4.2, 0), P(-10, 260, 0), P(-10, 260, 1.05), P(-10, 4.2, 1.05)]
        const piers = [6, 10, 15, 21, 28, 37, 48, 62, 80].map((z) => {
          const a = P(-10, z, 0)
          const b = P(-10, z, 1.2)
          return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`
        })
        return (
          <g>
            <path d={`M${pts(w)} Z`} fill="#1A1222" />
            <path d={piers.join(' ')} stroke="#120C18" strokeWidth={9} />
            <path d={`M${w[3][0]} ${w[3][1]} L${w[2][0]} ${w[2][1]}`} stroke="#B07A58" strokeWidth={3} opacity={0.35} />
          </g>
        )
      })()}
      {treesL.map((t, i) => tree(t, i, 1))}
      {/* The parked auto, its driver waiting, headlamp on. */}
      <Auto />
    </g>
  )
})

const Auto = memo(function Auto() {
  const b = P(5.2, 17, 0)
  const s = (F * 1.9) / 17
  return (
    <g transform={`translate(${b[0]} ${b[1]}) scale(${s / 100})`}>
      <ellipse cx={0} cy={0} rx={96} ry={8} fill="#05030A" opacity={0.6} />
      <path d="M-82 -12 L84 -12 L86 -36 L44 -38 Q32 -58 0 -58 L-58 -58 L-80 -52 Q-88 -30 -82 -12 Z" fill="#2F7A4A" />
      <path d="M-82 -14 L84 -14" stroke="#1C4A2E" strokeWidth={4} />
      <rect x={22} y={-90} width={56} height={52} fill="#1C1622" />
      <path d="M-72 -56 C-70 -96 -30 -106 10 -106 L66 -106 Q84 -104 84 -86 L84 -36 L76 -36 L76 -92 L-18 -94 Q-50 -90 -60 -56 Z" fill="#E6B83A" />
      <path d="M-72 -56 C-70 -96 -30 -106 10 -106 L66 -106 Q84 -104 84 -92" stroke="#FFE7A0" strokeWidth={2.5} fill="none" opacity={0.7} />
      <path d="M-60 -57 L-46 -90" stroke="#3A5260" strokeWidth={5} opacity={0.8} />
      <circle cx={-26} cy={-74} r={9} fill="#2A1830" />
      <path d="M-36 -64 Q-26 -68 -16 -64 L-14 -44 L-38 -44 Z" fill="#E8C7A0" opacity={0.75} />
      <circle cx={-64} cy={-8} r={12} fill="#0E0B10" />
      <circle cx={62} cy={-8} r={12} fill="#0E0B10" />
      <circle cx={-64} cy={-8} r={4} fill="#6A6070" />
      <circle cx={62} cy={-8} r={4} fill="#6A6070" />
      <circle cx={-84} cy={-30} r={5.5} fill="#FFF3C8" />
      <circle cx={-84} cy={-30} r={26} fill="url(#d1-glow-amber)" />
      <circle cx={82} cy={-30} r={3.5} fill="#FF5A47" />
    </g>
  )
})

const Foreground = memo(function Foreground() {
  return (
    <g>
      <defs>
        <linearGradient id="d1a-vign" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.6" stopColor="#05030A" stopOpacity="0" />
          <stop offset="1" stopColor="#05030A" stopOpacity="0.75" />
        </linearGradient>
        <radialGradient id="d1a-vign2" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.55" stopColor="#05030A" stopOpacity="0" />
          <stop offset="1" stopColor="#05030A" stopOpacity="0.7" />
        </radialGradient>
      </defs>
      {/* A bollard, near and soft: depth in front of her. */}
      <g opacity={0.95}>
        <rect x={40} y={640} width={74} height={300} rx={30} fill="#0A0710" />
        <rect x={104} y={650} width={6} height={250} rx={3} fill="#C98A4A" opacity={0.35} />
      </g>
      <rect x={-40} y={0} width={1680} height={940} fill="url(#d1a-vign)" />
      <rect x={-40} y={-40} width={1680} height={980} fill="url(#d1a-vign2)" />
    </g>
  )
})

/** The dead lamp over her: the old city's lantern on a curled iron arm. */
function DeadLamp({ flicker }: { flicker: number }) {
  return (
    <g>
      <path d="M452 880 L452 150 Q452 92 520 92 L590 92" stroke="#120C18" strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M452 260 Q500 250 492 200 Q486 160 452 170" stroke="#120C18" strokeWidth={5} fill="none" />
      <path d="M458 150 Q458 98 520 98" stroke="#C98A4A" strokeWidth={2.5} fill="none" opacity={0.4} />
      <rect x={440} y={840} width={24} height={44} rx={4} fill="#120C18" />
      <Lantern x={600} y={148} s={84} on={flicker} />
      <path d="M600 92 L600 76" stroke="#120C18" strokeWidth={5} />
      {flicker > 0.02 && <Halo x={600} y={150} r={160} o={flicker * 0.7} />}
    </g>
  )
}

export function FrameA({ t, life }: { t: number; life: number }) {
  // Walking slows to a stop by 1.15 s.
  const speed = (u: number) => (u < 280 ? 1 : u > 1150 ? 0 : 1 - io((u - 280) / 870))
  let d = 0
  const N = 48
  for (let i = 0; i < N; i++) d += speed((t * (i + 0.5)) / N) * (t / N)
  const walk = speed(t)
  const phase = (d / 1000) * Math.PI * 2 * 0.95 + 0.6
  // Look back, hold, turn back to the phone.
  const look = io(seg(t, 900, 1300)) * (1 - io(seg(t, 1800, 2150)))
  const lift = io(seg(t, 2000, 2450)) - 0.05 * Math.sin(Math.PI * seg(t, 1880, 2060))
  const screen = out3(seg(t, 2380, 2520)) * (0.94 + 0.06 * Math.cos(seg(t, 2380, 2700) * Math.PI * 6))
  const tense = io(seg(t, 820, 1200)) * (1 - 0.6 * io(seg(t, 2100, 2600)))
  const cloth = swing(t, 1050, 0.16, 640, 380) + swing(t, 900, -0.1 * 1, 560, 300) + swing(t, 1800, 0.08, 600, 320) + Math.sin(life / 900) * 0.015
  const blink = t > 1880 && t < 2020 ? Math.sin(seg(t, 1880, 2020) * Math.PI) : 0
  const pose: Pose = {
    phase, walk, lift: clamp(lift, -0.05, 1), screen, tense, cloth, blink,
    yaw: lerp(-0.9, 0.85, look) + Math.sin(life / 1700) * 0.02,
    down: io(seg(t, 2250, 2550)),
  }
  const bob = -Math.abs(Math.sin(phase)) * 6 * walk
  const wx = 690 - d * 0.055
  const wy = 842 + d * 0.01
  const ws = 1 + d * 0.00008
  // The phone's place on the page, for the light and the spark.
  const H = handAt(pose)
  const ph: [number, number] = [wx + H.hd[0] * ws - 8 * ws, wy + (H.hd[1] + bob - 8) * ws]
  // The spark: rises with an anticipation, on an arc, to where the words will be.
  const s0 = 2600
  const s1 = 3200
  const su = seg(t, s0, s1)
  const target: [number, number] = [842, 186]
  const ctrl: [number, number] = [ph[0] + 40, 120]
  const up = io(su)
  const sp = su <= 0 ? ph : quad(ph, ctrl, target, up)
  const sparkOn = seg(t, s0 - 120, s0)
  const words = seg(t, 3080, 3460)
  const breathe = 1 + Math.sin(life / 600) * 0.06
  const flicker = t < 560 ? Math.max(0, Math.sin(seg(t, 120, 520) * Math.PI * 3)) * 0.35 * (1 - seg(t, 120, 520)) : 0
  // Camera: a slow push towards her, near things faster than far.
  const k = io(seg(t, 0, 4000))
  const cam = (depth: number) => `translate(620 470) scale(${1 + 0.035 * k * depth}) translate(-620 -470)`
  const trail = su > 0 ? Array.from({ length: 16 }, (_, i) => quad(ph, ctrl, target, clamp(up - i * 0.035))) : []

  return (
    <g>
      <g transform={cam(0.2)}>
        <Sky />
        <Hall />
      </g>
      <g transform={cam(0.5)}>
        <Street />
        {LAMPS.map((z, i) => {
          const base = P(-4.6, z, 0)
          const head = P(-4.6, z, 6.2)
          const s = (F * 0.85) / z
          const warm = 0.92 + Math.sin(life / 700 + i * 1.7) * 0.08
          return (
            <g key={i}>
              <path d={`M${base[0]} ${base[1]} L${head[0]} ${head[1]} Q${head[0]} ${head[1] - s * 0.5} ${head[0] + s * 0.9} ${head[1] - s * 0.5}`} stroke="#140E1A" strokeWidth={Math.max(1.5, (F * 0.16) / z)} fill="none" />
              <Lantern x={head[0] + s * 0.9} y={head[1] + s * 0.1} s={s} on={warm} />
              <Halo x={head[0] + s * 0.9} y={head[1] + s * 0.1} r={s * 3.2} o={0.75 * warm} />
            </g>
          )
        })}
        {/* Bloom: one blurred layer of the hottest sources. */}
        <g filter="url(#d1-bloom)" opacity={0.75} style={{ mixBlendMode: 'screen' }}>
          {LAMPS.map((z, i) => {
            const head = P(-4.6, z, 6.2)
            const s = (F * 0.85) / z
            return <circle key={i} cx={head[0] + s * 0.9} cy={head[1]} r={s * 0.7} fill="#FFD98C" />
          })}
          {(() => {
            const a = P(...toCam(BCC[3]), 3)
            const b = P(...toCam(BCC[0]), 3)
            return <path d={`M${a[0]} ${a[1] - 40} L${b[0]} ${b[1] - 50} L${b[0]} ${b[1]} L${a[0]} ${a[1]} Z`} fill="#FFC27A" opacity={0.6} />
          })()}
        </g>
        {/* Named once. */}
        <g opacity={0.92 * (1 - seg(t, 2900, 3300) * 0.3)}>
          <path d="M1190 346 L1190 382" stroke={C.cream} strokeWidth={1.5} opacity={0.55} />
          <text x={1190} y={334} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill={C.cream}>BCC, summit night</text>
        </g>
      </g>

      <g transform={cam(1)}>
        <DeadLamp flicker={flicker} />
        {/* The light from her screen, falling on her and the ground in front of her. */}
        <ellipse cx={ph[0] - 10} cy={wy + 4} rx={90} ry={14} fill="url(#d1-glow-cool)" opacity={screen * 0.35} />
        <g transform={`translate(${wx} ${wy + bob * ws}) scale(${ws})`}>
          <g transform="translate(3.5 -1.5)" filter="url(#d1-rim)" opacity={0.9}>
            <Woman p={pose} />
          </g>
          <Woman p={pose} />
        </g>
        <Halo x={ph[0]} y={ph[1]} r={70} id="d1-glow-cool" o={screen * 0.7} />
        <circle cx={ph[0] + 2} cy={ph[1]} r={10} fill="#F4F8FF" opacity={screen * 0.6} filter="url(#d1-soft)" />
      </g>
      <Foreground />

      {/* The report: a spark in her agent's colour, and her words where it settles. */}
      {sparkOn > 0 && (
        <g>
          {trail.map((q, i) => (
            <circle key={i} cx={q[0]} cy={q[1]} r={Math.max(0.5, 7 - i * 0.42)} fill={C.rose} opacity={(1 - i / 16) * 0.55 * (1 - seg(t, 3300, 3900) * 0.7)} />
          ))}
          <path d={`M${ph[0]} ${ph[1]} Q${ctrl[0]} ${ctrl[1]} ${sp[0]} ${sp[1]}`} stroke={C.rose} strokeWidth={1.4} fill="none" opacity={0.28 * seg(t, 3000, 3400)} />
          <Halo x={sp[0]} y={sp[1]} r={60 * breathe * (0.6 + 0.4 * sparkOn)} id="d1-glow-rose" o={sparkOn} />
          <circle cx={sp[0]} cy={sp[1]} r={6.5 * softOut(sparkOn)} fill="#FFFFFF" />
        </g>
      )}
      {words > 0 && (
        <g opacity={out3(words)} transform={`translate(0 ${(1 - out3(words)) * 6})`}>
          <ellipse cx={1080} cy={196} rx={330} ry={110} fill="#0A0614" opacity={0.42} filter="url(#d1-bloom)" />
          <text x={872} y={150} fontFamily={FONT} fontWeight={800} fontSize={28} fill={C.amber} letterSpacing={0.3}>22:05</text>
          <text x={962} y={150} fontFamily={FONT} fontWeight={700} fontSize={28} fill="#CDBFD3">Sample report</text>
          <text x={872} y={200} fontFamily={FONT} fontWeight={700} fontSize={36} fill={C.cream}>Street lights are off on the BCC</text>
          <text x={872} y={246} fontFamily={FONT} fontWeight={700} fontSize={36} fill={C.cream}>parking road. It feels unsafe to walk.</text>
        </g>
      )}
      <rect x={-40} y={-40} width={1680} height={980} fill="#1A0A20" opacity={0.06 * in2(1 - screen)} style={{ mixBlendMode: 'multiply' }} />
    </g>
  )
}
