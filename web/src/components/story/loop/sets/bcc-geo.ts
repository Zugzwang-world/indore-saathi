// SETS (B14): BCC's backdrop in true perspective, from its own OpenStreetMap ground plan (bcc.data.json, baked from
// web/public/3d/bcc.json). One lens stands on the parking road's east end, 30 m up, looking north-west at the hall, so the
// south face, the east face with Gate 2 and the north-east corner by the food court read as they stand. Everything here is
// computed once, when the module loads, into plain polygons: the set draws them and never projects again.
import GEO from './bcc.data.json'

type P2 = [number, number]

/** The lens, in metres (x east, y north) and safe-area units. Heights are drawn 1.4 times (DECISIONS: the hall reads taller). */
export const LENS = { x: 280, y: -176, h: 30, tx: 0, ty: 0, f: 1700, cx: 860, hz: 472, vz: 1.4 }

const dx0 = LENS.tx - LENS.x, dy0 = LENS.ty - LENS.y
const dl = Math.hypot(dx0, dy0)
const D: P2 = [dx0 / dl, dy0 / dl]
const R: P2 = [D[1], -D[0]]

/** Depth in metres along the lens's axis. */
export function depthOf(x: number, y: number) { return (x - LENS.x) * D[0] + (y - LENS.y) * D[1] }

/** A ground point (and a height in metres) to the safe area. */
export function project(x: number, y: number, z = 0): P2 {
  const rx = x - LENS.x, ry = y - LENS.y
  const d = Math.max(1, rx * D[0] + ry * D[1])
  const l = rx * R[0] + ry * R[1]
  return [LENS.cx + (LENS.f * l) / d, LENS.hz - (LENS.f * (z * LENS.vz - LENS.h)) / d]
}

const OUT = GEO.outline as P2[]
const centroid = (p: P2[]): P2 => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]
const HALL_C = centroid(OUT)

/** The hall's walls that face the lens, nearest last, each with its fins and (on the east face) Gate 2's canopy. */
export interface Wall { glass: P2[]; clad: P2[]; trim: P2[]; fins: [P2, P2][]; mullions: [P2, P2][]; slots: P2[][]; d: number; east: boolean }
function facing(a: P2, b: P2) {
  // The outline runs counter-clockwise or clockwise; a wall faces the lens when the lens is on its outer side.
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2
  const nx = b[1] - a[1], ny = -(b[0] - a[0])
  const out = (mx - HALL_C[0]) * nx + (my - HALL_C[1]) * ny > 0 ? 1 : -1
  return ((LENS.x - mx) * nx + (LENS.y - my) * ny) * out > 0
}
const quad = (a: P2, b: P2, z0: number, z1: number): P2[] => [project(a[0], a[1], z0), project(b[0], b[1], z0), project(b[0], b[1], z1), project(a[0], a[1], z1)]
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

const G2 = GEO.gate2 as P2
const near = (p: P2, a: P2, b: P2) => {
  const ex = b[0] - a[0], ey = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ex + (p[1] - a[1]) * ey) / (ex * ex + ey * ey)))
  return { t, d: Math.hypot(a[0] + ex * t - p[0], a[1] + ey * t - p[1]) }
}
const eastI = OUT.map((a, i) => near(G2, a, OUT[(i + 1) % OUT.length]).d).reduce((bi, d, i, all) => (d < all[bi] ? i : bi), 0)

