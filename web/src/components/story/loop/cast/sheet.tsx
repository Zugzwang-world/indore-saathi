// The cast sheet (B13 CAST): every piece at three sizes on the dusk ground, the people in two poses (phone down; phone up
// and lit). Three pages, each inside the 1200 x 900 safe area: 1 people, 2 the city, 3 the system. Dev page only (?cast).
import type { ReactElement, ReactNode } from 'react'
import type { AgentId } from '../../../../../shared/types'
import type { BucketId } from '../data'
import { C, FONT_TEXT } from '../engine/kit'
import { AgentNode, Bin, Chief, Citizen, Colour, CrewCart, CrewWorker, Lamp, Pin, PlaceLamp, Pothole, Rain, Rajwada, ReportChip, Seal, SignalToken, Stall, StopIcon } from './index'

export const SHEET_PAGES = 4

const AGENTS: AgentId[] = ['sanitation', 'women_safety', 'traffic', 'emergency', 'roads', 'water', 'streetlights', 'event_ops']
const BUCKETS: BucketId[] = ['recent', 'time', 'calendar', 'weather', 'now']
const LOOKS = [0, 1, 2, 3] as const
const WORDS = 'Rajwada ke paas khaane ke thelon ke paas dustbin bhar gaye hain'

function Name({ x, y, text, size = 22 }: { x: number; y: number; text: string; size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={700} fontSize={size} fill={C.muted}>{text}</text>
}

function Head({ text }: { text: string }) {
  return <text x={24} y={44} fontFamily={FONT_TEXT} fontWeight={800} fontSize={30} fill={C.fg}>{text}</text>
}

/** A strip of the city's ground under a row of feet. */
function Ground({ y, x0 = 0, x1 = 1200 }: { y: number; x0?: number; x1?: number }) {
  return <rect x={x0} y={y} width={x1 - x0} height={16} rx={4} fill={C.map.land} />
}

function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <g>
      <defs>
        <linearGradient id="sheet-sky" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor={C.bg} />
          <stop offset={1} stopColor={C.surface} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-200} width={2000} height={1300} fill="url(#sheet-sky)" />
      <Head text={title} />
      {children}
    </g>
  )
}

function People() {
  const up = 'phone up, lit'
  return (
    <Page title="People: four looks, two poses, three sizes">
      <Ground y={380} x0={20} x1={1180} />
      {LOOKS.map((l, i) => <Citizen key={`u${l}`} x={90 + i * 140} y={380} look={l} phone={1} glow={1} />)}
      {LOOKS.map((l, i) => <Citizen key={`d${l}`} x={670 + i * 140} y={380} look={l} phone={0} glow={0} rim={-1} />)}
      <Name x={300} y={420} text={up} />
      <Name x={880} y={420} text="phone down" />
      <Ground y={650} x0={20} x1={1180} />
      {LOOKS.map((l, i) => <Citizen key={`h${l}`} x={70 + i * 80} y={650} s={0.5} look={l} phone={1} glow={1} />)}
      <CrewWorker x={470} y={650} />
      <CrewWorker x={640} y={650} walk={1.1} />
      <CrewCart x={880} y={650} />
      <CrewWorker x={1060} y={650} broom={false} />
      <Name x={190} y={690} text="half size" />
      <Name x={560} y={690} text="crew: still, walking" />
      <Name x={880} y={690} text="cart" />
      <Ground y={830} x0={20} x1={1180} />
      {LOOKS.map((l, i) => <Citizen key={`q${l}`} x={60 + i * 44} y={830} s={0.25} look={l} phone={1} glow={1} />)}
      {LOOKS.map((l, i) => <Citizen key={`r${l}`} x={260 + i * 44} y={830} s={0.25} look={l} phone={0} />)}
      <CrewWorker x={470} y={830} s={0.5} />
      <CrewWorker x={540} y={830} s={0.25} walk={1.1} />
      <CrewCart x={650} y={830} s={0.5} />
      <CrewCart x={740} y={830} s={0.25} />
      <Name x={200} y={870} text="quarter size (48 px)" />
      <Name x={600} y={870} text="crew and cart, half and quarter" />
      <Citizen x={900} y={830} s={0.5} look={1} phone={1} glow={1} rim={1} flip />
      <Citizen x={1000} y={830} s={0.5} look={0} phone={0.5} glow={0} rim={0} />
      <Name x={950} y={870} text="flipped; mid-lift" />
    </Page>
  )
}

