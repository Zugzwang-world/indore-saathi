// B14 ART: the bible's sheets, filmed for docs/loop2/ART.md. Dev only: nothing in the product imports this file.
import type { ReactNode } from 'react'
import { Glow, Lights, Shadow } from '../../kit'
import { RefFace, type Mood } from '../face'
import { Bead, Edge, Grain, Haze, Label, RimShape, Sky } from '../parts'
import {
  AGENT, ARCH, BEAD, BRASS, C, CANE, CHIEF, CLAY, CLOTH, FACE, FOLIAGE, GLASS, HEAD, IRON, LABEL, LAMP, LIGHT, MODEL,
  PHONE, PRINT, RED, ROAD, SHOT_H, SKIN, STEEL, STONE, TIME, WOOD, inLight, mixLab, uniform, type AgentId, type TimeOfDay,
} from '../tokens'

const F = LABEL.font

function Sw({ x, y, c, name, w = 92 }: { x: number; y: number; c: string; name?: string; w?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={56} rx={6} fill={c} />
      <text x={x} y={y + 74} fontFamily={F} fontWeight={700} fontSize={13} fill={C.muted}>{name ?? c}</text>
      {name && <text x={x} y={y + 90} fontFamily={F} fontWeight={600} fontSize={12} fill={C.haze}>{c}</text>}
    </g>
  )
}
function Row({ y, title, items }: { y: number; title: string; items: [string, string][] }) {
  return (
    <g>
      <text x={40} y={y + 34} fontFamily={F} fontWeight={800} fontSize={18} fill={C.fg}>{title}</text>
      {items.map(([n, c], i) => <Sw key={i} x={230 + i * 104} y={y} c={c} name={n} />)}
    </g>
  )
}

/** The palette: the site's tokens, then the scenes' palette built from them. */
export function Palette() {
  const times = Object.keys(TIME) as TimeOfDay[]
  const tones = (t: { lit: string; base: string; shade: string }, n: string): [string, string][] => [[`${n} lit`, t.lit], [`${n}`, t.base], [`${n} shade`, t.shade]]
  return (
    <svg viewBox="0 0 1920 1500" style={{ width: '100%', display: 'block', background: C.bg }}>
      <text x={40} y={50} fontFamily={F} fontWeight={900} fontSize={30} fill={C.fg}>Chapter 6: the palette (loop/art)</text>
      {/* skies */}
      {times.map((t, i) => (
        <g key={t}>
          <Sky time={t} x={40 + i * 232} y={80} w={216} h={150} />
          <text x={40 + i * 232} y={252} fontFamily={F} fontWeight={800} fontSize={15} fill={C.fg}>{t}</text>
          {(['far', 'ground', 'rim', 'haze'] as const).map((f, j) => <rect key={f} x={40 + i * 232 + j * 54} y={262} width={50} height={20} rx={3} fill={TIME[t][f]} />)}
        </g>
      ))}
      <text x={40} y={304} fontFamily={F} fontWeight={600} fontSize={12} fill={C.haze}>under each sky: far, ground, rim, haze</text>
      <Row y={330} title="Site (look.json)" items={[['bg', C.bg], ['surface', C.surface], ['cream', C.fg], ['amber', C.accent], ['accent2', C.accent2], ['haze', C.haze], ['ring', C.ring], ['muted', C.muted]]} />
      <Row y={440} title="Light" items={[['lamp core', LAMP.core], ['lamp glass', LAMP.glass], ['amber', LAMP.amber], ['warm rim', LAMP.warm], ['ember', LAMP.ember], ['dead lamp', LAMP.dead], ['phone', PHONE.screen], ['red mark', RED.mark], ['model', MODEL.glow], ['model deep', MODEL.deep], ['bead', BEAD.pale[1]], ['bead moved', BEAD.amber[1]]]} />
      <Row y={550} title="Agents" items={(Object.keys(AGENT) as AgentId[]).map((a) => [a.replace('_', ' '), AGENT[a]] as [string, string]).concat([['chief', CHIEF]])} />
      <Row y={660} title="Crew vests" items={(Object.keys(AGENT) as AgentId[]).map((a) => [a.replace('_', ' '), uniform(a).vest.base] as [string, string]).concat([['workwear', uniform('roads').cloth.base], ['reflect', uniform('roads').reflect]])} />
      <Row y={770} title="Skin" items={SKIN.flatMap((s, i) => [[`${i} lit`, s.lit], [`${i}`, s.base]] as [string, string][])} />
      <Row y={880} title="Cloth" items={(['marigold', 'rose', 'sky', 'slate', 'violet', 'rani', 'leaf', 'red', 'cotton', 'indigo', 'khaki', 'maroon'] as const).map((k) => [k, CLOTH[k].base] as [string, string])} />
      <Row y={990} title="Cloth, lit" items={(['marigold', 'rose', 'sky', 'slate', 'violet', 'rani', 'leaf', 'red', 'cotton', 'indigo', 'khaki', 'maroon'] as const).map((k) => [k, CLOTH[k].lit] as [string, string])} />
      <Row y={1100} title="Materials" items={[...tones(STONE, 'stone').slice(0, 2), ...tones(IRON, 'iron').slice(0, 2), ...tones(BRASS, 'brass').slice(0, 2), ...tones(WOOD, 'wood').slice(0, 2), ...tones(CLAY, 'clay').slice(0, 2), ...tones(CANE, 'cane').slice(0, 2)]} />
      <Row y={1210} title="World" items={[['foliage', FOLIAGE.base], ['leaf lit', FOLIAGE.lit], ['steel', STEEL.base], ['glass lit', GLASS.litIn], ['glass dark', GLASS.dark], ['asphalt', ROAD.asphalt], ['road pool', ROAD.pool], ['print', PRINT.ground], ['motif', PRINT.motif], ['hair', FACE.hair], ['arch', ARCH.frame.base], ['arch rim', ARCH.rim]]} />
      <text x={40} y={1360} fontFamily={F} fontWeight={700} fontSize={16} fill={C.muted}>Amber is the citizen's light and what a report changed. Violet is the models. Red marks a piece before it lifts, and nothing else.</text>
      <text x={40} y={1390} fontFamily={F} fontWeight={700} fontSize={16} fill={C.muted}>Every blend is in OKLab (mixLab, inLight, skyBetween): never mix two colours in RGB.</text>
    </svg>
  )
}

