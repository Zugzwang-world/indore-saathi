// The cast sheet (B14 CAST-T; ENGINE mounts it at ?cast): every piece at the three shot sizes on a dusk ground, and every
// person in every pose a beat asks for. Each page is drawn in the 1600 x 900 safe area (scaled to the stage's SAFE_W
// while the engine still has round 1's 1200). Dev page only; nothing here ships.
import { createContext, useContext, type ReactNode } from 'react'
import type { AgentId } from '../../../../../shared/types'
import { summit, type BucketId } from '../data'
import { SAFE_W } from '../engine/kit'
import { TIME as ART_TIME } from '../art'
import { Citizen, Electrician, Patrol, POSE, SanitationCrew, TrafficPolice, Vendor, Volunteer, walk, type CitizenWho } from './people'
import { AGENT_COLOR, Agent, Bucket, CHIEF_COLOR, CalendarPage, Chief, Lantern, NightTile, Pin, Pool, RowStrip, StopIcon, TenEvenings, Token, type NightKind } from './system'
import { ChiefLight, SlipHalf, ThoughtDots, agentAct, agentCatch, agentHold, chiefHeadAt, chiefLook, chiefPlace, chiefTear, chiefThrow, type ChiefAt } from './system/acting'
import { Glow } from '../kit'
import { clamp01 } from './things/base'
import { AUTO_SEAT, Auto, Banner, Bin, Car, CardWords, Cone, CrewCart, Phone, ReportCard, SHOT, Spark, Stall, StreetLamp, cardGeom, cardSpanAt } from './things'

const W: number = 1600, H = 900, G = 760
const STAGE_W: number = SAFE_W
const FONT = "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"
const AGENTS: AgentId[] = ['sanitation', 'women_safety', 'traffic', 'emergency', 'roads', 'water', 'streetlights', 'event_ops']
const BUCKETS: BucketId[] = ['recent', 'time', 'calendar', 'weather', 'now']

function Name({ x, y, text, size = 20, anchor = 'middle' }: { x: number; y: number; text: string; size?: number; anchor?: 'start' | 'middle' | 'end' }) {
  return <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={700} fontSize={size} fill="#CDBFD3">{text}</text>
}

/** A dusk page: sky from indigo to plum to ember, the ground at `ground`, the title top left. */
function Page({ title, ground = G, room, children }: { title: string; ground?: number | number[]; room?: boolean; children: ReactNode }) {
  const gs = Array.isArray(ground) ? ground : [ground]
  if (room) return <Room title={title} counter={gs[0]}>{children}</Room>
  return (
    <g>
      <defs>
        <linearGradient id="cs-sky" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#1A1236" />
          <stop offset={0.55} stopColor="#3A1F4A" />
          <stop offset={0.85} stopColor="#7A3A44" />
          <stop offset={1} stopColor="#C2683F" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-100} width={W + 400} height={H + 200} fill="url(#cs-sky)" />
      {gs.map((g, i) => <rect key={i} x={-200} y={g} width={W + 400} height={i === gs.length - 1 ? H + 100 - g : 22} fill="#221836" />)}
      <text x={32} y={48} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#FFF3E6">{title}</text>
      {children}
    </g>
  )
}

/** A night page: the machine's room, lit only by what is in it, with a wooden counter at `counter`. */
function Room({ title, counter, children }: { title: string; counter: number; children: ReactNode }) {
  return (
    <g>
      <defs>
        <radialGradient id="cs-room" cx="0.5" cy="0.62" r="0.75">
          <stop offset="0" stopColor="#2A1D4A" />
          <stop offset="0.6" stopColor="#150F2B" />
          <stop offset="1" stopColor="#08060F" />
        </radialGradient>
        <linearGradient id="cs-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A2C1C" />
          <stop offset="0.12" stopColor="#3A2216" />
          <stop offset="1" stopColor="#140B08" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-100} width={W + 400} height={H + 200} fill="url(#cs-room)" />
      <rect x={-200} y={counter} width={W + 400} height={H + 100 - counter} fill="url(#cs-wood)" />
      <path d={`M-200 ${counter} H${W + 200}`} stroke="#B07A48" strokeWidth={3} opacity={0.7} />
      <text x={32} y={48} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#FFF3E6">{title}</text>
      {children}
    </g>
  )
}

/** The sheet's own stand-in words while loop.figs.json has no summit yet (dev page only; the scenes read the files). */
const SAMPLE = {
  garbage: summit.reports[0]?.text ?? 'The bins at the BCC food court are overflowing.',
  traffic: summit.reports[1]?.text ?? 'Cars are stuck at BCC Gate 2. Nothing is moving.',
  dark: summit.reports[2]?.text ?? 'Street lights are off on the BCC parking road. It feels unsafe to walk.',
}
const TIME = { garbage: summit.reports[0]?.at ?? '19:10', traffic: summit.reports[1]?.at ?? '21:40', dark: summit.reports[2]?.at ?? '22:05' }

