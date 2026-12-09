// B14 trial, direction 2: "The miniature". BCC as a model on a table, from bcc.json's real footprints, in a tilt-shift light.
// Frame a: beat 1 step 1, 22:05 on the parking road. Frame b: beat 2 step 1, the dark-road report coming apart into five jars.
// A pure picture of t (ms). The table is one plate per camera (world.ts), drawn once; only what moves is drawn each frame.
import { useEffect, useMemo, useState } from 'react'
import { camera, clamp, ease, easeBack, easeOut, mix, seeded, span, type Cam, type V3 } from './proj'
import { DEEP, LAMPS, LAMP_H, NIGHT, PARK, along, plate } from './world'

const FONT = 'Nunito, system-ui, sans-serif'
const CREAM = '#FFF3E6'
const AMBER = '#FFB547'
const SAFETY = '#FF7B8C'
const RED = '#FF3B3B'

// ---- frame a's camera: low over the parking road, ahead of her, on the south kerb ----
const CAM_A: Cam = { eye: [...along(-24, -24), 14] as V3, at: [...along(12, 14), 0] as V3, f: 2500, cx: 800, cy: 420 }
// ---- frame b's camera: on the table beside the board, looking across the model at the hall ----
// ---- frame a opens wide: the whole model on its table, from high over the south-west corner ----
const CAM_W: Cam = { eye: [PARK[0] - 260, PARK[1] - 560, 330], at: [PARK[0] + 10, PARK[1] + 60, 0], f: 1500, cx: 800, cy: 450 }
const WIDE_FOOT = camera(CAM_W).pt([...along(9.5, 2.3), 0] as V3)
const CAM_B: Cam = { eye: [-150, -560, 70], at: [10, 0, 6], f: 1550, cx: 800, cy: 300 }

/** The plate as a bitmap (2x the safe area), made once per camera: an SVG image would be painted again each frame. */
const bitmaps = new Map<string, string>()
function useBitmap(key: string, svg: string): string {
  const [, bump] = useState(0)
  useEffect(() => {
    if (bitmaps.has(key)) return
    const im = new Image()
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = 3200; c.height = 1800
      c.getContext('2d')!.drawImage(im, 0, 0, 3200, 1800)
      c.toBlob((b) => { if (b) { bitmaps.set(key, URL.createObjectURL(b)); bump((n) => n + 1) } })
    }
    im.src = svg
  }, [key, svg])
  return bitmaps.get(key) ?? svg
}

export default function TrialFrame({ frame, t, life }: { frame: 'a' | 'b'; t: number; life?: number }) {
  const lt = life ?? t
  const P = useMemo(() => camera(frame === 'a' ? CAM_A : CAM_B), [frame])
  const svg = useMemo(() => (frame === 'a' ? plate(CAM_A, NIGHT, 'a', [560, 760]) : plate(CAM_B, DEEP, 'b', [-400, -300])), [frame])
  const href = useBitmap(frame, svg)
  const wideSvg = useMemo(() => (frame === 'a' ? plate(CAM_W, NIGHT, 'w', [WIDE_FOOT[1] - 60, WIDE_FOOT[1] + 40]) : ''), [frame])
  const wide = useBitmap(frame === 'a' ? 'w' : 'none', wideSvg || svg)
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" style={{ background: '#17112A' }}>
      <Defs />
      {frame === 'a' ? <FrameA t={t} lt={lt} P={P} href={href} wide={wide} /> : <FrameB t={t} lt={lt} href={href} />}
      {/* grain and a soft vignette: one layer each, over everything */}
      <rect width="1600" height="900" fill="url(#vig)" pointerEvents="none" />
    </svg>
  )
}