export const WALLS: Wall[] = OUT.map((a, i) => {
  const b = OUT[(i + 1) % OUT.length]
  if (!facing(a, b)) return null
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  const fins: [P2, P2][] = []
  for (let k = 1; k < L / 6; k++) { const p = lerp2(a, b, (k * 6) / L); fins.push([project(p[0], p[1], 6.4), project(p[0], p[1], 16.6)]) }
  const mullions: [P2, P2][] = []
  const slots: P2[][] = []
  for (let k = 0; k < L / 6 - 1; k++) { const p = lerp2(a, b, (k * 6 + 2) / L), q = lerp2(a, b, (k * 6 + 4.6) / L); slots.push(quad(p, q, 7.6, 15.4)) }
  for (let k = 1; k < L / 4; k++) { const p = lerp2(a, b, (k * 4) / L); mullions.push([project(p[0], p[1], 0.2), project(p[0], p[1], 6.2)]) }
  return {
    glass: quad(a, b, 0, 6.4), clad: quad(a, b, 6.4, 17), trim: quad(a, b, 16.6, 17.6), fins, mullions, slots,
    d: depthOf((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), east: i === eastI,
  }
}).filter((w): w is Wall => w !== null).sort((p, q) => q.d - p.d)

export const ROOF: P2[] = OUT.map(([x, y]) => project(x, y, 17.6))
/** The paved apron round the hall (16 m out), on the ground. */
export const APRON: P2[] = (() => {
  const c = HALL_C
  return OUT.map(([x, y]) => { const vx = x - c[0], vy = y - c[1], l = Math.hypot(vx, vy); return project(x + (vx / l) * 22, y + (vy / l) * 22, 0) })
})()

/** Gate 2's canopy on the east face, where bcc.json puts the gate. */
export const CANOPY = (() => {
  const a = OUT[eastI], b = OUT[(eastI + 1) % OUT.length]
  const t = Math.max(0.15, Math.min(0.85, near(G2, a, b).t))
  const g = lerp2(a, b, t)
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  const r: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]
  const toLens = (LENS.x - g[0]) * r[1] + (LENS.y - g[1]) * -r[0] > 0 ? 1 : -1
  const n: P2 = [r[1] * toLens, -r[0] * toLens]
  const c = (s: number, o: number, z: number) => project(g[0] + r[0] * s + n[0] * o, g[1] + r[1] * s + n[1] * o, z)
  return {
    slab: [c(-9, 0, 5.2), c(9, 0, 5.2), c(9, 9, 5.2), c(-9, 9, 5.2)] as P2[],
    posts: [[c(-7.5, 8.2, 0), c(-7.5, 8.2, 5.2)], [c(7.5, 8.2, 0), c(7.5, 8.2, 5.2)]] as [P2, P2][],
    door: c(0, 0, 0),
    light: c(0, 6, 0),
  }
})()

/** The three places' points on the backdrop's ground (where they really are, seen from the lens). */
export const PLACE_PT = Object.fromEntries(Object.entries(GEO.labels).map(([k, [x, y]]) => [k, project(x, y, 0)])) as Record<string, P2>

/** The hall's screen box, for cutting the buildings that would stand in front of it. */
const HALL_BOX = (() => {
  const all = WALLS.flatMap((w) => [...w.glass, ...w.clad]).concat(ROOF)
  return { x0: Math.min(...all.map((p) => p[0])), x1: Math.max(...all.map((p) => p[0])), y0: Math.min(...all.map((p) => p[1])) }
})()
export const HALL_TOP = HALL_BOX.y0
export const HALL_X = [HALL_BOX.x0, HALL_BOX.x1] as const

