// B9 (CITIZEN): chapter 4's cross-category report: "the lane behind Rajwada is dark at night, unsafe for girls". Its text
// and synthetic voice notes come from DATA (web/content/story/darklane.json, with audio under /audio/story/); until that
// file lands this stand-in carries the brief's sentence, and the report goes through the real pipeline as text. The
// file is read with an eager glob, so the build never fails while it is missing, and any reasonable shape is accepted.
import type { Lang } from '../../../../shared/types'

export interface DarkLane {
  id: string
  text: string
  lang: Lang
  /** A synthetic voice note (mp3 under /audio/story/), labelled "synthetic voice" wherever it shows. */
  audio?: string
  /** Where it is placed: the palace's own spot, a short walk from the stalls (places.json). */
  place_id: string
  synthetic: true
}

/** The brief's sentence, word for word (docs/briefs/B9-final-build.md, "The story, fixed for the whole site"). */
const STAND_IN: DarkLane = { id: 'darklane-en', text: 'The lane behind Rajwada is dark at night, unsafe for girls.', lang: 'en', place_id: 'rajwada', synthetic: true }

const files = import.meta.glob('../../../../content/story/darklane.json', { eager: true, import: 'default' }) as Record<string, unknown>

type Raw = Record<string, unknown>
const s = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
const LANGS: Lang[] = ['en', 'hi', 'hinglish']

function fromRaw(r: Raw, i = 0): DarkLane | undefined {
  const lang = (LANGS.includes(r.lang as Lang) ? r.lang : 'en') as Lang
  const text = s(r.text) ?? s(r.text_en) ?? s(r[`text_${lang}`])
  if (!text) return undefined
  const audio = s(r.audio) ?? s(r.audio_en) ?? s(r.audio_url)
  return { id: s(r.id) ?? `darklane-${i}`, text, lang, audio: audio && audio.startsWith('/') ? audio : undefined, place_id: s(r.place_id) ?? STAND_IN.place_id, synthetic: true }
}

/** Every version DATA gives (English first), else the stand-in. DATA's file (b9-data, 30 Nov 2026) is
 *  `{ report: { text, lang, place_id }, notes: [{ id, lang, text, audio, synthetic }], label, simulated }`. */
function load(): DarkLane[] {
  const raw = Object.values(files)[0]
  if (!raw) return [STAND_IN]
  const top = raw as Raw
  const report = (top.report && typeof top.report === 'object' ? top.report : {}) as Raw
  const list: Raw[] = Array.isArray(raw)
    ? (raw as Raw[])
    : Array.isArray(top.notes) ? (top.notes as Raw[])
      : Array.isArray(top.reports) ? (top.reports as Raw[]) : [report.text ? report : top]
  const out = list
    .map((r, i) => (r && typeof r === 'object' ? fromRaw({ place_id: report.place_id, ...r }, i) : undefined))
    .filter((x): x is DarkLane => !!x)
  out.sort((a, b) => Number(b.lang === 'en') - Number(a.lang === 'en'))
  return out.length ? out : [STAND_IN]
}

export const DARK_LANES = load()
/** The one the story sends: English, as the brief says it. */
export const DARK_LANE: DarkLane = DARK_LANES[0]
export const DARK_LANE_FROM_DATA = Object.keys(files).length > 0
/** DATA's honest label for the synthetic voices, when the file has one. */
export const DARK_LANE_LABEL: string | undefined = (() => {
  const raw = Object.values(files)[0] as Raw | undefined
  return raw && !Array.isArray(raw) ? s(raw.label) : undefined
})()