function City() {
  return (
    <Page title="The city: three sizes">
      <Ground y={430} x0={20} x1={1180} />
      <Rajwada x={190} y={430} s={0.66} />
      <Rajwada x={455} y={430} s={0.33} />
      <Rajwada x={590} y={430} s={0.165} />
      <Lamp x={700} y={430} s={1} />
      <Lamp x={770} y={430} s={0.5} />
      <Lamp x={810} y={430} s={0.25} />
      <Lamp x={860} y={430} s={0.5} on={0} />
      <Stall x={990} y={430} bin />
      <Name x={330} y={470} text="Rajwada" />
      <Name x={780} y={470} text="lamp: lit, unlit" />
      <Name x={1040} y={470} text="stall and bin" />
      <Ground y={680} x0={20} x1={700} />
      <Stall x={100} y={680} s={0.5} />
      <Stall x={190} y={680} s={0.25} />
      <Bin x={240} y={680} s={0.6} />
      <CrewCart x={360} y={680} s={0.8} />
      <CrewCart x={480} y={680} s={0.4} />
      <CrewCart x={540} y={680} s={0.2} />
      <Name x={170} y={720} text="stall, bin" />
      <Name x={440} y={720} text="cart" />
      {[1, 1.6, 2.4].map((k, i) => <PlaceLamp key={`o${i}`} x={640 + i * 40} y={790} s={k} on={0} />)}
      {[1, 1.6, 2.4].map((k, i) => <PlaceLamp key={`n${i}`} x={640 + i * 40} y={850} s={k} on={1} />)}
      <Name x={680} y={750} text="place lamps" size={22} />
      {[1, 0.6, 0.35].map((k, i) => <Pin key={`p${i}`} x={820 + i * 60} y={810} s={k} />)}
      {[1, 0.6, 0.35].map((k, i) => <Pin key={`q${i}`} x={820 + i * 60} y={886} s={k} closed={1} />)}
      <Name x={880} y={736} text="pins: open, closed" size={22} />
      <Rajwada x={1040} y={680} s={0.3} />
      <Colour x={1040} y={560} s={0.42} k={1} />
      <Name x={1040} y={720} text="Rang Panchami colour" />
      <Colour x={1080} y={820} s={0.2} k={0.6} />
    </Page>
  )
}

function System() {
  return (
    <Page title="The system: reports, chief, agents, signals, models, stops">
      <ReportChip x={260} y={140} own words={WORDS} tags={['sanitation']} />
      <ReportChip x={590} y={140} s={0.5} own words={WORDS} tags={['sanitation', 'event_ops']} />
      <ReportChip x={760} y={140} s={1} own />
      <ReportChip x={870} y={140} s={0.5} own />
      <ReportChip x={980} y={140} s={1} />
      <ReportChip x={1080} y={140} s={0.5} />
      <Name x={260} y={228} text="his report, with its tag" />
      <Name x={920} y={228} text="his (amber), the others (plain)" />
      <Chief x={110} y={380} busy={0} />
      <Chief x={270} y={380} busy={0.65} />
      <Chief x={390} y={380} s={0.5} busy={1} />
      <Chief x={450} y={380} s={0.25} />
      <Name x={260} y={480} text="chief: idle, busy" />
      {AGENTS.map((id, i) => <AgentNode key={`u${id}`} x={560 + i * 82} y={330} id={id} />)}
      {AGENTS.map((id, i) => <AgentNode key={`l${id}`} x={560 + i * 82} y={420} id={id} lit={1} />)}
      {AGENTS.map((id, i) => <AgentNode key={`s${id}`} x={540 + i * 30} y={480} s={0.33} id={id} lit={1} />)}
      <Name x={860} y={520} text="8 agents: waiting, lit, small" />
      {BUCKETS.map((b, i) => <SignalToken key={`p${b}`} x={70 + i * 92} y={600} bucket={b} />)}
      {BUCKETS.map((b, i) => <SignalToken key={`c${b}`} x={70 + i * 92} y={660} bucket={b} changed={i % 2 ? 0 : 1} />)}
      {BUCKETS.map((b, i) => <SignalToken key={`h${b}`} x={50 + i * 46} y={712} s={0.5} bucket={b} />)}
      <SignalToken x={360} y={712} s={0.5} bucket="recent" changed={1} label="12" />
      <Name x={250} y={760} text="signal tokens, by bucket; amber: changed" />
      <Seal x={620} y={630} kind="demand" agent="sanitation" />
      <Seal x={730} y={630} kind="ttf" agent="sanitation" />
      <Seal x={840} y={630} kind="doubt" />
      {(['demand', 'ttf', 'doubt'] as const).map((k, i) => <Seal key={`h${k}`} x={920 + i * 54} y={630} s={0.5} kind={k} agent="roads" />)}
      {(['demand', 'ttf', 'doubt'] as const).map((k, i) => <Seal key={`q${k}`} x={1090 + i * 28} y={630} s={0.25} kind={k} agent="water" />)}
      <Seal x={1150} y={700} kind="demand" agent="traffic" k={0.5} />
      <Name x={800} y={700} text="models: how many, how long, real?" />
      {([0, 1, 2, 3, 4] as const).map((st, i) => <StopIcon key={`s${st}`} x={100 + i * 100} y={840} stop={st} color={i === 1 ? C.accent : C.fg} />)}
      {([0, 1, 2, 3, 4] as const).map((st, i) => <StopIcon key={`h${st}`} x={640 + i * 50} y={840} s={0.5} stop={st} />)}
      <Name x={300} y={890} text="stops: Report, Signals, History, Models, Forecast" size={20} />
    </Page>
  )
}