const WHO: CitizenWho[] = ['foodcourt', 'auto', 'road']
const NAMES: Record<string, string> = { foodcourt: 'food court', auto: 'auto', road: 'parking road' }

/** Page 1: the three citizens at close, middle and wide. */
function Citizens() {
  return (
    <Page title="The three citizens: close, middle, wide">
      {WHO.map((w, i) => (
        <g key={w}>
          <Citizen who={w} x={150 + i * 330} y={G} s={SHOT.close} pose={POSE.stand} />
          <Name x={150 + i * 330} y={G + 40} text={NAMES[w as string]} />
        </g>
      ))}
      {WHO.map((w, i) => <Citizen key={`m${w}`} who={w} x={1080 + i * 120} y={G} s={SHOT.middle} />)}
      {WHO.map((w, i) => <Citizen key={`w${w}`} who={w} x={1440 + i * 50} y={G} s={SHOT.wide} />)}
      <Name x={1200} y={G + 40} text="middle (220)" />
      <Name x={1490} y={G + 40} text="wide (90)" />
    </Page>
  )
}

/** Page 2: the crews, the vendor and the crowd at middle and wide. */
function Crews() {
  const g1 = 420
  return (
    <Page title="The crews, the vendor, the crowd" ground={[g1, G]}>
      <SanitationCrew x={110} y={g1} />
      <TrafficPolice x={330} y={g1} />
      <Electrician x={560} y={g1} />
      <Patrol x={760} y={g1} torch={1} pose={POSE.torch} />
      <Volunteer x={1080} y={g1} />
      <Vendor x={1260} y={g1} />
      {['sanitation', 'traffic', 'electrician', 'patrol, torch on', 'volunteer', 'vendor'].map((t, i) => <Name key={t} x={[110, 330, 560, 820, 1080, 1260][i]} y={g1 + 36} text={t} />)}
      {([0, 1, 2, 3, 4, 5] as const).map((w, i) => <Citizen key={w} who={w} x={90 + i * 110} y={G} pose={i % 2 ? POSE.smile : POSE.stand} flip={i % 3 === 2} />)}
      <Name x={365} y={G + 40} text="the crowd: six more citizens" />
      {[<SanitationCrew key="a" x={0} y={0} s={SHOT.wide} />, <TrafficPolice key="b" x={0} y={0} s={SHOT.wide} />, <Electrician key="c" x={0} y={0} s={SHOT.wide} />, <Patrol key="d" x={0} y={0} s={SHOT.wide} />, <Volunteer key="e" x={0} y={0} s={SHOT.wide} />, <Vendor key="f" x={0} y={0} s={SHOT.wide} />].map((n, i) => (
        <g key={i} transform={`translate(${860 + i * 58} ${G})`}>{n}</g>
      ))}
      {([0, 1, 2, 3, 4, 5] as const).map((w, i) => <Citizen key={`w${w}`} who={w} x={1240 + i * 46} y={G} s={SHOT.wide} />)}
      <Name x={1150} y={G + 40} text="crews and crowd at wide (90)" />
    </Page>
  )
}

/** Page 3: beat 1's poses. */
function Beat1() {
  const g1 = 430
  return (
    <Page title="Beat 1: three people report" ground={[g1, G]}>
      <Bin x={70} y={g1} full={1} />
      <Citizen who="foodcourt" x={210} y={g1} pose={POSE.stand} />
      <Citizen who="foodcourt" x={360} y={g1} pose={POSE.recoil} />
      <Citizen who="foodcourt" x={510} y={g1} pose={POSE.phoneUp} />
      <Name x={360} y={g1 + 36} text="food court: stands, steps back, reports" />
      <Auto x={880} y={g1} lights={1}>
        <Citizen who="auto" x={AUTO_SEAT.x + 60} y={AUTO_SEAT.y + 20} s={0.95} pose={POSE.leanOut} />
      </Auto>
      <Car x={1330} y={g1} lights={1} brake={1} s={0.85} />
      <Name x={1050} y={g1 + 36} text="Gate 2: leans out of the auto and reports" />
      <StreetLamp x={150} y={G} s={0.72} on={0} />
      {[0.4, 1.3, 2.2].map((ph, i) => <Citizen key={i} who="road" x={260 + i * 110} y={G} pose={{ ...POSE.wary, ...walk(ph, 1 - i * 0.3) }} />)}
      <Citizen who="road" x={640} y={G} pose={POSE.lookBack} />
      <Citizen who="road" x={790} y={G} pose={POSE.phoneInDark} />
      <Name x={480} y={G + 40} text="parking road: walks, slows, looks behind her, lifts her phone" />
      <StreetLamp x={1030} y={G} s={0.72} on={1} />
      <Citizen who="road" x={1150} y={G} pose={POSE.atEase} />
      <Patrol x={1290} y={G} pose={{ ...POSE.torch }} torch={0.6} flip />
      <Name x={1180} y={G + 40} text="beat 5: at ease, in the light" />
    </Page>
  )
}