function Defs() {
  return (
    <defs>
      <radialGradient id="d2glow"><stop offset="0" stopColor="#FFD08A" stopOpacity=".9" /><stop offset=".25" stopColor="#FFB547" stopOpacity=".35" /><stop offset="1" stopColor="#FFB547" stopOpacity="0" /></radialGradient>
      <radialGradient id="d2screen"><stop offset="0" stopColor="#EAF3FF" stopOpacity=".95" /><stop offset=".35" stopColor="#BFD8FF" stopOpacity=".35" /><stop offset="1" stopColor="#9FC2FF" stopOpacity="0" /></radialGradient>
      <radialGradient id="d2pink"><stop offset="0" stopColor={SAFETY} stopOpacity=".7" /><stop offset="1" stopColor={SAFETY} stopOpacity="0" /></radialGradient>
      <radialGradient id="vig" cx=".5" cy=".48" r=".75"><stop offset=".55" stopColor="#0B0716" stopOpacity="0" /><stop offset="1" stopColor="#0B0716" stopOpacity=".72" /></radialGradient>
      <linearGradient id="d2shadow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#05030B" stopOpacity=".6" /><stop offset="1" stopColor="#05030B" stopOpacity="0" /></linearGradient>
      <linearGradient id="d2glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#CDBFE8" stopOpacity=".22" /><stop offset=".18" stopColor="#FFFFFF" stopOpacity=".32" /><stop offset=".3" stopColor="#CDBFE8" stopOpacity=".06" /><stop offset=".85" stopColor="#CDBFE8" stopOpacity=".1" /><stop offset="1" stopColor="#FFFFFF" stopOpacity=".26" /></linearGradient>
      <radialGradient id="d2scrim"><stop offset="0" stopColor="#0E0A1C" stopOpacity=".75" /><stop offset=".6" stopColor="#0E0A1C" stopOpacity=".45" /><stop offset="1" stopColor="#0E0A1C" stopOpacity="0" /></radialGradient>
      <filter id="d2soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" /></filter>
    </defs>
  )
}

// ============================== frame a ==============================

function FrameA({ t, lt, P, href, wide }: { t: number; lt: number; P: ReturnType<typeof camera>; href: string; wide: string }) {
  // she walks toward us along the north kerb, slows, and stops under the dead lamp
  const dive = ease(span(t, 300, 1400)) // 0: the whole table (held a moment); 1: down on the parking road
  const walkK = easeOut(span(t, 0, 2000))
  const s = mix(9.5, 0.6, walkK)
  const speed = 1 - walkK // how fast she is still going
  const foot = P.pt([...along(s, 2.3), 0] as V3)
  const hpx = P.scale(foot[2]) * 1.62 * 2.3 // her height on screen: 1.62 m at a 2.3 hero scale (figures and props are oversize, as on a model)
  // the camera pushes in on her over the step; the auto at the lens grows faster than the street (near things move more)
  const push = mix(1, 1.06, ease(span(t, 0, 4000)))
  const ox = foot[0], oy = foot[1] - hpx * 0.6
  const at = (x: number, y: number): [number, number] => [ox + (x - ox) * push, oy + (y - oy) * push]
  const lamps = LAMPS.map((l) => ({ ...l, head: P.pt([l.at[0], l.at[1], LAMP_H] as V3) })).filter((l) => l.head[2] > 1)
  // the dead lamp tries once, early, and gives up
  const flick = t < 900 ? [0.35, 0, 0.5, 0, 0, 0.2, 0, 0][Math.floor(t / 110) % 8] : 0
  const phoneOn = ease(span(t, 2950, 3250))
  return (
    <>
    <g transform={`translate(${ox} ${oy}) scale(${push}) translate(${-ox} ${-oy})`}>
      <image href={href} width="1600" height="900" />
      {/* lamp heads: warm, breathing a little each; the dead one grey */}
      {lamps.map((l, i) => {
        const r = P.scale(l.head[2]) * 3.2
        const br = 0.9 + 0.1 * Math.sin(lt / 900 + i * 1.7)
        return l.dead ? (
          <g key={l.s}>
            <ellipse cx={l.head[0]} cy={l.head[1]} rx={r * 0.22} ry={r * 0.12} fill="#4B4560" />
            {flick > 0 && <circle cx={l.head[0]} cy={l.head[1]} r={r * 0.8} fill="url(#d2glow)" opacity={flick} />}
          </g>
        ) : (
          <g key={l.s}>
            <circle cx={l.head[0]} cy={l.head[1]} r={r * br} fill="url(#d2glow)" />
            <ellipse cx={l.head[0]} cy={l.head[1]} rx={r * 0.2} ry={r * 0.1} fill="#FFE7B8" />
          </g>
        )
      })}
      <FarLife lt={lt} P={P} />
      {/* her long shadow, thrown toward us by the lamp behind her */}
      <path d={`M${foot[0] - hpx * 0.1} ${foot[1]} L${foot[0] + hpx * 0.08} ${foot[1]} L${foot[0] - hpx * 0.55} ${foot[1] + hpx * 0.62} L${foot[0] - hpx * 0.98} ${foot[1] + hpx * 0.5} Z`} fill="url(#d2shadow)" />
      <ellipse cx={foot[0]} cy={foot[1]} rx={hpx * 0.13} ry={hpx * 0.025} fill="#05030B" opacity=".55" />
      <g transform={`translate(${foot[0]} ${foot[1]}) scale(${hpx / 100})`}>
        <Woman t={t} lt={lt} speed={speed} />
      </g>
      {/* the phone's light, the only light on her face */}
      {phoneOn > 0 && <circle cx={foot[0] - hpx * 0.07} cy={foot[1] - hpx * 0.74} r={hpx * 0.2} fill="url(#d2screen)" opacity={phoneOn * (0.75 + 0.05 * Math.sin(lt / 300))} style={{ mixBlendMode: 'screen' }} />}
    </g>
    <g transform={`translate(${ox} ${oy}) scale(${1 + (push - 1) * 2.4}) translate(${-ox} ${-oy})`}><image href={AUTO} x={1180} y={600} width="560" height="420" /></g>
    {dive < 1 && <WideOpen dive={dive} wide={wide} to={at(...(P.pt([...along(9.5, 2.3), 0] as V3).slice(0, 2) as [number, number]))} />}
    <Report t={t} x={at(foot[0] - hpx * 0.07, 0)[0]} y={at(0, foot[1] - hpx * 0.7)[1]} />
    <Label x={64} y={96} text="BCC, summit night" sub="22:05, the parking road" k={ease(span(t, 200, 900))} />
    </>
  )
}