/** A lamp, a figure and a vessel under one light: the key, the rim, the pool, the bloom, the contact shadow. */
export function LightSheet() {
  const time: TimeOfDay = 'night'
  const T = TIME[time]
  const lampX = 1120
  const lampH = 380
  const body = 'M-44 -330 Q0 -346 44 -330 L62 -120 Q0 -104 -62 -120 Z'
  return (
    <svg viewBox="0 0 1600 900" style={{ width: '100%', display: 'block' }}>
      <Sky time={time} x={0} y={0} w={1600} h={620} />
      <Haze time={time} y={560} h={200} />
      <rect x={0} y={600} width={1600} height={300} fill={T.ground} />
      {/* the far layer, then the lamp's pool on the ground */}
      {Array.from({ length: 20 }, (_, i) => <rect key={i} x={i * 84} y={600 - 40 - (i * 37) % 70} width={76} height={110} fill={T.far} />)}
      <Glow x={lampX + 60} y={780} r={LIGHT.glow.lampPool.r(lampH)} color={LAMP.pool} k={LIGHT.glow.lampPool.k} />
      {/* the lamp */}
      <rect x={lampX - 6} y={780 - lampH} width={12} height={lampH} fill={IRON.base} />
      <path d={`M${lampX} ${780 - lampH} q40 -30 70 0`} stroke={IRON.base} strokeWidth={10} fill="none" />
      <rect x={lampX + 48} y={780 - lampH} width={44} height={60} rx={8} fill={LAMP.glass} />
      <Glow x={lampX + 70} y={780 - lampH + 30} r={LIGHT.glow.lampHead.r(lampH)} color={LAMP.glass} k={LIGHT.glow.lampHead.k} />
      {/* a figure: cut shapes, no outline, the rim on the side facing the lamp */}
      <g transform="translate(820 780)">
        <Shadow x={0} y={0} w={SHOT_H.middle * 1.6 * LIGHT.contact.w * 1.2} />
        <RimShape d={body} fill={inLight(CLOTH.leaf.base, time, 0.35)} rim={T.rim} w={LIGHT.rim.close} light={180 + 160} />
        <RimShape d="M-36 -120 L-30 0 L-8 0 L0 -90 L8 0 L30 0 L36 -120 Z" fill={inLight('#2A2234', time, 0.3)} rim={T.rim} w={LIGHT.rim.middle} light={340} />
        <RefFace x={0} y={-400} s={1.15} mood="neutral" yaw={0.35} tone={2} time={time} key={1} />
      </g>
      {/* a brass lota on the ground: rim, shadow */}
      <g transform="translate(400 780)">
        <Shadow x={0} y={0} w={170} />
        <RimShape d="M-70 0 Q-110 -90 -40 -130 L-30 -170 L30 -170 L40 -130 Q110 -90 70 0 Z" fill={inLight(BRASS.base, time, 0.4)} rim={T.rim} w={LIGHT.rim.close} light={330} />
        <Bead x={-20} y={-60} r={14} />
        <Bead x={18} y={-56} r={14} amber />
      </g>
      <Lights blur={LIGHT.bloom.blur} mode="add">
        <rect x={lampX + 52} y={780 - lampH + 6} width={36} height={48} rx={6} fill={LAMP.glass} />
        <circle cx={-20 + 400} cy={-60 + 780} r={10} fill={BEAD.pale[1]} />
        <circle cx={18 + 400} cy={-56 + 780} r={10} fill={BEAD.amber[1]} />
      </Lights>
      <Label x={lampX + 120} y={780 - lampH + 20} text="Key: the lamp" tone="amber" />
      <Label x={930} y={250} text="The rim faces it" to={[868, 372]} />
      <Label x={90} y={650} text="Contact shadow" to={[318, 784]} />
      <Label x={1200} y={860} text="Its pool on the ground" anchor="middle" />
      <Grain x={0} y={0} w={1600} h={900} />
      <Edge />
    </svg>
  )
}

