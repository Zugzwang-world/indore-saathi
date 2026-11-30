// The assistant core: one channel-agnostic turn (contract/README.md, "The turn, step by step"). The Saathi chat
// (POST /api/turn) and WhatsApp (later) are thin adapters that call runTurn and forward its TurnEvents.
//
//   transcribe (audio) → heard → understand → scrub → place → merge → store → pin → reply → voice → audio → done
//
// B8 (contract/README.md, Story, "POST /api/turn additions"): a place hint from the story (`placeHint`, a places.json
// id) wins the place step unless the text names a listed place more than 500 m away; a live photo is stamped with the
// server's receive time and checked by Claude after the pin event (never delaying the pin or the reply), which emits
// `photo`; a pin is verified by a matching photo or by 2 distinct reporters; the Sanitation proposal follows.
// A photo with no words joins the user's latest report (within 10 minutes) or waits as `pending_photo:<user>`.
//
// Every step pushes a TraceStep and emits it as it finishes. Time to pin is request arrival to the pin event; time to
// first audio is request arrival to the audio event. Paid calls go through the spend ledger; at a cap the turn runs
// without them (rules sorter, no voice, the notice) and emits a `cap` event.
import { waitUntil } from '@vercel/functions'
import type {
  Channel,
  ChatMessage,
  CityEvent,
  Kind,
  Lang,
  LangHint,
  PhotoCheck,
  Pin,
  Report,
  Signal,
  TraceStep,
  TurnEvent,
  Urgency,
} from '../../shared/types.js'
import { photoIsPublic } from '../../shared/types.js'
import { CLAUDE_MODEL, ClaudeStepError, firstSentenceOf, reply as claudeReply, replyVariants, SELF_CORRECTION_ERROR, understand, type EarlyUnderstanding, type ReplyFacts, type ReplyVariants, type Understanding } from '../claude.js'
import { PLACE_BY_ID, PLACES, VOICE } from '../content.js'
import { ElevenCapError, STT_MODEL, stt, tts } from '../eleven.js'
import { addReporter, findMerge, haversineM, joinPin, markVerified, peopleOf, reporterKey, toPublic, type StoredPin } from '../merge.js'
import { fromList, geocode, matchList, type Placed } from '../places.js'
import { casModify, deleteKeys, getMany, getState, listPrefix, upsertMany } from '../sharedState.js'
import { appendThread } from '../thread.js'
import { claudeCost, peekSpend, readSpendCached, scribeCost, SpendLedger, TOUR_TURNS_PER_DAY, ttsCost, ZERO_SPEND, type Provider } from '../spend.js'
import { askPinText, call112Action, capNotice, emergencyReply, guessLang, photoJoinedLine, photoWaitLine, plainSummary, rulesSort, scrub, templateReply, TOUR_LIMIT_NOTICE, UNCLEAR_REPLY, unclearTranscript } from '../text.js'
import { routeArrival } from '../ops/arrive.js'
import { proposeForVerified } from '../ops/sanitation.js'
import { checkCitizenPhoto } from '../report/check.js'
import { buildParams } from '../report/params.js'
import { ownerHello } from '../report/chat.js'
import { EMERGENCY_SIGNALS, routePin, signalsFromText, unionSignals, urgencyWith } from '../ops/route.js'
import { errText, istDate, newId } from '../util.js'

export interface TurnInput {
  room: string
  user: string
  channel: Channel
  text?: string
  audio?: { bytes: Blob; mime: string }
  lat?: number
  lon?: number
  /** A citizen's photo as a data URL (officials only, stored as `photo:<report id>`; B8: public on the issue page only
   *  by photoIsPublic). */
  photo?: string
  /** B8: the server's receive time of the photo ("taken live, hh:mm"), and the labelled sample stand-in. */
  photoAt?: string
  photoSample?: boolean
  /** B8: a places.json id handed from the story or the 3D mission. */
  placeHint?: string
  /** Speak the reply (the turn was audio, or the client asked for voice=1). */
  voice: boolean
  /** B10: the language of the sample line the visitor chose before speaking (form field `lang_hint`). */
  langHint?: LangHint
  /** performance.now() at the request's arrival; defaults to the call time. */
  t0?: number
}
export type Emit = (ev: TurnEvent) => void

/** A report waiting for its place (`pending:<user>`). */
interface Pending {
  report_id: string
  at: string
  text: string
  lang: Lang
  kind: Kind
  place_words: string[]
  urgency: Urgency
  summary_en: string
  summary_hi: string
  has_photo: boolean
  /** B8: the photo's receive time and the sample label, kept until the report is placed. */
  photo_at?: string
  photo_sample?: boolean
  channel: Channel
  trace: TraceStep[]
  /** B7: the understand step's signals plus the keyword rules'. */
  signals?: Signal[]
}

const NEAR_PLACE_M = 400
// How long a placed report's reply waits for the variants written ahead before a fresh reply starts to race them.
const VARIANTS_WAIT_MS = 500
const LOCATION_ONLY = /^(shared my location|my location|location)\.?$/i
/** B8: a photo sent alone joins the latest report this long after it; a waiting photo waits this long. */
const PHOTO_JOIN_MS = 10 * 60_000
/** B8: the story's place hint wins unless the text names a listed place further than this from it. */
const HINT_KEEP_M = 500

/** B8: a photo waiting for its report (`pending_photo:<user>`). */
interface PendingPhoto { data_url: string; at: string; sample: boolean }
/** B8: the user's latest placed report in the room (`latest:<user>`), for a photo sent alone. */
interface LatestRef { report_id: string; pin_id: string; at: string }

