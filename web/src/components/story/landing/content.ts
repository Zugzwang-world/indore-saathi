// Chapter 1, the problem in four parts (B12 R24): its content and its timeline. The redrawn scenes' words come from
// DATA's web/content/story/hook.json; LANDING's stand-in (same shape) fills any field it lacks. Nothing here loads
// the reel (/reel/*): B12 took the reel, its narration and its montage off the landing (the files stay).
import standin from './hook.standin.json'

/** A part's own capture (B12 stretch, round 2's real captures): a muted clip, or stills with a cursor's path. */
export interface HookMedia {
  video?: string
  poster?: string
  stills?: { src: string; ms?: number; alt?: string; cursor?: [number, number][] }[]
  /** The honest label for the capture (for example "Recorded from the city's website, 8 Dec 2026"). */
  label?: string
}

export interface HookContent {
  portal: { title: string; nav: string[]; blocks: { heading: string; lines: string[] }[] }
  bot: { steps: { from: 'bot' | 'you'; text: string }[] }
  log: { complaint: string; nights: string[]; stamp: string; filed: string }
  bold: string[]
  captions: string[]
  /** Honest labels for the redrawn scenes ("… redrawn in our own words"). */
  labels?: { portal?: string; bot?: string; log?: string }
  /** Parts 1 and 2 may carry a capture of their own; with none, the redrawn scene plays. */
  media?: { portal?: HookMedia; bot?: HookMedia }
}

// DATA's file when it exists (an eager glob is empty, not a build error, while it is missing).
const fromData = Object.values(import.meta.glob('../../../../content/story/hook.json', { eager: true, import: 'default' }))[0] as Partial<HookContent> | undefined
const fallback = standin as unknown as Partial<HookContent> & Pick<HookContent, 'portal' | 'bot' | 'bold'>

const LOG_FALLBACK: HookContent['log'] = { complaint: 'Garbage is overflowing near the market', nights: ['Monday, 11 pm', 'Thursday, 10 pm', 'Sunday, 11 pm'], stamp: 'Closed', filed: 'Filed' }
const CAPTIONS: string[] = [
  'Today, the city’s website is a page to read.',
  'To report a problem, you follow a fixed menu.',
  'Each complaint is closed and filed. What it could teach the city is lost.',
  '',
]

function pick(): HookContent {
  const d = fromData ?? {}
  const ok = <T,>(v: T[] | undefined, min = 1) => (Array.isArray(v) && v.length >= min ? v : undefined)
  const caps = Array.isArray(d.captions) && d.captions.length >= 3 ? d.captions : CAPTIONS
  const media = (m?: HookMedia): HookMedia | undefined => (m && (m.video || (Array.isArray(m.stills) && m.stills.length)) ? m : undefined)
  return {
    portal: d.portal && d.portal.title ? { title: d.portal.title, nav: ok(d.portal.nav) ?? fallback.portal.nav, blocks: ok(d.portal.blocks) ?? fallback.portal.blocks } : fallback.portal,
    bot: { steps: ok(d.bot?.steps, 2) ?? fallback.bot.steps },
    log: d.log && d.log.complaint && ok(d.log.nights) ? { ...LOG_FALLBACK, ...d.log } : LOG_FALLBACK,
    bold: ok(d.bold) ?? fallback.bold,
    captions: CAPTIONS.map((c, i) => (typeof caps[i] === 'string' ? caps[i] : c)),
    labels: { ...fallback.labels, ...d.labels },
    media: { portal: media(d.media?.portal), bot: media(d.media?.bot) },
  }
}
export const HOOK: HookContent = pick()

/** The problem's four parts, about 30 seconds in all. */
export type PartId = 'portal' | 'bot' | 'log' | 'bold'
export const PARTS: { id: PartId; ms: number; name: string }[] = [
  { id: 'portal', ms: 7000, name: 'Visiting' },
  { id: 'bot', ms: 8000, name: 'Complaining' },
  { id: 'log', ms: 8500, name: 'Learning' },
  { id: 'bold', ms: 6500, name: 'The turn' },
]