/** The face at close size, in four moods, then turned; and the three shot sizes with the head at 0.27 of the height. */
export function Faces() {
  const moods: [Mood, string, number, [number, number], number][] = [
    ['neutral', 'Neutral', 0.25, [-0.4, 0.3], 0],
    ['worry', 'Worry', 0.25, [-0.6, 0], 0],
    ['look', 'Looks round', 0.95, [1, -0.1], 0],
    ['ease', 'At ease', 0.1, [-0.3, 0.2], 0],
    ['worry', 'Lit by her phone', -0.3, [-0.2, 0.8], 1],
  ]
  return (
    <svg viewBox="0 0 1600 900" style={{ width: '100%', display: 'block' }}>
      <Sky time="night" x={0} y={0} w={1600} h={900} />
      {moods.map(([m, name, yaw, gaze, lit], i) => (
        <g key={i}>
          <RefFace x={170 + i * 315} y={250} s={2.2} mood={m} yaw={yaw} gaze={gaze} tone={[2, 2, 2, 2, 1][i]} lit={lit} time="night" />
          <Label x={170 + i * 315} y={430} text={name} anchor="middle" size={30} tone={lit ? 'amber' : 'cream'} />
        </g>
      ))}
      {/* the three shot sizes, on one ground line */}
      <rect x={0} y={860} width={1600} height={40} fill={TIME.night.ground} />
      {(['wide', 'middle', 'close'] as const).map((k, i) => {
        const h = SHOT_H[k]
        const x = [380, 640, 1040][i]
        const hd = h * HEAD
        const s = hd / 100
        return (
          <g key={k}>
            <Shadow x={x} y={860} w={h * LIGHT.contact.w} />
            <path d={`M${x - h * 0.15} ${860 - h + hd * 0.95} Q${x} ${860 - h + hd * 0.85} ${x + h * 0.15} ${860 - h + hd * 0.95} L${x + h * 0.2} ${860 - h * 0.3} L${x - h * 0.2} ${860 - h * 0.3} Z`} fill={inLight(CLOTH.rose.base, 'night', 0.4)} />
            <path d={`M${x - h * 0.12} ${860 - h * 0.31} L${x - h * 0.09} 860 L${x - h * 0.01} 860 L${x} ${860 - h * 0.2} L${x + h * 0.01} 860 L${x + h * 0.09} 860 L${x + h * 0.12} ${860 - h * 0.31} Z`} fill="#2A2234" />
            <RefFace x={x} y={860 - h + hd / 2} s={s} mood="neutral" yaw={0.2} tone={[0, 3, 1][i]} time="night" />
            <path d={`M${x + h * 0.3} 860 L${x + h * 0.3} ${860 - h}`} stroke={C.muted} strokeWidth={1.5} opacity={0.6} />
            <text x={x + h * 0.3 + 8} y={860 - h + 14} fontFamily={F} fontWeight={800} fontSize={18} fill={C.fg}>{`${k}: ${h}`}</text>
          </g>
        )
      })}
      <text x={1200} y={640} fontFamily={F} fontWeight={700} fontSize={20} fill={C.muted}>Head = 0.31 of the height</text>
      <text x={1200} y={670} fontFamily={F} fontWeight={700} fontSize={20} fill={C.muted}>(about 1 to 3.2) at every size</text>
      <Grain x={0} y={0} w={1600} h={900} />
    </svg>
  )
}