export async function runTurn(input: TurnInput, emit: Emit): Promise<void> {
  const t0 = input.t0 ?? performance.now()
  const since = () => Math.round(performance.now() - t0)
  const { room, user } = input
  const trace: TraceStep[] = []
  const timings: { to_pin_ms?: number; to_first_audio_ms?: number; total_ms?: number } = {}
  const day = istDate()
  const now = new Date().toISOString()
  const hasPin = Number.isFinite(input.lat) && Number.isFinite(input.lon)
  const wantVoice = input.voice || !!input.audio
  // B8: the story's place hint, when it names a listed place.
  const hint = input.placeHint ? PLACE_BY_ID.get(input.placeHint) : undefined
  const step = (s: TraceStep) => {
    trace.push(s)
    emit({ type: 'step', step: s })
  }
  const timed = async <T>(fn: () => Promise<T>): Promise<[T, number]> => {
    const t = performance.now()
    const v = await fn()
    return [v, Math.round(performance.now() - t)]
  }

  // Rows written at the end (thread, the report's final trace, the turn count) and the citizen's messages.
  const threadAdd: ChatMessage[] = []
  let finalReport: Report | null = null
  let reportId: string | undefined
  const capped = new Set<Provider>()

  // Per-user state and the turn count load while speech-to-text runs; pins load while Claude understands.
  const userP = getMany(room, [`pending:${user}`, `turns:${day}`, `pending_photo:${user}`])
  userP.catch(() => {})
  // B9: the room's events, for the parameter card's day type (read once, beside the pins; never delays the pin).
  let eventsP: Promise<Pick<CityEvent, 'starts_at'>[]> | null = null
  const roomEvents = () =>
    (eventsP ??= listPrefix(room, 'event:').then(
      (rows) => rows.map((r) => r.value as CityEvent),
      () => [],
    ))
  // Spend: a warm instance checks its last read (no round trip); a cold one starts the read now and lets
  // speech-to-text run alongside it, then checks before anything else is paid for (at most one transcription over a cap).
  const known = peekSpend(day)
  const ledger = new SpendLedger(known ?? ZERO_SPEND(), day)
  const spendP: Promise<void> = known
    ? Promise.resolve()
    : readSpendCached(day).then(
        (s) => ledger.setBase(s),
        (e) => console.error(`[turn] spend read: ${errText(e)}`),
      )
  // Contract: at a cap the turn runs without paid calls; once a provider is at its cap the whole turn degrades.
  const checkCaps = () => {
    for (const p of ['anthropic', 'elevenlabs'] as Provider[]) if (ledger.blocked(p, 0)) capped.add(p)
  }
  checkCaps()
  const capMode = () => capped.size > 0

  const finish = async (extraRows: { room: string; key: string; value: unknown }[] = []) => {
    timings.total_ms = since()
    await Promise.allSettled(background)
    let userState: Map<string, unknown> | null = null
    try {
      userState = await userP
    } catch {
      userState = null
    }
    const turns = Number(userState?.get(`turns:${day}`) ?? 0) || 0
    const rows = [...extraRows, { room, key: `turns:${day}`, value: turns + 1 }]
    if (finalReport) {
      rows.push({ room, key: `report:${finalReport.id}`, value: { ...finalReport, trace, timings } })
      // B8: where a photo sent alone in the next 10 minutes goes.
      rows.push({ room, key: `latest:${user}`, value: { report_id: finalReport.id, pin_id: finalReport.pin_id, at: new Date().toISOString() } satisfies LatestRef })
    }
    // The thread is appended by compare-and-set on the latest version, never rewritten from what this turn read at its
    // start, so an official's notice written meanwhile stays.
    const stamp = new Date().toISOString()
    const threadWrite = appendThread(room, user, threadAdd).catch((e) =>
      console.error(`[turn] thread: ${errText(e)}`),
    )
    // The Hindi summary arrives after the pin was stored: set only that field on the latest pin, by compare-and-set,
    // and only if the pin still has none (a report that joined meanwhile is never overwritten).
    const hindiWrite = (async () => {
      if (!hindiFor) return
      const hi = (await hindiFor.hi).trim()
      if (!hi) return
      await casModify<Pin>(room, `pin:${hindiFor.pinId}`, (cur) => (cur.summary_hi ? null : { ...cur, summary_hi: hi }))
    })().catch((e) => console.error(`[turn] hindi summary: ${errText(e)}`))
    await Promise.all([
      hindiWrite,
      threadWrite,
      upsertMany(rows).catch((e) => console.error(`[turn] final write: ${errText(e)}`)),
      ledger.flush().catch((e) => console.error(`[turn] spend write: ${errText(e)}`)),
    ])
    emit({ type: 'done', report_id: reportId, trace, timings: { ...timings, total_ms: timings.total_ms } })
  }

  /** B9: the parameter card (contract/README.md, B9): emitted after `pin`, and again after `photo` with photo_verified
   *  set. The understand step is read from the report's trace (this turn's, when the report carries none yet). */
  const emitParams = async (rep: Report, pin: StoredPin) => {
    try {
      const events = await Promise.race([roomEvents(), new Promise<[]>((r) => setTimeout(() => r([]), 400))])
      emit({ type: 'params', params: buildParams(rep.trace?.length ? rep : { ...rep, trace }, pin, events) })
    } catch (e) {
      console.error(`[turn] params: ${errText(e)}`)
    }
  }

  const saathiMsg = (text: string, lang: Lang, kind: ChatMessage['kind'], pin_id?: string): ChatMessage => {
    const m: ChatMessage = { id: newId('m'), at: new Date().toISOString(), from: 'saathi', text, lang, kind }
    if (pin_id) m.pin_id = pin_id
    return m
  }

  /** Start the voice for one line (when the turn wants voice and nothing is capped). It runs in the background; the
   *  result carries the trace step, and `sayVoice` emits it after the message it belongs to. One clip per turn. */
  const startVoice = (line: string): Promise<VoiceOut> | null => {
    if (!wantVoice || capMode()) return null
    const model = VOICE.model_live || 'eleven_v4_turbo'
    // SAATHI_VOICE_ID stands in only when web/content/voice.json has no voice (testing the voice path).
    const voiceId = VOICE.voice_id || (process.env.SAATHI_VOICE_ID ?? '').trim()
    if (!voiceId) return Promise.resolve({ step: { step: 'voice', model, ms: 0, ok: false, detail: { reason: 'no voice_id in web/content/voice.json' } } })
    if (ledger.blocked('elevenlabs', ttsCost(line.length, model))) {
      capped.add('elevenlabs')
      return Promise.resolve({ step: { step: 'voice', model, ms: 0, ok: false, detail: { reason: 'cap' } } })
    }
    const t = performance.now()
    const p = tts(line, { voiceId, modelId: model, outputFormat: VOICE.output_format || 'mp3_44100_64' }).then(
      (bytes): VoiceOut => {
        ledger.add('elevenlabs', ttsCost(line.length, model))
        return { bytes, step: { step: 'voice', model, ms: Math.round(performance.now() - t), ok: true, detail: { chars: line.length, bytes: bytes.length } } }
      },
      (e): VoiceOut => {
        if (e instanceof ElevenCapError) capped.add('elevenlabs')
        return { step: { step: 'voice', model, ms: Math.round(performance.now() - t), ok: false, detail: { error: errText(e).slice(0, 120) } } }
      },
    )
    background.push(p)
    return p
  }

  /** Emit a started voice for its message: the voice step, then the one audio event. */
  const sayVoice = async (msg: ChatMessage, voice: Promise<VoiceOut> | null) => {
    if (!voice) return
    const v = await voice
    step(v.step)
    if (!v.bytes) return
    timings.to_first_audio_ms ??= since()
    emit({ type: 'audio', message_id: msg.id, audio_url: `data:audio/mpeg;base64,${Buffer.from(v.bytes).toString('base64')}`, ms: since() })
  }

  /** Speak a fixed line (the ask-for-a-pin line, the location prompt). */
  const speak = (msg: ChatMessage) => sayVoice(msg, startVoice(msg.text))

  /** The cap event: a notice in the thread, and a `cap` step. */
  const emitCap = (pinned: boolean, lang: Lang, pin_id?: string) => {
    const msg = saathiMsg(capNotice(pinned), lang, 'notice', pin_id)
    step({ step: 'cap', ms: 0, ok: true, detail: { providers: [...capped].join(', ') } })
    emit({ type: 'cap', message: msg })
    return msg
  }

  // The room's pins, read while Claude understands (close to the merge, so a report a moment ago is seen).
  let pinsP: ReturnType<typeof listPrefix> | null = null
  // Ids fixed up front, so the early reply (started from the understand stream) and place_and_store agree on them.
  const newReportId = newId('r')
  const newPinId = newId('p')
  let early: Promise<{ facts: ReplyFacts; reply: Promise<ReplyOut> }> | null = null
  // The reply written ahead in two variants (new pin, merged with {count}), started right after speech-to-text.
  let variantsP: Promise<ReplyVariants | null> | null = null
  // Paid work the turn may not wait for (an early reply that went unused): settled before spend is written.
  const background: Promise<unknown>[] = []
  // The Hindi summary, still streaming when the pin is stored, and the pin it belongs on (written in finish).
  let hindiSummary: Promise<string> | null = null
  let hindiFor: { pinId: string; hi: Promise<string> } | null = null

  try {
    // ---- tour rooms: at most 30 turns a day ----
    if (room.startsWith('t-')) {
      const turns = Number((await userP.catch(() => null))?.get(`turns:${day}`) ?? 0) || 0
      if (turns >= TOUR_TURNS_PER_DAY) {
        const msg = saathiMsg(TOUR_LIMIT_NOTICE, 'en', 'notice')
        emit({ type: 'cap', message: msg })
        step({ step: 'cap', ms: 0, ok: true, detail: { tour_turns: turns } })
        threadAdd.push(msg)
        return await finish()
      }
    }

    // ---- B8: a photo with no words joins the latest report, or waits for the next one ----
    if (input.photo && !(input.text ?? '').trim() && !(input.audio && input.audio.bytes.size > 0) && !hasPin) {
      return await photoOnly()
    }

    // ---- 1. transcribe (audio only) → heard ----
    let text = (input.text ?? '').trim()
    // The chat sends a location-only turn as the text "Shared my location" with lat and lon: a pin with no words.
    const locationOnly = hasPin && LOCATION_ONLY.test(text)
    if (locationOnly) {
      threadAdd.push({ id: newId('m'), at: now, from: 'citizen', text })
      text = ''
    }
    let sttLanguage: string | null = null
    const isAudio = !text && !!input.audio && input.audio.bytes.size > 0
    // B10: the visitor's lang_hint (the sample line chosen before speaking) settles only Hindi against Hinglish on a voice
    // turn: Scribe writes spoken Hinglish in mixed script, which reads as Hindi. Never English to or from either.
    const langHint = isAudio && (input.langHint === 'hi' || input.langHint === 'hinglish') ? input.langHint : undefined
    const hintLang = (l: Lang): Lang => (langHint && (l === 'hi' || l === 'hinglish') ? langHint : l)
    if (isAudio) {
      const audio = input.audio!
      const est = scribeCost(audio.bytes.size / 16_000)
      if (capMode() || ledger.blocked('elevenlabs', est)) {
        capped.add('elevenlabs')
        step({ step: 'transcribe', model: STT_MODEL, ms: 0, ok: false, detail: { reason: 'cap' } })
      } else {
        const t = performance.now()
        try {
          const h = await stt(audio.bytes, audio.mime)
          ledger.add('elevenlabs', scribeCost(h.seconds))
          text = h.text
          sttLanguage = h.language
          const ms = Math.round(performance.now() - t)
          // A transcript that cannot be trusted (noise heard as words, the wrong script, Scribe unsure) is not understood
          // at all: the citizen is asked to say it again, rather than told it is not a complaint.
          const unclear = unclearTranscript(h)
          step({
            step: 'transcribe',
            model: STT_MODEL,
            ms,
            ok: true,
            detail: {
              lang: h.language,
              seconds: Math.round(h.seconds * 10) / 10,
              language_probability: h.languageProbability === null ? null : Math.round(h.languageProbability * 100) / 100,
              mean_logprob: h.meanLogprob === null ? null : Math.round(h.meanLogprob * 1000) / 1000,
              ...(unclear ? { unclear: true, unclear_reason: unclear } : {}),
            },
          })
          emit({ type: 'heard', text, lang: guessLang(text, sttLanguage), ms: since() })
          if (unclear) {
            if (text) threadAdd.push({ id: newId('m'), at: now, from: 'citizen', text: scrub(text).text, kind: 'heard' })
            text = ''
          }
        } catch (e) {
          if (e instanceof ElevenCapError) capped.add('elevenlabs')
          step({ step: 'transcribe', model: STT_MODEL, ms: Math.round(performance.now() - t), ok: false, detail: { error: errText(e).slice(0, 120) } })
        }
      }
      if (!text) {
        // Nothing usable heard: at a cap ask them to type; otherwise ask them to say it again, closer, or type it.
        await spendP
        checkCaps()
        if (capMode()) threadAdd.push(emitCap(false, 'en'))
        else {
          const msg = saathiMsg(UNCLEAR_REPLY, 'hi', 'reply')
          emit({ type: 'reply', message: msg })
          threadAdd.push(msg)
          await speak(msg)
        }
        return await finish()
      }
    }
    await spendP
    checkCaps()
    const citizenMsg: ChatMessage = { id: newId('m'), at: now, from: 'citizen', text: scrub(text).text, lang: guessLang(text, sttLanguage) }
    if (isAudio) citizenMsg.kind = 'heard'
    if (text) threadAdd.push(citizenMsg)

    const userState = await userP.catch(() => new Map<string, unknown>())
    const pending = (userState.get(`pending:${user}`) as Pending | undefined) ?? undefined

    // A bare location pin with no words: it completes a waiting report, or asks what is there.
    if (!text) {
      if (pending && hasPin) {
        return await place_and_store({ pendingDone: pending, u: null })
      }
      const lang: Lang = pending?.lang ?? 'en'
      const msg = saathiMsg(
        lang === 'hi' ? 'लोकेशन मिल गई। वहाँ क्या समस्या है?' : lang === 'hinglish' ? 'Location mil gayi. Wahan kya samasya hai?' : 'Got the location. What is the problem there?',
        lang,
        'reply',
      )
      emit({ type: 'reply', message: msg })
      threadAdd.push(msg)
      await speak(msg)
      // B8: a photo sent with only a location (no waiting report) waits for the next report, like a photo sent alone.
      const keep: PendingPhoto | null = input.photo ? { data_url: input.photo, at: input.photoAt ?? now, sample: !!input.photoSample } : null
      if (keep) step({ step: 'store', ms: 0, ok: true, detail: { pending_photo: true, sample: keep.sample } })
      return await finish(keep ? [{ room, key: `pending_photo:${user}`, value: keep }] : [])
    }

    // ---- 2. understand (Claude, medium effort), or the rules sorter at a cap ----
    pinsP = listPrefix(room, 'pin:')
    pinsP.catch(() => {})
    void roomEvents()
    // B7: the keyword rules' signals (agents.json signal_words), added to whatever the understand step finds.
    const codeSignals = signalsFromText(text)
    // Words of a medical emergency or a fire: the reply will be the fixed "call 112 now" text, so no reply is written ahead.
    const likelyEmergency = codeSignals.includes('medical') || codeSignals.includes('fire')
    let u: Understanding
    {
      const t = performance.now()
      if (capMode() || ledger.blocked('anthropic', 0.02)) {
        if (!capMode()) capped.add('anthropic')
        u = rulesUnderstanding(text, sttLanguage)
        step({
          step: 'understand',
          ms: Math.round(performance.now() - t),
          ok: true,
          detail: {
            sorter: 'rules',
            kind: u.kind,
            is_report: u.is_report,
            intent: u.intent,
            publishable: true,
            urgency: u.urgency,
            signals: u.signals.join(', ') || null,
            ...(u.intent === 'place_story' ? { place_id: matchList([], text)?.place.id ?? null } : {}),
          },
        })
      } else {
        try {
          // The reply's two variants start now, beside understand: the line is ready when the merge is known.
          // (Not for a plain "tell me about <place>": the guide answers from content.)
          if (!pending && !likelyEmergency && !ledger.blocked('anthropic', 0.03) && !(STORY_ASK.test(text) && matchList([], text))) {
            variantsP = replyVariants(text).then(
              (v) => {
                ledger.add('anthropic', claudeCost(v.usage))
                return v
              },
              (e) => {
                if (e instanceof ClaudeStepError && e.usage) ledger.add('anthropic', claudeCost(e.usage))
                return null
              },
            )
            background.push(variantsP)
          }
          const call = understand(text, { sharedPin: hasPin, pendingSummary: pending?.summary_en }, pending ? undefined : startEarlyReply)
          // Usage, the serving model and the Hindi summary come with the whole answer; the turn goes on from `core`.
          const doneP = call.done.then(
            (r) => {
              ledger.add('anthropic', claudeCost(r.usage))
              return r
            },
            (e) => {
              if (e instanceof ClaudeStepError && e.usage) ledger.add('anthropic', claudeCost(e.usage))
              throw e
            },
          )
          doneP.catch(() => {})
          background.push(doneP)
          const c = await call.core
          const core = c.u
          let unpublishableReason = ''
          if (!core.publishable) unpublishableReason = (await doneP.catch(() => null))?.u.unpublishable_reason ?? ''
          u = { ...core, summary_hi: '', unpublishable_reason: unpublishableReason }
          u = withCodeSignals(u, codeSignals)
          hindiSummary = doneP.then((r) => scrub(r.u.summary_hi).text).catch(() => '')
          const understandStep: TraceStep = {
            step: 'understand',
            model: CLAUDE_MODEL,
            effort: 'medium',
            ms: c.ms,
            ok: true,
            detail: {
              kind: u.kind,
              is_report: u.is_report,
              intent: u.intent,
              publishable: u.publishable,
              place_words: u.place_words.join(', '),
              lang: u.lang,
              urgency: u.urgency,
              signals: u.signals.join(', ') || null,
              ...(u.second_issue_kind !== 'none' ? { second_issue: true, second_kind: u.second_issue_kind, second_words: u.second_issue_words } : {}),
              ...(u.intent === 'place_story' ? { place_id: matchList(u.place_words, text)?.place.id ?? null } : {}),
            },
          }
          step(understandStep)
          // The stored trace gets the whole call's time and the model that served it (a refusal fallback shows here).
          doneP.then(
            (r) => {
              understandStep.model = r.model
              understandStep.detail = { ...understandStep.detail, full_ms: Math.round(performance.now() - t) }
            },
            () => {},
          )
        } catch (e) {
          if (e instanceof ClaudeStepError && e.usage) ledger.add('anthropic', claudeCost(e.usage))
          u = rulesUnderstanding(text, sttLanguage)
          step({ step: 'understand', model: CLAUDE_MODEL, effort: 'medium', ms: Math.round(performance.now() - t), ok: false, detail: { error: errText(e).slice(0, 120), sorter: 'rules', kind: u.kind } })
        }
      }
    }
    // (The report keeps the hint as `lang_hint`; `lang` is what it settled.)
    if (langHint) u = { ...u, lang: hintLang(u.lang) }
    if (citizenMsg.lang !== u.lang) citizenMsg.lang = u.lang

    // ---- 3. scrub (code) ----
    {
      const t = performance.now()
      const s = scrub(text)
      const a = scrub(u.summary_en)
      const b = scrub(u.summary_hi)
      text = s.text
      u = { ...u, summary_en: a.text, summary_hi: b.text, place_words: u.place_words.map((w) => scrub(w).text) }
      step({ step: 'scrub', ms: Math.round(performance.now() - t), ok: true, detail: { removed: s.removed + a.removed + b.removed } })
    }

    // Not publishable: nothing stored; the reply says why, politely.
    if (!u.publishable) {
      return await replyOnly({ outcome: 'not_publishable', reason: u.unpublishable_reason }, u.lang)
    }
    // The voice guide: a request to hear about a place is answered with that place's checked story, as written.
    if (u.intent === 'place_story') return await placeStory()
    // Not a report: a waiting report may take this message as its place; otherwise just reply.
    if (!u.is_report) {
      if (pending && (hasPin || u.place_words.length > 0 || matchList([], text))) {
        return await place_and_store({ pendingDone: pending, u })
      }
      return await replyOnly({ outcome: 'not_report' }, u.lang)
    }
    return await place_and_store({ pendingDone: null, u })

    // ---------------------------------------------------------------------------------------------------------------

    /** From the understand stream's early fields (kind, place words, language), place and merge in code exactly as
     *  place_and_store will, and start the reply call while the summaries are still being written. place_and_store
     *  uses this reply only when its own facts come out the same. */
    function startEarlyReply(e0: EarlyUnderstanding) {
      const e = langHint ? { ...e0, lang: hintLang(e0.lang) } : e0
      if (!e.is_report || !e.publishable || capMode() || e.kind === 'emergency') return
      const placed = listPlace(e.place_words, text, newReportId) ?? (hasPin ? fromPin(input.lat!, input.lon!) : null)
      if (!placed) return
      early = (async () => {
        const pins = ((await pinsOrEmpty()) ?? []).map((r) => r.value as Pin)
        const m = findMerge(pins, { kind: e.kind, lat: placed.lat, lon: placed.lon, at: now, place_id: placed.place_id })
        const facts: ReplyFacts = {
          citizen_said: text,
          lang: e.lang,
          outcome: m ? 'merged' : 'new_pin',
          kind: e.kind,
          place_name: placed.place_name,
          // B8: the people after this report (distinct reporters), as the card shows them.
          count: m ? peopleOf(addReporter(m.pin as StoredPin, reporterKey(user, newReportId), now)) : 1,
          urgency: urgencyWith(e.kind, unionSignals(e.signals, codeSignals), e.urgency),
          ...secondIssue(e),
        }
        const reply = replyFor(facts, e.lang, m ? m.pin.id : newPinId)
        background.push(reply)
        return { facts, reply }
      })()
      early.catch(() => {})
    }

    /** The voice guide (B3 item 2a): the place's checked story from web/content/places.json, spoken as written (Hindi
     *  for a Hindi or Hinglish asker, English otherwise). No AI writes it; no pin, no merge. A place without a story
     *  gets a short line naming the places the guide covers. */
    async function placeStory() {
      const t = performance.now()
      const place = matchList(u.place_words, text)?.place
      const story = place ? (u.lang === 'en' ? place.story_en : place.story_hi) || place.story_en || place.story_hi : undefined
      const line = story ?? guideCoversLine(u.lang)
      const msg = saathiMsg(line, u.lang, 'reply')
      step({ step: 'reply', ms: Math.round(performance.now() - t), ok: true, detail: { source: 'content', place_id: place?.id ?? null, story: !!story } })
      emit({ type: 'reply', message: msg })
      threadAdd.push(msg)
      if (capMode()) step({ step: 'cap', ms: 0, ok: true, detail: { providers: [...capped].join(', '), voice: false } })
      await speak(msg)
      return await finish()
    }

    async function replyOnly(f: Omit<ReplyFacts, 'citizen_said' | 'lang'>, lang: Lang) {
      if (capMode()) {
        threadAdd.push(emitCap(false, lang))
        return await finish()
      }
      const r = await makeReply({ ...f, citizen_said: text, lang }, lang)
      step(r.step)
      emit({ type: 'reply', message: r.msg })
      threadAdd.push(r.msg)
      await sayVoice(r.msg, r.voice)
      if (capMode()) threadAdd.push(emitCap(false, lang))
      return await finish()
    }

    /** The reply for a placed report: the variant written ahead (code fills {count} and starts the voice at once). When
     *  the variants are not in after a short wait, a reply written now from the facts races them and the first line
     *  wins; when they come back empty or do not fit, the fresh reply is used. */
    async function replyFor(facts: ReplyFacts, lang: Lang, pin_id: string): Promise<ReplyOut> {
      if (!variantsP || facts.after_location || facts.second_issue || (facts.outcome !== 'new_pin' && facts.outcome !== 'merged') || sameReporter(facts)) return makeReply(facts, lang, pin_id)
      const fromVariants: Promise<ReplyOut | null> = variantsP.then((v) => {
        if (!v) return null
        const line = facts.outcome === 'merged' ? (v.merged.includes('{count}') && facts.count ? v.merged.replaceAll('{count}', String(facts.count)) : '') : v.new_pin
        if (!line || line.includes('{')) return null
        // B10: a hinted voice turn (lang_hint) takes a written-ahead line only in its settled script.
        if (langHint && lang !== 'en' && (lang === 'hinglish') === /[ऀ-ॿ]/.test(line)) return null
        return {
          msg: saathiMsg(line, lang, 'reply', pin_id),
          voice: startVoice(firstSentenceOf(line)),
          step: { step: 'reply', model: v.model, effort: 'low', ms: v.ms, ok: true, detail: { chars: line.length, written_ahead: true } },
        }
      })
      const quick = await Promise.race([fromVariants, new Promise<'late'>((r) => setTimeout(() => r('late'), VARIANTS_WAIT_MS))])
      if (quick && quick !== 'late') return quick
      const fresh = makeReply(facts, lang, pin_id)
      if (quick === null) return fresh
      // Still writing: whichever line arrives first is spoken (the other one's cost is counted, its voice unused).
      return Promise.any([fromVariants.then((r) => r ?? Promise.reject(new Error('no variant'))), fresh])
    }

    /** The reply line, its trace step (pushed by the caller when it uses the reply) and its voice, started as soon as
     *  the reply's first sentence is written. Only that first sentence is spoken: one clip per turn. */
    async function makeReply(facts: ReplyFacts, lang: Lang, pin_id?: string): Promise<ReplyOut> {
      const t = performance.now()
      const id = newId('m')
      const msgOf = (line: string): ChatMessage => ({ ...saathiMsg(line, lang, 'reply', pin_id), id })
      const template = () =>
        templateReply(lang, { outcome: facts.outcome, place: facts.place_name, count: facts.count, reason: facts.reason, second: facts.second_issue?.words })
      const voice: { p: Promise<VoiceOut> | null } = { p: null }
      // B8: the same person adding to their own pin gets the plain line (no AI): "N people" would not be true.
      if (sameReporter(facts) && !ledger.blocked('anthropic', 0)) {
        const line = template()
        return { msg: msgOf(line), voice: startVoice(firstSentenceOf(line)), step: { step: 'reply', ms: 0, ok: true, detail: { template: true, reason: 'same reporter' } } }
      }
      if (ledger.blocked('anthropic', 0.01)) {
        capped.add('anthropic')
        return { msg: msgOf(template()), voice: null, step: { step: 'reply', model: CLAUDE_MODEL, effort: 'low', ms: 0, ok: false, detail: { reason: 'cap', template: true } } }
      }
      try {
        const r = await claudeReply(facts, (sentence) => {
          if (!facts.second_issue) voice.p = startVoice(sentence)
        })
        ledger.add('anthropic', claudeCost(r.usage) * (r.both_billed ? 2 : 1))
        // The ask for the second problem is the reply's second sentence, so that reply is spoken whole.
        if (facts.second_issue) voice.p = startVoice(r.text)
        return {
          msg: msgOf(r.text),
          voice: voice.p,
          step: { step: 'reply', model: r.model, effort: 'low', ms: Math.round(performance.now() - t), ok: true, detail: { chars: r.text.length, hedged: !!r.hedged } },
        }
      } catch (e) {
        if (e instanceof ClaudeStepError && e.usage) ledger.add('anthropic', claudeCost(e.usage))
        const line = template()
        // A self-correcting reply may already have started its voice on a flawed first sentence: speak the template.
        const restart = errText(e).includes(SELF_CORRECTION_ERROR)
        return {
          msg: msgOf(line),
          voice: restart || !voice.p ? startVoice(line) : voice.p,
          step: { step: 'reply', model: CLAUDE_MODEL, effort: 'low', ms: Math.round(performance.now() - t), ok: false, detail: { error: errText(e).slice(0, 120), template: true } },
        }
      }
    }

    /** place → merge → store → pin → reply → voice, for a new report or a waiting one that now has its place. */
    async function place_and_store(o: { pendingDone: Pending | null; u: Understanding | null }) {
      const pd = o.pendingDone
      const uu = o.u
      const id = pd?.report_id ?? newReportId
      reportId = id
      const kind: Kind = pd?.kind ?? uu!.kind
      const lang: Lang = pd?.lang ?? uu!.lang
      const placeWords = uu?.place_words ?? []
      // B7: a waiting report keeps its signals; an answer with its place adds any it carries (a pin's location only).
      const signals: Signal[] = unionSignals(pd?.signals, pd ? (uu?.is_report ? uu.signals : []) : uu?.signals)
      const emergency = kind === 'emergency'
      const placeText = text || ''

      // ---- 4. place: our list → the shared pin → the cached geocoder → ask for a pin ----
      let placed: Placed | null = null
      {
        const t = performance.now()
        let detail: TraceStep['detail'] = {}
        // Our list (with the story's place hint, B8), then the shared pin, then the geocoder.
        placed = listPlace(placeWords, placeText, id, pd ? matchList(pd.place_words, pd.text) : null)
        if (!placed && hasPin) placed = fromPin(input.lat!, input.lon!)
        if (!placed && !hasPin && !capMode() && uu?.geocode_query) {
          try {
            const g = await geocode(uu.geocode_query)
            if (g.hit) placed = { source: 'geocoder', lat: g.hit.lat, lon: g.hit.lon, place_name: g.hit.name, area: g.hit.area, how: g.cached ? 'cache' : 'live' }
            else detail = { geocoder: g.cached ? 'cached miss' : 'miss' }
          } catch (e) {
            detail = { geocoder_error: errText(e).slice(0, 80) }
          }
        }
        step({
          step: 'place',
          ms: Math.round(performance.now() - t),
          ok: !!placed,
          detail: placed
            ? { place: placed.place_name, source: placed.source, how: placed.how ?? null, ...(hint ? { hint: hint.id, hint_used: placed.how === 'hint' } : {}) }
            : { asked_for_pin: true, ...detail },
        })
      }

      // B8: this turn's photo, else a photo that waited for this report (within 10 minutes), else the waiting report's.
      const userNow = await userP.catch(() => new Map<string, unknown>())
      const waitingPhoto = freshPhoto(userNow.get(`pending_photo:${user}`))
      const photoIn: PendingPhoto | null = input.photo ? { data_url: input.photo, at: input.photoAt ?? now, sample: !!input.photoSample } : waitingPhoto
      if (!input.photo && waitingPhoto) background.push(deleteKeys(room, [`pending_photo:${user}`]).catch(() => {}))
      const hasPhoto = !!photoIn || !!pd?.has_photo
      const photoAt = photoIn?.at ?? pd?.photo_at
      const photoSample = photoIn ? photoIn.sample : !!pd?.photo_sample
      const photoRows = photoIn ? [{ room, key: `photo:${id}`, value: { data_url: photoIn.data_url, at: photoIn.at } }] : []

      if (!placed) {
        // ---- ask for a pin; the report waits as pending:<user> ----
        // An emergency first says to call 112 now (fixed text, tap-to-call), at once (before the Hindi summary is in),
        // then asks where it is; its one voice clip speaks the 112 line first, then the ask.
        let urgent: ChatMessage | null = null
        if (emergency) {
          urgent = { ...saathiMsg(emergencyReply(lang, false), lang, 'reply'), actions: call112Action(lang) }
          step({ step: 'reply', ms: 0, ok: true, detail: { source: 'fixed', emergency: true } })
          emit({ type: 'reply', message: urgent })
          threadAdd.push(urgent)
        }
        const waiting: Pending = {
          report_id: id,
          at: pd?.at ?? now,
          text: pd?.text ?? text,
          lang,
          kind,
          place_words: [...(pd?.place_words ?? []), ...placeWords],
          urgency: pd?.urgency ?? uu!.urgency,
          summary_en: pd?.summary_en ?? uu!.summary_en,
          summary_hi: pd?.summary_hi ?? ((hindiSummary ? await hindiSummary : '') || uu!.summary_hi),
          has_photo: hasPhoto,
          ...(photoAt ? { photo_at: photoAt } : {}),
          ...(photoSample ? { photo_sample: true } : {}),
          channel: input.channel,
          trace: [...(pd?.trace ?? []), ...trace],
          ...(signals.length ? { signals } : {}),
        }
        const msg = saathiMsg(askPinText(lang), lang, 'ask_pin')
        emit({ type: 'ask_pin', message: msg })
        threadAdd.push(msg)
        if (urgent) await sayVoice(urgent, startVoice(`${urgent.text} ${msg.text}`))
        else await speak(msg)
        if (capMode()) threadAdd.push(emitCap(false, lang))
        reportId = undefined
        return await finish([{ room, key: `pending:${user}`, value: waiting }, ...photoRows])
      }

      // ---- 5. merge (code): decide which pin the report joins; the store writes it ----
      const pinRows = (await pinsOrEmpty()) ?? []
      const pins = pinRows.map((r) => r.value as Pin)
      const at = pd?.at ?? now
      const m = (() => {
        const t = performance.now()
        const found = findMerge(pins, { kind, lat: placed.lat, lon: placed.lon, at, place_id: placed.place_id })
        step({
          step: 'merge',
          ms: Math.round(performance.now() - t),
          ok: true,
          detail: found ? { merged_into: found.pin.id, distance_m: found.distance_m, count: found.pin.count + 1 } : { new_pin: newPinId, candidates: pins.length },
        })
        return found
      })()
      const myKey = reporterKey(user, id)
      const makeNewPin = (): StoredPin => {
        const p: StoredPin = {
          id: newPinId,
          room,
          kind,
          lat: placed.lat,
          lon: placed.lon,
          place_name: placed.place_name,
          summary: (pd?.summary_en ?? uu?.summary_en) || plainSummary(kind, placed.place_name),
          count: 1,
          first_at: at,
          last_at: at,
          status: 'open',
          simulated: false,
          report_ids: [id],
          has_close_photo: false,
        }
        const summaryHi = pd?.summary_hi ?? uu?.summary_hi ?? ''
        if (summaryHi) p.summary_hi = summaryHi
        if (placed.area) p.area = placed.area
        if (placed.place_id) p.place_id = placed.place_id
        if (signals.length) p.signals = signals
        // B8: the first reporter (2 distinct reporters verify a pin).
        return addReporter(p, myKey, at, id)
      }

      const report: Report = {
        id,
        room,
        pin_id: m ? m.pin.id : newPinId,
        channel: pd?.channel ?? input.channel,
        user,
        at,
        lang,
        text: pd ? `${pd.text}${text ? ` / ${text}` : ''}` : text,
        kind,
        place_words: [...(pd?.place_words ?? []), ...placeWords],
        place_source: placed.source,
        lat: placed.lat,
        lon: placed.lon,
        urgency: pd?.urgency ?? uu!.urgency,
        has_photo: hasPhoto,
        simulated: false,
        trace: [],
        timings: {},
      }
      if (photoAt) report.photo_at = photoAt
      if (photoSample) report.photo_sample = true
      if (hint) report.place_hint = hint.id
      if (input.langHint) report.lang_hint = input.langHint
      if (placed.place_id) report.place_id = placed.place_id
      if (signals.length) report.signals = signals
      finalReport = report

      // ---- 6. store: the pin by compare-and-set (simultaneous reports all count), the report beside it ----
      let pin: StoredPin
      let merged = !!m
      // B8: the pin as it was before this report joined (null for a new pin), for the proposal.
      let joinBefore: StoredPin | null = null
      {
        const t = performance.now()
        const reportRow = () => ({ room, key: `report:${id}`, value: { ...report, trace: [...(pd?.trace ?? []), ...trace], timings } })
        try {
          const pinWrite = (async (): Promise<StoredPin> => {
            if (m) {
              const listed = pinRows.find((r) => (r.value as Pin).id === m.pin.id)
              const joined = await casModify<StoredPin>(
                room,
                `pin:${m.pin.id}`,
                (cur) => {
                  if (cur.status !== 'open' && cur.status !== 'assigned') return null
                  joinBefore = cur
                  return addReporter(withPinSignals(joinPin(cur, { id, at, simulated: false }), signals), myKey, at, id)
                },
                listed,
              )
              if (joined) return joined
              joinBefore = null
              merged = false // the pin was closed meanwhile: this report starts a new one
            }
            const fresh = makeNewPin()
            await upsertMany([{ room, key: `pin:${fresh.id}`, value: fresh }])
            return fresh
          })()
          const [written] = await Promise.all([
            pinWrite,
            upsertMany([reportRow(), ...photoRows]),
            pd || pending ? deleteKeys(room, [`pending:${user}`]) : Promise.resolve(),
          ])
          pin = written
          if (report.pin_id !== pin.id) {
            report.pin_id = pin.id
            await upsertMany([reportRow()])
          }
          step({ step: 'store', ms: Math.round(performance.now() - t), ok: true, detail: { pin: pin.id, report: id, count: pin.count } })
        } catch (e) {
          step({ step: 'store', ms: Math.round(performance.now() - t), ok: false, detail: { error: errText(e).slice(0, 120) } })
          emit({ type: 'error', message: 'Could not save the report. Please try again.' })
          finalReport = null
          return await finish()
        }
      }
      if (!pin.summary_hi && hindiSummary) hindiFor = { pinId: pin.id, hi: hindiSummary }

      // ---- B7: route (code): the pin's kind and signals pick its agents. An emergency or a women's-safety pin is
      // posted in City Ops after the reply, in waitUntil, so it never delays the pin or the reply. ----
      // A bad agents config never breaks a citizen's turn: the route step fails alone.
      {
        const t = performance.now()
        try {
          const r = routePin(pin)
          step({ step: 'route', ms: Math.round(performance.now() - t), ok: true, detail: { agent: r.primary, with: r.secondary.join(', ') || null, signals: (pin.signals ?? []).join(', ') || null } })
          const hiP = hindiSummary ?? Promise.resolve('')
          waitUntil(routeArrival(room, pin, hiP).catch((e) => console.error(`[turn] ops route: ${errText(e)}`)))
        } catch (e) {
          step({ step: 'route', ms: Math.round(performance.now() - t), ok: false, detail: { error: errText(e).slice(0, 120) } })
        }
      }

      // The reply's facts come from the pin as written (its count is the stored one). The reply started from the
      // understand stream is used when its facts are the same; otherwise a fresh one starts now.
      const facts: ReplyFacts = {
        citizen_said: pd && text ? `${pd.text} / ${text}` : pd ? pd.text : text,
        lang,
        outcome: merged ? 'merged' : 'new_pin',
        ...(pd ? { after_location: true } : {}),
        kind,
        place_name: placed.place_name,
        count: peopleOf(pin as StoredPin),
        urgency: report.urgency,
        ...(uu ? secondIssue(uu) : {}),
      }
      let replyP: Promise<ReplyOut> | null = null
      if (!capMode() && !emergency) {
        const ea = early ? await early.catch(() => null) : null
        replyP = ea && sameFacts(ea.facts, facts) ? ea.reply : replyFor(facts, lang, pin.id)
        replyP.catch(() => {})
      }

      // ---- pin event (not for an emergency: officials-only, so the citizen's own map never draws it) ----
      timings.to_pin_ms = since()
      if (!emergency) emit({ type: 'pin', pin: toPublic(pin), merged, report_id: id, ms: timings.to_pin_ms })
      if (!emergency) background.push(emitParams({ ...report, trace: [...(pd?.trace ?? []), ...trace] }, pin))

      // ---- B8: after the pin (never delaying it or the reply): the proposal this join earned, and the
      // citizen photo check with what follows it. Emergencies skip both: they are never delayed or gated. ----
      if (!emergency) {
        const pinNow = pin
        const before = joinBefore as StoredPin | null
        const photoData = photoIn ? Promise.resolve(photoIn.data_url) : pd?.has_photo ? photoOf(id) : Promise.resolve(null)
        const post = Promise.all([
          afterChange(before, pinNow, 'join'),
          photoData.then((dataUrl) =>
            dataUrl
              ? checkAndApply(report, pinNow, dataUrl, { at: photoAt ?? now, sample: photoSample }, (c) => {
                  report.photo_check = c
                })
              : undefined,
          ),
        ]).catch((e) => console.error(`[turn] after the pin: ${errText(e)}`))
        background.push(post)
      }

      // ---- B7: an emergency's reply is the fixed "call 112 now" text with tap-to-call, never AI, at once ----
      if (emergency) {
        const msg: ChatMessage = { ...saathiMsg(emergencyReply(lang, true), lang, 'reply', pin.id), actions: call112Action(lang) }
        step({ step: 'reply', ms: 0, ok: true, detail: { source: 'fixed', emergency: true } })
        emit({ type: 'reply', message: msg })
        threadAdd.push(msg)
        await speak(msg)
        return await finish()
      }

      // ---- 7. reply → 8. voice (already started from the reply's first sentence) ----
      if (replyP) {
        const r = await replyP
        step(r.step)
        emit({ type: 'reply', message: r.msg })
        threadAdd.push(r.msg)
        await sayVoice(r.msg, r.voice)
      }
      if (capMode()) threadAdd.push(emitCap(true, lang, pin.id))
      return await finish()
    }

    /** B8: our list, with the story's place hint: the hint wins unless the text names a listed place more than 500 m
     *  from it (then the text wins). */
    function listPlace(words: string[], full: string, id: string, alt?: { place: (typeof PLACES)[number]; how: string } | null): Placed | null {
      const lm = matchList(words, full) ?? alt ?? null
      if (hint && (!lm || haversineM(lm.place.lat, lm.place.lon, hint.lat, hint.lon) <= HINT_KEEP_M)) return fromList(hint, id, 'hint')
      return lm ? fromList(lm.place, id, lm.how) : null
    }

    /** B8: a photo sent with no words. It joins the user's latest report in the room within 10 minutes (stored as that
     *  report's photo, then checked); with none, it waits as `pending_photo:<user>` for the next report. */
    async function photoOnly() {
      const t = performance.now()
      const photo: PendingPhoto = { data_url: input.photo!, at: input.photoAt ?? now, sample: !!input.photoSample }
      threadAdd.push({ id: newId('m'), at: now, from: 'citizen', text: photo.sample ? 'Sent the sample photo' : 'Sent a photo' })
      let rep: Report | undefined
      let pinRow: StoredPin | undefined
      try {
        const ref = (await getState(room, `latest:${user}`)) as LatestRef | undefined
        if (ref && Date.now() - Date.parse(ref.at) <= PHOTO_JOIN_MS) {
          const got = await getMany(room, [`report:${ref.report_id}`, `pin:${ref.pin_id}`])
          rep = got.get(`report:${ref.report_id}`) as Report | undefined
          pinRow = got.get(`pin:${ref.pin_id}`) as StoredPin | undefined
        }
      } catch (e) {
        console.error(`[turn] latest report: ${errText(e)}`)
      }
      const lang: Lang = rep?.lang ?? 'en'
      if (!rep || !pinRow) {
        step({ step: 'store', ms: Math.round(performance.now() - t), ok: true, detail: { pending_photo: true, sample: photo.sample } })
        const msg = saathiMsg(photoWaitLine(lang), lang, 'reply')
        emit({ type: 'reply', message: msg })
        threadAdd.push(msg)
        await speak(msg)
        return await finish([{ room, key: `pending_photo:${user}`, value: photo }])
      }
      const r0 = rep
      const p0 = pinRow
      reportId = r0.id
      try {
        await Promise.all([
          upsertMany([{ room, key: `photo:${r0.id}`, value: { data_url: photo.data_url, at: photo.at } }]),
          casModify<Report>(room, `report:${r0.id}`, (cur) => ({ ...cur, has_photo: true, photo_at: photo.at, ...(photo.sample ? { photo_sample: true } : {}) })),
        ])
        step({ step: 'store', ms: Math.round(performance.now() - t), ok: true, detail: { photo_joined: r0.id, pin: p0.id, sample: photo.sample } })
      } catch (e) {
        step({ step: 'store', ms: Math.round(performance.now() - t), ok: false, detail: { error: errText(e).slice(0, 120) } })
        emit({ type: 'error', message: 'Could not save the photo. Please try again.' })
        return await finish()
      }
      const msg = saathiMsg(photoJoinedLine(lang, p0.place_name), lang, 'reply', p0.id)
      emit({ type: 'reply', message: msg })
      threadAdd.push(msg)
      const voice = speak(msg)
      // An emergency's photo goes to officials only, unchecked: emergencies are never gated.
      if (r0.kind !== 'emergency' && p0.status !== 'closed') {
        await checkAndApply(r0, p0, photo.data_url, { at: photo.at, sample: photo.sample }, async (c) => {
          await casModify<Report>(room, `report:${r0.id}`, (cur) => ({ ...cur, photo_check: c })).catch((e) => console.error(`[turn] photo check write: ${errText(e)}`))
        })
      }
      await voice
      return await finish()
    }

    /** B8: the citizen photo check and what follows it: the pin's verified state and public photo count (by
     *  compare-and-set), the `photo` event and the Sanitation proposal. Never throws. */
    async function checkAndApply(rep: Report, pin: StoredPin, dataUrl: string, photo: { at: string; sample: boolean }, onCheck: (c: PhotoCheck) => unknown) {
      try {
        const r = await checkCitizenPhoto({ kind: rep.kind, place_name: pin.place_name, summary: pin.summary }, dataUrl, ledger)
        step(r.step)
        await onCheck(r.check)
        const pub = photoIsPublic(r.check)
        const matched = r.check.matches === 'yes'
        let before: StoredPin = pin
        let after: StoredPin = pin
        try {
          const w = await casModify<StoredPin>(room, `pin:${pin.id}`, (cur) => {
            before = cur
            if (!pub && !matched) return null
            let next: StoredPin = pub ? { ...cur, public_photos: (cur.public_photos ?? 0) + 1 } : { ...cur }
            if (matched) next = markVerified(next, 'photo', r.check.at)
            return next
          })
          after = w ?? before
        } catch (e) {
          console.error(`[turn] photo verify: ${errText(e)}`)
        }
        emit({ type: 'photo', report_id: rep.id, pin: toPublic(after), at: photo.at, check: r.check, public: pub, sample: photo.sample })
        await emitParams({ ...rep, photo_check: r.check }, after)
        await afterChange(before, after, 'photo')
      } catch (e) {
        console.error(`[turn] photo check: ${errText(e)}`)
      }
    }

    /** The Sanitation proposal when a garbage pin just became verified (B9: no points). Never throws. */
    async function afterChange(before: StoredPin | null, after: StoredPin, _cause: 'join' | 'photo') {
      try {
        if (after.verified && !before?.verified) await Promise.all([proposeForVerified(room, after), ownerHello(room, after)])
      } catch (e) {
        console.error(`[turn] proposal: ${errText(e)}`)
      }
    }

    /** The photo stored for a report (a waiting report's, sent with its first turn). */
    async function photoOf(reportId: string): Promise<string | null> {
      const v = (await getState(room, `photo:${reportId}`).catch(() => undefined)) as { data_url?: string } | undefined
      return typeof v?.data_url === 'string' ? v.data_url : null
    }

    async function pinsOrEmpty() {
      try {
        pinsP ??= listPrefix(room, 'pin:')
        return await pinsP
      } catch (e) {
        console.error(`[turn] pins read: ${errText(e)}`)
        return []
      }
    }

    function fromPin(lat: number, lon: number): Placed {
      let near: { name: string; area: string; d: number } | null = null
      for (const p of PLACES) {
        const d = haversineM(lat, lon, p.lat, p.lon)
        if (d <= NEAR_PLACE_M && (!near || d < near.d)) near = { name: p.name_en, area: p.area, d }
      }
      return {
        source: 'pin',
        lat: Math.round(lat * 1e6) / 1e6,
        lon: Math.round(lon * 1e6) / 1e6,
        place_name: near ? `Near ${near.name}` : 'Shared location',
        area: near?.area,
        how: 'pin',
      }
    }
  } catch (e) {
    console.error(`[turn] crashed: ${errText(e)}`)
    emit({ type: 'error', message: errText(e) })
    try {
      await finish()
    } catch {
      emit({ type: 'done', report_id: reportId, trace, timings: { ...timings, total_ms: since() } })
    }
  }
}

