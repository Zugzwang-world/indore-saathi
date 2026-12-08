// B12 (ROOM, C3): one simulated neighbour's report joins the presenter's own open pin through the merge code, the way
// ops/flowReport.ts stores a flow's report: joinPin, addReporter and casModify on the pin row, a report row marked
// simulated from its own simulated reporter, and the Sanitation card when a garbage pin just became verified (as on a
// live turn's afterChange). No AI call, no spend. Only in t-*, demo and bench-* rooms, only on a pin a person made
// (never seeded, never a flow's sample pin), at most MAX_JOINS joins a pin (counted in the room key story:joins:<pin>).
import neighboursJson from '../../content/story/neighbours.json' with { type: 'json' }
import type { Category, Kind, Lang, Pin, Report, StoryJoinResponse } from '../../shared/types.js'
import { categoryOf } from '../../shared/types.js'
import { addReporter, joinPin, reporterKey, toPublic, type StoredPin } from '../merge.js'
import { proposeForVerified } from '../ops/sanitation.js'
import { ownerHello } from '../report/chat.js'
import { casModify, getRow, insertIfAbsent, upsertMany } from '../sharedState.js'
import { errText, newId } from '../util.js'

export const MAX_JOINS = 12
/** The rooms a neighbour may join in: the story's sandbox, the presenting room and the benchmark's. Never `city`. */
export const JOIN_ROOM_RE = /^(demo|t-[a-z0-9]{6}|bench-[a-z0-9-]{1,20})$/

interface Line { lang: Lang; text: string }
const LINES = neighboursJson as unknown as Partial<Record<Category, Line[]>>

/** The n-th neighbour's line for this pin's category (1-based), in turn through the nine. */
export function neighbourLine(kind: Kind, signals: Pin['signals'], n: number): Line {
  const list = LINES[categoryOf(kind, signals ?? [])] ?? LINES[kind as Category] ?? LINES.other ?? []
  return list[(n - 1) % Math.max(1, list.length)] ?? { lang: 'en', text: 'Same problem here.' }
}

/** The n-th neighbour of a pin: an anonymous id of the accepted shape (`u-` + letters and digits), its own per join. */
export const neighbourUser = (pinId: string, n: number) => `u-nb${n}x${pinId.replace(/[^a-z0-9]/gi, '')}`.slice(0, 34)

const joinsKey = (pinId: string) => `story:joins:${pinId}`
const ACTIVE = (p: Pin) => p.status === 'open' || p.status === 'assigned'

export type JoinOutcome = { ok: true; body: StoryJoinResponse } | { ok: false; status: number; error: string }

export async function joinNeighbour(room: string, pinId: string): Promise<JoinOutcome> {
  if (!JOIN_ROOM_RE.test(room)) return { ok: false, status: 403, error: 'neighbours join only in t-*, demo and bench-* rooms' }
  const row = await getRow(room, `pin:${pinId}`)
  const pin0 = row?.value as StoredPin | undefined
  if (!pin0) return { ok: false, status: 404, error: 'no such pin in this room' }
  if (pin0.simulated || pin0.kind === 'emergency') return { ok: false, status: 409, error: 'neighbours join only a pin a person made' }
  if (!ACTIVE(pin0)) return { ok: false, status: 409, error: 'this pin is closed' }

  // Take the next join's number (compare-and-set), or say the pin is full.
  await insertIfAbsent(room, joinsKey(pinId), { n: 0 })
  let n = 0
  const took = await casModify<{ n: number }>(room, joinsKey(pinId), (cur) => {
    const had = typeof cur?.n === 'number' ? cur.n : 0
    if (had >= MAX_JOINS) { n = had; return null }
    n = had + 1
    return { n }
  })
  if (!took) return { ok: true, body: { pin: toPublic(pin0), joins: n || MAX_JOINS, capped: true } }

  const at = new Date().toISOString()
  const id = newId('r')
  const user = neighbourUser(pinId, n)
  const line = neighbourLine(pin0.kind, pin0.signals, n)
  const report: Report = {
    id, room, pin_id: pinId, channel: 'chat', user, at, lang: line.lang, text: line.text, kind: pin0.kind,
    place_words: [pin0.place_name], place_source: 'list', ...(pin0.place_id ? { place_id: pin0.place_id } : {}),
    lat: pin0.lat, lon: pin0.lon, urgency: 'normal', has_photo: false, simulated: true, trace: [], timings: {},
    ...(pin0.signals?.length ? { signals: pin0.signals } : {}),
  }
  const key = reporterKey(user, id)
  let before: StoredPin | null = null
  const after = await casModify<StoredPin>(room, `pin:${pinId}`, (cur) => {
    if (!ACTIVE(cur) || cur.simulated) return null
    before = cur
    return addReporter(joinPin(cur, { id, at, simulated: true }) as StoredPin, key, at, id)
  }, row)
  if (!after) return { ok: false, status: 409, error: 'this pin closed meanwhile' }
  await upsertMany([{ room, key: `report:${id}`, value: report }])

  // As a live turn's afterChange: the pin just became verified, so a garbage pin gets its Sanitation card and the
  // owning agent's first line. Never fails the join.
  const was = before as StoredPin | null
  if (after.verified && !was?.verified) {
    try {
      await Promise.all([proposeForVerified(room, after), ownerHello(room, after)])
    } catch (e) {
      console.error(`[story join] proposal: ${errText(e)}`)
    }
  }
  return { ok: true, body: { pin: toPublic(after), joins: n, text: line.text, lang: line.lang } }
}
