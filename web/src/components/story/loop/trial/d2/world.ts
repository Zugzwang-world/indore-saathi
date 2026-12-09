// B14 trial d2: the BCC model on its table, drawn once per camera as one SVG image (the plate).
// Built from web/public/3d/bcc.json: BCC's outline, 489 footprints with heights, 64 roads, in metres.
// Depth of field is a tilt-shift: a blurred copy under a sharp copy masked to the focus band, paid once per camera, not each frame.
import bcc from '../../../../../../public/3d/bcc.json'
import { camera, seeded, type Cam, type V3 } from './proj'

type B = { p: [number, number][]; h: number }
const BUILDINGS = (bcc as unknown as { buildings: B[] }).buildings
const ROADS = (bcc as unknown as { roads: { k: string; w: number; p: [number, number][] }[] }).roads
const HALL = (bcc as unknown as { landmark: [number, number][] }).landmark
export const HALL_H = 17

/** The parking road: through BCC's own "bcc-parking-road" point, along the lane south of the hall. */
export const PARK: [number, number] = (bcc as unknown as { labels: Record<string, [number, number]> }).labels['bcc-parking-road']
export const PARK_DIR: [number, number] = (() => { const d = [175.3, -41.4]; const l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l] as [number, number] })()
export const along = (s: number, off = 0): [number, number] => [PARK[0] + PARK_DIR[0] * s - PARK_DIR[1] * off, PARK[1] + PARK_DIR[1] * s + PARK_DIR[0] * off]
/** Lamp posts along the north kerb, every 16 m; the one at s = 0 is dead. */
export const LAMPS = [-48, -32, -16, 0, 16, 32, 48, 64].map((s) => ({ s, at: along(s, 4.2), dead: s === 0 }))
export const LAMP_H = 6.2

export type Mood = { sky: string[]; ground: string; road: string; roof: string; wallA: string; wallB: string; win: string; haze: string; table: string; edge: string; fogNear: number; fogFar: number; blurFar: number }
export const NIGHT: Mood = { sky: ['#0E0A20', '#241640', '#4A2346', '#8E4A3C'], ground: '#2A2141', road: '#372C4E', roof: '#5A4468', wallA: '#33284D', wallB: '#221A38', win: '#FFC57A', haze: '#3A2A57', table: '#1A1226', edge: '#120C1E', fogNear: 30, fogFar: 260, blurFar: 7 }
export const DEEP: Mood = { sky: ['#0A0718', '#160F2C', '#26163A', '#3A1E3C'], ground: '#241C39', road: '#2F2645', roof: '#3A2E52', wallA: '#2B2242', wallB: '#1C152F', win: '#FFBE6E', haze: '#2A1F45', table: '#2A1A2A', edge: '#140C18', fogNear: 60, fogFar: 520, blurFar: 4 }

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
export const tint = (a: string, b: string, k: number) => {
  const x = hex(a), y = hex(b)
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, '0')).join('')
}

const cache = new Map<string, string>()

