import type { Kind } from '../../shared/types'
import { KIND_GLYPH, kindVar } from '../lib/look'
import type { Source } from '../lib/api'

/** Saathi's mark: स, the first letter of साथी, in the film's sand on a dusk tile. */
export function Mark({ size = 36 }: { size?: number }) {
  return (
    <span className="mark" style={{ width: size, height: size, fontSize: size * 0.56 }} aria-hidden="true">
      स
    </span>
  )
}

export function KindIcon({ kind, size = 16 }: { kind: Kind; size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.6}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={KIND_GLYPH[kind]} />
    </svg>
  )
}

export function KindSwatch({ kind }: { kind: Kind }) {
  return <span className="swatch" style={{ background: kindVar(kind) }} aria-hidden="true" />
}

/** A quiet line that says when the page is showing sample data instead of the live API. */
export function SourceNote({ source }: { source: Source | undefined }) {
  if (source !== 'fixture') return null
  return <p className="source-note">Sample data: the live API is not reachable from this page.</p>
}

export function Icon({ name, size = 20 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.9}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}

const ICONS = {
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7',
  send: 'M4 12l16-8-6 16-2.5-6.5zM11.5 13.5L20 4',
  pin: 'M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11zM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z',
  file: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M10 17.5a1.5 1.5 0 1 1-1.5-1.5H10v-5l4 1',
  speaker: 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11',
  mute: 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5',
  layers: 'M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5',
  map: 'M9 4L3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20',
  play: 'M8 5.5v13l10.5-6.5z',
  close: 'M6 6l12 12M18 6L6 18',
  x: 'M7 7l10 10M17 7L7 17',
  plane: 'M2.5 13.5l19-8.5-5 15-4.5-6zM12 14l9.5-9',
  arrowOut: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  reset: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5',
  check: 'M5 12.5l4.5 4.5L19 7.5',
} as const