function More() {
  const phases = [0, 0.8, 1.6, 2.4]
  return (
    <Page title="Second poses, more props, the colour blooming">
      <Ground y={330} x0={20} x1={1180} />
      {LOOKS.map((l, i) => <Citizen key={`w${l}`} x={90 + i * 130} y={330} s={0.85} look={l} walk={phases[i]} nophone={l === 1} phone={0} />)}
      {LOOKS.slice(0, 3).map((l, i) => <Citizen key={`f${l}`} x={650 + i * 125} y={330} s={0.85} look={l} phone={1} glow={1} rim={1} lamp={1} flip />)}
      <Name x={290} y={370} text="walking (the saree: empty hands)" />
      <Name x={775} y={370} text="facing left, lit by a lamp" />
      <Ground y={560} x0={20} x1={560} />
      <Lamp x={70} y={560} s={0.6} on={0} />
      <Citizen x={150} y={560} s={0.6} look={1} walk={1.2} nophone rim={0} />
      <Rain x={300} y={470} s={0.8} />
      <Pothole x={460} y={540} s={0.9} />
      <Name x={280} y={600} text="dark lamp, alone; rain; pothole" />
      <Citizen x={1050} y={320} s={0.4} look={2} phone={1} glow={1} spot />
      <CrewWorker x={1120} y={320} s={0.4} spot />
      <ReportChip x={1090} y={110} own tags={['sanitation']} />
      <ReportChip x={1090} y={180} s={0.7} own tags={['sanitation', 'event_ops']} />
      <Name x={1090} y={370} text="small tagged chips; spots" size={20} />
      <Seal x={640} y={480} kind="demand" />
      <Seal x={740} y={480} kind="ttf" />
      <Seal x={840} y={480} kind="doubt" />
      <Seal x={940} y={480} kind="demand" k={0.3} />
      <Seal x={1040} y={480} kind="demand" agent="sanitation" k={0.7} />
      <Name x={840} y={560} text="seals with no agent; forming" />
      <Ground y={860} x0={20} x1={1180} />
      {[0.25, 0.55, 1].map((k, i) => (
        <g key={k}>
          <Rajwada x={200 + i * 400} y={860} s={0.42} lit={0.8} />
          <Colour x={200 + i * 400} y={740} s={0.5} k={k} />
          <CrewCart x={330 + i * 400} y={860} s={0.3} />
        </g>
      ))}
      <Name x={600} y={640} text="Rang Panchami: the colour blooming (k 0.25, 0.55, 1)" />
    </Page>
  )
}

export function CastSheet({ page = 0 }: { page?: number }): ReactElement {
  return page === 1 ? <City /> : page === 2 ? <System /> : page === 3 ? <More /> : <People />
}
