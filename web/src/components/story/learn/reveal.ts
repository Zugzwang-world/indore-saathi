// Chapter 6: each plate plays its motion once, when it first comes into view (and at once under reduced motion).
import { useEffect, useRef, useState } from 'react'

export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** A ref for the plate and whether it has been seen. */
export function useReveal<T extends Element>(margin = '0px 0px -18% 0px') {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (reducedMotion() || typeof IntersectionObserver !== 'function') { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [seen, margin])
  return [ref, seen] as const
}

/** The element's width in CSS pixels (so a chart draws at 1:1 and its text never shrinks on a phone). */
export function useWidth<T extends Element>(fallback: number) {
  const ref = useRef<T>(null)
  const [w, setW] = useState(fallback)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver !== 'function') return
    const ro = new ResizeObserver(([e]) => { const x = Math.round(e.contentRect.width); if (x > 0) setW(x) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

const PHONE_Q = '(max-width: 767px)'
export function usePhoneWidth(): boolean {
  const [p, setP] = useState(() => typeof matchMedia === 'function' && matchMedia(PHONE_Q).matches)
  useEffect(() => {
    const m = matchMedia(PHONE_Q)
    const on = () => setP(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return p
}

/** A number that eases from its last value to the next (once per change), for the live before and after. */
export function useTween(target: number, ms = 900): number {
  const [v, setV] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    if (reducedMotion()) { setV(target); from.current = target; return }
    const a = from.current
    const t0 = performance.now()
    let raf = 0
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms)
      const e = 1 - (1 - k) ** 3
      setV(a + (target - a) * e)
      if (k < 1) raf = requestAnimationFrame(step)
      else from.current = target
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); from.current = target }
  }, [target, ms])
  return v
}
