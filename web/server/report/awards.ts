// B8: which points a pin change earns (contract/README.md, Story, "Issue page, points"), in code:
//   a report joins a pin someone else reported          → +2 (confirm) to the one who joined
//   the pin becomes verified (photo, reporters or crew) → +10 (verified) to every live reporter on it; when a join made
//                                                         it verified, the one who joined gets the +2 instead
//   the pin closes (official or crew)                   → +5 (fixed) to every live reporter on it
// Seeded reports have no reporter. Each award is once per pin and reason (points.ts).
import type { Lang, Report } from '../../shared/types.js'
import type { StoredPin } from '../merge.js'
import { getMany } from '../sharedState.js'
import { USER_RE } from '../util.js'
import { award, type Award } from './points.js'

/** Live reporters of a pin, each with the language of their latest report on it. */
async function liveReporters(room: string, pin: StoredPin): Promise<Map<string, Lang>> {
  const rows = await getMany(room, pin.report_ids.map((id) => `report:${id}`))
  const reports = ([...rows.values()] as Report[]).filter((r) => r && r.channel !== 'seed' && USER_RE.test(r.user)).sort((a, b) => a.at.localeCompare(b.at))
  const out = new Map<string, Lang>()
  for (const r of reports) out.set(r.user, r.lang)
  return out
}

const given = (a: (Award | null)[]) => a.filter((x): x is Award => !!x)

/** Points after a report joined a pin or a photo was checked. `actor` is the turn's citizen (the one who joined): the
 *  turn writes the actor's notices itself, after its own messages; everyone else's go to their threads here. */
export async function awardsForChange(
  room: string,
  before: StoredPin | null,
  after: StoredPin,
  cause: 'join' | 'photo',
  actor?: { user: string; key: string },
): Promise<Award[]> {
  const justVerified = !!after.verified && !before?.verified
  const confirm = cause === 'join' && !!actor && !!before && ((before.reporter_keys ?? []).some((k) => k !== actor.key) || (!before.reporter_keys && before.count > 0))
  if (!justVerified && !confirm) return []
  const who = await liveReporters(room, after)
  const out: Promise<Award | null>[] = []
  if (confirm && actor) out.push(award(room, actor.user, 'confirm', after.id, who.get(actor.user), { thread: false }))
  if (justVerified) {
    for (const [user, lang] of who) {
      if (cause === 'join' && actor && user === actor.user) continue
      out.push(award(room, user, 'verified', after.id, lang, { thread: user !== actor?.user }))
    }
  }
  return given(await Promise.all(out))
}

/** Points after a close: +10 to everyone when the crew's photo verified a pin that was unconfirmed, then +5 each. */
export async function awardsForClose(room: string, before: StoredPin, after: StoredPin): Promise<Award[]> {
  const who = await liveReporters(room, after)
  const out: (Award | null)[] = []
  if (after.verified && !before.verified) out.push(...(await Promise.all([...who].map(([u, l]) => award(room, u, 'verified', after.id, l)))))
  out.push(...(await Promise.all([...who].map(([u, l]) => award(room, u, 'fixed', after.id, l)))))
  return given(out)
}
