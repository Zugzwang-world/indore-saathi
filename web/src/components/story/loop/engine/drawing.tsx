// The loop's drawing (B14 ENGINE): one beat drawn at its own ms into a box. The box may be larger than where the action
// goes (it runs behind the band and under the story's rail, so the picture meets the window's edges): stageView puts the
// safe area inside the clear part of the box and extends the viewBox over the rest.
import { Component, useLayoutEffect, useState, type ErrorInfo, type ReactNode } from 'react'
import { summit } from '../data'
import { fig, say } from '../figs'
import { C, SAFE_H, SAFE_W, viewFor, type View } from './kit'
import { beatOf } from './store'
import type { SceneArgs, StageView } from './types'

/** A beat that throws draws nothing (dev: its error, in words) and the stage goes on. */
class BeatBoundary extends Component<{ at: number; children: ReactNode }, { error?: string }> {
  state: { error?: string } = {}
  static getDerivedStateFromError(e: unknown) { return { error: String((e as Error)?.message ?? e) } }
  componentDidCatch(e: unknown, info: ErrorInfo) { if (import.meta.env.DEV) console.error('loop beat', this.props.at, e, info.componentStack) }
  componentDidUpdate(prev: { at: number }) { if (prev.at !== this.props.at && this.state.error) this.setState({ error: undefined }) }
  render() {
    if (this.state.error) {
      return import.meta.env.DEV ? (
        <text x={SAFE_W / 2} y={SAFE_H / 2} textAnchor="middle" fontSize={28} fill={C.kind.safety}>Beat {this.props.at}: {this.state.error.slice(0, 90)}</text>
      ) : null
    }
    return this.props.children
  }
}

/** The px size of an element, kept current. */
export function useBox<T extends Element>(): [(el: T | null) => void, [number, number]] {
  const [el, setEl] = useState<T | null>(null)
  const [size, setSize] = useState<[number, number]>([0, 0])
  useLayoutEffect(() => {
    if (!el) return
    const read = () => {
      const r = el.getBoundingClientRect()
      setSize((s) => (Math.round(r.width) === s[0] && Math.round(r.height) === s[1] ? s : [Math.round(r.width), Math.round(r.height)]))
    }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [el])
  return [setEl, size]
}

/**
 * The view for a w x h px box whose clear part (where the action and the words go) leaves `inset` px at the left (the
 * rail), the top (the band) and the bottom (the model's label). The safe area is as large as the clear part allows, centred
 * in it; the viewBox covers the whole box. `s`: px per safe-area unit.
 */
export function stageView(w: number, h: number, inset: { l?: number; t?: number; b?: number } = {}): StageView {
  const base = viewFor(w, h)
  if (w <= 0 || h <= 0) return { view: base, s: 1 }
  const l = inset.l ?? 0
  const t = inset.t ?? 0
  const b = inset.b ?? 0
  const rw = Math.max(1, w - l)
  const rh = Math.max(1, h - t - b)
  const s = Math.min(rw / SAFE_W, rh / SAFE_H)
  const px0 = l + (rw - SAFE_W * s) / 2
  const py0 = t + (rh - SAFE_H * s) / 2
  const view: View = { ...base, x: -px0 / s, y: -py0 / s, w: w / s, h: h / s }
  return { view, s }
}

/** A point in safe-area units to px in the box drawn with view `v`. */
export const toPx = (v: View, boxW: number, x: number, y: number): [number, number] => {
  const k = boxW / v.w
  return [(x - v.x) * k, (y - v.y) * k]
}

/** One beat drawn at its own ms `t` (and life ms `life`) into an SVG whose viewBox is `view`. */
export function BeatDrawing(p: { at: number; t: number; step: number; life: number; view: View; uid: string; className?: string }) {
  const b = beatOf(p.at)
  const v = p.view
  const args: SceneArgs | null = b
    ? { t: p.t, life: p.life, step: p.step, view: v, uid: p.uid, summit, fig, say: (key: string) => say(p.at, key) }
    : null
  return (
    <svg className={p.className ?? 'lp-svg'} viewBox={`${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {b && args && (
        <BeatBoundary at={p.at}>
          <b.Scene {...args} />
        </BeatBoundary>
      )}
    </svg>
  )
}
