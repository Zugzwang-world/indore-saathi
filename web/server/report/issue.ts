// B8: the issue page behind any pin (GET /api/issue/pin; contract/README.md, Story, "Issue page"). Public:
// no reporters, no raw text. It shows the public pin, the count of people, the public photos (citizens' by the public
// rule, photoIsPublic; the close photo last) and the timeline reported → confirmed → assigned → on the way → done →
// verified → Fixed, read from the pin, its tasks and its close. Emergency pins are officials-only: not found here.
// B9: plus the parameter card of its latest live report (`params`) and the agent that owns its conversation (`owner`).
import { ISSUE_STAGES, photoIsPublic, type CityEvent, type IssuePhoto, type IssueResponse, type IssueStage, type IssueStep, type Report, type Task } from '../../shared/types.js'
import { peopleOf, toPublic, withLegacyVerified, type StoredPin } from '../merge.js'
import { closePhotoPath, CREW_VERIFIED_NOTE } from '../officials/actions.js'
import { routePin } from '../ops/route.js'
import { getMany, getState, listPrefix } from '../sharedState.js'
import { readChat } from './chat.js'
import { buildParams } from './params.js'

const hhmm = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date(iso))

/** "taken live, 21:04": the server's receive time of a citizen's photo, in Indore. */
export const liveBadge = (iso: string) => `taken live, ${hhmm(iso)}`

export const citizenPhotoPath = (room: string, reportId: string) =>
  `/api/issue/photo?room=${encodeURIComponent(room)}&id=${encodeURIComponent(reportId)}`

/** The task that tells this pin's story: the latest one that left the proposal stage (else the latest). */
function mainTask(tasks: Task[]): Task | undefined {
  const moved = tasks.filter((t) => t.dispatched_at).sort((a, b) => (b.dispatched_at ?? '').localeCompare(a.dispatched_at ?? ''))
  return moved[0] ?? [...tasks].sort((a, b) => b.created_at.localeCompare(a.created_at))[0]
}

const VERIFIED_NOTE = { photo: 'a matching live photo', reporters: '2 or more people reported it', crew: "the crew's photo" } as const
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)

export function timelineOf(pin: StoredPin, task: Task | undefined): IssueStep[] {
  const crewClosed = pin.close_note === CREW_VERIFIED_NOTE
  const rejected = (task?.notes ?? []).filter((n) => n.text.startsWith('Photo rejected')).length
  const fixedTask = task?.verify?.result === 'fixed'
  const at: Partial<Record<IssueStage, { at?: string; note?: string } | null>> = {
    reported: { at: pin.first_at, note: pin.count > 1 ? `${pin.count} reports` : undefined },
    confirmed: pin.verified ? { at: pin.verified_at, note: cap((pin.verified_by ?? []).map((b) => VERIFIED_NOTE[b]).join(', and ')) || undefined } : null,
    assigned: pin.assigned_at || task?.dispatched_at ? { at: pin.assigned_at ?? task?.dispatched_at, note: pin.assigned_to } : null,
    on_the_way: task?.ack_at ? { at: task.ack_at, note: 'The crew is on the way' } : null,
    done: task?.done_at ? { at: task.done_at, note: rejected ? `${rejected === 1 ? 'A photo was' : `${rejected} photos were`} rejected, then a new one was sent` : 'The crew sent a photo' } : null,
    verified: fixedTask || crewClosed ? { at: task?.verify?.at ?? pin.closed_at, note: 'Photo check passed' } : null,
    fixed: pin.status === 'closed' ? { at: pin.closed_at, note: pin.close_note } : null,
  }
  return ISSUE_STAGES.map((stage) => {
    const s = at[stage]
    const step: IssueStep = { stage, done: !!s }
    if (s?.at) step.at = s.at
    if (s?.note) step.note = s.note
    return step
  })
}

export async function buildIssue(room: string, pinId: string): Promise<IssueResponse | null> {
  const stored = (await getState(room, `pin:${pinId}`)) as StoredPin | undefined
  const pin = stored && withLegacyVerified(stored)
  if (!pin || pin.kind === 'emergency') return null
  const [reportRows, taskRows, chat, eventRows] = await Promise.all([
    getMany(room, pin.report_ids.map((id) => `report:${id}`)),
    listPrefix(room, 'task:'),
    readChat(room, pin.id),
    listPrefix(room, 'event:').catch(() => []),
  ])
  const reports = [...reportRows.values()] as Report[]
  // B9: the parameter card of the pin's latest live report (else its latest), and the agent that owns its conversation.
  const byTime = [...reports].sort((a, b) => a.at.localeCompare(b.at))
  const latest = [...byTime].reverse().find((r) => !r.simulated) ?? byTime[byTime.length - 1]
  const events = eventRows.map((r) => r.value as CityEvent)
  const tasks = taskRows.map((r) => r.value as Task).filter((t) => t.pin_id === pin.id)
  const task = mainTask(tasks)

  const photos: IssuePhoto[] = reports
    .filter((r) => r.has_photo && photoIsPublic(r.photo_check))
    .sort((a, b) => (a.photo_at ?? a.at).localeCompare(b.photo_at ?? b.at))
    .map((r) => ({ url: citizenPhotoPath(room, r.id), at: r.photo_at ?? r.at, source: 'citizen', badge: liveBadge(r.photo_at ?? r.at), sample: !!r.photo_sample }))
  if (pin.has_close_photo && pin.status === 'closed') {
    const crew = pin.close_note === CREW_VERIFIED_NOTE
    const closer = tasks.find((t) => t.status === 'closed' || t.status === 'verified')
    // The crew's notes say which attempt was a sample ("Done photo 2 (sample photo) from ..."); the close used the last.
    const sample = !!closer?.notes.some((n) => n.text.includes(`Done photo ${closer.attempts ?? 1} (sample photo)`))
    photos.push({
      url: closePhotoPath(room, pin),
      at: pin.closed_at ?? pin.last_at,
      source: 'crew',
      badge: crew ? 'verified by photo check' : 'photo from the city team',
      sample,
    })
  }
  return {
    room,
    pin: toPublic(pin),
    people: peopleOf(pin),
    photos,
    timeline: timelineOf(pin, task),
    chat,
    chat_locked: pin.status === 'closed',
    ...(latest ? { params: buildParams(latest, pin, events) } : {}),
    owner: routePin(pin, reports).primary,
    updated_at: new Date().toISOString(),
  }
}
