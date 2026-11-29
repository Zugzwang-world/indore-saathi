// B9 OPS: the report that opens a flow, stored in code (no AI): the fixture already says what it is (kind and signals),
// so the flow skips the understand step's model and runs the rest of the real pipeline: the keyword signals, code's
// urgency, the merge (it joins an open pin of the same kind nearby, as any report would), the pin and the report rows.
// The report is a sample report, marked simulated, from a simulated reporter whose chat gets the real "Fixed" notice.
import type { FlowFixture, Pin, Report } from '../../shared/types.js'
import { PLACE_BY_ID } from '../content.js'
import { addReporter, findMerge, haversineM, joinPin, reporterKey, type StoredPin } from '../merge.js'
import { casModify, listPrefix, upsertMany } from '../sharedState.js'
import { plainSummary } from '../text.js'
import { newId } from '../util.js'
import { signalsFromText, unionSignals, urgencyWith } from './route.js'
import { plainSummaryHi } from './words.js'

/** The flow's simulated reporter: an anonymous id the notices accept (`u-` + letters), one per flow. */
export const flowUser = (f: FlowFixture) => `u-flow${f.id.replace(/[^a-z0-9]/gi, '')}`

const ACTIVE = (p: Pin) => p.status === 'open' || p.status === 'assigned'

/** The room's own live pin the story's flow continues on: your Rajwada bins (sanitation), or the dark lane chapter 4
 *  reported (women safety). A citizen's pin only (never a seeded or a flow's own), still open or assigned. */
export function ownPin(pins: Pin[], f: FlowFixture): Pin | undefined {
  if (f.id !== 'sanitation' && f.id !== 'women_safety') return undefined
  const place = PLACE_BY_ID.get(f.place_id)
  if (!place) return undefined
  const near = f.id === 'sanitation' ? 150 : 400
  return pins
    .filter((p) => p.kind === f.report.kind && ACTIVE(p) && !p.simulated)
    .filter((p) => f.id !== 'women_safety' || (p.signals ?? []).includes('women_safety'))
    .map((p) => ({ p, d: p.place_id === f.place_id ? 0 : haversineM(place.lat, place.lon, p.lat, p.lon) }))
    .filter((x) => x.d <= near)
    .sort((a, b) => a.d - b.d || b.p.count - a.p.count)[0]?.p
}

export async function roomPinList(room: string): Promise<StoredPin[]> {
  return (await listPrefix(room, 'pin:')).map((r) => r.value as StoredPin)
}

/** Store the flow's report: it joins an open pin of its kind nearby (the merge rules), or starts a new pin. */
export async function storeFlowReport(room: string, f: FlowFixture, pins: StoredPin[]): Promise<{ pin: StoredPin; report: Report; merged: boolean }> {
  const place = PLACE_BY_ID.get(f.place_id)
  if (!place) throw new Error(`flow ${f.id}: no place ${f.place_id} in places.json`)
  const at = new Date().toISOString()
  const id = newId('r')
  const user = flowUser(f)
  const signals = unionSignals(f.report.signals, signalsFromText(f.report.text))
  const kind = f.report.kind
  const urgency = urgencyWith(kind, signals, kind === 'emergency' ? 'high' : 'normal')
  // A little spread, like a real report's place point, so pins of one place never sit exactly on each other.
  const j = () => (Math.random() - 0.5) * 0.0003
  const lat = Math.round((place.lat + j()) * 1e6) / 1e6
  const lon = Math.round((place.lon + j()) * 1e6) / 1e6
  // A full flow joins a citizen's open pin like any report (the story's own pin at Rajwada); never a seeded pin of the
  // city's background, nor an earlier flow's sample pin. A short flow always starts its own sample pin: it closes with
  // a sample photo, so it must never tell a real citizen "Fixed" (the lead, after OPS's review).
  const m = f.full ? findMerge(pins.filter((p) => !p.simulated), { kind, lat, lon, at, place_id: place.id }) : null
  const key = reporterKey(user, id)

  const report: Report = {
    id, room, pin_id: m?.pin.id ?? '', channel: 'chat', user, at, lang: f.report.lang, text: f.report.text, kind,
    place_words: [place.name_en], place_source: 'list', place_id: place.id, lat, lon, urgency, has_photo: false,
    simulated: true, trace: [], timings: {}, ...(signals.length ? { signals } : {}),
  }

  let pin: StoredPin | null = null
  if (m) {
    pin = await casModify<StoredPin>(room, `pin:${m.pin.id}`, (cur) => {
      if (!ACTIVE(cur)) return null
      const joined = joinPin(cur, { id, at, simulated: true }) as StoredPin
      const sig = unionSignals(cur.signals, signals)
      return addReporter(sig.length ? { ...joined, signals: sig } : joined, key, at, id)
    })
  }
  const merged = Boolean(pin)
  if (!pin) {
    const fresh: StoredPin = {
      id: newId('p'), room, kind, lat, lon, place_name: place.name_en, area: place.area,
      summary: f.report.lang === 'en' ? f.report.text : plainSummary(kind, place.name_en),
      summary_hi: plainSummaryHi(kind), count: 1, first_at: at, last_at: at, status: 'open', simulated: true,
      place_id: place.id, report_ids: [id], has_close_photo: false, ...(signals.length ? { signals } : {}),
    }
    pin = addReporter(fresh, key, at, id)
    await upsertMany([{ room, key: `pin:${pin.id}`, value: pin }])
  }
  report.pin_id = pin.id
  await upsertMany([{ room, key: `report:${id}`, value: report }])
  return { pin, report, merged }
}
