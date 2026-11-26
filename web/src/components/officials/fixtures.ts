// Fixtures for the officials' routes (GET /api/official/queue, POST /api/official/action, POST /api/official/ask,
// GET /api/official/photo), in the contract's shapes. Loaded only when a route is missing or the page has ?mock=1.
// The queue has the merged food-court pin on top (4 reports in Hindi, English and Hinglish, one with a photo), a dark
// road by the venue, and simulated city pins. Actions change this tab's copy, so Assign and Close can be walked through.
import {
  DEFAULT_TEAM, type ActionRequest, type ActionResponse, type AskResponse, type Channel, type Kind, type Lang, type Pin,
  type PinStatus, type QueueResponse, type Report, type Team, type TraceStep, type Urgency,
} from '../../../shared/types'
import { placeById } from '../../lib/content'

type QPin = Pin & { reports: Report[] }

const MIN = 60_000
const ago = (m: number) => new Date(Date.now() - m * MIN).toISOString()

interface RSpec { m: number; lang: Lang; text: string; channel?: Channel; photo?: boolean; user: string }
interface PSpec {
  id: string; kind: Kind; place_id: string; summary: string; summary_hi?: string; urgency: Urgency; simulated: boolean
  status?: PinStatus; assigned?: { team: Team; m: number }; closed?: { m: number; note?: string }; reports: RSpec[]
}

const SPECS: PSpec[] = [
  {
    id: 'p_fxfood01', kind: 'garbage', place_id: 'bcc-food-court', urgency: 'high', simulated: false,
    summary: 'Bins overflowing next to the food court', summary_hi: 'फ़ूड कोर्ट के पास डस्टबिन भर गए हैं',
    reports: [
      { m: 26, lang: 'hinglish', user: 'u-fx3k9q2m1a', text: 'Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain' },
      { m: 18, lang: 'hi', user: 'u-fx7p0w4n2b', text: 'फ़ूड कोर्ट के बगल वाले डस्टबिन पूरे भर गए हैं, कचरा नीचे गिर रहा है।' },
      { m: 9, lang: 'en', user: 'wa-3f9a0c11d2', channel: 'whatsapp', text: 'The bins by the BCC food court are overflowing, plates and cups all over the floor.' },
      { m: 3, lang: 'hinglish', user: 'u-fx1z8r5t3c', photo: true, text: 'food court ke bins full ho gaye, kachra bahar gir raha hai, photo bheji hai' },
    ],
  },
  {
    id: 'p_fxdark01', kind: 'safety', place_id: 'bcc-parking-road', urgency: 'high', simulated: false,
    summary: 'The road to the parking is dark', summary_hi: 'पार्किंग की सड़क पर अँधेरा है',
    reports: [
      { m: 47, lang: 'en', user: 'u-fx5c2v8b4d', text: 'The road from BCC to the parking has no lights at all, it feels unsafe to walk.' },
      { m: 21, lang: 'hi', user: 'wa-8b21e7f405', channel: 'whatsapp', text: 'पार्किंग वाली सड़क पर एक भी लाइट नहीं जल रही, बहुत अँधेरा है।' },
    ],
  },
  {
    id: 'p_fxgate01', kind: 'crowd', place_id: 'bcc-gate-2', urgency: 'normal', simulated: false,
    summary: 'Long queue at Gate 2', reports: [
      { m: 12, lang: 'hinglish', user: 'u-fx9m3k1q5e', text: 'gate 2 pe bahut lambi line hai, andar jaane me 20 minute lag rahe hain' },
    ],
  },
  {
    id: 'p_fxpala01', kind: 'road', place_id: 'palasia-square', urgency: 'normal', simulated: true,
    summary: 'Pothole at the Palasia signal', status: 'assigned', assigned: { team: 'Roads', m: 300 }, reports: [
      { m: 2600, lang: 'hi', user: 'u-sim0000001', channel: 'seed', text: 'पलासिया चौराहे के सिग्नल पर बड़ा गड्ढा है, बाइक फिसल रही हैं।' },
      { m: 1500, lang: 'en', user: 'u-sim0000002', channel: 'seed', text: 'Big pothole right at the Palasia signal, two bikes slipped this morning.' },
      { m: 700, lang: 'hinglish', user: 'u-sim0000003', channel: 'seed', text: 'palasia signal pe gaddha abhi bhi hai' },
    ],
  },
  {
    id: 'p_fxbhaw01', kind: 'water', place_id: 'bhawarkua-square', urgency: 'normal', simulated: true,
    summary: 'Pipe leaking at Bhawarkua Square', reports: [
      { m: 190, lang: 'hinglish', user: 'u-sim0000004', channel: 'seed', text: 'bhawarkua square pe pipeline leak ho rahi hai, road pe paani bhar gaya' },
      { m: 95, lang: 'en', user: 'u-sim0000005', channel: 'seed', text: 'Water has been gushing from a broken pipe at Bhawarkua since morning.' },
    ],
  },
  {
    id: 'p_fx56du01', kind: 'crowd', place_id: '56-dukan', urgency: 'low', simulated: true,
    summary: 'Crowded lanes at 56 Dukan', reports: [
      { m: 40, lang: 'en', user: 'u-sim0000006', channel: 'seed', text: '56 Dukan is packed tonight, hard to walk through.' },
    ],
  },
  {
    id: 'p_fxrajw01', kind: 'garbage', place_id: 'rajwada', urgency: 'normal', simulated: true,
    summary: 'Garbage pile behind Rajwada', status: 'closed', closed: { m: 130, note: 'Cleared by the ward team.' },
    assigned: { team: 'Sanitation', m: 260 }, reports: [
      { m: 400, lang: 'hi', user: 'u-sim0000007', channel: 'seed', text: 'राजवाड़ा के पीछे कचरे का ढेर लगा है।' },
      { m: 320, lang: 'hinglish', user: 'u-sim0000008', channel: 'seed', text: 'rajwada ke peeche kachra pada hai, badboo aa rahi hai' },
      { m: 280, lang: 'en', user: 'u-sim0000009', channel: 'seed', text: 'Garbage heap behind Rajwada palace, near the parking.' },
    ],
  },
]

