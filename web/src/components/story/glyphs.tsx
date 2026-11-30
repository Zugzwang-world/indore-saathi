// The story's line glyphs: 24x24, stroked with currentColor like the app's own icons (components/bits.tsx). Our own
// drawings only: no logos, no screenshots.
export const GLYPH = {
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
  camera: 'M4 8h3l1.6-2.4h6.8L17 8h3v11H4zM12 16.6a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8z',
  text: 'M5 6h14M5 10h14M5 14h9M5 18h6',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z',
  pin: 'M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11zM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z',
  merge: 'M4 5l6 7-6 7M20 12H10M14 5l4 7-4 7',
  store: 'M5 6c0-1.4 3.1-2.5 7-2.5S19 4.6 19 6s-3.1 2.5-7 2.5S5 7.4 5 6zM5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5',
  menu: 'M5 7h14M5 12h14M5 17h14',
  choose: 'M4 5h16v5H4zM4 14h16v5H4zM7 7.5h.1M7 16.5h.1',
  locate: 'M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  keyboard: 'M3 7h18v10H3zM6.5 10h.1M9.5 10h.1M12.5 10h.1M15.5 10h.1M17.5 10h.1M7.5 14h9',
  lock: 'M6.5 11h11v9h-11zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  map: 'M9 4L3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20',
  crew: 'M8.5 7.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0zM5 20c.4-3.7 2.9-6 6-6 1.6 0 3 .6 4 1.6M17 13l4-4M18.5 14.5L15 21l-1.5-1.5L20 13',
  chief: 'M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.3L12 15.3l-4.8 2.5.9-5.3-3.9-3.8 5.4-.8z',
  agents: 'M8 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM16 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 19c.4-3.4 2.4-5.5 5-5.5s4.6 2.1 5 5.5M11 19c.4-3.4 2.4-5.5 5-5.5s4.6 2.1 5 5.5',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  photoCheck: 'M4 8h3l1.6-2.4h6.8L17 8h3v11H4zM9 13.5l2.2 2.2L15.5 11',
  fixed: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM7.8 12.3l2.9 2.9 5.5-5.7',
  loop: 'M20 12a8 8 0 0 1-14.3 4.9M4 12a8 8 0 0 1 14.3-4.9M18.5 3v4.2h-4.2M5.5 21v-4.2h4.2',
  moon: 'M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z',
  chart: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',
  history: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5M12 8v4.5l3 1.8',
  cards: 'M4 7h12v12H4zM8 3h12v12',
  task: 'M9 5h10M9 12h10M9 19h10M4.5 5l1 1 2-2M4.5 12l1 1 2-2M4.5 19l1 1 2-2',
  eyeOff: 'M3 3l18 18M10.6 6.2A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a15.6 15.6 0 0 1-3 3.4M6.3 7.6C4.2 9.1 3 12 3 12s4 6 9 6c1.4 0 2.7-.4 3.8-1M9.9 10a3 3 0 0 0 4.1 4.1',
  noLearn: 'M4 20V4M4 20h16M8 16v-3M12 16v-3M16 16v-3M3 3l18 18',
  people: 'M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.5 20c.5-4 2.7-6.5 5.5-6.5s5 2.5 5.5 6.5M16 10.5a2.5 2.5 0 1 0 0-5M17.5 13.6c1.8.6 2.9 2.7 3 6.4',
  channels: 'M4 5h11v8H8l-4 3zM9 16h7l4 3v-9h-2',
  gears: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1',
  auto: 'M3 16V9.5C3 7 5 5 8 5h6l4 5h2v6M3 16h18M6.5 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM17.5 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM9 5v5h9',
  palace: 'M3 20h18M4.5 20V10h15v10M3.5 10L12 4.5 20.5 10M10 20v-5h4v5M7.5 13h.1M16.5 13h.1',
  stall: 'M4 9l1.5-4h13L20 9M4 9h16v1.5a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0 2.7 2.7 0 0 1-5.3 0zM5.5 12v8h13v-8M10 20v-4h4v4',
  marker: 'M12 3v4M7 9a5 2 0 1 0 10 0 5 2 0 1 0-10 0M7 9v8a5 2 0 0 0 10 0V9',
  sound: 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4 4 0 0 1 0 6',
  play: 'M8 5.5v13l10.5-6.5z',
  phone: 'M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5zM11 18.5h2',
  gift: 'M4 10h16v4H4zM5.5 14h13v6.5h-13zM12 10v10.5M12 10c-1.5-3.5-5-4.5-5-2s3 2 5 2zM12 10c1.5-3.5 5-4.5 5-2s-3 2-5 2z',
} as const
export type GlyphName = keyof typeof GLYPH

export function G({ name, size = 22, stroke = 1.8 }: { name: GlyphName; size?: number; stroke?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={GLYPH[name]} />
    </svg>
  )
}