/** The plate for a camera and a mood, as a data URL (memoised: built once per camera). */
export function plate(cam: Cam, m: Mood, key: string, focus: [number, number]): string {
  const hit = cache.get(key)
  if (hit) return hit
  const P = camera(cam)
  const fog = (d: number) => Math.max(0, Math.min(0.85, (d - m.fogNear) / (m.fogFar - m.fogNear)))
  const items: { d: number; s: string }[] = []
  const add = (d: number, s: string) => items.push({ d, s })
  const rnd = seeded(14122026)
  // light: a low warm key from the west-north-west (the hall's own glow and the last of the dusk), so shadows run long to the east-south-east
  const L: [number, number] = [0.93, -0.36]
  const SH = 2.1

  // the table, then the board's top and its cut edge
  const T = 1400, Bd = 345
  add(1e9, `<polygon points="${P.poly([[-T, -T, -7], [T, -T, -7], [T, T, -7], [-T, T, -7]])}" fill="${m.table}"/>`)
  add(9e8, `<polygon points="${P.poly([[-Bd, -Bd, 0], [Bd, -Bd, 0], [Bd, Bd, 0], [-Bd, Bd, 0]])}" fill="${m.ground}"/>`)
  for (const [a, b] of [[[-Bd, -Bd], [Bd, -Bd]], [[Bd, -Bd], [Bd, Bd]], [[Bd, Bd], [-Bd, Bd]], [[-Bd, Bd], [-Bd, -Bd]]] as [number, number][][]) {
    const s = P.poly([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], -7], [a[0], a[1], -7]])
    if (s) add(9.5e8, `<polygon points="${s}" fill="${m.edge}"/>`)
  }
  // roads as quads, kerbs a shade lighter
  for (const r of ROADS) {
    for (let i = 0; i < r.p.length - 1; i++) {
      const [x0, y0] = r.p[i], [x1, y1] = r.p[i + 1]
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * r.w * 0.5, ny = (dx / l) * r.w * 0.5
      const s = P.poly([[x0 + nx, y0 + ny, 0.05], [x1 + nx, y1 + ny, 0.05], [x1 - nx, y1 - ny, 0.05], [x0 - nx, y0 - ny, 0.05]])
      if (s) add(8e8, `<polygon points="${s}" fill="${m.road}" stroke="${m.road}" stroke-width="1"/>`)
    }
  }
  // the parking road itself, with its kerb and centre dashes
  const pr = (s: number, o: number, z = 0.07): V3 => { const q = along(s, o); return [q[0], q[1], z] }
  add(7.9e8, `<polygon points="${P.poly([pr(-90, 3.4), pr(110, 3.4), pr(110, -3.4), pr(-90, -3.4)])}" fill="${tint(m.road, '#000000', 0.12)}"/>`)
  add(7.8e8, `<polygon points="${P.poly([pr(-90, 3.4), pr(110, 3.4), pr(110, 5.6, 0.25), pr(-90, 5.6, 0.25)])}" fill="${tint(m.ground, '#8D7BA6', 0.18)}"/>`)
  for (let s = -88; s < 110; s += 6) add(7.7e8, `<polygon points="${P.poly([pr(s, 0.12), pr(s + 2.6, 0.12), pr(s + 2.6, -0.12), pr(s, -0.12)])}" fill="#7C6C93" opacity=".55"/>`)

  // BCC's hall: its real outline, a lit band of glass, a roof the dusk still catches
  const hall: B = { p: HALL, h: HALL_H }
  // the parking road and its lot are kept open (the label sits inside a block of the OSM houses), and nothing stands on the lens
  const clear = (b: B) => {
    const cx = b.p.reduce((a, q) => a + q[0], 0) / b.p.length - PARK[0], cy = b.p.reduce((a, q) => a + q[1], 0) / b.p.length - PARK[1]
    const sAl = cx * PARK_DIR[0] + cy * PARK_DIR[1], off = -cx * PARK_DIR[1] + cy * PARK_DIR[0]
    const e = P.view([cx + PARK[0], cy + PARK[1], 0])
    return !(off > -70 && off < 13 && Math.abs(sAl) < 170) && Math.hypot(e[0], e[2]) > 30
  }
  const solids: { b: B; hall: boolean }[] = BUILDINGS.filter(clear).map((b) => ({ b, hall: false })).concat([{ b: hall, hall: true }])
  // shadows first (one group, one opacity, so overlaps do not darken twice)
  const shadows: string[] = []
  for (const { b } of solids) {
    const k = b.h * SH
    for (let i = 0; i < b.p.length; i++) {
      const a = b.p[i], c = b.p[(i + 1) % b.p.length]
      const s = P.poly([[a[0], a[1], 0.1], [c[0], c[1], 0.1], [c[0] + L[0] * k, c[1] + L[1] * k, 0.1], [a[0] + L[0] * k, a[1] + L[1] * k, 0.1]])
      if (s) shadows.push(`<polygon points="${s}"/>`)
    }
  }
  add(7e8, `<g fill="#07050F" opacity=".42">${shadows.join('')}</g>`)

  for (const { b, hall: isHall } of solids) {
    const cx = b.p.reduce((s, q) => s + q[0], 0) / b.p.length, cy = b.p.reduce((s, q) => s + q[1], 0) / b.p.length
    const v = P.view([cx, cy, b.h / 2])
    if (v[2] < 1) continue
    const fg = fog(v[2])
    let s = ''
    // walls: the ones that face the camera, lit by how they face the key
    const walls: { d: number; s: string }[] = []
    for (let i = 0; i < b.p.length; i++) {
      const a = b.p[i], c = b.p[(i + 1) % b.p.length]
      const pa = P.pt([a[0], a[1], 0]), pc = P.pt([c[0], c[1], 0]), pt = P.pt([a[0], a[1], b.h])
      const area = (pc[0] - pa[0]) * (pt[1] - pa[1]) - (pc[1] - pa[1]) * (pt[0] - pa[0])
      if (pa[2] < 0.6 && pc[2] < 0.6) continue
      const pts = P.poly([[a[0], a[1], 0], [c[0], c[1], 0], [c[0], c[1], b.h], [a[0], a[1], b.h]])
      if (!pts) continue
      const ex = c[0] - a[0], ey = c[1] - a[1], el = Math.hypot(ex, ey) || 1
      const nx = ey / el, ny = -ex / el
      const lit = Math.max(0, -(nx * L[0] + ny * L[1]))
      void area
      const base = tint(m.wallB, m.wallA, 0.35 + lit * 0.9)
      let w = `<polygon points="${pts}" fill="${tint(base, m.haze, fg)}"/>`
      if (isHall) {
        // a band of warm glass along the ground floor, and a thinner one above
        for (const [z0, z1, op] of [[1.2, 5.2, 0.95], [8.6, 10.4, 0.55]] as [number, number, number][]) {
          const g = P.poly([[a[0], a[1], z0], [c[0], c[1], z0], [c[0], c[1], z1], [a[0], a[1], z1]])
          if (g) w += `<polygon points="${g}" fill="url(#glass)" opacity="${op}"/>`
        }
      } else if (el > 6 && b.h > 7) {
        // a few lit windows, seeded
        const floors = Math.floor(b.h / 3.2), cols = Math.floor(el / 4)
        for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
          if (rnd() > 0.34) continue
          const u0 = (k + 0.3) / cols, u1 = (k + 0.7) / cols, z0 = f * 3.2 + 1.1, z1 = z0 + 1.3
          const g = P.poly([[a[0] + ex * u0, a[1] + ey * u0, z0], [a[0] + ex * u1, a[1] + ey * u1, z0], [a[0] + ex * u1, a[1] + ey * u1, z1], [a[0] + ex * u0, a[1] + ey * u0, z1]])
          if (g) w += `<polygon points="${g}" fill="${tint(m.win, m.haze, fg * 0.8)}" opacity="${(0.55 + rnd() * 0.45).toFixed(2)}"/>`
        }
      }
      const mid = P.view([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, b.h / 2])
      walls.push({ d: mid[2], s: w })
    }
    walls.sort((p, q) => q.d - p.d)
    s += walls.map((w) => w.s).join('')
    const roof = P.poly(b.p.map((q) => [q[0], q[1], b.h] as V3))
    if (roof) s += `<polygon points="${roof}" fill="${tint(isHall ? tint(m.roof, '#B46A5C', 0.25) : m.roof, m.haze, fg)}"/>`
    if (isHall) {
      const r2 = P.poly(b.p.map((q) => [cx + (q[0] - cx) * 0.55, cy + (q[1] - cy) * 0.55, b.h + 2.2] as V3))
      if (r2) s += `<polygon points="${r2}" fill="${tint(m.roof, '#E39A6A', 0.22)}"/>`
    }
    add(v[2], s)
  }

  // lamp posts along the parking road (their heads' light is drawn live, over the plate)
  for (const l of LAMPS) {
    const a = P.pt([l.at[0], l.at[1], 0]), b = P.pt([l.at[0], l.at[1], LAMP_H])
    if (a[2] < 1) continue
    const w = Math.max(1, P.scale(a[2]) * 0.16)
    const arm = P.pt([l.at[0] - PARK_DIR[1] * -1.3, l.at[1] + PARK_DIR[0] * -1.3, LAMP_H])
    add(a[2] - 0.5, `<g stroke="#120D20" stroke-linecap="round" fill="none"><path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${arm[0].toFixed(1)} ${arm[1].toFixed(1)}" stroke-width="${w.toFixed(1)}"/></g>`)
    if (!l.dead) {
      // the pool on the road under each working lamp
      const pool: V3[] = []
      for (let i = 0; i < 20; i++) { const an = (i / 20) * Math.PI * 2; pool.push([arm[0] === 0 ? 0 : l.at[0] - PARK_DIR[1] * -1.3 + Math.cos(an) * 9, l.at[1] + PARK_DIR[0] * -1.3 + Math.sin(an) * 9, 0.12]) }
      const ps = P.poly(pool)
      if (ps) add(7.5e8, `<polygon points="${ps}" fill="url(#pool)"/>`)
    }
  }

  items.sort((p, q) => q.d - p.d)
  const all = items.map((i) => i.s).join('')
  const [s0, s1, s2, s3] = m.sky
  const [f0, f1] = focus
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset=".45" stop-color="${s1}"/><stop offset=".8" stop-color="${s2}"/><stop offset="1" stop-color="${s3}"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE2A8"/><stop offset="1" stop-color="#FFA24E"/></linearGradient>
<radialGradient id="pool"><stop offset="0" stop-color="#FFC06A" stop-opacity=".8"/><stop offset=".5" stop-color="#FFA24E" stop-opacity=".28"/><stop offset="1" stop-color="#FFA24E" stop-opacity="0"/></radialGradient>
<linearGradient id="band" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="900"><stop offset="${((f0 - 140) / 900).toFixed(3)}" stop-color="#000"/><stop offset="${(f0 / 900).toFixed(3)}" stop-color="#fff"/><stop offset="${(f1 / 900).toFixed(3)}" stop-color="#fff"/><stop offset="${((f1 + 120) / 900).toFixed(3)}" stop-color="#000"/></linearGradient>
<mask id="focus" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900"><rect width="1600" height="900" fill="url(#band)"/></mask>
<filter id="dof" x="-2%" y="-2%" width="104%" height="104%"><feGaussianBlur stdDeviation="${m.blurFar}"/></filter></defs>
<rect width="1600" height="900" fill="url(#sky)"/>
<g filter="url(#dof)">${all}</g><g mask="url(#focus)">${all}</g></svg>`
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  cache.set(key, url)
  return url
}