/** The opening: the whole model on its table, then a dive to the parking road that dissolves into the close plate. */
function WideOpen({ dive, wide, to }: { dive: number; wide: string; to: [number, number] }) {
  const z = Math.pow(9, dive) // the wide plate grows about her spot until it hands over
  const x = mix(WIDE_FOOT[0], to[0], dive), y = mix(WIDE_FOOT[1], to[1], dive)
  return (
    <g opacity={1 - span(dive, 0.55, 1)} transform={`translate(${x} ${y}) scale(${z}) translate(${-WIDE_FOOT[0]} ${-WIDE_FOOT[1]})`}>
      <image href={wide} width="1600" height="900" />
      <circle cx={WIDE_FOOT[0]} cy={WIDE_FOOT[1]} r={10} fill="url(#d2pink)" opacity={1 - dive} />
    </g>
  )
}

/** Small life far off: people at the hall's door, an auto on the main road. Quiet, behind the lead. */
function FarLife({ lt, P }: { lt: number; P: ReturnType<typeof camera> }) {
  const r = seeded(7)
  const people = Array.from({ length: 0 }, (_, i) => {
    const q = along(14 + r() * 50 + Math.sin(lt / 2400 + i) * 0.8 - lt / 2000, 11 + r() * 10)
    const p = P.pt([q[0], q[1], 0])
    return { p, c: ['#E7A23B', '#B8325F', '#7ED8B2', '#E8E0D0', '#5EC4F2'][i % 5], i }
  }).filter((q) => q.p[2] > 1)
  return (
    <g opacity=".85">
      {people.map(({ p, c, i }) => {
        const h = P.scale(p[2]) * 1.62 * 1.9
        return (
          <g key={i} transform={`translate(${p[0]} ${p[1]})`}>
            <rect x={-h * 0.14} y={-h * 0.82} width={h * 0.28} height={h * 0.7} rx={h * 0.1} fill={c} opacity=".7" />
            <circle cy={-h * 0.92} r={h * 0.11} fill="#3A2630" />
          </g>
        )
      })}

    </g>
  )
}

