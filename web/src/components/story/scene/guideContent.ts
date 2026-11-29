// The guide's content in the browser: the same file the server reads (web/server/guide/guide.ts), DATA's
// web/content/story/guide.json, so a tappable question shows its stored answer at once, with no network.
import type { GuideEvent, GuideFile, GuideQuestion, Lang } from '../../../../shared/types'
import guideRaw from '../../../../content/story/guide.json'

export const GUIDE = guideRaw as unknown as GuideFile

export const questionText = (q: GuideQuestion, lang: Lang) => (lang === 'hi' && q.text_hi ? q.text_hi : q.text_en)
export const answerText = (q: GuideQuestion, lang: Lang) => (lang === 'hi' && q.answer_hi ? q.answer_hi : q.answer_en)

/** The sources behind an answer, for the small chips under it. */
export function sourcesFor(ids: string[]): { id: string; source: string; url: string; checked: string; full: string }[] {
  const seen = new Set<string>()
  return ids.map((id) => GUIDE.facts.find((f) => f.id === id)).filter((f): f is NonNullable<typeof f> => !!f)
    .map((f) => ({ id: f.id, source: f.source.split(/[,;(]/)[0].trim(), url: f.url, checked: f.checked, full: f.source }))
    .filter((s) => (seen.has(s.source) ? false : (seen.add(s.source), true)))
}

/** POST /api/guide and read its NDJSON events as they arrive. */
export async function askGuide(body: { room: string; question_id?: string; text?: string; audio?: Blob; lang?: Lang; voice?: boolean },
  onEvent: (ev: GuideEvent) => void, signal?: AbortSignal): Promise<void> {
  let init: RequestInit
  if (body.audio) {
    const fd = new FormData()
    fd.append('room', body.room)
    fd.append('audio', body.audio, `question.${body.audio.type.includes('mp4') ? 'mp4' : 'webm'}`)
    if (body.lang) fd.append('lang', body.lang)
    fd.append('voice', '1')
    init = { method: 'POST', body: fd, signal }
  } else {
    init = { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
      body: JSON.stringify({ room: body.room, question_id: body.question_id, text: body.text, lang: body.lang, voice: body.voice ? '1' : '' }) }
  }
  const res = await fetch('/api/guide', init)
  if (!res.ok || !res.body) throw new Error(`guide ${res.status}`)
  const reader = res.body.getReader()
  const dec = new TextDecoder()
  let buf = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buf += dec.decode(value, { stream: true })
    let i: number
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim()
      buf = buf.slice(i + 1)
      if (line) { try { onEvent(JSON.parse(line) as GuideEvent) } catch { /* a partial line */ } }
    }
  }
}

/** The recorder's best container: Opus in WebM (Chrome, Firefox), else MP4 (Safari). */
export function recorderMime(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return undefined
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t))
}