function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0) / 4294967295
}

function build(room: string): QPin[] {
  return SPECS.map((s) => {
    const place = placeById(s.place_id)
    const lat0 = place?.lat ?? 22.7628, lon0 = place?.lon ?? 75.8822
    const j = (place?.radius_m ?? 60) / 3
    const a = hash(s.id) * Math.PI * 2, d = hash(`${s.id}~`) * j
    const lat = lat0 + (d * Math.sin(a)) / 111_320, lon = lon0 + (d * Math.cos(a)) / 104_000
    const reports: Report[] = s.reports.map((r, i) => ({
      id: `r_${s.id.slice(2, 8)}${i + 1}`, room, pin_id: s.id, channel: r.channel ?? (s.simulated ? 'seed' : 'chat'), user: r.user,
      at: ago(r.m), lang: r.lang, text: r.text, kind: s.kind, place_words: [place?.name_en ?? s.place_id], place_source: 'list',
      place_id: s.place_id, lat, lon, urgency: s.urgency, has_photo: Boolean(r.photo), simulated: s.simulated, trace: [], timings: {},
    }))
    return {
      id: s.id, room, kind: s.kind, lat, lon, place_name: place?.name_en ?? s.place_id, area: place?.area,
      summary: s.summary, summary_hi: s.summary_hi, count: reports.length, first_at: reports[0].at, last_at: reports[reports.length - 1].at,
      status: s.status ?? 'open', simulated: s.simulated, place_id: s.place_id, report_ids: reports.map((r) => r.id),
      assigned_to: s.assigned?.team, assigned_at: s.assigned ? ago(s.assigned.m) : undefined,
      closed_at: s.closed ? ago(s.closed.m) : undefined, close_note: s.closed?.note, has_close_photo: Boolean(s.closed),
      reports, urgency: s.urgency,
    } as QPin
  })
}

// ---- This tab's copy of each room, so actions stick ----
const rooms = new Map<string, QPin[]>()
const closePhotos = new Map<string, string>()
const KEY = 'saathi.fixture.officials'

function load(room: string): QPin[] {
  let pins = rooms.get(room)
  if (pins) return pins
  pins = build(room)
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Record<string, Record<string, Partial<Pin>>>
    for (const p of pins) Object.assign(p, saved[room]?.[p.id] ?? {})
  } catch { /* nothing saved */ }
  rooms.set(room, pins)
  return pins
}
function save(room: string) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Record<string, Record<string, Partial<Pin>>>
    saved[room] = {}
    for (const p of load(room)) {
      saved[room][p.id] = { status: p.status, assigned_to: p.assigned_to, assigned_at: p.assigned_at, closed_at: p.closed_at, close_note: p.close_note, has_close_photo: p.has_close_photo }
    }
    sessionStorage.setItem(KEY, JSON.stringify(saved))
  } catch { /* private mode */ }
}

