// B7: POST /api/ops/open, the chief's unasked posts when /ops opens on a room (once per room since its reset):
//   1. the brief: the 3 most urgent active pins in the officials' queue order, each with its count and place;
//   2. the event plan (the memory's counted plan, plan:<id>) as a proposal card with one task per item;
//   3. two lessons counted in code;
//   4. (B8 MODEL) tonight's risk: the learning model's three decision cards (code over simulated history plus the room).
// All three are templates filled in code (agents.json chief.templates): instant, free, their numbers counted. The plan
// card never waits for the plan's AI wording: its items are counted in code (countedPlan, the same code and id as
// /memory), and on a fresh room the memory's own loadMemory writes plan:<id> with its wording in waitUntil, exactly as
// /memory would. The brief's voice is sent as soon as it is ready. Already opened: only `done`.
import { waitUntil } from '@vercel/functions'
import type { Lang, OpsEvent, OpsMessage, Plan, TraceStep } from '../../shared/types.js'
import { countedPlan, loadMemory, pickEvents } from '../memory/plan.js'
import { buildQueue, loadRoom } from '../officials/data.js'
import { casModify, deleteKeys, listPrefix } from '../sharedState.js'
import { readSpendCached, SpendLedger, ZERO_SPEND } from '../spend.js'
import { errText } from '../util.js'
import { computeLessons, lessonLines } from './lessons.js'
import { chiefLine, listProposals, listTasks, markOpened, OPENED_KEY, opsMessage, postMessages } from './store.js'
import { bilingual, proposePlan } from './tasks.js'
import { speakLine } from './voice.js'
import { computeForecast } from '../model/forecast.js'
import { riskLines } from '../model/words.js'
import { fromWords, pinPlace, plainSummaryHi, summaryWithoutPlace } from './words.js'

export interface OpenInput {
  room: string
  lang: Lang
  voice: boolean
  t0?: number
}

const BRIEF_PINS = 3