/** The guide's line for a place it has no story for: names the places that have one (from places.json). */
function guideCoversLine(lang: Lang): string {
  const withStory = PLACES.filter((p) => p.story_en || p.story_hi)
  const names = (pick: (p: (typeof PLACES)[number]) => string, and: string) =>
    withStory.length <= 1 ? withStory.map(pick).join('') : `${withStory.slice(0, -1).map(pick).join(', ')} ${and} ${pick(withStory[withStory.length - 1])}`
  if (lang === 'hi') return `अभी साथी की गाइड ${names((p) => p.name_hi, 'और')} की कहानी सुनाती है। इनमें से किसी के बारे में पूछिए।`
  if (lang === 'hinglish') return `Abhi Saathi ki guide ${names((p) => p.name_en, 'aur')} ki kahani sunati hai. Inmein se kisi ke baare mein poochhiye.`
  return `For now the guide covers ${names((p) => p.name_en, 'and')}. Ask me about either of them.`
}

/** A request to hear about a place, by its words alone (the at-cap path, where no AI runs). */
const STORY_ASK = /\b(baare|bare|tell me about|story|kahani|itihaas|history)\b|बारे|कहानी|इतिहास/i

/** The at-cap (or fallback) understanding: kind from the keyword rules, no place words, a plain summary later. A story
 *  ask naming a listed place is a place_story (the story is content, so the guide works at the cap too). */
