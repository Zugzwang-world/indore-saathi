// Tokens from design/look.json (Coordinator), mirrored here because the UI bundle builds from web/ alone.
// Colours that CSS needs are also custom properties in styles.css; keep the two in step with look.json.
import type { Kind, PinStatus, StepName } from '../../shared/types'

export const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty'
export const MAP_CENTER: [number, number] = [75.8577, 22.7196]
export const MAP_ZOOM = 12.5
export const MAP_PITCH = 50

export const KIND_COLOR: Record<Kind, string> = {
  garbage: '#b7791f', safety: '#c53030', water: '#2b6cb0', road: '#6b4f3a',
  crowd: '#805ad5', event: '#d53f8c', place: '#2c7a7b', other: '#4a5568',
}

/** One report's kind, as a word. */
export const KIND_NAME: Record<Kind, string> = {
  garbage: 'Garbage', safety: 'Dark spot or safety', water: 'Water', road: 'Road',
  crowd: 'Crowd', event: 'Event', place: 'Place', other: 'Other',
}
/** The filter chips' words. */
export const KIND_CHIP: Record<Kind, string> = {
  garbage: 'Garbage', safety: 'Safety', water: 'Water', road: 'Roads',
  crowd: 'Crowds', event: 'Events', place: 'Places', other: 'Other',
}

export const STATUS_NAME: Record<PinStatus, string> = { open: 'Open', assigned: 'Assigned to a team', closed: 'Closed' }

/** 16x16 line glyphs, drawn with stroke="currentColor". */
export const KIND_GLYPH: Record<Kind, string> = {
  garbage: 'M3.5 4.5h9M6.5 4.5V3h3v1.5M4.5 4.5l.8 9h5.4l.8-9M7 7v4.5M9 7v4.5',
  safety: 'M8 2.2l6.3 11H1.7zM8 6.6v3.2M8 11.6v.2',
  water: 'M8 2.3c2.6 3.3 4.1 5.4 4.1 7.4a4.1 4.1 0 0 1-8.2 0c0-2 1.5-4.1 4.1-7.4z',
  road: 'M6.6 2.5h2.8l3.1 10.5h-9zM4.9 8.6h6.2M2 13h12',
  crowd: 'M5.5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM11 7.5a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4zM1.8 13.5c.3-2.4 1.8-3.8 3.7-3.8s3.4 1.4 3.7 3.8M9.6 10c1.9-.4 3.9.6 4.4 3.5',
  event: 'M8 1.9l1.8 3.8 4.1.5-3 2.9.8 4.1L8 11.2l-3.7 2 .8-4.1-3-2.9 4.1-.5z',
  place: 'M8 14.2s4.6-4.2 4.6-7.7a4.6 4.6 0 0 0-9.2 0c0 3.5 4.6 7.7 4.6 7.7zM8 8.1a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2z',
  other: 'M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z',
}

export function glyphSvg(kind: Kind, size = 16, stroke = 1.6): string {
  return `<svg viewBox="0 0 16 16" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${KIND_GLYPH[kind]}"/></svg>`
}

/** What a pipeline step does, in plain words. */
export const STEP_NAME: Record<StepName, string> = {
  transcribe: 'Turn the voice note into words',
  understand: 'Sort it, find the place words, write the summary',
  scrub: 'Remove phone numbers and personal details',
  place: 'Find the spot on the map',
  merge: 'Join a pin about the same thing nearby',
  store: 'Save the report',
  reply: 'Write the reply',
  voice: 'Speak the reply',
  notify: 'Tell everyone who reported it',
  cap: 'Check the day’s budget',
  ask: 'Answer the question',
  plan: 'Plan the next event',
}

/** What Saathi is doing now, given the step that just finished. */
export const DOING_AFTER: Partial<Record<StepName | 'heard' | 'pin', string>> = {
  heard: 'Understanding it',
  transcribe: 'Understanding it',
  understand: 'Finding the place',
  scrub: 'Finding the place',
  place: 'Checking for the same report nearby',
  merge: 'Putting it on the map',
  store: 'Writing a reply',
  pin: 'Writing a reply',
}

export function fmtMs(ms: number | undefined): string {
  if (ms === undefined || !Number.isFinite(ms)) return '–'
  if (ms < 1000) return `${Math.round(ms)} ms`
  return `${(ms / 1000).toFixed(ms < 10000 ? 2 : 1)} s`
}

export function peopleReported(count: number): string {
  return count === 1 ? '1 person reported this' : `${count} people reported this`
}

export function timeAgo(iso: string | undefined): string {
  if (!iso) return ''
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000)
  if (!Number.isFinite(s)) return ''
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.round(s / 60)} min ago`
  if (s < 86400) return `${Math.round(s / 3600)} h ago`
  return `${Math.round(s / 86400)} days ago`
}

export function esc(s: string | undefined | null): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}
