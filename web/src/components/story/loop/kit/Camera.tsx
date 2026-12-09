// B14 KIT: the camera and its layers. A camera is a list of shots on the step's clock; it eases from shot to shot. Layers
// at different depths move by different amounts (near ones faster than far ones), and a `still` layer is drawn once.
import { Children, createContext, isValidElement, memo, useContext, type ReactNode } from 'react'
import { SAFE_H, SAFE_W, type View } from '../engine/kit'
import { OFF } from './diag'
import { eased, sway, type EaseName } from './move'

/**
 * One shot: at `at` ms the camera looks at (x, y), in safe-area units, at `zoom` (1 shows the safe area as the stage
 * frames it). From the shot before, it eases here on `ease` (default inOut). To hold a shot, give it twice.
 */
export interface Shot { at: number; x: number; y: number; zoom: number; ease?: EaseName }

/** The rest shot: the safe area as the stage frames it. */
export const REST: Shot = { at: 0, x: SAFE_W / 2, y: SAFE_H / 2, zoom: 1 }

export interface Lens { x: number; y: number; zoom: number; ox: number; oy: number }

const LensContext = createContext<Lens | null>(null)

/** Where the camera is at t: before the first shot, the first; after the last, the last. */
export function lensAt(t: number, shots: Shot[], view?: View): Lens {
  const ox = view ? view.x + view.w / 2 : SAFE_W / 2
  const oy = view ? view.y + view.h / 2 : SAFE_H / 2
  if (!shots.length) return { x: ox, y: oy, zoom: 1, ox, oy }
  if (t <= shots[0].at) return { x: shots[0].x, y: shots[0].y, zoom: shots[0].zoom, ox, oy }
  for (let i = 1; i < shots.length; i++) {
    const b = shots[i]
    if (t < b.at) {
      const a = shots[i - 1]
      const u = eased(b.ease, (t - a.at) / Math.max(1, b.at - a.at))
      // Zoom eases in log space, so a push in feels even; position eases in the picture's space.
      const zoom = Math.exp(Math.log(a.zoom) + (Math.log(b.zoom) - Math.log(a.zoom)) * u)
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, zoom, ox, oy }
    }
  }
  const z = shots[shots.length - 1]
  return { x: z.x, y: z.y, zoom: z.zoom, ox, oy }
}

/** How much a layer at `depth` (0 at the lens, 0.5 where the action is, 1 at the horizon) follows the camera. */
export function follow(depth: number): number {
  const d = Math.max(0, Math.min(1, depth))
  return d <= 0.5 ? 1.7 - 1.4 * d : 1 - 1.84 * (d - 0.5)
}

function lensFor(l: Lens, f: number): { cx: number; cy: number; z: number } {
  return { cx: l.ox + (l.x - l.ox) * f, cy: l.oy + (l.y - l.oy) * f, z: Math.pow(l.zoom, f) }
}

const n = (v: number) => (Math.abs(v) < 1e-4 ? '0' : v.toFixed(3))

/**
 * The camera. Things that are not in a Layer move as the action's layer does (depth 0.5). Give the camera at most a
 * few shots a step: one idea (a push, a pan, a rise, a move between layers). `drift` (units, default 0) with `life`:
 * the held frame breathes, the camera wandering that far and no further, slowly, so the layers part a little; it is
 * exactly still when life is 0 (reduced motion). Keep it under about 6.
 */
export function Camera(p: { t: number; view: View; shots: Shot[]; life?: number; drift?: number; children: ReactNode }) {
  const lens = lensAt(p.t, p.shots, p.view)
  if (p.drift && p.life) {
    lens.x += p.drift * (sway(71, p.life, 0.07) - sway(71, 0, 0.07))
    lens.y += p.drift * 0.6 * (sway(72, p.life, 0.055) - sway(72, 0, 0.055))
  }
  const { cx, cy, z } = lensFor(lens, 1)
  const tr = `translate(${n(lens.ox)} ${n(lens.oy)}) scale(${n(z)}) translate(${n(-cx)} ${n(-cy)})`
  return (
    <LensContext.Provider value={lens}>
      <g transform={tr}>{p.children}</g>
    </LensContext.Provider>
  )
}

// ---------------------------------------------------------------- layers

type Props = Record<string, unknown>

function sameValue(a: unknown, b: unknown, depth: number): boolean {
  if (Object.is(a, b)) return true
  if (typeof a === 'function' && typeof b === 'function') return true // a handler's identity changes each render
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || depth > 3) return false
  if (isValidElement(a) || isValidElement(b)) return sameTree(a as ReactNode, b as ReactNode, depth + 1)
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const ka = Object.keys(a as Props)
  const kb = Object.keys(b as Props)
  if (ka.length !== kb.length) return false
  for (const k of ka) if (!sameValue((a as Props)[k], (b as Props)[k], depth + 1)) return false
  return true
}

/** Two React trees draw the same thing: same types, keys and props (plain objects and arrays compared by value). */
export function sameTree(a: ReactNode, b: ReactNode, depth = 0): boolean {
  if (Object.is(a, b)) return true
  const aa = Children.toArray(a)
  const bb = Children.toArray(b)
  if (aa.length !== bb.length) return false
  for (let i = 0; i < aa.length; i++) {
    const x = aa[i]
    const y = bb[i]
    if (Object.is(x, y)) continue
    if (!isValidElement(x) || !isValidElement(y)) return false
    if (x.type !== y.type || x.key !== y.key) return false
    const px = x.props as Props
    const py = y.props as Props
    const kx = Object.keys(px)
    if (kx.length !== Object.keys(py).length) return false
    for (const k of kx) {
      if (k === 'children') { if (!sameTree(px[k] as ReactNode, py[k] as ReactNode, depth + 1)) return false; continue }
      if (!sameValue(px[k], py[k], depth)) return false
    }
  }
  return true
}

/** Scenery that does not change: React draws it again only when what is passed in changes (by value). */
const Still = memo(function Still({ children }: { children: ReactNode }) {
  return <>{children}</>
}, (a, b) => sameTree(a.children, b.children))

/**
 * A layer of the picture at `depth`: 0 at the lens, 0.5 where the action is, 1 at the horizon. Under a Camera it moves
 * by its depth (near layers pass faster, far ones hardly move, and a push in grows near ones more). `still`: its
 * drawing never changes, so it is drawn once and only moved. Outside a Camera a layer is drawn as it is.
 */
export function Layer(p: { depth: number; still?: boolean; children: ReactNode }) {
  const lens = useContext(LensContext)
  const body = p.still && !OFF.has('still') ? <Still>{p.children}</Still> : p.children
  if (!lens) return <g>{body}</g>
  const base = lensFor(lens, 1)
  const own = lensFor(lens, follow(p.depth))
  // Inside the camera's own transform: undo the action layer's view, apply this layer's.
  const k = own.z / base.z
  const tr = Math.abs(k - 1) < 1e-5 && Math.abs(own.cx - base.cx) < 1e-3 && Math.abs(own.cy - base.cy) < 1e-3
    ? undefined
    : `translate(${n(base.cx)} ${n(base.cy)}) scale(${n(k)}) translate(${n(-own.cx)} ${n(-own.cy)})`
  return <g transform={tr}>{body}</g>
}

/** The camera's lens where a scene needs it (for example to keep a label the same size on screen). */
export function useLens(): Lens | null {
  return useContext(LensContext)
}
