// fig() and say() for the loop (B13 contract; FIGS owns this file and fills it by T+30).
// fig(key): a figure as the screen writes it, from numbers.json or loop.figs.json's `keys`. In dev a missing key throws;
// in production it returns '' and the beat does not draw that element.
// say(beat, key): a label from loop.json (beat 1..6; 7 is the future page; 0 the chapter's own labels), {{KEY}} written by fig().
import NUMBERS from '../../../../content/numbers.json'
import FIGS from '../../../../content/story/loop.figs.json'
import WORDS from '../../../../content/story/loop.json'

const N = NUMBERS as unknown as Record<string, string | number>
const K = ((FIGS as unknown as { keys?: Record<string, string | number> }).keys ?? {})

export function fig(key: string): string {
  const v = K[key] ?? N[key]
  if (v === undefined || v === null || v === '') {
    if (import.meta.env.DEV) throw new Error(`fig: no figure for ${key}`)
    return ''
  }
  return String(v)
}

const fill = (s: string) => s.replace(/\{\{(\w+)\}\}/g, (_, k: string) => fig(k))

export function say(beat: number, key: string): string {
  const w = WORDS as unknown as { beats: { labels: Record<string, string> }[]; labels: Record<string, string> }
  const s = beat >= 1 && beat <= 6 ? w.beats[beat - 1]?.labels[key] : w.labels[key]
  if (s === undefined) {
    if (import.meta.env.DEV) throw new Error(`say: no label ${key} for beat ${beat}`)
    return ''
  }
  return fill(s)
}

export const words = WORDS
export const figs = FIGS
