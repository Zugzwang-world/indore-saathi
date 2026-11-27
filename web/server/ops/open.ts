// B7: POST /api/ops/open, the chief's unasked posts when /ops opens on a room (once per room since its reset):
//   1. the brief: the 3 most urgent active pins in the officials' queue order, each with its count and place;
//   2. the event plan (the memory's counted plan, plan:<id>) as a proposal card with one task per item;
//   3. two lessons counted in code.
// All three are templates filled in code (agents.json chief.templates): instant, free, their numbers counted. Then the
// brief's voice when asked. Already opened: only `done`.
import type { Lang, OpsEvent, OpsMessage, TraceStep } from '../../shared/types.js'
import { loadMemory } from '../memory/plan.js'
import { buildQueue, loadRoom } from '../officials/data.js'
import { deleteKeys } from '../sharedState.js'
import { readSpendCached, SpendLedger, ZERO_SPEND } from '../spend.js'
import { errText } from '../util.js'
import { computeLessons, lessonLines } from './lessons.js'
import { chiefLine, listProposals, listTasks, markOpened, OPENED_KEY, opsMessage, postMessages } from './store.js'
import { bilingual, proposePlan } from './tasks.js'
import { speakLine } from './voice.js'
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

  if (!(await markOpened(room))) return done()
  let posted = false
  try {
    const [d, spend] = await Promise.all([loadRoom(room), readSpendCached().catch(() => ZERO_SPEND())])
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
    // The voice starts at once, while the plan and the lessons are put together.
    const voiceP = i.voice ? speakLine(brief.text, ledger) : null
    trace.push({ step: 'chief', ms: Math.round(performance.now() - t1), ok: true, detail: { part: 'brief', source: 'template', pins: top.length } })
    await say([brief])

    // ---- 2. the event plan as a proposal card (the memory's counted plan) ----
    const t2 = performance.now()
    try {
      const mem = await loadMemory(room, { t0 })
      if (mem.ok) {
        const { plan, past, next } = mem.body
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
        trace.push({ step: 'route', ms: Math.round(performance.now() - t2), ok: true, detail: { part: 'plan', plan: plan.id, tasks: tasks.length, created, agents: tasks.map((t) => t.agent).join(', ') } })
      } else {
        trace.push({ step: 'chief', ms: Math.round(performance.now() - t2), ok: false, detail: { part: 'plan', reason: mem.error.slice(0, 120) } })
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

    const [tasks, proposals] = await Promise.all([listTasks(room), listProposals(room)])
    emit({ type: 'tasks', tasks, proposals })

    if (voiceP) {
      const v = await voiceP
      trace.push(v.step)
      if (v.audio_url) emit({ type: 'audio', message_id: brief.id, audio_url: v.audio_url, ms: Math.round(performance.now() - t0) })
    }
    await ledger.flush().catch((e) => console.error(`[ops open] spend write: ${errText(e)}`))
  } catch (e) {
    console.error(`[ops open] ${errText(e)}`)
    // Nothing reached the group: let the next open try again.
    if (!posted) await deleteKeys(room, [OPENED_KEY]).catch(() => {})
    emit({ type: 'error', message: errText(e) })
  }
  done()
}