/** The city round BCC: OSM's 489 footprints, the ones beyond the hall and inside the painted area, far first. */
export interface Block { body: P2[]; roof: P2[]; walls: P2[][]; lit: P2[]; d: number; k: number }
function hull(p: P2[]): P2[] {
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cr = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lo: P2[] = [], up: P2[] = []
  for (const q of s) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q) }
  for (const q of [...s].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q) }
  return lo.slice(0, -1).concat(up.slice(0, -1))
}
function seeded(i: number) { let a = (i * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

export const BLOCKS: Block[] = (GEO.buildings as { p: P2[]; h: number }[]).map((b, i) => {
  const c = centroid(b.p)
  const d = depthOf(c[0], c[1])
  if (d < 250) return null
  const base = b.p.map(([x, y]) => project(x, y, 0))
  const top = b.p.map(([x, y]) => project(x, y, b.h))
  const xs = base.map((p) => p[0])
  if (Math.max(...xs) < -1700 || Math.min(...xs) > 3300) return null
  // In front of the hall and over it: cut, so the hall stands clear.
  if (d < 420 && Math.max(...xs) > HALL_BOX.x0 - 10 && Math.min(...xs) < HALL_BOX.x1 + 10) return null
  const walls: P2[][] = []
  const lit: P2[] = []
  const r = seeded(i + 1)
  const n = b.p.length
  for (let j = 0; j < n; j++) {
    const a = b.p[j], e = b.p[(j + 1) % n]
    const mx = (a[0] + e[0]) / 2, my = (a[1] + e[1]) / 2
    const nx = e[1] - a[1], ny = -(e[0] - a[0])
    const out = (mx - c[0]) * nx + (my - c[1]) * ny > 0 ? 1 : -1
    if (((LENS.x - mx) * nx + (LENS.y - my) * ny) * out <= 0) continue
    walls.push(quad(a, e, 0, b.h))
    const L = Math.hypot(e[0] - a[0], e[1] - a[1])
    const floors = Math.max(1, Math.floor(b.h / 3.2))
    const cols = Math.max(1, Math.floor(L / 4))
    for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
      if (r() > 0.32) continue
      const p = lerp2(a, e, (k + 0.5) / cols)
      lit.push(project(p[0], p[1], f * 3.2 + 1.6))
    }
  }
  return { body: hull([...base, ...top]), roof: top, walls, lit, d, k: Math.min(1, Math.max(0, (d - 250) / 500)) }
}).filter((b): b is Block => b !== null).sort((p, q) => q.d - p.d)

/** OSM's roads round BCC on the backdrop's ground, cut where they come nearer than the hall's apron. */
export interface Road { p: P2[]; w: number; k: string; lamps: P2[] }
export const ROADS: Road[] = (GEO.roads as { k: string; w: number; p: P2[] }[]).flatMap((rd) => {
  const out: Road[] = []
  let cur: P2[] = [], ds: number[] = [], lamps: P2[] = []
  const flush = () => {
    if (cur.length >= 2) {
      const md = ds.reduce((s, v) => s + v, 0) / ds.length
      out.push({ p: cur, w: Math.max(0.6, (rd.w * LENS.f) / md / 1.6), k: rd.k, lamps })
    }
    cur = []; ds = []; lamps = []
  }
  // Densify so a segment cut at the near limit is cut cleanly, and set a lamp every 32 m on the bigger roads.
  for (let j = 0; j < rd.p.length - 1; j++) {
    const a = rd.p[j], b = rd.p[j + 1]
    const L = Math.hypot(b[0] - a[0], b[1] - a[1])
    const n = Math.max(1, Math.ceil(L / 8))
    for (let k = 0; k <= n; k++) {
      if (k === 0 && j > 0) continue
      const q = lerp2(a, b, k / n)
      const d = depthOf(q[0], q[1])
      if (d < 260) { flush(); continue }
      const s = project(q[0], q[1], 0)
      cur.push(s); ds.push(d)
      if (rd.k !== 'residential' && rd.k !== 'service' && Math.round((j * 1000 + k * 8) / 8) % 4 === 0) lamps.push(project(q[0], q[1], 7))
    }
  }
  flush()
  return out
})

/** Trees along the hall's south and east faces (a few metres out, none in front of Gate 2's canopy), far first: each
 *  its foot, the top of its trunk and its canopy's radius, on screen. */
export interface Tree { foot: P2; top: P2; r: number; d: number; seed: number }
export const TREES: Tree[] = (() => {
  const out: Tree[] = []
  const n = OUT.length
  for (let i = 0; i < n; i++) {
    const a = OUT[i], b = OUT[(i + 1) % n]
    if (!facing(a, b)) continue
    const L = Math.hypot(b[0] - a[0], b[1] - a[1])
    const r: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2
    let nn: P2 = [r[1], -r[0]]
    if ((mx - HALL_C[0]) * nn[0] + (my - HALL_C[1]) * nn[1] < 0) nn = [-nn[0], -nn[1]]
    for (let s = 11; s < L - 6; s += 17) {
      const p: P2 = [a[0] + r[0] * s + nn[0] * 26, a[1] + r[1] * s + nn[1] * 26]
      if (Math.hypot(p[0] - G2[0], p[1] - G2[1]) < 30) continue
      const d = depthOf(p[0], p[1])
      const h = 6.5 + ((i * 7 + s) % 5) * 0.5
      out.push({ foot: project(p[0], p[1], 0), top: project(p[0], p[1], h * 0.66), r: (LENS.f * 4.6) / d, d, seed: i * 100 + s })
    }
  }
  return out.sort((p, q) => q.d - p.d)
})()
