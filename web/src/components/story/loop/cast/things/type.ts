// Words laid out by the cast itself (B14 CAST-T), so a word's place on a card is known to the scene that lifts it off:
// Nunito's own advance widths, measured in the browser on 9 Dec 2026 (canvas measureText at 100 px, weights 700 to 900,
// ASCII 32 to 126), so the layout here and the glyphs on screen agree. A character outside the table counts as 0.6 em.

const W100: Record<700 | 800 | 900, number[]> = {
  700: [27.1, 24.8, 44.8, 60, 60, 94.5, 72.6, 24.3, 35.8, 35.8, 45.3, 60, 24.8, 43.4, 24.8, 31.3, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 24.8, 24.8, 60, 60, 60, 45.9, 95, 74.4, 68.8, 68, 76.2, 59.7, 56.2, 73.6, 77.3, 28.2, 35.4, 66.5, 56.2, 86.8, 74.8, 78.5, 65.2, 78.5, 68.6, 63.1, 62.1, 73.8, 71.3, 111.3, 67.2, 61.8, 60.5, 35.4, 31.3, 35.4, 60, 50, 37.7, 54.7, 60, 47.2, 60, 54.2, 36.4, 60.4, 58.5, 25.5, 25.9, 53.6, 31.9, 87.7, 58.5, 57.6, 60, 60, 39.2, 48.8, 38.4, 57.9, 52.7, 85.3, 54.6, 52.6, 47.4, 39.1, 28.8, 39.1, 60],
  800: [27.9, 26, 48.1, 60, 60, 95.4, 74.5, 25.6, 38.2, 38.2, 45.4, 60, 26, 44, 26, 33.1, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 26, 26, 60, 60, 60, 46.8, 95.2, 75.3, 69.5, 68.4, 77.4, 60.5, 57, 74.2, 78, 29.7, 37.2, 68.8, 57.3, 87.6, 75.3, 79.6, 66.4, 79.6, 69.6, 64.1, 63.2, 74.3, 72.7, 112, 68.5, 63.1, 61.5, 37.7, 33.1, 37.7, 60, 50, 38.8, 55.7, 61, 47.8, 61, 54.9, 38.2, 61.5, 59.5, 26.8, 27.3, 55.8, 33.3, 88.9, 59.5, 58.9, 61, 61, 41.2, 49.2, 40.4, 59, 53.4, 86.1, 55.9, 53.3, 48, 41.4, 30.2, 41.4, 60],
  900: [28.6, 27.2, 51.5, 60, 60, 96.4, 76.6, 26.9, 40.7, 40.7, 45.6, 60, 27.2, 44.5, 27.2, 34.9, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 27.2, 27.2, 60, 60, 60, 47.8, 95.4, 76.3, 70.2, 68.8, 78.6, 61.4, 57.9, 74.7, 78.6, 31.2, 39, 71.2, 58.5, 88.4, 75.8, 80.7, 67.6, 80.7, 70.6, 65.1, 64.4, 74.8, 74.2, 112.8, 69.8, 64.5, 62.5, 40.1, 34.9, 40.1, 60, 50, 39.9, 56.8, 62, 48.4, 62, 55.5, 40.2, 62.6, 60.6, 28.1, 28.7, 58, 34.8, 90.2, 60.6, 60.2, 62, 62, 43.4, 49.6, 42.6, 60.1, 54.2, 86.8, 57.2, 54.1, 48.7, 43.8, 31.6, 43.8, 60],
}

export type Weight = 700 | 800 | 900

/** The width of `text` in Nunito at `size` and `weight`, in the same units as size. */
export function measure(text: string, size: number, weight: Weight = 700): number {
  const t = W100[weight]
  let w = 0
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i) - 32
    w += c >= 0 && c < t.length ? t[c] : 60
  }
  return (w * size) / 100
}

export interface PlacedWord { w: string; i: number; x: number; y: number; width: number; line: number }

/** Words broken into lines no wider than maxW; each word keeps its index and its place (x from the line's start, y the
 * line's baseline, from 0). */
export function layoutWords(text: string, size: number, maxW: number, lineH: number, weight: Weight = 700): PlacedWord[] {
  const space = measure(' ', size, weight)
  const out: PlacedWord[] = []
  let x = 0, line = 0
  text.split(/\s+/).filter(Boolean).forEach((w, i) => {
    const width = measure(w, size, weight)
    if (x > 0 && x + width > maxW) {
      x = 0
      line++
    }
    out.push({ w, i, x, y: line * lineH, width, line })
    x += width + space
  })
  return out
}