/** Page 4: beats 5 and 6, the crews at work and the crowd arriving. */
function Beat56() {
  const g1 = 430
  return (
    <Page title="Beats 5 and 6: crews at work, the crowd arrives" ground={[g1, G]}>
      <Bin x={90} y={g1} full={0.2} />
      <SanitationCrew x={200} y={g1} pose={POSE.liftBin} broom={false} />
      <SanitationCrew x={370} y={g1} pose={POSE.sweep} />
      <CrewCart x={540} y={g1} load={0.8} />
      <Name x={300} y={g1 + 36} text="sanitation: lifts, sweeps" />
      <StreetLamp x={800} y={g1} on={1} s={0.8} />
      <Electrician x={780} y={g1} pose={POSE.reachUp} ladder={0} />
      <Electrician x={940} y={g1} pose={POSE.point} />
      <Name x={860} y={g1 + 36} text="electrician: relights, checks" />
      <Cone x={1080} y={g1} />
      <TrafficPolice x={1180} y={g1} pose={POSE.stopHand} />
      <TrafficPolice x={1340} y={g1} pose={POSE.wave} />
      <Cone x={1450} y={g1} />
      <Name x={1260} y={g1 + 36} text="traffic: holds, waves through" />
      <Volunteer x={120} y={G} pose={POSE.guide} />
      <Volunteer x={260} y={G} pose={POSE.ready} />
      <Name x={190} y={G + 40} text="volunteers: guide, ready" />
      {([0, 1, 2, 3, 4, 5] as const).map((w, i) => <Citizen key={w} who={w} x={420 + i * 105} y={G} pose={{ ...POSE.smile, ...walk(i * 1.1) }} />)}
      <Name x={680} y={G + 40} text="the crowd arrives, phones in pockets" />
      <Stall x={1180} y={G} s={0.82} bulb={1}>
        <Vendor x={0} y={-20} s={0.9} pose={POSE.chat} />
      </Stall>
      <Citizen who={3} x={1400} y={G} pose={POSE.chat} flip />
      <Name x={1290} y={G + 40} text="vendor at the stall" />
    </Page>
  )
}

/** Page 5: the things at the three shot sizes, a person beside them for scale. */
function Things() {
  const g1 = 530
  return (
    <Page title="Things at middle size, a citizen for scale; and at wide" ground={[g1, G]}>
      <Citizen who={1} x={60} y={g1} />
      <Bin x={160} y={g1} full={0} />
      <StreetLamp x={250} y={g1} on={1} />
      <Stall x={560} y={g1} />
      <CrewCart x={820} y={g1} s={0.8} />
      <Auto x={1090} y={g1} lights={1} />
      <Cone x={1310} y={g1} lit={0.6} />
      <Car x={1500} y={g1} s={0.42} lights={1} />
      <Name x={160} y={g1 + 36} text="bin" />
      <Name x={300} y={g1 + 36} text="lamp" />
      <Name x={560} y={g1 + 36} text="stall" />
      <Name x={820} y={g1 + 36} text="cart" />
      <Name x={1090} y={g1 + 36} text="auto" />
      <Name x={1310} y={g1 + 36} text="cone" />
      <Name x={1500} y={g1 + 36} text="car (at 0.42)" />
      <g>
        <Citizen who={1} x={60} y={G} s={SHOT.wide} />
        <Bin x={100} y={G} s={SHOT.wide} full={1} />
        <StreetLamp x={140} y={G} s={SHOT.wide} on={1} />
        <Stall x={240} y={G} s={SHOT.wide} />
        <CrewCart x={330} y={G} s={SHOT.wide} />
        <Car x={450} y={G} s={SHOT.wide} lights={1} />
        <Auto x={590} y={G} s={SHOT.wide} />
        <Cone x={670} y={G} s={SHOT.wide} />
        <Banner x={790} y={G} s={SHOT.wide} />
      </g>
      <Name x={400} y={G + 40} text="wide (a person 90 tall)" />
      <Banner x={1250} y={G} s={0.6} text="Summit night" sway={0.6} />
      <Name x={1250} y={G + 40} text="banner (plain words a beat names, no logo)" />
    </Page>
  )
}

