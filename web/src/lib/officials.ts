// The officials' API client (contract/README.md, Routes; B2 item 1). Same rule as lib/api.ts: a route that is not
// there (plain vite, a preview without the API lane) or ?mock=1 falls back to the fixtures in
// components/officials/fixtures.ts, loaded only when needed. Once the queue has answered for real, the actions never
// fall back: a live pin cannot be acted on with sample data.
import type { ActionRequest, ActionResponse, AskResponse, QueueResponse } from '../../shared/types'
import { fetchJSON, forceMock, Missing, type Source } from './api'

const q = encodeURIComponent
const fixtures = () => import('../components/officials/fixtures')

/** Writes on `city` are refused by the server without the reset key; the UI shows that room read-only (B2 item 1). */
export const isReadOnlyRoom = (room: string) => room === 'city'

async function live<T>(route: string, call: () => Promise<T>, fixture: () => Promise<T>, mode?: Source): Promise<{ data: T; source: Source }> {
  if (mode !== 'fixture' && !forceMock()) {
    try {
      return { data: await call(), source: 'live' }
    } catch (e) {
      if (!(e instanceof Missing) || mode === 'live') throw e
    }
  }
  return { data: await fixture(), source: 'fixture' }
}

/** GET /api/official/queue?room= : open and assigned pins first, then pins closed in the last 24 hours. */
export function getQueue(room: string) {
  return live<QueueResponse>(
    'official/queue',
    () => fetchJSON('official/queue', `/api/official/queue?room=${q(room)}`, { cache: 'no-store' }),
    async () => (await fixtures()).fixtureQueue(room),
  )
}

/** POST /api/official/action : assign (team) or close (photo as a data URL, optional note). `mode` is the queue's source. */
export function postAction(req: ActionRequest, mode?: Source) {
  return live<ActionResponse>(
    'official/action',
    () => fetchJSON('official/action', '/api/official/action', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req),
    }),
    async () => (await fixtures()).fixtureAction(req),
    mode,
  )
}

/** POST /api/official/ask : Claude with tools over the room's reports; every number comes from a tool. */
export function askOfficial(room: string, question: string, mode?: Source) {
  return live<AskResponse>(
    'official/ask',
    () => fetchJSON('official/ask', '/api/official/ask', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room, question }),
    }),
    async () => (await fixtures()).fixtureAsk(room, question),
    mode,
  )
}

/** GET /api/official/photo?room=&id= : a report id, or `close:<pin id>` for the official's close photo. */
export function photoUrl(room: string, id: string, mode?: Source): string {
  if (mode === 'fixture') return `fixture-photo:${room}:${id}`
  return `/api/official/photo?room=${q(room)}&id=${q(id)}`
}

/** A fixture photo's real src (the fixture module is loaded by then, since a fixture queue came from it). */
export async function fixturePhotoSrc(ref: string): Promise<string | undefined> {
  const [, room, ...rest] = ref.split(':')
  return (await fixtures()).fixturePhoto(room, rest.join(':'))
}

// ---- Photos: resized in the browser to 1280 px on the long side, at most 1.5 MB (contract, POST /api/official/action) ----

export const PHOTO_MAX_PX = 1280
export const PHOTO_MAX_BYTES = 1.5 * 1024 * 1024

const bytesOf = (dataUrl: string) => Math.ceil(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4)

async function decode(blob: Blob): Promise<{ img: CanvasImageSource; w: number; h: number }> {
  try {
    const bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' })
    return { img: bmp, w: bmp.width, h: bmp.height }
  } catch {
    const url = URL.createObjectURL(blob)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      return { img, w: img.naturalWidth, h: img.naturalHeight }
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
  }
}

/** Any image the browser can read, as a JPEG data URL of at most 1280 px and 1.5 MB. */
export async function resizePhoto(blob: Blob): Promise<{ dataUrl: string; w: number; h: number; bytes: number }> {
  if (!blob.type.startsWith('image/')) throw new Error('That file is not a photo. Choose a JPEG or PNG.')
  const { img, w, h } = await decode(blob)
  let scale = Math.min(1, PHOTO_MAX_PX / Math.max(w, h, 1))
  for (let round = 0; round < 4; round++) {
    const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale))
    const canvas = document.createElement('canvas')
    canvas.width = cw
    canvas.height = ch
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, cw, ch)
    ctx.drawImage(img, 0, 0, cw, ch)
    for (const quality of [0.86, 0.78, 0.68, 0.58, 0.48]) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality)
      const bytes = bytesOf(dataUrl)
      if (bytes <= PHOTO_MAX_BYTES) return { dataUrl, w: cw, h: ch, bytes }
    }
    scale *= 0.75
  }
  throw new Error('That photo is too large even after resizing. Try a smaller one.')
}