/** Her: a saree in rani pink with a marigold border, the pallu over her left shoulder, a cloth bag; 100 units tall, feet at 0. */
function Woman({ t, lt, speed }: { t: number; lt: number; speed: number }) {
  const ph = (t / 1000) * 2 * Math.PI * 1.05
  const stride = Math.sin(ph) * speed
  const bob = -Math.abs(Math.cos(ph)) * 1.6 * speed
  // she looks behind her: a small dip first (anticipation), then the turn; back to the phone after a held beat
  const look = easeBack(span(t, 2050, 2450)) * (1 - ease(span(t, 2950, 3300)))
  const dip = Math.sin(span(t, 1900, 2100) * Math.PI) * 1.2
  const lift = ease(span(t, 2850, 3300)) // the phone comes up
  const lit = ease(span(t, 2950, 3250))
  const breathe = Math.sin(lt / 700) * 0.4
  // the pallu answers late: it swings when she turns and settles
  const pall = Math.sin(span(t, 2150, 3100) * Math.PI * 2.2) * (1 - span(t, 2150, 3100)) * 6 + stride * 2.5
  const skinDark = '#5A3934', skinLit = '#F0C7AE'
  const face = mixHex(skinDark, skinLit, lit * (1 - look * 0.6))
  const fx = mix(-3.2, 4.6, look) // the face's features slide as the head turns
  const hand: [number, number] = [mix(-10 - stride * 4, -6.5, lift), mix(-44, -63, lift)]
  return (
    <g transform={`translate(0 ${bob + dip * 0.6})`}>
      {/* feet, peeping under the hem */}
      <ellipse cx={-3 + stride * 4} cy={-0.8} rx="3.4" ry="1.4" fill="#2A1A20" />
      <ellipse cx={4 - stride * 4} cy={-0.8} rx="3.4" ry="1.4" fill="#2A1A20" />
      {/* the far arm, behind */}
      <path d={`M7 -68 Q${11 + stride * 3} -55 ${9 + stride * 5} -42`} stroke="#4A302C" strokeWidth="4.2" strokeLinecap="round" fill="none" />
      {/* the saree: pleats in front, a border at the hem */}
      <path d={`M-9 -70 Q-13 -40 ${-15 - stride * 2} -2 L${15 - stride * 2} -2 Q12 -40 9 -70 Z`} fill="#A82A55" />
      <path d={`M-2 -46 L${-4 - stride * 2} -2 M2 -46 L${1 - stride * 1.5} -2 M5 -46 L${6 - stride} -2`} stroke="#7E1C40" strokeWidth="1" opacity=".7" />
      <path d={`M${-15 - stride * 2} -2 L${15 - stride * 2} -2 L${14.5 - stride * 2} -6 L${-14.5 - stride * 2} -6 Z`} fill="#E9A23B" />
      {/* blouse and waist */}
      <path d="M-9 -72 Q0 -75 9 -72 L9 -60 Q0 -58 -9 -60 Z" fill="#6E2A4E" />
      <path d="M-8.5 -60 Q0 -57.5 8.5 -60 L8 -55 Q0 -53 -8 -55 Z" fill={mixHex('#4A302C', '#8E5A48', lit * 0.5)} />
      {/* the bag on her far shoulder */}
      <path d="M6 -70 L12 -48" stroke="#3A2A20" strokeWidth="1.2" />
      <rect x="8" y="-50" width="9" height="11" rx="2" fill="#2E6F6A" />
      {/* the pallu: over the left shoulder and down her back, the soft thing that arrives late */}
      <path d={`M-9 -72 Q-3 -78 4 -73 L${-2 + pall * 0.3} -60 Q${-12 + pall} -40 ${-17 + pall * 1.3} -22 L${-22 + pall * 1.4} -26 Q${-17 + pall * 0.6} -50 -11 -66 Z`} fill="#C23A66" />
      <path d={`M${-17 + pall * 1.3} -22 L${-22 + pall * 1.4} -26 L${-23 + pall * 1.4} -23 L${-18 + pall * 1.3} -19 Z`} fill="#E9A23B" />
      {/* the near arm: swings while she walks, then brings the phone up */}
      <path d={`M-7 -69 Q${mix(-14, -16, lift)} ${mix(-56, -60, lift)} ${hand[0]} ${hand[1]}`} stroke={mixHex('#4A302C', '#B98670', lit * 0.6)} strokeWidth="4.4" strokeLinecap="round" fill="none" />
      <g transform={`translate(${hand[0]} ${hand[1]}) rotate(${mix(70, -12, lift)})`}>
        <rect x="-2.6" y="-5" width="5.2" height="9" rx="1" fill="#15101E" />
        <rect x="-2" y="-4.3" width="4" height="7.6" rx=".6" fill={mixHex('#1A1628', '#E7F1FF', lit)} />
        <circle cx="0" cy="1.8" r="2.1" fill={mixHex('#4A302C', '#E8B49A', lit)} />
      </g>
      {/* neck and head: a big readable head, three-quarter */}
      <rect x="-2.4" y={-78 + breathe * 0.2} width="4.8" height="6" fill={face} />
      <g transform={`translate(${look * 1.2} ${-88 + breathe * 0.3}) rotate(${mix(-2, 6, look) - dip * 3})`}>
        {/* hair: a bun at the back, turning with her */}
        <circle cx={mix(7, -6, look)} cy="-3" r="5.2" fill="#140C16" />
        <ellipse cx="0" cy="0" rx="10.4" ry="11.6" fill={face} />
        <path d={`M-10.4 -1 Q-11 -12 0 -12.4 Q11 -12 10.6 -1 Q${mix(6, -2, look)} -7 ${mix(-1, 4, look)} -9 Q${mix(-6, 0, look)} -7 -10.4 -1 Z`} fill="#140C16" />
        <path d={`M${mix(9, -10, look)} -4 Q${mix(11.5, -12, look)} 4 ${mix(8, -8, look)} 10`} stroke="#140C16" strokeWidth="2.4" fill="none" />
        {/* the face: brows up (she is uneasy), eyes, nose, a small closed mouth */}
        <g transform={`translate(${fx} 0)`} opacity={1 - look * 0.35}>
          <path d="M-6.6 -3.6 Q-4.6 -5.4 -2.6 -4.2 M1.8 -4.4 Q3.8 -5.6 5.6 -3.8" stroke="#1C1014" strokeWidth=".9" fill="none" strokeLinecap="round" />
          <ellipse cx="-4.4" cy="-0.6" rx="1.9" ry="1.5" fill={mixHex('#3A2428', '#FFF7EE', 0.35 + lit * 0.65)} />
          <ellipse cx="3.6" cy="-0.6" rx="1.8" ry="1.5" fill={mixHex('#3A2428', '#FFF7EE', 0.35 + lit * 0.65)} />
          <circle cx={-4.4 + mix(0.4, 0.9, look) - lift * 0.5} cy={-0.4 + lift * 0.5} r=".95" fill="#120A0E" />
          <circle cx={3.6 + mix(0.4, 0.9, look) - lift * 0.5} cy={-0.4 + lift * 0.5} r=".95" fill="#120A0E" />
          <path d="M-0.2 0.6 Q-1.2 3.4 0.4 3.6" stroke={mixHex('#2A1A1C', '#A06A58', lit)} strokeWidth=".7" fill="none" />
          <path d="M-2.4 6.4 Q-0.4 5.6 1.8 6.4" stroke="#5A2A30" strokeWidth=".9" fill="none" strokeLinecap="round" />
        </g>
        <circle cx={mix(8.6, -9.6, look)} cy="3.2" r=".9" fill="#E9B85A" />
      </g>
      {/* a warm rim from the lamp behind her, on her far edge */}
      <path d={`M${10 + look} -96 Q${13 + look} -86 9 -76 M9 -70 Q${13 - stride} -40 ${15 - stride * 2} -4`} stroke="#FFB45C" strokeWidth="1" fill="none" opacity=".75" strokeLinecap="round" />
    </g>
  )
}