function rulesUnderstanding(text: string, sttLanguage: string | null): Understanding {
  const s = rulesSort(text)
  const lang = guessLang(text, sttLanguage)
  const listed = matchList([], text)
  const story = !!listed && STORY_ASK.test(text)
  // B7: signals from the keyword rules only; words of a medical emergency, a fire or an accident make it an emergency.
  const signals = signalsFromText(text)
  const emergency = !story && signals.some((x) => EMERGENCY_SIGNALS.includes(x))
  const kind: Kind = emergency ? 'emergency' : (s?.kind ?? 'other')
  return {
    is_report: !story && (!!s || !!listed || emergency),
    intent: story ? 'place_story' : s || listed || emergency ? 'report' : 'other',
    kind,
    second_issue_kind: 'none',
    second_issue_words: '',
    place_words: [],
    geocode_query: '',
    urgency: urgencyWith(kind, signals, 'normal'),
    signals,
    summary_en: '',
    summary_hi: '',
    publishable: true,
    unpublishable_reason: '',
    lang,
  }
}

/** B7: the understand step's signals joined with the keyword rules'; code's urgency rule applied (an emergency or a
 *  women's-safety signal is high). */
function withCodeSignals(u: Understanding, code: Signal[]): Understanding {
  const signals = unionSignals(u.signals ?? [], code)
  return { ...u, signals, urgency: urgencyWith(u.kind, signals, u.urgency) }
}