/** Page 6: the things' states. */
function States() {
  const g1 = 470
  return (
    <Page title="States: bins fill, lamps die and wake, a report's words light" ground={[g1]}>
      {[0, 0.35, 0.65, 1].map((f, i) => <Bin key={f} x={90 + i * 130} y={g1} full={f} />)}
      <Name x={285} y={g1 + 36} text="bin: full 0, 0.35, 0.65, 1" />
      {([[0, 0, 0], [0.3, 0.15, 0], [0.62, 0.6, 0.9], [1, 1, 0]] as const).map(([l, w, yw], i) => <StreetLamp key={i} x={620 + i * 132} y={g1} on={l} wake={w} yawn={yw} s={0.85} />)}
      <Name x={860} y={g1 + 36} text="lamp: asleep (dead), flickering, warming up (a yawn), on" />
      {[0, 0.5, 1].map((g, i) => <Phone key={g} x={1180 + i * 70} y={g1 - 60} s={2.2} glow={g} />)}
      <Name x={1250} y={g1 + 36} text="phone: dark, waking, lit" />
      <CrewCart x={1480} y={g1} s={0.6} load={1} roll={30} />
      <ReportCard id="garbage" words={SAMPLE.garbage} time={TIME.garbage} x={250} y={650} s={0.78} />
      <ReportCard id="traffic" words={SAMPLE.traffic} time={TIME.traffic} x={600} y={650} s={0.78} lit={3.5} />
      <ReportCard id="dark" words={SAMPLE.dark} time={TIME.dark} x={950} y={650} s={0.78} hot={[0, 3]} hotK={0.7} />
      <ReportCard id="dark" words={SAMPLE.dark} time={TIME.dark} x={1300} y={650} s={0.78} gone={[[0, 3]]} empty={0.15} />
      <Lifted x={1300} y={650} s={0.78} />
      <ReportCard id="dark" time={TIME.dark} x={1520} y={560} s={0.5} compact />
      <Name x={250} y={760} text="a report" />
      <Name x={600} y={760} text="words lighting one by one" />
      <Name x={950} y={760} text="a piece marked red (drawing on)" />
      <Name x={1300} y={760} text="the piece lifts off from its place" />
    </Page>
  )
}

/** The red words lifted off the card from exactly where the card drew them (cardSpanAt), 90 units up. */
function Lifted({ x, y, s }: { x: number; y: number; s: number }) {
  const g = cardGeom('dark', SAMPLE.dark, TIME.dark)
  const at = cardSpanAt(g, 0, 3, { x, y, s })
  return (
    <g>
      <path d={`M${at.x + at.w / 2} ${at.y - 8} V${at.y - 70}`} stroke="#FF4D4D" strokeWidth={3} strokeDasharray="4 8" strokeLinecap="round" />
      <CardWords x={at.x} y={at.y - 96} s={s} text={at.text} hot={1} />
    </g>
  )
}

const BUCKET_NAME: Record<BucketId, string> = { recent: 'Recent reports', time: 'Time', calendar: "The city's calendar", weather: 'Weather', now: 'The city right now' }

/** Page: the signals. Five vessels on the counter, lit by their beads; a bead's value, its amber, its landing. */
function Vessels() {
  const base = 700
  const xs = [190, 480, 790, 1090, 1390]
  const land = [-0.7, 1, 0.55, -0.15, 0]
  return (
    <Page title="The signals: five vessels, beads of light" ground={[base]} room>
      {[0, 0.25, 0.5, 0.75, 1].map((v, i) => <Token key={v} x={120 + i * 70} y={150} bucket="recent" value={v} />)}
      <Name x={260} y={200} text="value 0 to 1" />
      {[0.5, 1].map((v, i) => <Token key={v} x={520 + i * 70} y={150} bucket="recent" value={v} changed={1} />)}
      <Name x={555} y={200} text="moved by this report" />
      {land.map((k, i) => <Token key={i} x={760 + i * 70} y={150} bucket="recent" value={1} changed={i === 1 ? 1 : 0} squash={k} />)}
      <Name x={900} y={200} text="falling, landing, settling" />
      <Token x={1150} y={150} bucket="time" value={1} label="22:05" />
      <Name x={1190} y={200} text="with a figure" />
      <Spark x={1480} y={120} color={AGENT_COLOR.women_safety} trail={Array.from({ length: 12 }, (_, i) => { const u = 1 - (i + 1) * 0.06; return [1300 + 180 * u, 260 - 220 * u + 120 * u * u] as [number, number] })} />
      <Name x={1400} y={300} text="a report in flight, in its colour" size={16} />
      {BUCKETS.map((b, i) => (
        <g key={b}>
          <Bucket x={xs[i]} y={base} id={b} n={[6, 3, 3, 3, 3][i]} changed={i === 0 ? 1 : i === 4 ? 1 : 0} values={i === 3 ? [1, 0.6, 0.3] : undefined} />
          <text x={xs[i]} y={base + 76} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#FFF3E6" opacity={0.92}>{BUCKET_NAME[b]}</text>
        </g>
      ))}
      {BUCKETS.map((b, i) => <Bucket key={`e${b}`} x={1240 + i * 70} y={420} s={0.3} id={b} n={0} open={b === 'calendar' ? 0 : 1} />)}
      <Name x={1380} y={456} text="empty, the box shut" size={16} />
    </Page>
  )
}

const NIGHTS: NightKind[] = ['plain', 'event', 'large', 'festival', 'rain', 'tonight']