/** Her report: a spark leaves the phone, rises on an arc and opens into the card, in the women's-safety colour. */
function Report({ t, x, y }: { t: number; x: number; y: number }) {
  const go = span(t, 3300, 3950)
  if (go <= 0) return null
  const k = easeOut(go)
  const open = easeBack(span(t, 3550, 4000))
  const px = mix(x, 64, k), py = mix(y, 268, k) - Math.sin(k * Math.PI) * 60
  return (
    <g>
      {/* the trail of the arc */}
      <path d={`M${x} ${y} Q${x - 120} ${y - 160} ${px + 200 * open} ${py + 140 * open}`} stroke={SAFETY} strokeWidth="2" fill="none" opacity={0.35 * (1 - span(t, 3900, 4600))} strokeDasharray="2 7" />
      <circle cx={px + 200 * open} cy={py + 140 * open} r={26} fill="url(#d2pink)" opacity={1 - open * 0.5} />
      <g transform={`translate(${px} ${py}) scale(${Math.max(0.05, open) * 0.86}) rotate(${mix(-8, -2.5, open)})`} opacity={clamp(open * 3)}>
        <rect x="-8" y="-6" width="520" height="190" rx="14" fill="#05030B" opacity=".35" transform="translate(10 14)" />
        <rect x="-8" y="-6" width="520" height="190" rx="14" fill="#FFF3E6" />
        <rect x="-8" y="-6" width="10" height="190" rx="4" fill={SAFETY} />
        <text x="22" y="42" fontFamily={FONT} fontWeight="800" fontSize="30" fill="#2A1A30">Street lights are off on</text>
        <text x="22" y="80" fontFamily={FONT} fontWeight="800" fontSize="30" fill="#2A1A30">the BCC parking road.</text>
        <text x="22" y="118" fontFamily={FONT} fontWeight="800" fontSize="30" fill="#2A1A30">It feels unsafe to walk.</text>
        <text x="22" y="164" fontFamily={FONT} fontWeight="700" fontSize="28" fill="#A23A55" style={{ fontVariantNumeric: 'tabular-nums' }}>22:05</text>
      </g>
    </g>
  )
}

