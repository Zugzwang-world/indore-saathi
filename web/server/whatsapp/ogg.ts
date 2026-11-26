// A small Ogg Opus muxer (RFC 7845 over RFC 3533): wraps Opus packets in an Ogg stream, the container WhatsApp voice
// notes need ("audio/ogg; codecs=opus", mono). No dependencies; the encoder lives in voice.ts. Also a reader that
// checks a file really is Ogg Opus and says how many channels it has, so an ElevenLabs opus_* clip can be checked
// before it is sent as a voice note.

const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let r = i << 24
    for (let j = 0; j < 8; j++) r = r & 0x80000000 ? (r << 1) ^ 0x04c11db7 : r << 1
    t[i] = r >>> 0
  }
  return t
})()

/** Ogg's CRC-32: polynomial 0x04c11db7, initial 0, not reflected, no final xor. */
function oggCrc(bytes: Uint8Array): number {
  let crc = 0
  for (let i = 0; i < bytes.length; i++) crc = ((crc << 8) ^ CRC_TABLE[((crc >>> 24) ^ bytes[i]) & 0xff]) >>> 0
  return crc >>> 0
}

interface PageIn {
  packets: Uint8Array[]
  granule: bigint
  flags: number // 0x02 first page, 0x04 last page
  seq: number
  serial: number
}

function page(p: PageIn): Uint8Array {
  const lacing: number[] = []
  for (const pk of p.packets) {
    let n = pk.length
    while (n >= 255) {
      lacing.push(255)
      n -= 255
    }
    lacing.push(n)
  }
  if (lacing.length > 255) throw new Error('ogg page: too many segments')
  const bodyLen = p.packets.reduce((a, b) => a + b.length, 0)
  const out = new Uint8Array(27 + lacing.length + bodyLen)
  const dv = new DataView(out.buffer)
  out.set([0x4f, 0x67, 0x67, 0x53], 0) // "OggS"
  out[4] = 0 // version
  out[5] = p.flags
  dv.setBigInt64(6, p.granule, true)
  dv.setUint32(14, p.serial, true)
  dv.setUint32(18, p.seq, true)
  dv.setUint32(22, 0, true) // CRC, filled below
  out[26] = lacing.length
  out.set(lacing, 27)
  let o = 27 + lacing.length
  for (const pk of p.packets) {
    out.set(pk, o)
    o += pk.length
  }
  dv.setUint32(22, oggCrc(out), true)
  return out
}

function opusHead(channels: number, preSkip: number, inputRate: number): Uint8Array {
  const b = new Uint8Array(19)
  const dv = new DataView(b.buffer)
  b.set(new TextEncoder().encode('OpusHead'), 0)
  b[8] = 1 // version
  b[9] = channels
  dv.setUint16(10, preSkip, true)
  dv.setUint32(12, inputRate, true)
  dv.setInt16(16, 0, true) // output gain
  b[18] = 0 // channel mapping family 0: mono or stereo
  return b
}

function opusTags(vendor: string): Uint8Array {
  const v = new TextEncoder().encode(vendor)
  const b = new Uint8Array(8 + 4 + v.length + 4)
  const dv = new DataView(b.buffer)
  b.set(new TextEncoder().encode('OpusTags'), 0)
  dv.setUint32(8, v.length, true)
  b.set(v, 12)
  dv.setUint32(12 + v.length, 0, true) // no user comments
  return b
}

/** Wrap Opus packets (each `frameSamples48k` long at 48 kHz) in an Ogg stream. `totalSamples48k` is the real audio
 *  length, so the last page's granule trims the encoder's padding. */
export function muxOggOpus(o: {
  packets: Uint8Array[]
  frameSamples48k: number
  channels: number
  preSkip: number
  inputRate: number
  totalSamples48k: number
  vendor?: string
}): Uint8Array {
  const serial = (Math.random() * 0xffffffff) >>> 0
  const pages: Uint8Array[] = []
  let seq = 0
  pages.push(page({ packets: [opusHead(o.channels, o.preSkip, o.inputRate)], granule: 0n, flags: 0x02, seq: seq++, serial }))
  pages.push(page({ packets: [opusTags(o.vendor ?? 'indore-saathi')], granule: 0n, flags: 0, seq: seq++, serial }))
  const end = BigInt(o.preSkip + o.totalSamples48k)
  let granule = BigInt(o.preSkip)
  // About 1 second of audio a page (50 packets of 20 ms); a page holds at most 255 lacing values.
  const PER_PAGE = 50
  for (let i = 0; i < o.packets.length; i += PER_PAGE) {
    const chunk = o.packets.slice(i, i + PER_PAGE)
    const last = i + PER_PAGE >= o.packets.length
    granule += BigInt(chunk.length * o.frameSamples48k)
    const g = last && end < granule ? end : granule
    pages.push(page({ packets: chunk, granule: g, flags: last ? 0x04 : 0, seq: seq++, serial }))
  }
  if (o.packets.length === 0) pages.push(page({ packets: [], granule: BigInt(o.preSkip), flags: 0x04, seq: seq++, serial }))
  const total = pages.reduce((a, b) => a + b.length, 0)
  const out = new Uint8Array(total)
  let at = 0
  for (const p of pages) {
    out.set(p, at)
    at += p.length
  }
  return out
}

export interface OggOpusInfo {
  ogg: boolean
  opus: boolean
  channels: number
  input_rate: number
  pre_skip: number
  /** Seconds, from the last page's granule (48 kHz) minus the pre-skip. */
  duration_s: number
  pages: number
  crc_ok: boolean
}

/** Read an Ogg stream's pages: is it Ogg, is the first packet OpusHead, how many channels, how long, CRCs right. */
export function inspectOggOpus(bytes: Uint8Array): OggOpusInfo {
  const info: OggOpusInfo = { ogg: false, opus: false, channels: 0, input_rate: 0, pre_skip: 0, duration_s: 0, pages: 0, crc_ok: true }
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let o = 0
  let lastGranule = 0n
  while (o + 27 <= bytes.length) {
    if (!(bytes[o] === 0x4f && bytes[o + 1] === 0x67 && bytes[o + 2] === 0x67 && bytes[o + 3] === 0x53)) break
    const nseg = bytes[o + 26]
    if (o + 27 + nseg > bytes.length) break
    let body = 0
    for (let i = 0; i < nseg; i++) body += bytes[o + 27 + i]
    const len = 27 + nseg + body
    if (o + len > bytes.length) break
    const copy = bytes.slice(o, o + len)
    const want = new DataView(copy.buffer).getUint32(22, true)
    new DataView(copy.buffer).setUint32(22, 0, true)
    if (oggCrc(copy) !== want) info.crc_ok = false
    const g = dv.getBigInt64(o + 6, true)
    if (g >= 0n) lastGranule = g
    if (info.pages === 0) {
      info.ogg = true
      const b = o + 27 + nseg
      const magic = new TextDecoder().decode(bytes.slice(b, b + 8))
      if (magic === 'OpusHead' && body >= 19) {
        info.opus = true
        info.channels = bytes[b + 9]
        info.pre_skip = dv.getUint16(b + 10, true)
        info.input_rate = dv.getUint32(b + 12, true)
      }
    }
    info.pages++
    o += len
  }
  if (info.opus) info.duration_s = Math.max(0, Math.round((Number(lastGranule) - info.pre_skip) / 48) / 1000)
  return info
}