/** Page: the system's pieces, in the machine's night. */
function System() {
  const g1 = 400
  return (
    <Page title="The system: the chief, his agents, nights, rows, models, the forecast" ground={[g1]} room>
      <Chief x={100} y={g1} />
      <Chief x={260} y={g1} pose={{ read: 1, glow: 1, look: 0.3 }} holding={<ReportCard id="dark" time={TIME.dark} x={0} y={0} s={0.42} compact />} />
      <Chief x={420} y={g1} pose={{ armF: 70, look: 0.6, glow: 0.8 }} />
      <Chief x={560} y={g1} pose={{ brow: -1, look: -0.4, glow: 0.4 }} />
      <Name x={330} y={g1 + 40} text="the chief: waits, reads, hands on, worries" />
      {AGENTS.map((id, i) => <Agent key={id} x={690 + i * 112} y={g1} id={id} lit={i < 4 ? 1 : 0} pose={i < 4 ? { armF: 100, look: 0.4 } : { look: -0.3 }} holding={i < 4 ? <ReportCard id={id === 'traffic' ? 'traffic' : id === 'sanitation' ? 'garbage' : 'dark'} x={0} y={-26} s={0.36} compact /> : undefined} />)}
      <Name x={1080} y={g1 + 40} text="eight agents: four at work holding their cards, four waiting" />
      {NIGHTS.map((k, i) => <NightTile key={k} x={90 + i * 52} y={510} kind={k} lit={i === 0 ? 0.3 : 1} />)}
      <Name x={220} y={556} text="nights: plain, event, large, festival, rain, tonight" size={16} />
      <RowStrip x={470} y={630} s={0.56} place="road" changed={[0, 1, 17]} count={2} />
      <RowStrip x={470} y={672} s={0.56} place="foodcourt" count={5} />
      <RowStrip x={470} y={714} s={0.56} place="gate" shown={11.5} />
      <Name x={470} y={760} text="rows: a place, its 18 beads, that night's reports as lit windows" size={16} />
      {(['demand', 'ttf', 'doubt'] as const).map((k, i) => <Lantern key={k} x={900 + i * 110} y={560} kind={k} agent={k === 'doubt' ? undefined : 'women_safety'} />)}
      <Lantern x={1230} y={560} kind="demand" agent="sanitation" lit={0.2} k={0.7} />
      <Name x={1060} y={650} text="models as lanterns: how many, how long, real? (one forming)" size={16} />
      <Pool x={860} y={790} chance={0.9} s={0.5} tilt={0.6} />
      <Pool x={990} y={790} chance={0.3} s={0.5} tilt={0.6} />
      <Name x={905} y={860} text="pools: 0.9 and 0.3" size={16} />
      <TenEvenings x={1104} y={800} lit={7.5} s={0.52} tones={[undefined, undefined, 'amber']} />
      <TenEvenings x={1250} y={800} lit={4} s={0.52} tone="amber" />
      <Name x={1177} y={860} text="evenings: forecast, one changed; amber" size={16} />
      <Pin x={1370} y={820} s={0.8} />
      <Pin x={1430} y={820} s={0.8} color={AGENT_COLOR.women_safety} />
      <Pin x={1490} y={820} s={0.8} closed={1} />
      <Name x={1430} y={860} text="pins: open, closed" size={16} />
      <CalendarPage x={1460} y={560} s={0.8} mark={1} day="14" month="Dec" weekday="Monday" />
      {([0, 1, 2, 3, 4] as const).map((st, i) => <StopIcon key={st} x={70 + i * 70} y={850} stop={st} on={i === 1 ? 1 : 0} />)}
    </Page>
  )
}

/** Page 8: every piece at 48 px tall at 1280 x 720 (60 units of the safe area), the reading test; and the stops. */
const U48 = 60
function smallThings(u: number): [ReactNode, string][] {
  return [
    [<Citizen key="c" who="road" x={0} y={0} s={u / 220} pose={POSE.phoneInDark} />, 'citizen'],
    [<SanitationCrew key="s" x={0} y={0} s={u / 220} />, 'sanitation'],
    [<TrafficPolice key="t" x={0} y={0} s={u / 220} />, 'traffic'],
    [<Electrician key="e" x={0} y={0} s={u / 220} ladder={0} />, 'electrician'],
    [<Patrol key="p" x={0} y={0} s={u / 220} />, 'patrol'],
    [<Volunteer key="v" x={0} y={0} s={u / 220} />, 'volunteer'],
    [<Bin key="b" x={0} y={0} s={u / 124} full={1} />, 'bin'],
    [<StreetLamp key="l" x={-20} y={0} s={u / 450} on={1} pool={false} />, 'lamp'],
    [<Auto key="a" x={0} y={0} s={u / 264} />, 'auto'],
    [<Car key="r" x={0} y={0} s={u / 186} />, 'car'],
    [<Stall key="k" x={0} y={0} s={u / 326} />, 'stall'],
  ]
}
function smallSystem(u: number): [ReactNode, string, number][] {
  return [
    [<Chief key="ch" x={0} y={0} s={u / 292} />, 'chief', 90],
    [<Agent key="ag" x={0} y={0} s={u / 152} id="streetlights" lit={1} />, 'agent', 230],
    [<Bucket key="bk" x={0} y={0} s={u / 190} id="time" n={3} />, 'bucket', 370],
    [<Lantern key="ln" x={0} y={-u / 2} s={u / 120} kind="demand" agent="women_safety" />, 'lantern', 510],
    [<TenEvenings key="te" x={0} y={-u / 2} s={u / 112} lit={9} />, 'ten evenings', 800],
    [<Pin key="pi" x={0} y={0} s={u / 66} />, 'pin', 1090],
    [<CalendarPage key="cp" x={0} y={-u / 2} s={u / 180} mark={1} day="14" month="Dec" weekday="" />, 'calendar', 1220],
    [<ReportCard key="rc" id="garbage" words={SAMPLE.garbage} time="19:10" x={0} y={-u / 2} s={u / 210} />, 'report', 1420],
  ]
}