/** A parked auto, right at the lens: soft, out of focus, so the miniature reads. One image, blurred once. */
const AUTO = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 420" width="560" height="420"><defs><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter></defs><g filter="url(#s)" transform="translate(300 330)"><path d="M-260 140 L-250 -150 Q-200 -250 -40 -250 L80 -240 Q150 -200 170 -90 L190 140 Z" fill="#1D1A0E"/><path d="M-245 -140 Q-195 -235 -40 -238 L70 -230 Q120 -200 135 -150 Z" fill="#2E3A1E"/><path d="M-250 -110 L180 -90 L190 140 L-260 140 Z" fill="#C79A1C" opacity=".85"/><circle cx="-150" cy="60" r="60" fill="#0B0910"/><circle cx="150" cy="-70" r="22" fill="#FFD27A" opacity=".5"/></g></svg>`)

function Label({ x, y, text, sub, k }: { x: number; y: number; text: string; sub?: string; k: number }) {
  return (
    <g opacity={k} transform={`translate(${x} ${y + (1 - k) * 8})`} fontFamily={FONT}>
      <ellipse cx="190" cy="12" rx="330" ry="90" fill="url(#d2scrim)" />
      <text fontWeight="900" fontSize="44" fill={CREAM}>{text}</text>
      {sub && <text y="44" fontWeight="800" fontSize="28" fill={AMBER}>{sub}</text>}
    </g>
  )
}

function mixHex(a: string, b: string, k: number) {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
  const x = h(a), y = h(b)
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * clamp(k)).toString(16).padStart(2, '0')).join('')
}

// ============================== frame b ==============================

const JARS = [
  { name: 'Recent reports', lines: ['Recent', 'reports'], n: 6, x: 250, y: 790, w: 170, h: 200, shape: 'tall' },
  { name: 'Time', lines: ['Time'], n: 3, x: 520, y: 800, w: 160, h: 165, shape: 'round' },
  { name: "The city's calendar", lines: ["The city's", 'calendar'], n: 3, x: 790, y: 790, w: 150, h: 180, shape: 'box' },
  { name: 'Weather', lines: ['Weather'], n: 3, x: 1060, y: 800, w: 150, h: 170, shape: 'dome' },
  { name: 'The city right now', lines: ['The city', 'right now'], n: 3, x: 1335, y: 790, w: 170, h: 190, shape: 'flask' },
] as const