const URG = { high: 3, normal: 2, low: 1 } as const
const urgencyOf = (p: QPin) => Math.max(...p.reports.map((r) => URG[r.urgency]))

/** The contract's order: open and assigned first, then closed in the last 24 h; urgency, then count, then last_at. */
function ordered(pins: QPin[]): QPin[] {
  const day = Date.now() - 24 * 3600_000
  const active = pins.filter((p) => p.status !== 'closed')
  const closed = pins.filter((p) => p.status === 'closed' && Date.parse(p.closed_at ?? '') >= day)
  const by = (a: QPin, b: QPin) => urgencyOf(b) - urgencyOf(a) || b.count - a.count || Date.parse(b.last_at) - Date.parse(a.last_at)
  return [...active.sort(by), ...closed.sort((a, b) => Date.parse(b.closed_at ?? '') - Date.parse(a.closed_at ?? ''))]
}

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T

export function fixtureQueue(room: string): QueueResponse {
  return { room, pins: clone(ordered(load(room))) }
}

export async function fixtureAction(req: ActionRequest): Promise<ActionResponse> {
  if (req.room === 'city') throw new Error('The city room is read-only. Use the demo room to act.')
  await new Promise((r) => setTimeout(r, 450))
  const pin = load(req.room).find((p) => p.id === req.pin_id)
  if (!pin) throw new Error('That pin is not in this room any more.')
  if (req.action === 'assign') {
    if (pin.status === 'closed') throw new Error('This pin is closed already.')
    pin.status = 'assigned'
    pin.assigned_to = req.team ?? DEFAULT_TEAM[pin.kind]
    pin.assigned_at = new Date().toISOString()
  } else {
    if (!req.photo) throw new Error('A close needs a photo.')
    pin.status = 'closed'
    pin.closed_at = new Date().toISOString()
    pin.close_note = req.note?.trim() || undefined
    pin.has_close_photo = true
    closePhotos.set(`${req.room}:${pin.id}`, req.photo)
  }
  save(req.room)
  const notified = new Set(pin.reports.filter((r) => r.channel !== 'seed' && r.channel !== 'bench').map((r) => r.user)).size
  const { reports: _r, ...plain } = clone(pin)
  return { pin: plain, notified }
}

// ---- Photos ----