function Small() {
  const row1 = 300, row2 = 560
  const items = smallThings(U48)
  const sys = smallSystem(U48)
  return (
    <Page title="The reading test: each piece 48 px tall at 1280 x 720" ground={[row1, row2]}>
      {items.map(([n, t], i) => (
        <g key={t}>
          <g transform={`translate(${90 + i * 135} ${row1})`}>{n}</g>
          <Name x={90 + i * 135} y={row1 + 34} text={t} size={18} />
        </g>
      ))}
      {sys.map(([n, t, sx]) => (
        <g key={t}>
          <g transform={`translate(${sx} ${row2})`}>{n}</g>
          <Name x={sx} y={row2 + 34} text={t} size={18} />
        </g>
      ))}
      {([0, 1, 2, 3, 4] as const).map((st, i) => <StopIcon key={st} x={200 + i * 110} y={740} stop={st} on={i === 1 ? 1 : 0} s={1.25} />)}
      <Name x={420} y={800} text="the loop's stops: Report, Signals, History, Models, Forecast" size={18} />
      {[0, 1, 2].map((i) => <Phone key={i} x={900 + i * 40} y={740} s={60 / 40} glow={i / 2} />)}
      <Name x={940} y={800} text="phone" size={18} />
    </Page>
  )
}

/**
 * The reading test in one of ART's times: its sky and ground behind every piece, at the wide shot (a person 90 tall,
 * every world thing at its true size beside him) and at 48 px. Middle and close are the same silhouettes larger.
 */
function ShotTest({ time }: { time: 'night' | 'machine' }) {
  const T = ART_TIME[time]
  const rowW = 250, row1 = 510, row2 = 760
  const k = SHOT.wide
  const wide: [ReactNode, number][] = [
    [<Citizen key="c" who="road" x={0} y={0} s={k} pose={POSE.phoneInDark} />, 70],
    [<SanitationCrew key="s" x={0} y={0} s={k} />, 120],
    [<TrafficPolice key="t" x={0} y={0} s={k} />, 165],
    [<Electrician key="e" x={0} y={0} s={k} ladder={0} />, 210],
    [<Patrol key="p" x={0} y={0} s={k} />, 255],
    [<Volunteer key="v" x={0} y={0} s={k} />, 300],
    [<Bin key="b" x={0} y={0} s={k} full={1} />, 360],
    [<StreetLamp key="l0" x={-40} y={0} s={k} on={0} pool={false} />, 440],
    [<StreetLamp key="l1" x={-40} y={0} s={k} on={1} />, 530],
    [<Auto key="a" x={0} y={0} s={k} lights={1} />, 660],
    [<Car key="r" x={0} y={0} s={k} lights={1} />, 840],
    [<Stall key="k" x={0} y={0} s={k} bulb={1} />, 1010],
    [<CrewCart key="cc" x={0} y={0} s={k} load={1} />, 1130],
    [<Cone key="cn" x={0} y={0} s={k} />, 1200],
    [<Chief key="ch" x={0} y={0} s={k} />, 1270],
    [<Agent key="ag0" x={0} y={0} s={k} id="water" lit={0} />, 1330],
    [<Agent key="ag1" x={0} y={0} s={k} id="sanitation" lit={1} />, 1380],
    [<Bucket key="bk" x={0} y={0} s={k} id="calendar" n={3} />, 1450],
    [<Lantern key="ln" x={0} y={-30} s={k} kind="ttf" lit={0.2} />, 1520],
  ]
  const items = smallThings(U48)
  const sys = smallSystem(U48)
  return (
    <g>
      <defs>
        <linearGradient id={`cs-t-${time}`} x1={0} y1={0} x2={0} y2={1}>
          {T.sky.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}
        </linearGradient>
      </defs>
      <rect x={-200} y={-100} width={W + 400} height={H + 200} fill={`url(#cs-t-${time})`} />
      <rect x={-200} y={rowW} width={W + 400} height={H + 100 - rowW} fill={T.ground} />
      <text x={32} y={48} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#FFF3E6">{`The reading test in ART's ${time}: the wide shot, then 48 px`}</text>
      {wide.map(([n, x], i) => <g key={i} transform={`translate(${x} ${rowW})`}>{n}</g>)}
      <Name x={800} y={rowW + 40} text="the wide shot: a person 90 tall, each thing at its true size" size={18} />
      {items.map(([n, t], i) => (
        <g key={t}>
          <g transform={`translate(${90 + i * 135} ${row1 - 40})`}>{n}</g>
          <Name x={90 + i * 135} y={row1 - 6} text={t} size={16} />
        </g>
      ))}
      {sys.map(([n, t, sx]) => (
        <g key={t}>
          <g transform={`translate(${sx} ${row2 - 40})`}>{n}</g>
          <Name x={sx} y={row2 - 6} text={t} size={16} />
        </g>
      ))}
      {[0, 1, 2].map((i) => <Phone key={i} x={680 + i * 40} y={row2 + 70} s={60 / 40} glow={i / 2} />)}
      {(['plain', 'event', 'tonight'] as const).map((n, i) => <NightTile key={n} x={880 + i * 48} y={row2 + 70} kind={n} lit={i === 0 ? 0 : 1} />)}
      <RowStrip x={1260} y={row2 + 70} s={0.4} place="road" shown={18} changed={[2, 7]} count={2} />
      <Name x={1000} y={row2 + 120} text="phone, nights, a row: at the size beats 2 to 4 use" size={16} />
    </g>
  )
}