function FrameB({ t, lt, href }: { t: number; lt: number; href: string }) {
  const mark = ease(span(t, 150, 750)) // the red highlight sweeps across the place's words
  const peel = easeOut(span(t, 850, 1150)) // anticipation: the piece peels up
  const fly = ease(span(t, 1150, 2050))
  const burst = span(t, 2000, 2900)
  const j = JARS[0]
  const from: [number, number] = [612, 300], to: [number, number] = [j.x - 120, j.y - j.h - 40]
  const fx = mix(from[0], to[0], fly), fy = mix(from[1], to[1], fly) - Math.sin(fly * Math.PI) * 230 - peel * 26
  return (
    <g>
      <image href={href} width="1600" height="900" />
      {/* the table's near edge, where the machine is built: a lamp's warm pool on the wood */}
      <path d="M0 610 L1600 580 L1600 900 L0 900 Z" fill="#2B1B27" />
      <path d="M0 610 L1600 580" stroke="#6E4A55" strokeWidth="2" opacity=".6" />
      <ellipse cx="800" cy="760" rx="760" ry="170" fill="url(#d2glow)" opacity=".3" />
      {/* the report, standing in its clip */}
      <g transform="translate(560 196) rotate(-2.5)">
        <rect x="10" y="18" width="560" height="250" rx="16" fill="#05030B" opacity=".45" />
        <rect width="560" height="250" rx="16" fill="#FFF3E6" />
        <rect width="12" height="250" rx="5" fill={SAFETY} />
        <rect x={42} y={92} width={360 * mark} height={44} rx="6" fill={RED} opacity={0.85 * (1 - span(t, 850, 1000))} />
        {peel > 0 && <rect x={42} y={92} width={360} height={44} rx="6" fill="none" stroke="#C9AEDC" strokeWidth="2" strokeDasharray="7 6" />}
        <text x="44" y="70" fontFamily={FONT} fontWeight="800" fontSize="34" fill="#2A1A30">Street lights are off on the</text>
        <text x="44" y="125" fontFamily={FONT} fontWeight="800" fontSize="34" fill={peel > 0 ? 'none' : mark > 0.6 ? '#FFFFFF' : '#2A1A30'}>BCC parking road.</text>
        <text x="44" y="180" fontFamily={FONT} fontWeight="800" fontSize="34" fill="#2A1A30">It feels unsafe to walk.</text>
        <text x="44" y="228" fontFamily={FONT} fontWeight="800" fontSize="30" fill="#A23A55" style={{ fontVariantNumeric: 'tabular-nums' }}>22:05</text>
        <rect x="250" y="-26" width="70" height="40" rx="6" fill="#8C6A3A" />
        <rect x="262" y="-18" width="46" height="10" rx="3" fill="#C9A060" />
      </g>
      <path d="M850 446 L850 520 M790 520 L910 520" stroke="#8C6A3A" strokeWidth="9" strokeLinecap="round" />
      {/* the jars: each its own shape, lit by what it holds */}
      {JARS.map((jar, i) => <Jar key={jar.name} jar={jar} filled={i === 0 ? burst : 0} lt={lt} i={i} />)}
      {/* the piece in flight, then its beads */}
      {peel > 0 && burst < 0.3 && <path d={`M${from[0]} ${from[1]} Q${mix(from[0], fx, 0.5)} ${Math.min(from[1], fy) - 120 * fly} ${fx} ${fy}`} stroke={RED} strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" fill="none" opacity=".7" />}
      {peel > 0 && burst < 0.3 && (
        <g opacity={1 - span(burst, 0, 0.3)} transform={`translate(${fx} ${fy}) rotate(${mix(-3, 14, fly) + Math.sin(fly * 9) * 3 * (1 - fly)}) scale(${mix(1, 0.6, fly)})`}>
          <rect x="-8" y="-38" width="360" height="50" rx="7" fill={RED} />
          <text x="4" y="0" fontFamily={FONT} fontWeight="800" fontSize="34" fill="#FFFFFF">BCC parking road.</text>
        </g>
      )}
      {burst > 0 && Array.from({ length: j.n }, (_, i) => {
        // a group arrives as a group: the first quickly, the rest in a rush, the last late
        const delay = [0, 0.14, 0.2, 0.25, 0.3, 0.52][i]
        const k = clamp((burst - delay) / 0.4)
        if (k <= 0) return null
        const rest: [number, number] = [j.x + ((i % 3) - 1) * 40, j.y - 24 - Math.floor(i / 3) * 34]
        const bx = mix(to[0] + 120 + (i - 2.5) * 10, rest[0], easeOut(k)), by = mix(to[1], rest[1], k * k)
        return <g key={i}><circle cx={bx} cy={by} r="34" fill="url(#d2glow)" opacity=".75" /><circle cx={bx} cy={by} r="14" fill={i === 0 ? AMBER : '#F1E4FF'} /><circle cx={bx - 4} cy={by - 4} r="4" fill="#FFFFFF" opacity=".7" /></g>
      })}
      <Label x={64} y={92} text="One report, taken apart" sub="Claude reads the words" k={ease(span(t, 0, 500))} />
    </g>
  )
}

function Jar({ jar, filled, lt, i }: { jar: (typeof JARS)[number]; filled: number; lt: number; i: number }) {
  const { x, y, w, h, shape, name } = jar
  const glow = 0.25 + filled * 0.6 + Math.sin(lt / 800 + i) * 0.04
  const body =
    shape === 'tall' ? `M${x - w / 2} ${y - h + 22} Q${x - w / 2} ${y} ${x - w / 2 + 14} ${y} L${x + w / 2 - 14} ${y} Q${x + w / 2} ${y} ${x + w / 2} ${y - h + 22} Z`
    : shape === 'round' ? `M${x - w * 0.3} ${y - h} Q${x - w * 0.62} ${y - h * 0.6} ${x - w / 2} ${y - h * 0.25} Q${x - w * 0.4} ${y} ${x} ${y} Q${x + w * 0.4} ${y} ${x + w / 2} ${y - h * 0.25} Q${x + w * 0.62} ${y - h * 0.6} ${x + w * 0.3} ${y - h} Z`
    : shape === 'box' ? `M${x - w / 2} ${y - h} L${x + w / 2} ${y - h} L${x + w / 2} ${y} L${x - w / 2} ${y} Z`
    : shape === 'dome' ? `M${x - w / 2} ${y} L${x - w / 2} ${y - h * 0.5} Q${x - w / 2} ${y - h} ${x} ${y - h} Q${x + w / 2} ${y - h} ${x + w / 2} ${y - h * 0.5} L${x + w / 2} ${y} Z`
    : `M${x - 18} ${y - h} L${x + 18} ${y - h} L${x + 18} ${y - h * 0.55} L${x + w / 2} ${y - 8} Q${x + w / 2} ${y} ${x + w / 2 - 10} ${y} L${x - w / 2 + 10} ${y} Q${x - w / 2} ${y} ${x - w / 2} ${y - 8} L${x - 18} ${y - h * 0.55} Z`
  return (
    <g>
      <ellipse cx={x} cy={y + 4} rx={w * 0.62} ry="12" fill="#05030B" opacity=".5" />
      <ellipse cx={x} cy={y - h * 0.35} rx={w * 0.9} ry={h * 0.6} fill="url(#d2glow)" opacity={glow * 0.6} />
      <path d={body} fill="#1E1630" opacity=".55" />
      <path d={body} fill="url(#d2glass)" stroke="#E6D9FF" strokeOpacity=".45" strokeWidth="2" />
      <JarIcon shape={shape} x={x} y={y - h * 0.5} />
      {Array.from({ length: jar.n }, (_, k) => <circle key={k} cx={x + ((k % 3) - 1) * 40} cy={y - 24 - Math.floor(k / 3) * 34} r="13" fill="none" stroke="#E6D9FF" strokeOpacity=".35" strokeWidth="2" strokeDasharray="3 4" />)}
      {shape !== 'flask' && <rect x={x - w * 0.5 + 6} y={y - h - 10} width={w - 12} height="12" rx="4" fill="#8C6A3A" />}
      <text x={x} y={y + 40} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="28" fill={CREAM} aria-label={name}>{jar.lines.map((l, k) => <tspan key={k} x={x} dy={k ? 30 : 0}>{l}</tspan>)}</text>
    </g>
  )
}

function JarIcon({ shape, x, y }: { shape: string; x: number; y: number }) {
  const st = { stroke: '#E6D9FF', strokeWidth: 3, fill: 'none', strokeLinecap: 'round' as const, opacity: 0.5 }
  if (shape === 'tall') return <path {...st} d={`M${x} ${y + 18} Q${x - 20} ${y - 6} ${x - 14} ${y - 18} Q${x} ${y - 34} ${x + 14} ${y - 18} Q${x + 20} ${y - 6} ${x} ${y + 18} M${x} ${y - 8} m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0`} />
  if (shape === 'round') return <g {...st}><circle cx={x} cy={y} r="24" /><path d={`M${x} ${y - 14} L${x} ${y} L${x + 11} ${y + 7}`} /></g>
  if (shape === 'box') return <g {...st}><rect x={x - 26} y={y - 22} width="52" height="46" rx="4" /><path d={`M${x - 26} ${y - 8} L${x + 26} ${y - 8} M${x - 14} ${y - 30} L${x - 14} ${y - 16} M${x + 14} ${y - 30} L${x + 14} ${y - 16}`} /></g>
  if (shape === 'dome') return <path {...st} d={`M${x - 26} ${y + 10} Q${x - 30} ${y - 10} ${x - 10} ${y - 10} Q${x - 4} ${y - 26} ${x + 12} ${y - 18} Q${x + 30} ${y - 16} ${x + 26} ${y + 10} Z`} />
  return <path {...st} d={`M${x - 26} ${y + 30} L${x - 26} ${y + 6} L${x - 12} ${y + 6} L${x - 12} ${y - 8} L${x + 4} ${y - 8} L${x + 4} ${y + 14} L${x + 24} ${y + 14} L${x + 24} ${y + 30} M${x + 16} ${y + 14} L${x + 16} ${y - 18} L${x + 26} ${y - 18}`} />
}
