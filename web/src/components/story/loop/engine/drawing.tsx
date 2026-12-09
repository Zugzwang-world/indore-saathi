// The loop's drawing (B13 ENGINE): one beat drawn at its own ms into a box whose viewBox always shows the safe area.
import { Component, useLayoutEffect, useState, type ErrorInfo, type ReactNode } from 'react'
import type { Thread } from '../data'
import { fig, say } from '../figs'
import { C, viewFor, type View } from './kit'
import { beatOf, type LoopState } from './store'
import type { SceneArgs } from './types'

/** A beat that throws draws nothing (dev: its error, in words) and the stage goes on. */
class BeatBoundary extends Component<{ at: number; children: ReactNode }, { error?: string }> {
  state: { error?: string } = {}
  static getDerivedStateFromError(e: unknown) { return { error: String((e as Error)?.message ?? e) } }
  componentDidCatch(e: unknown, info: ErrorInfo) { if (import.meta.env.DEV) console.error('loop beat', this.props.at, e, info.componentStack) }
  componentDidUpdate(prev: { at: number }) { if (prev.at !== this.props.at && this.state.error) this.setState({ error: undefined }) }
  render() {
    if (this.state.error) {
      return import.meta.env.DEV ? (
        <text x={600} y={450} textAnchor="middle" fontSize={28} fill={C.kind.safety}>Beat {this.props.at}: {this.state.error.slice(0, 90)}</text>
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

/** One beat drawn at its own ms `t` into a box: the SVG whose viewBox always shows the beat's 1200 x 900 safe area. */
export function BeatDrawing(p: { at: number; t: number; thread: Thread; view: View; uid: string; className?: string }) {
  const b = beatOf(p.at)
  const v = p.view
  const args: SceneArgs | null = b
    ? { t: p.t, view: v, uid: p.uid, thread: p.thread, fig, say: (key: string) => say(p.at, key) }
    : null
  return (
    <svg className={p.className ?? 'lp-svg'} viewBox={`${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`} aria-hidden="true">
      {b && args && (
        <BeatBoundary at={p.at}>
          <b.Scene {...args} />
        </BeatBoundary>
      )}
    </svg>
  )
}

/** The scene box: the beat on screen, drawn at the stage's time, with its hairline. */
export function SceneBox(p: { thread: Thread; at: number; t: number; state: LoopState; uid?: string }) {
  const [ref, [w, h]] = useBox<HTMLDivElement>()
  const view = viewFor(w, h)
  const b = beatOf(p.at)
  const left = b ? 1 - p.t / b.duration : 0
  return (
    <div ref={ref} className="lp-scene" data-beat={p.at} data-state={p.state}>
      {w > 0 && b && <BeatDrawing at={p.at} t={p.t} thread={p.thread} view={view} uid={p.uid ?? `lp${p.at}`} />}
      <div className="lp-hair" aria-hidden="true"><i style={{ transform: `scaleX(${left.toFixed(4)})` }} /></div>
    </div>
  )
}