/** Labels: the one style, cream and amber, with and without a leader; and what never to do. */
export function Labels() {
  return (
    <svg viewBox="0 0 1600 900" style={{ width: '100%', display: 'block' }}>
      <Sky time="machine" x={0} y={0} w={1600} h={900} />
      <Glow x={1100} y={560} r={240} color={MODEL.glow} k={0.6} />
      <circle cx={1100} cy={560} r={22} fill={MODEL.core} />
      <Glow x={380} y={600} r={200} color={LAMP.amber} k={0.6} />
      <circle cx={380} cy={600} r={18} fill={BEAD.amber[1]} />
      <Label x={120} y={150} text="BCC, summit night" size={LABEL.size.big} />
      <Label x={120} y={230} text="Sample reports" size={LABEL.size.line} tone="cream" />
      <Label x={380} y={420} text="Tonight" tone="amber" anchor="middle" to={[380, 586]} />
      <Label x={1240} y={360} text="17 models" anchor="start" to={[1112, 546]} />
      <Label x={800} y={820} text="Every report becomes the same 18 signals." long anchor="middle" size={LABEL.size.line} />
      <text x={900} y={150} fontFamily={F} fontWeight={700} fontSize={20} fill={C.muted}>Nunito 800, cream or amber, at least 30 units,</text>
      <text x={900} y={178} fontFamily={F} fontWeight={700} fontSize={20} fill={C.muted}>sentence case, at most four words for a name,</text>
      <text x={900} y={206} fontFamily={F} fontWeight={700} fontSize={20} fill={C.muted}>a soft halo, a leader when it does not touch,</text>
      <text x={900} y={234} fontFamily={F} fontWeight={700} fontSize={20} fill={C.muted}>never a box, never an arrow in the text.</text>
      <Grain x={0} y={0} w={1600} h={900} />
    </svg>
  )
}

/** The grain tile, rendered once to web/public/loop/grain.png (256 px, mid grey noise that tiles). */
export function GrainTile() {
  return (
    <svg width={256} height={256} viewBox="0 0 256 256" style={{ display: 'block' }}>
      <filter id="gt" x="0" y="0" width="256" height="256" filterUnits="userSpaceOnUse">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="2" seed="7" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncR type="linear" slope="1.6" intercept="-0.3" />
          <feFuncG type="linear" slope="1.6" intercept="-0.3" />
          <feFuncB type="linear" slope="1.6" intercept="-0.3" />
          <feFuncA type="linear" slope="0" intercept="1" />
        </feComponentTransfer>
      </filter>
      <rect width="256" height="256" filter="url(#gt)" />
    </svg>
  )
}

export function Page({ children }: { children: ReactNode }) {
  return <div style={{ width: '100vw', minHeight: '100vh', background: C.bg }}>{children}</div>
}

// Keep the tokens this sheet shows in one place, so a lane can find each by name in tokens.ts.
export const SHOWN = { mixLab }
