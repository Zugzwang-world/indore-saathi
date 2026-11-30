// Chapter 1's one-minute pitch (B9; docs/briefs/B9-final-build.md, "the landing"): its content and its timeline.
// The hook's redrawn diagrams come from DATA's web/content/story/hook.json; until that file lands, LANDING's stand-in
// (same shape) fills in. The reel's manifest (web/public/reel/reel.json) is written by scripts/reel/ and read at run
// time, so a missing reel falls back to the montage of stills without a rebuild.
import standin from './hook.standin.json'

export interface HookContent {
  portal: { title: string; nav: string[]; blocks: { heading: string; lines: string[] }[] }
  bot: { steps: { from: 'bot' | 'you'; text: string }[] }
  bold: string[]
  captions: string[]
  /** Honest labels for the redrawn scenes ("… redrawn in our own words"). */
  labels?: { portal?: string; bot?: string }
}

// DATA's file when it exists (an eager glob is empty, not a build error, while it is missing).
const fromData = Object.values(import.meta.glob('../../../../content/story/hook.json', { eager: true, import: 'default' }))[0] as Partial<HookContent> | undefined
const fallback = standin as unknown as HookContent

function pick(): HookContent {
  const d = fromData ?? {}
  const ok = <T,>(v: T[] | undefined, min = 1) => (Array.isArray(v) && v.length >= min ? v : undefined)
  return {
    portal: d.portal && d.portal.title ? { title: d.portal.title, nav: ok(d.portal.nav) ?? fallback.portal.nav, blocks: ok(d.portal.blocks) ?? fallback.portal.blocks } : fallback.portal,
    bot: { steps: ok(d.bot?.steps, 2) ?? fallback.bot.steps },
    bold: ok(d.bold) ?? fallback.bold,
    captions: ok(d.captions) ?? fallback.captions,
    labels: d.labels ?? fallback.labels,
  }
}
export const HOOK: HookContent = pick()
export const HOOK_FROM_DATA = Boolean(fromData)

/** The hook's three scenes, about 20 seconds in all. */
export type SceneId = 'portal' | 'bot' | 'bold'
export const SCENES: { id: SceneId; ms: number; label: string }[] = [
  { id: 'portal', ms: 7000, label: 'The city’s portal today' },
  { id: 'bot', ms: 7000, label: 'The helpline bot today' },
  { id: 'bold', ms: 6000, label: 'Saathi' },
]
export const HOOK_MS = SCENES.reduce((s, x) => s + x.ms, 0)

/** The reel's manifest, written by scripts/reel/make.mjs. Every time is in seconds from the reel's start. */
export interface ReelSegment {
  chapter: number; name: string; start: number; end: number; caption?: string; still?: string
  /** Across the 16:9 frame (0 to 1), what a portrait frame keeps when it crops: the chapter's live panel. */
  focus?: number
  /** The same chapter filmed from the phone layout (4:5), for the montage in a portrait frame. */
  still_portrait?: string
}
export interface ReelManifest {
  version: 1
  made_at: string
  /** Where the footage was recorded (a preview's host), and at which commit when known. */
  source?: string
  commit?: string
  /** The H.264 file; absent when the recording failed (the montage of stills plays instead). */
  video?: string
  poster?: string
  duration: number
  /** The portrait cut (B10): the same timeline filmed from the phone layout, 4:5, for a portrait player (a phone). */
  portrait?: { video?: string; poster?: string }
  /** Synthetic narration: the hook's track, and the reel's (also muxed into the video). */
  voice?: { hook?: string; reel?: string }
  /** The captions the narration was made from (they match the voice): the hook's three, then one per segment. */
  hook_captions?: string[]
  segments: ReelSegment[]
}

const NAMES: Record<number, string> = { 2: 'Explore', 3: 'Report', 4: 'Together', 5: 'The city acts', 6: 'The city learns' }
/** No manifest at all: the five chapters' stills, 8 seconds each, with the content's captions. */
export function defaultManifest(): ReelManifest {
  const segs = [2, 3, 4, 5, 6].map((n, i) => ({ chapter: n, name: NAMES[n], start: i * 8, end: i * 8 + 8, still: `/reel/stills/ch${n}.jpg`, focus: n === 2 ? 0.5 : 0.72 }))
  return { version: 1, made_at: '', duration: 40, segments: segs }
}

/** The manifest when it is really there (a dev server answers a missing file with the page, so check the type). */
export async function loadManifest(signal?: AbortSignal): Promise<ReelManifest | undefined> {
  try {
    const r = await fetch('/reel/reel.json', { signal, cache: 'no-cache' })
    if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return undefined
    const m = (await r.json()) as ReelManifest
    return m && Array.isArray(m.segments) && m.segments.length ? m : undefined
  } catch { return undefined }
}

/** The content's captions split into the hook's and the reel's: the last five are the reel's five chapters, anything
 *  before them the hook's scenes (so a file with only the reel's five still reads right). */
const REEL_N = 5
export function splitCaptions(c: string[]): { hook: string[]; reel: string[] } {
  const k = Math.max(0, c.length - REEL_N)
  const hook = c.slice(0, Math.min(k, SCENES.length))
  const base = fallback.captions.slice(0, SCENES.length)
  return { hook: SCENES.map((_, i) => hook[i] || base[i] || ''), reel: c.slice(k) }
}
/** The hook's captions: the manifest's (they match its voice), else the content's. */
export function hookCaptions(m?: ReelManifest): string[] {
  if (m?.hook_captions?.length) return SCENES.map((_, i) => m.hook_captions![i] ?? '')
  return splitCaptions(HOOK.captions).hook
}
/** A reel segment's caption: the manifest's (it matches the voice), else the content's in order. */
export function segmentCaption(m: ReelManifest, i: number): string {
  return m.segments[i]?.caption || splitCaptions(HOOK.captions).reel[i] || ''
}

/** object-position for a 16:9 picture covering a frame of the given aspect (w / h), centred on `focus` across it. */
export function coverPosition(frameAspect: number, focus = 0.5): string {
  const v = Math.min(1, frameAspect / (16 / 9))
  if (v >= 0.999) return '50% 50%'
  const p = Math.max(0, Math.min(1, (focus - v / 2) / (1 - v)))
  return `${(p * 100).toFixed(1)}% 50%`
}