/** A voice clip being made: the bytes when it worked, and its trace step either way. */
interface VoiceOut {
  bytes?: Uint8Array
  step: TraceStep
}
/** A reply: the message, its trace step, and its voice (started from the first sentence), or null. */
interface ReplyOut {
  msg: ChatMessage
  step: TraceStep
  voice: Promise<VoiceOut> | null
}

/** A pin after a report joined it, with the union of its signals (B7). */
function withPinSignals(pin: Pin, signals: Signal[]): Pin {
  const all = unionSignals(pin.signals, signals)
  return all.length ? { ...pin, signals: all } : pin
}

/** B8: a merge where the pin still has one person (the same device again). */
const sameReporter = (f: ReplyFacts): boolean => f.outcome === 'merged' && (f.count ?? 0) < 2

function sameFacts(a: ReplyFacts, b: ReplyFacts): boolean {
  return (
    a.outcome === b.outcome &&
    a.kind === b.kind &&
    a.place_name === b.place_name &&
    a.count === b.count &&
    a.lang === b.lang &&
    a.urgency === b.urgency &&
    a.second_issue?.words === b.second_issue?.words
  )
}

/** The second, different problem understand found in the message, as reply facts (not filed: the reply asks for it). */
function secondIssue(e: Pick<Understanding, 'second_issue_kind' | 'second_issue_words'>): { second_issue?: { kind: Kind; words: string } } {
  if (!e.second_issue_kind || e.second_issue_kind === 'none') return {}
  return { second_issue: { kind: e.second_issue_kind, words: (e.second_issue_words || e.second_issue_kind).trim() } }
}

/** B8: a waiting photo, when it is still within its 10 minutes. */
function freshPhoto(v: unknown): PendingPhoto | null {
  const p = v as PendingPhoto | undefined
  if (!p || typeof p.data_url !== 'string' || !p.at) return null
  return Date.now() - Date.parse(p.at) <= PHOTO_JOIN_MS ? p : null
}
