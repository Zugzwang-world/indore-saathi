// The look's tokens (design/look.json, mirrored here because the UI bundle builds from web/ alone; the same tokens are
// CSS custom properties in styles.css). Both mirrors are written by web/src/lib/look-sync.mjs: never edit them by hand.
import type { Kind, PinStatus, StepName } from '../../shared/types'

// look:begin, generated from design/look.json by web/src/lib/look-sync.mjs: edit look.json, then run it
export const LOOK = {
  name: "Dusk over Indore",
  colors: {
    bg: "#17112A",
    surface: "#241B3B",
    glass: "rgba(28, 20, 48, 0.76)",
    fg: "#FFF3E6",
    muted: "#CDBFD3",
    line: "rgba(255, 236, 220, 0.14)",
    haze: "#8E7394",
    ring: "#C9AEDC",
    accent: "#FFB547",
    accentInk: "#2A1704",
    accent2: "#E8C7A0",
    chatBg: "#1B1430",
    bubbleCitizen: "#4A3968",
    bubbleSaathi: "#2A2142",
    bezel: "#0D0919"
  },
  kind: {
    garbage: "#FFB547",
    safety: "#FF7B8C",
    water: "#5EC4F2",
    road: "#A9B6CC",
    crowd: "#B89CFF",
    event: "#F58BD0",
    place: "#7ED8B2",
    emergency: "#FF5A47"
  },
  map: {
    style: "https://tiles.openfreemap.org/styles/positron",
    center: [
      75.87,
      22.7445
    ],
    zoom: 12.6,
    zoomPhone: 11.8,
    pitch: 45,
    land: "#1D1633",
    land2: "#211938",
    water: "#110C21",
    park: "#1F1B37",
    building: "#2A2142",
    minor: "#35294E",
    major: "#5E4870",
    lit: "#7E5F78",
    rail: "#3B3054",
    label: "#B4A3C4",
    labelDim: "#7A6A92"
  },
  fonts: {
    display: "Nunito",
    text: "Nunito",
    devanagari: "Noto Sans Devanagari",
    mono: "ui-monospace",
    import: "https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800;900&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
  },
  type: {
    display: "46px/1.06",
    h2: "19px/1.2",
    body: "18px/1.5",
    chat: "15px/1.55",
    meta: "13px/1.45",
    tiny: "11px/1.25"
  },
  radius: {
    card: "26px",
    button: "999px",
    bubble: "18px",
    phone: "48px",
    chip: "14px"
  },
  space: {
    unit: 8,
    page: "48px",
    gap: "20px"
  },
  shadow: {
    card: "0 30px 80px rgba(6, 3, 18, 0.62)",
    glow: "0 0 34px rgba(255, 181, 71, 0.75)",
    caption: "0 2px 14px rgba(10, 6, 22, 0.9)"
  },
  motion: {
    ease: "cubic-bezier(.2,.7,.2,1)",
    fast: "180ms",
    slow: "600ms",
    drop: "720ms",
    pulse: "2.6s"
  }
} as const
// look:end

export const MAP_STYLE: string = LOOK.map.style
export const MAP_CENTER: [number, number] = [LOOK.map.center[0], LOOK.map.center[1]]
export const MAP_ZOOM: number = LOOK.map.zoom
export const MAP_PITCH: number = LOOK.map.pitch

/** A kind's colour on the dusk, as hex (for canvas or the map's own paint). */
export const KIND: Record<Kind, string> = { ...LOOK.kind, other: LOOK.colors.muted }
/** A kind's colour as its token, for inline styles: `var(--kind-garbage)`. */
export const kindVar = (k: Kind): string => `var(--kind-${k})`

/** The old light palette, for light surfaces only: /explore's 3D labels (that page keeps its own look). */
export const KIND_COLOR: Record<Kind, string> = {
  garbage: '#b7791f', safety: '#c53030', water: '#2b6cb0', road: '#6b4f3a',
  crowd: '#805ad5', event: '#d53f8c', place: '#2c7a7b', emergency: '#c0392b', other: '#4a5568',
}

/** One report's kind, as a word. */
export const KIND_NAME: Record<Kind, string> = {
  garbage: 'Garbage', safety: 'Dark spot or safety', water: 'Water', road: 'Road',
  crowd: 'Crowd', event: 'Event', place: 'Place', emergency: 'Emergency', other: 'Other',
}
/** The filter chips' words. */
export const KIND_CHIP: Record<Kind, string> = {
  garbage: 'Garbage', safety: 'Safety', water: 'Water', road: 'Roads',
  crowd: 'Crowds', event: 'Events', place: 'Places', emergency: 'Emergencies', other: 'Other',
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
  emergency: 'M8 2v12M2 8h12M3.8 3.8l8.4 8.4M12.2 3.8l-8.4 8.4',
  other: 'M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z',
}

export function glyphSvg(kind: Kind, size = 16, stroke = 1.6): string {
  return `<svg viewBox="0 0 16 16" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${KIND_GLYPH[kind]}"/></svg>`
}

/** What a pipeline step does, in plain words. */
export const STEP_NAME: Record<StepName, string> = {
  forecast: 'Forecast tonight with the learned model (code)',
  guide: 'Answer from the checked fact sheet',
  flow: 'Run an agent flow',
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
  route: 'Pick the department agent',
  chief: 'The chief agent decides',
  photo_check: 'Check the crew’s photo',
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