const CITIZEN_PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd8df"/><stop offset="1" stop-color="#ece4d6"/></linearGradient></defs>` +
  `<rect width="640" height="480" fill="url(#s)"/><rect y="270" width="640" height="210" fill="#b9ae9b"/>` +
  `<path d="M180 190h120l-12 150h-96z" fill="#3d6b4f"/><path d="M330 200h120l-12 140h-96z" fill="#2f5d86"/>` +
  `<ellipse cx="240" cy="190" rx="78" ry="22" fill="#8a7a60"/><ellipse cx="390" cy="198" rx="74" ry="20" fill="#8a7a60"/>` +
  `<circle cx="150" cy="352" r="16" fill="#efe9dc"/><rect x="460" y="344" width="44" height="18" rx="4" fill="#f4efe4" transform="rotate(-12 482 353)"/>` +
  `<circle cx="300" cy="372" r="12" fill="#e7dfcf"/><rect x="90" y="380" width="40" height="14" rx="4" fill="#d8cfbd"/>` +
  `<rect x="18" y="424" width="220" height="38" rx="6" fill="rgba(29,36,51,.8)"/><text x="32" y="449" font-family="Noto Sans, sans-serif" font-size="18" fill="#fff">Sample citizen photo</text></svg>`,
)}`

export function fixturePhoto(room: string, id: string): string | undefined {
  if (id.startsWith('close:')) return closePhotos.get(`${room}:${id.slice(6)}`) ?? SAMPLE_CLOSE
  return CITIZEN_PHOTO
}

const SAMPLE_CLOSE = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#ece4d6"/><rect y="270" width="640" height="210" fill="#d9d2c4"/>` +
  `<path d="M200 200h110l-10 140h-90z" fill="#2f855a"/><path d="M340 200h110l-10 140h-90z" fill="#2b6cb0"/>` +
  `<circle cx="540" cy="90" r="42" fill="#2f855a"/><path d="M520 90l14 15 26-30" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<rect x="18" y="424" width="250" height="38" rx="6" fill="rgba(29,36,51,.8)"/><text x="32" y="449" font-family="Noto Sans, sans-serif" font-size="18" fill="#fff">Sample photo: area cleared</text></svg>`,
)}`

// ---- Ask: three suggested questions answered from this room's fixture pins, with the tool calls that a real answer makes ----

const VENUE = { lat: 22.76279, lon: 75.88217 }
const dist = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const R = 6371000, toR = Math.PI / 180
  const dLat = (b.lat - a.lat) * toR, dLon = (b.lon - a.lon) * toR
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export async function fixtureAsk(room: string, question: string): Promise<AskResponse> {
  await new Promise((r) => setTimeout(r, 1300))
  const qn = question.toLowerCase()
  const pins = ordered(load(room))
  const trace = (ms: number, calls: number): TraceStep[] => [
    { step: 'ask', model: 'claude-sonnet-5-5', effort: 'high', ms, ok: true, detail: { tool_calls: calls, numbers_checked: true } },
  ]

  if (/food court|फ़ूड कोर्ट|फूड कोर्ट/.test(qn) && /(garbage|कचरा|kachra|10 ?pm|22)/.test(qn)) {
    return {
      answer: 'At the last event, Indore Startup Night on 22 Oct, 23 garbage reports came from the BCC Food Court after 22:00. That is 23 of the 28 garbage reports from the food court that evening.',
      trace: trace(4120, 2),
      tool_calls: [
        { name: 'count_reports', input: { kind: 'garbage', place_id: 'bcc-food-court', after_hour_ist: 22, event_id: 'e_past' }, result_summary: '23 reports' },
        { name: 'count_reports', input: { kind: 'garbage', place_id: 'bcc-food-court', event_id: 'e_past' }, result_summary: '28 reports' },
      ],
    }
  }

  const near = pins.filter((p) => p.status !== 'closed' && dist(p, VENUE) <= 500)
  const listSummary = near.length
    ? `${near.length} pins: ${near.map((p) => `${p.kind} at ${p.place_name} (${p.count} ${p.count === 1 ? 'report' : 'reports'}, ${p.status})`).join('; ')}`
    : 'no open pins'

  if (/[ऀ-ॿ]/.test(question)) {
    const road = pins.filter((p) => p.place_id === 'bcc-parking-road' && p.status !== 'closed')
    const n = road.reduce((s, p) => s + p.count, 0)
    return {
      answer: road.length
        ? `पार्किंग रोड पर अभी ${road.length} खुला पिन है, उसमें ${n} शिकायतें हैं: सड़क पर अँधेरा है। ${road[0].status === 'assigned' ? `${road[0].assigned_to} को सौंपा गया है।` : 'अभी किसी टीम को नहीं सौंपा गया है।'}`
        : 'पार्किंग रोड पर अभी कोई खुली शिकायत नहीं है।',
      trace: trace(3650, 1),
      tool_calls: [
        { name: 'list_pins', input: { near_place_id: 'bcc-parking-road', radius_m: 150, status: 'open' }, result_summary: road.length ? `${road.length} pin: safety at BCC Parking Road (${n} reports, ${road[0].status})` : 'no open pins' },
      ],
    }
  }

  const urgent = near.filter((p) => p.reports.some((r) => r.urgency === 'high'))
  const lines = urgent.map((p) => `${p.summary} at ${p.place_name}: ${p.count} reports, ${p.status === 'assigned' ? `assigned to ${p.assigned_to}` : 'nobody assigned yet'}`)
  const others = near.filter((p) => !urgent.includes(p))
  return {
    answer: urgent.length
      ? `${urgent.length} urgent pins near the venue:\n${lines.map((l) => `- ${l}`).join('\n')}${others.length ? `\nAlso open: ${others.map((p) => `${p.summary.toLowerCase()} (${p.count})`).join(', ')}.` : ''}`
      : near.length ? `Nothing urgent near the venue. Open: ${near.map((p) => `${p.summary} (${p.count})`).join(', ')}.` : 'Nothing is open near the venue.',
    trace: trace(4480, 1 + urgent.length),
    tool_calls: [
      { name: 'list_pins', input: { near_place_id: 'bcc', radius_m: 500, status: 'open' }, result_summary: listSummary },
      ...urgent.map((p) => ({ name: 'get_pin', input: { id: p.id }, result_summary: `${p.kind}, ${p.count} reports, urgency high, ${p.status}` })),
    ],
  }
}