/** The sheet's clock for the acting pages (the dev page's ?t=, in ms); every demo loops on a 2.2 s cycle. */
const ActT = createContext(0)
const CYCLE = 2200
const HAS_GEAR = true
const HOLD = (id: AgentId) => agentHold(id)
const AGENT_DEMO: AgentId[] = ['sanitation', 'traffic', 'streetlights', 'women_safety', 'roads', 'water', 'emergency', 'event_ops']

/** The acting page: every helper in ./system/acting at the sheet's t (see the lane file for how to call each). */
function Acting() {
  const T = useContext(ActT) % CYCLE
  const g1 = 360, g2 = 700
  const cs = 0.62
  // 1. look, from his left to his right and back
  const A: ChiefAt = { x: 150, y: g1, s: cs }
  const lk = T < 1100 ? chiefLook(T, 200, -0.8, 0.9) : chiefLook(T, 1300, 0.9, -0.8)
  // 2. throw to an agent, who catches
  const B: ChiefAt = { x: 420, y: g1, s: cs }
  const catcher = { x: 640, y: g1 }
  const th = chiefThrow(T, 300, B, { x: catcher.x + 50, y: catcher.y - 120 })
  // 3. tear
  const Cc: ChiefAt = { x: 880, y: g1, s: cs }
  const te = chiefTear(T, 300, Cc)
  // 4. place, the light reaching to a spot on the ground
  const D: ChiefAt = { x: 1150, y: g1, s: cs }
  const spot = { x: 1330, y: g1 - 10 }
  const pl = chiefPlace(T, 300, D, spot)
  // 5. thought-dots to a cloud of the future
  const E: ChiefAt = { x: 110, y: g2, s: cs }
  return (
    <Room title="Acting: look, throw, tear, place, think; agents catch and work" counter={g1 + 20}>
      <Chief x={A.x} y={A.y} s={cs} pose={{ ...lk, glow: 0.8 }} />
      <Name x={A.x} y={g1 + 56} text="chiefLook" size={18} />
      <Chief x={B.x} y={B.y} s={cs} pose={{ ...th.pose, glow: 0.8 }} holding={th.held ? <ReportCard id="dark" x={0} y={-10} s={0.5} compact /> : undefined} />
      {th.slip && th.slip.k < 1 && <ReportCard id="dark" x={th.slip.x} y={th.slip.y} r={th.slip.r} s={0.32} compact />}
      <Agent id="women_safety" x={catcher.x} y={catcher.y} s={0.8} lit={T >= th.arrive ? 1 : 0.2} {...agentCatch(T, th.arrive)}
        holding={T >= th.arrive ? <ReportCard id="dark" x={0} y={-24} s={0.4} compact /> : undefined} />
      <Name x={530} y={g1 + 56} text="chiefThrow, agentCatch" size={18} />
      <Chief x={Cc.x} y={Cc.y} s={cs} pose={te.pose} />
      {te.split === 0 && <ReportCard id="dark" x={(te.halves[0].x + te.halves[1].x) / 2} y={te.halves[0].y} s={0.42} compact />}
      {te.split === 1 && <SlipHalf x={te.halves[0].x} y={te.halves[0].y} r={te.halves[0].r} s={0.42} side={-1} agent="streetlights" />}
      {te.split === 1 && <SlipHalf x={te.halves[1].x} y={te.halves[1].y} r={te.halves[1].r} s={0.42} side={1} agent="women_safety" />}
      <Name x={Cc.x} y={g1 + 56} text="chiefTear, SlipHalf" size={18} />
      <ChiefLight x={pl.light.x} y={pl.light.y} k={pl.light.k} r={40} />
      <g transform={`translate(${spot.x} ${g1 + 6}) scale(1 0.2)`}><Glow x={0} y={0} r={110} color={CHIEF_COLOR} k={0.7 * clamp01((T - pl.landed) / 200)} /></g>
      <Chief x={D.x} y={D.y} s={cs} pose={pl.pose} />
      <Name x={1240} y={g1 + 56} text="chiefPlace, ChiefLight" size={18} />
      <Chief x={E.x} y={E.y} s={cs} pose={{ look: 0.6, glow: 0.8, brow: 0.5 }} />
      <ThoughtDots t={T} start={300} from={chiefHeadAt(E, 0.6)} to={{ x: 330, y: g2 - 260 }} />
      <Glow x={340} y={g2 - 262} r={60} color={CHIEF_COLOR} k={0.3 * clamp01((T - 700) / 300)} />
      <Name x={200} y={g2 + 56} text="ThoughtDots" size={18} />
      {AGENT_DEMO.map((id, i) => (
        <g key={id}>
          <Agent id={id} x={470 + i * 148} y={g2} s={0.8} lit={1} {...agentAct(id, T, 400)} />
          <Name x={470 + i * 148} y={g2 + 56} text={id.replace('_', ' ')} size={16} />
        </g>
      ))}
      <Name x={990} y={g2 + 86} text="agentAct: one second in character, each by its tool" size={18} />
    </Room>
  )
}