/**
 * A sample close photo from the Data lane (web/public/samples: 1 a cleared bin area, 2 a lit parking road, 3 a cleaned
 * street corner; AI-generated, always labelled "sample photo"). When it is not there, a drawn stand-in labelled the
 * same way takes its place, so Close still works on a fresh branch.
 */
export const sampleFor = (kind: string) => (kind === 'safety' ? 2 : kind === 'garbage' ? 1 : 3)

export async function samplePhoto(n = 1): Promise<{ dataUrl: string; w: number; h: number; bytes: number; drawn: boolean }> {
  for (const i of n === 1 ? [1] : [n, 1]) {
    try {
      const r = await fetch(`/samples/close-${i}.jpg`)
      const type = r.headers.get('content-type') ?? ''
      if (r.ok && type.startsWith('image/')) return { ...(await resizePhoto(await r.blob())), drawn: false }
    } catch { /* not there: try the next, then draw one */ }
  }
  return { ...drawnSample(), drawn: true }
}

function drawnSample(): { dataUrl: string; w: number; h: number; bytes: number } {
  const w = 1280, h = 960
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  const sky = g.createLinearGradient(0, 0, 0, h * 0.55)
  sky.addColorStop(0, '#dfe8ef')
  sky.addColorStop(1, '#f3efe6')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  // A clean paved floor, a wall and two emptied bins.
  g.fillStyle = '#d9d2c4'
  g.fillRect(0, h * 0.55, w, h * 0.45)
  g.strokeStyle = '#c9c0ae'
  g.lineWidth = 3
  for (let x = -h; x < w; x += 120) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h * 0.45, h * 0.55); g.stroke() }
  g.fillStyle = '#ece3d3'
  g.fillRect(0, h * 0.18, w, h * 0.37)
  const bin = (x: number, col: string) => {
    g.fillStyle = col
    g.beginPath()
    g.moveTo(x, 430); g.lineTo(x + 190, 430); g.lineTo(x + 172, 690); g.lineTo(x + 18, 690); g.closePath(); g.fill()
    g.fillStyle = 'rgba(0,0,0,0.18)'
    g.fillRect(x - 8, 410, 206, 26)
    g.fillStyle = 'rgba(0,0,0,0.08)'
    g.beginPath(); g.ellipse(x + 95, 700, 120, 18, 0, 0, Math.PI * 2); g.fill()
  }
  bin(380, '#2f855a')
  bin(660, '#2b6cb0')
  // The check and the label.
  g.fillStyle = '#2f855a'
  g.beginPath(); g.arc(w - 170, 170, 84, 0, Math.PI * 2); g.fill()
  g.strokeStyle = '#fff'
  g.lineWidth = 18
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.beginPath(); g.moveTo(w - 210, 172); g.lineTo(w - 182, 202); g.lineTo(w - 128, 140); g.stroke()
  g.fillStyle = 'rgba(29,36,51,0.82)'
  g.fillRect(40, h - 112, 470, 72)
  g.fillStyle = '#fff'
  g.font = '600 38px "Noto Sans", system-ui, sans-serif'
  g.fillText('Sample photo: area cleared', 64, h - 62)
  const dataUrl = c.toDataURL('image/jpeg', 0.82)
  return { dataUrl, w, h, bytes: bytesOf(dataUrl) }
}

// ---- Words ----

export const CHANNEL_NAME = { chat: 'Saathi chat', whatsapp: 'Messaging channel', seed: 'Simulated', bench: 'Test note' } as const
export const LANG_NAME = { hi: 'Hindi', en: 'English', hinglish: 'Hinglish' } as const

const IST = 'Asia/Kolkata'
/** "22:14" in Indore's time. */
export function istTime(iso: string | undefined): string {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: IST })
}
/** "22 Oct" in Indore's time. */
export function istDate(iso: string | undefined): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: IST })
}
/** "22:14 today", "22:14, 22 Oct". */
export function istWhen(iso: string | undefined): string {
  if (!iso) return ''
  const today = istDate(new Date().toISOString())
  const d = istDate(iso)
  return d === today ? `${istTime(iso)} today` : `${istTime(iso)}, ${d}`
}