export async function runOpen(i: OpenInput, emit: (e: OpsEvent) => void): Promise<void> {
  const t0 = i.t0 ?? performance.now()
  const trace: TraceStep[] = []
  const done = () => emit({ type: 'done', trace, total_ms: Math.round(performance.now() - t0) })
  const { room, lang } = i

  // The room, the stored plan and the spend are read beside the once-per-reset mark, not after it.
  const roomP = loadRoom(room)
  const plansP = listPrefix(room, 'plan:')
  const spendP = readSpendCached().catch(() => ZERO_SPEND())
  roomP.catch(() => {})
  plansP.catch(() => {})
  if (!(await markOpened(room))) return done()
  let posted = false
  const pending: Promise<unknown>[] = []
  try {
    const [d, spend] = await Promise.all([roomP, spendP])
    const ledger = new SpendLedger(spend)
    const say = async (msgs: OpsMessage[]) => {
      await postMessages(room, msgs)
      posted = true
      for (const m of msgs) emit({ type: 'message', message: m })
    }

    // ---- 1. the brief (code) ----
    const t1 = performance.now()
    const top = buildQueue(room, d).pins.filter((p) => p.status === 'open' || p.status === 'assigned').slice(0, BRIEF_PINS)
    const briefText = (l: 'en' | 'hi') => {
      if (!top.length) return chiefLine('brief_none', l)
      const items = top.map((p, k) =>
        chiefLine('brief_item', l, {
          i: k + 1,
          summary: l === 'hi' ? (p.summary_hi || plainSummaryHi(p.kind)).trim().replace(/[.।]+$/, '') : summaryWithoutPlace(p.summary, p),
          place: pinPlace(p, l),
          count: p.count,
        }),
      )
      return [chiefLine('brief_head', l, { n: top.length }), ...items].join('\n')
    }
    const brief = opsMessage({ channel: 'group', from: 'chief', type: 'text', part: 'brief', ...bilingual(lang, briefText) })
    trace.push({ step: 'chief', ms: Math.round(performance.now() - t1), ok: true, detail: { part: 'brief', source: 'template', pins: top.length } })
    await say([brief])
    // The voice starts now and its audio goes out the moment it is ready, while the plan and the lessons are posted.
    if (i.voice) {
      pending.push(
        speakLine(brief.text, ledger).then((v) => {
          trace.push(v.step)
          if (v.audio_url) emit({ type: 'audio', message_id: brief.id, audio_url: v.audio_url, ms: Math.round(performance.now() - t0) })
        }),
      )
    }

    // ---- 2. the event plan as a proposal card (the memory's counted plan) ----
    const t2 = performance.now()
    try {
      const picked = pickEvents(d.events)
      if (picked) {
        const { past, next } = picked
        const counted = countedPlan(room, past, next, d.reports, d.pinById)
        const stored = (await plansP).find((r) => r.key === `plan:${counted.id}`)?.value as Plan | undefined
        // A fresh room: post from the counted items now; the memory writes plan:<id> with its wording afterwards, and
        // any edit the official makes meanwhile is copied onto it.
        const plan: Plan = stored ?? { id: counted.id, room, past_event_id: past.id, next_event_id: next.id, counts: counted.counts, items: counted.items, wording: '', computed_at: new Date().toISOString() }
        if (!stored) waitUntil(loadMemory(room).then((m) => (m.ok ? syncPlanEdits(room, m.body.plan.id) : undefined)).catch((e) => console.error(`[ops open] plan wording: ${errText(e)}`)))
        const title = { en: chiefLine('plan_head', 'en', { event: next.name, past: past.name }), hi: chiefLine('plan_head', 'hi', { event: next.name, past: past.name }) }
        const { proposal, tasks, created } = await proposePlan(room, plan, title, d.pins)
        const lines = (l: 'en' | 'hi') => [
          l === 'hi' ? title.hi : title.en,
          ...tasks.map((t) => {
            const item = t.plan_item !== undefined ? plan.items[t.plan_item] : undefined
            const what = l === 'hi' ? (t.what_hi ?? t.what_en) : t.what_en
            const from = fromWords(t.from_time, l)
            const basis = item?.count !== undefined ? (l === 'hi' ? ` (${item.count} रिपोर्ट पर आधारित)` : ` (from ${item.count} reports)`) : ''
            return `• ${what}${from}${basis}`
          }),
        ].join('\n')
        if (tasks.length) await say([opsMessage({ channel: 'group', from: 'chief', type: 'proposal', part: 'plan', proposal_id: proposal.id, ...bilingual(lang, lines) })])
        trace.push({ step: 'route', ms: Math.round(performance.now() - t2), ok: true, detail: { part: 'plan', plan: plan.id, tasks: tasks.length, created, stored: !!stored, agents: tasks.map((t) => t.agent).join(', ') } })
      } else {
        trace.push({ step: 'chief', ms: Math.round(performance.now() - t2), ok: false, detail: { part: 'plan', reason: 'this room has no past and next event' } })
      }
    } catch (e) {
      trace.push({ step: 'chief', ms: Math.round(performance.now() - t2), ok: false, detail: { part: 'plan', error: errText(e).slice(0, 120) } })
    }

    // ---- 3. two lessons, counted in code ----
    const t3 = performance.now()
    const lessons = computeLessons(d.reports, d.events, d.pinById)
    const lineSets = { en: lessonLines(lessons, 'en'), hi: lessonLines(lessons, 'hi') }
    if (lineSets.en.length) {
      const text = (l: 'en' | 'hi') => [chiefLine('lessons_head', l), ...lineSets[l].map((x) => `• ${x}`)].join('\n')
      await say([opsMessage({ channel: 'group', from: 'chief', type: 'text', part: 'lessons', ...bilingual(lang, text) })])
    }
    trace.push({
      step: 'chief',
      ms: Math.round(performance.now() - t3),
      ok: true,
      detail: { part: 'lessons', source: 'code', hotspot: lessons.hotspot ? `${lessons.hotspot.kind} ${lessons.hotspot.place_id} ${lessons.hotspot.days}/${lessons.hotspot.of}` : null, peak: lessons.peak ? `${lessons.peak.kind} ${lessons.peak.place} ${lessons.peak.hour}` : null },
    })

    // ---- 4. B8 MODEL: tonight's risk, the decision cards (code, no AI) ----
    const t4 = performance.now()
    try {
      const f = computeForecast(room, { ...d, tasks: await listTasks(room) })
      await say([opsMessage({ channel: 'group', from: 'chief', type: 'text', part: 'risk', decision_ids: f.decisions.map((x) => x.id), ...bilingual(lang, (l) => riskLines(f, l)) })])
      trace.push({ step: 'forecast', ms: Math.round(performance.now() - t4), ok: true, detail: { part: 'risk', source: 'code', day_type: f.tonight.day_type, decisions: f.decisions.length } })
    } catch (e) {
      trace.push({ step: 'forecast', ms: Math.round(performance.now() - t4), ok: false, detail: { part: 'risk', error: errText(e).slice(0, 120) } })
    }

    const [tasks, proposals] = await Promise.all([listTasks(room), listProposals(room)])
    emit({ type: 'tasks', tasks, proposals })

    await Promise.allSettled(pending)
    await ledger.flush().catch((e) => console.error(`[ops open] spend write: ${errText(e)}`))
  } catch (e) {
    console.error(`[ops open] ${errText(e)}`)
    // Nothing reached the group: let the next open try again.
    if (!posted) await deleteKeys(room, [OPENED_KEY]).catch(() => {})
    emit({ type: 'error', message: errText(e) })
  }
  done()
}

/** The official's crew-size edits on the plan's tasks, copied onto the stored plan's items (only those items), for an
 *  edit made before the memory had written plan:<id>. `number` stays the counted value. */
async function syncPlanEdits(room: string, planId: string): Promise<void> {
  const edited = (await listTasks(room)).filter((t) => t.plan_id === planId && t.plan_item !== undefined && t.edited_by_official)
  if (!edited.length) return
  await casModify<Plan>(room, `plan:${planId}`, (cur) => {
    const items = [...(cur.items ?? [])]
    let changed = false
    for (const t of edited) {
      const it = items[t.plan_item!]
      if (!it || (it.edited_by_official && it.official_number === t.crew_size)) continue
      items[t.plan_item!] = { ...it, edited_by_official: true, official_number: t.crew_size, edited_at: t.notes.at(-1)?.at ?? new Date().toISOString() }
      changed = true
    }
    return changed ? { ...cur, items } : null
  })
}
