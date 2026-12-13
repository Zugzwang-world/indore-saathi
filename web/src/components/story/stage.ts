// B12 (STAGE): the presenter's keys, for a clicker or the keyboard. One listener for the whole story page.
//   → or PageDown: next. ← or PageUp: previous. B18: Shift+R Reset, Shift+F the recorded run (useStageShortcut).
// A chapter registers its steps with useStageKeys(chapter, { next, prev }). The keys reach it only while that chapter
// is the one on screen and the focus is not in a text field, the 3D scene or a phone's composer. A handler that returns
// false has nothing left to step: the page then moves to the next or previous chapter (StoryPage's useStageRoot).
import { useEffect, useRef } from 'react'

export interface StageSteps { next?: () => boolean | void; prev?: () => boolean | void }

/** The handlers of each chapter, in the order they were registered (the last one is asked first). */
const handlers = new Map<number, { current: StageSteps }[]>()
let onScreen = 1

/** StoryPage tells the keys which chapter is the one on screen. */
export function setStageChapter(n: number) { onScreen = n }
export const stageChapter = () => onScreen

/** Where the keys never act: text fields, the 3D scene, a phone's composer, and anything marked data-stage-keys="off".
 *  The live map's canvas is not skipped (the map has no keyboard handler), so a click on the map keeps the clicker working. */
const SKIP = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], .s-scene, [data-stage-keys="off"]'
function focusBlocks(t: EventTarget | null): boolean {
  const el = (t instanceof Element ? t : null) ?? (document.activeElement instanceof Element ? document.activeElement : null)
  return Boolean(el && el !== document.body && el.closest(SKIP))
}

function dirOf(e: KeyboardEvent): 1 | -1 | 0 {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return 0
  if (e.key === 'ArrowRight' || e.key === 'PageDown') return 1
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') return -1
  return 0
}

/** Ask the chapter on screen to step; true when one of its handlers took the step. */
export function stageStep(dir: 1 | -1, chapter = onScreen): boolean {
  const list = handlers.get(chapter) ?? []
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i].current
    const fn = dir > 0 ? h.next : h.prev
    if (!fn) continue
    if (fn() !== false) return true
  }
  return false
}

/** A chapter's steps for the presenter's keys. `on` may change every render; the latest is used. */
export function useStageKeys(chapter: number, on: StageSteps): void {
  const ref = useRef(on)
  ref.current = on
  useEffect(() => {
    const list = handlers.get(chapter) ?? []
    list.push(ref)
    handlers.set(chapter, list)
    return () => {
      const l = handlers.get(chapter) ?? []
      const i = l.indexOf(ref)
      if (i >= 0) l.splice(i, 1)
    }
  }, [chapter])
}

/** StoryPage only: listens for the keys; when the chapter on screen has nothing left to step, `edge` moves the page. */
export function useStageRoot(edge: (dir: 1 | -1, from: number) => void): void {
  const ref = useRef(edge)
  ref.current = edge
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat && e.key.startsWith('Page')) return
      const dir = dirOf(e)
      if (!dir || focusBlocks(e.target)) return
      e.preventDefault()
      if (!stageStep(dir)) ref.current(dir, onScreen)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

/** B18 (STAGE, C104 and C105): a Shift+letter tool for the presenter (Shift+R Reset, Shift+F the recorded run). `code`
 *  is the key's KeyboardEvent.code ("KeyR"). Shift alone: with Cmd, Ctrl or Alt it is the browser's (Cmd+Shift+R
 *  reloads); a held key fires once; never while he types in a field, the 3D scene or a phone's composer. */
export function useStageShortcut(code: string, fn: () => void): void {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    // Capture phase, and another part's preventDefault does not block it: the presenter's tools always answer.
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.code !== code || !e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return
      if (focusBlocks(e.target)) return
      e.preventDefault()
      ref.current()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [code])
}
