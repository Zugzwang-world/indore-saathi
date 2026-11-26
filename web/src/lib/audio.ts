// One audio element for every sound the chat plays, in order: the filler first, then the spoken reply. Mobile Safari
// only lets an element play after a user gesture, so unlock() runs inside the tap or hold that sends the turn.
const SILENT =
  'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=='

let el: HTMLAudioElement | undefined
let unlocked = false
const queue: { src: string; onStart?: () => void; onEnd?: () => void }[] = []
let current: (typeof queue)[number] | undefined

function audio(): HTMLAudioElement {
  if (!el) {
    el = new Audio()
    el.preload = 'auto'
    el.addEventListener('ended', next)
    el.addEventListener('error', next)
  }
  return el
}

function next() {
  current?.onEnd?.()
  current = queue.shift()
  if (!current) return
  const a = audio()
  a.src = current.src
  current.onStart?.()
  a.play().catch(() => next())
}

/** Call inside a user gesture (pointerdown, click, submit). */
export function unlockAudio() {
  if (unlocked) return
  unlocked = true
  const a = audio()
  if (current) return
  a.src = SILENT
  a.play().catch(() => { unlocked = false })
}

export function enqueue(src: string, hooks: { onStart?: () => void; onEnd?: () => void } = {}) {
  queue.push({ src, ...hooks })
  if (!current) next()
}

export function stopAll() {
  queue.length = 0
  const c = current
  current = undefined
  c?.onEnd?.()
  if (el) { el.pause(); el.removeAttribute('src'); el.load() }
}
