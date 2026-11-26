// The two 2D maps of /explore: the corner mini-map of the place you are in, and the fast-travel route map.
import type { PlaceId, PlaceMeta } from './world'

export interface Dot { x: number; y: number; color: string; hollow: boolean }

const statics = new Map<string, HTMLCanvasElement>()

/** The place's roads, footprints and landmark, drawn once per place and size (north up, centre in the middle). */
function placeLayer(meta: PlaceMeta, size: number, dpr: number): HTMLCanvasElement {
  const key = `${meta.place}:${size}:${dpr}`
  const hit = statics.get(key)
  if (hit) return hit
  const c = document.createElement('canvas')
  c.width = c.height = size * dpr
  const g = c.getContext('2d')!
  g.scale(dpr, dpr)
  const k = size / (meta.radius_m * 2)
  const P = (x: number, y: number): [number, number] => [size / 2 + x * k, size / 2 - y * k]
  g.fillStyle = '#efe9dd'
  g.beginPath()
  g.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
  g.fill()
  g.save()
  g.clip()
  g.lineCap = g.lineJoin = 'round'
  for (const r of meta.roads) {
    g.strokeStyle = r.w >= 9 ? '#c9bfae' : '#ddd4c4'
    g.lineWidth = Math.max(1, r.w * k)
    g.beginPath()
    r.p.forEach(([x, y], i) => (i ? g.lineTo(...P(x, y)) : g.moveTo(...P(x, y))))
    g.stroke()
  }
  g.fillStyle = '#b9ae9c'
  for (const b of meta.buildings) {
    g.beginPath()
    b.p.forEach(([x, y], i) => (i ? g.lineTo(...P(x, y)) : g.moveTo(...P(x, y))))
    g.closePath()
    g.fill()
  }
  g.fillStyle = meta.place === 'rajwada' ? '#a0603a' : '#4f6b80'
  g.beginPath()
  meta.landmark.forEach(([x, y], i) => (i ? g.lineTo(...P(x, y)) : g.moveTo(...P(x, y))))
  g.closePath()
  g.fill()
  g.restore()
  statics.set(key, c)
  return c
}

export function drawMiniMap(cv: HTMLCanvasElement, meta: PlaceMeta, hero: { x: number; y: number; yaw: number }, dots: Dot[]) {
  const dpr = Math.min(2, devicePixelRatio || 1)
  const size = cv.clientWidth || 200
  if (cv.width !== size * dpr) { cv.width = cv.height = size * dpr }
  const g = cv.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, size, size)
  g.drawImage(placeLayer(meta, size, dpr), 0, 0, size, size)
  const k = size / (meta.radius_m * 2)
  const P = (x: number, y: number): [number, number] => [size / 2 + x * k, size / 2 - y * k]
  for (const d of dots) {
    const [px, py] = P(d.x, d.y)
    g.beginPath()
    g.arc(px, py, 4, 0, Math.PI * 2)
    if (d.hollow) { g.lineWidth = 2; g.strokeStyle = d.color; g.stroke() } else { g.fillStyle = d.color; g.fill() }
  }
  // the hero: an arrow pointing where they face (yaw 0 faces south in three.js terms: +z)
  const [hx, hy] = P(hero.x, hero.y)
  g.save()
  g.translate(hx, hy)
  g.rotate(Math.PI - hero.yaw)
  g.fillStyle = '#e8772e'
  g.strokeStyle = '#fff'
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(0, -8)
  g.lineTo(6, 6)
  g.lineTo(0, 3)
  g.lineTo(-6, 6)
  g.closePath()
  g.stroke()
  g.fill()
  g.restore()
}

export interface RouteData { rajwada: [number, number]; bcc: [number, number]; route: [number, number][]; roads: { k: string; p: [number, number][] }[]; route_m: number }

/** The fast-travel map: the big roads between the two places and the route; `progress` (0..1) moves a dot along it. */
export function drawRoute(cv: HTMLCanvasElement, r: RouteData, from: PlaceId, progress: number) {
  const dpr = Math.min(2, devicePixelRatio || 1)
  const W = cv.clientWidth || 520, H = cv.clientHeight || 400
  if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr }
  const g = cv.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, W, H)
  const xs = [r.rajwada[0], r.bcc[0]], ys = [r.rajwada[1], r.bcc[1]]
  for (const [x, y] of r.route) { xs.push(x); ys.push(y) }
  const pad = 46
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  const k = Math.min((W - pad * 2) / (x1 - x0 || 1), (H - pad * 2) / (y1 - y0 || 1))
  const ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2
  const P = (x: number, y: number): [number, number] => [ox + (x - x0) * k, H - oy - (y - y0) * k]
  g.fillStyle = '#f3efe6'
  g.fillRect(0, 0, W, H)
  g.lineCap = g.lineJoin = 'round'
  for (const rd of r.roads) {
    g.strokeStyle = rd.k === 'tertiary' ? '#e0d8c9' : '#cfc4b1'
    g.lineWidth = rd.k === 'tertiary' ? 1.2 : 2.2
    g.beginPath()
    rd.p.forEach(([x, y], i) => (i ? g.lineTo(...P(x, y)) : g.moveTo(...P(x, y))))
    g.stroke()
  }
  const pts = from === 'rajwada' ? r.route : [...r.route].reverse()
  g.strokeStyle = '#e8772e'
  g.lineWidth = 5
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(...P(x, y)) : g.moveTo(...P(x, y))))
  g.stroke()
  for (const [id, label] of [['rajwada', 'Rajwada'], ['bcc', 'BCC']] as const) {
    const [px, py] = P(...r[id])
    g.fillStyle = id === from ? '#1d2433' : '#e8772e'
    g.beginPath()
    g.arc(px, py, 8, 0, Math.PI * 2)
    g.fill()
    g.font = '700 15px "Noto Sans", system-ui, sans-serif'
    g.fillStyle = '#1d2433'
    g.textAlign = id === 'rajwada' ? 'left' : 'right'
    g.fillText(label, px + (id === 'rajwada' ? 14 : -14), py + 5)
  }
  if (progress > 0) {
    // the dot at `progress` of the route's length
    let total = 0
    const seg: number[] = []
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d }
    let s = Math.min(1, progress) * total
    let i = 0
    while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++ }
    const t = seg[i] ? s / seg[i] : 0
    const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t
    const [px, py] = P(x, y)
    g.fillStyle = '#fff'
    g.strokeStyle = '#e8772e'
    g.lineWidth = 4
    g.beginPath()
    g.arc(px, py, 9, 0, Math.PI * 2)
    g.fill()
    g.stroke()
  }
}