/** Agents at s 2 beside s 1 (the same characters bigger), mid-action. */
function ActingBig() {
  const T = (useContext(ActT) % CYCLE) || 900
  const g = 760
  const four: AgentId[] = ['sanitation', 'traffic', 'streetlights', 'women_safety']
  return (
    <Room title="Agents at s 2 beside s 1: the same characters" counter={g + 10}>
      {four.map((id, i) => (
        <g key={id}>
          <Agent id={id} x={150 + i * 390} y={g} s={2} lit={1} {...agentAct(id, T, 300)} />
          <Agent id={id} x={300 + i * 390} y={g} s={1} lit={1} {...agentAct(id, T, 300)} />
        </g>
      ))}
    </Room>
  )
}

/** The agents' silhouettes: each department at s 1.1, at 60 px (s 0.5 at 1280), and as a flat silhouette on a pale band
 * (does each read from its outline alone?); with ?t= above 0, held mid-action (agentHold). */
function Silhouettes() {
  const T = useContext(ActT)
  const held = T > 0
  const extra = (id: AgentId) => (HAS_GEAR ? { gear: true } : {}) as Record<string, unknown> & { id?: AgentId }
  return (
    <Room title="The agents: a silhouette each, at 60 px, and held mid-action" counter={330}>
      <defs>
        <filter id="cs-flat" x="-20%" y="-20%" width="140%" height="140%">
          <feFlood floodColor="#17112A" />
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>
      </defs>
      {AGENT_DEMO.map((id, i) => (
        <g key={id}>
          <Agent id={id} x={110 + i * 190} y={320} s={1.1} lit={0.8} {...extra(id)} {...(held ? HOLD(id) : {})} />
          <Name x={110 + i * 190} y={366} text={id.replace('_', ' ')} size={18} />
          <Agent id={id} x={110 + i * 190} y={500} s={0.5} lit={0.8} {...extra(id)} />
        </g>
      ))}
      <rect x={-200} y={560} width={2000} height={200} fill="#E9DFCF" />
      {AGENT_DEMO.map((id, i) => (
        <g key={id} filter="url(#cs-flat)">
          <Agent id={id} x={110 + i * 190} y={740} s={1.1} lit={0} {...extra(id)} />
        </g>
      ))}
      <Name x={800} y={800} text="at s 1.1, at 60 px, and as a flat silhouette" size={18} />
    </Room>
  )
}

const PAGES = [Citizens, Crews, Beat1, Beat56, Things, States, Vessels, System, Small, () => <ShotTest time="night" />, () => <ShotTest time="machine" />, Acting, ActingBig, Silhouettes]
export const SHEET_PAGES = PAGES.length

/** One page of the sheet. native: drawn in 1600 x 900 as it is (else scaled to the stage's SAFE_W). */
export function CastSheet({ page = 0, native, t = 0 }: { page?: number; native?: boolean; t?: number }) {
  const P = PAGES[Math.max(0, Math.min(PAGES.length - 1, page))]
  return <g transform={native || STAGE_W === W ? undefined : `scale(${STAGE_W / W})`}><ActT.Provider value={t}><P /></ActT.Provider></g>
}
