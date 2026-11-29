// B8 (REPORT lane): the live photo in the browser. Compressed before it is sent (about 1280 px on the long edge, JPEG,
// at most 1.5 MB, as the turn route takes it), a small thumbnail kept for the chat's own history, and the labelled
// sample photo that stands in on a laptop (/samples/story-bins.jpg).

export const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024
const LONG_EDGE = 1280
export const SAMPLE_PHOTO_SRC = '/samples/story-bins.jpg'

/** A photo ready to go with the next turn. */
export interface StagedPhoto {
  blob: Blob
  /** A small JPEG data URL (about 10 KB) for the bubble and the chat's localStorage history. */
  thumb: string
  sample: boolean
}

async function decode(src: Blob): Promise<{ draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; w: number; h: number; done: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(src, { imageOrientation: 'from-image' } as ImageBitmapOptions)
      return { draw: (c, w, h) => c.drawImage(bmp, 0, 0, w, h), w: bmp.width, h: bmp.height, done: () => bmp.close() }
    } catch { /* fall back to an <img> */ }
  }
  const url = URL.createObjectURL(src)
  const img = new Image()
  img.decoding = 'async'
  img.src = url
  await img.decode()
  return { draw: (c, w, h) => c.drawImage(img, 0, 0, w, h), w: img.naturalWidth, h: img.naturalHeight, done: () => URL.revokeObjectURL(url) }
}

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('could not encode the photo'))), 'image/jpeg', quality))
}

/** Resize to `edge` px on the long edge and encode as JPEG, lowering the quality until it fits `max` bytes. */
async function encode(src: Blob, edge: number, max: number, q0: number): Promise<Blob> {
  const d = await decode(src)
  try {
    const scale = Math.min(1, edge / Math.max(d.w, d.h))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(d.w * scale))
    canvas.height = Math.max(1, Math.round(d.h * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('no canvas')
    d.draw(ctx, canvas.width, canvas.height)
    let q = q0
    let out = await toBlob(canvas, q)
    while (out.size > max && q > 0.4) {
      q -= 0.12
      out = await toBlob(canvas, q)
    }
    return out
  } finally {
    d.done()
  }
}

function dataUrlOf(b: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(String(r.result))
    r.onerror = () => rej(r.error ?? new Error('could not read the photo'))
    r.readAsDataURL(b)
  })
}

/** A photo from the camera, the phone's file picker or the sample, ready to send. */
export async function stagePhoto(src: Blob, sample = false): Promise<StagedPhoto> {
  const small = src.type === 'image/jpeg' && src.size <= MAX_PHOTO_BYTES && sample
  const blob = small ? src : await encode(src, LONG_EDGE, MAX_PHOTO_BYTES, 0.82)
  if (blob.size > MAX_PHOTO_BYTES) throw new Error('That photo is too large even after shrinking it. Try another one.')
  const thumb = await dataUrlOf(await encode(blob, 240, 40_000, 0.62))
  return { blob, thumb, sample }
}

/** The labelled sample photo (a laptop has no street to photograph). */
export async function samplePhoto(): Promise<StagedPhoto> {
  const r = await fetch(SAMPLE_PHOTO_SRC)
  if (!r.ok) throw new Error('The sample photo could not be loaded.')
  return stagePhoto(await r.blob(), true)
}

/** A phone or tablet (a coarse pointer): it gets the live camera first; a laptop gets the sample first. */
export const isTouch = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches

/** "21:04", in Indore. */
export const hhmm = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date(iso))
