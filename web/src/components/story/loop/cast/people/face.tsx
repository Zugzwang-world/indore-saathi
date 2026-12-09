// The head (B14 CAST-P): d3's acting in d1's light. Drawn about the head's centre, facing right. The head turns on a
// sphere (yaw), so eyes, nose and mouth slide round it instead of popping; eyes have whites, irises and a catchlight;
// brows worry (inner ends lift) and ease; the mouth smiles, frowns and opens. No ink outlines: cut shapes, each in its
// own colour. `paint` gives every colour its light (the night, the phone on the face), or the rim's colour in the rim
// pass, where only the silhouette is drawn.
import { useId } from 'react'
import { clamp01, j, mix, type Pose } from '../things/base'
import { LOOK, mixC, toneOf } from './look'

export type HairKind = 'short' | 'braid' | 'bun' | 'cap' | 'helmet'

export interface HeadDress {
  skin: string
  hair: string
  hairKind: HairKind
  hat?: string
  /** A band round the cap (traffic police). */
  band?: string
  beard?: boolean
  earrings?: boolean
}

/** Head size: an ellipse RX by RY about its centre; the sphere the features sit on has radius R. */
export const RX = 29
export const RY = 32
const R = 29

const f1 = (n: number) => n.toFixed(1)

/** The head's yaw from the pose's turn: 0 three-quarter to the right, 1 profile, -1 looking back over the shoulder. */
export const yawOf = (p?: Pose) => Math.max(-0.85, Math.min(1.42, 0.5 + 0.95 * j(p, 'turn')))

export function Head({ d, p, paint, base, light, lod = 1 }: {
  d: HeadDress
  p?: Pose
  /** A colour as this pass and this light draw it. */
  paint: (c: string) => string
  /** The colour pass (false: the rim pass, silhouette only). */
  base: boolean
  /** The phone's light on the face, 0..1. */
  light: number
  /** Detail: 1 every feature, 0 (a wide shot) eyes, brows and a mouth only. */
  lod?: number
}) {
  const uid = 'pf' + useId().replace(/:/g, '')
  const yaw = yawOf(p)
  const s = Math.sin(yaw)
  const c = Math.cos(yaw)
  const X = (th: number, r = R) => r * Math.sin(yaw + th) + 2 * s
  const V = (th: number) => Math.cos(yaw + th)
  const long = d.hairKind === 'braid' || d.hairKind === 'bun'
  const hairC = paint(d.hair)
  const skin = paint(d.skin)
  const hatted = d.hairKind === 'cap' || d.hairKind === 'helmet'

  // the hair behind the face: a little larger than the head, shifted to the back of the head
  const hb = long ? { cx: -3 * s, cy: -3, rx: 31.5, ry: 34.5 } : { cx: -2.5 * s, cy: -2.5, rx: 30.5, ry: 33.5 }
  // the front hair: from one side of the hair's ellipse over the top to the other, back along the hairline
  const front = -0.32
  const back = long ? 0.5 : 0.18
  const wR = clamp01(0.5 - s * 1.6)
  const aR = mix(front, back, wR)
  const aL = mix(front, back, 1 - wR)
  const L = [hb.cx - hb.rx * Math.cos(aL), hb.cy + hb.ry * Math.sin(aL)]
  const Rt = [hb.cx + hb.rx * Math.cos(aR), hb.cy + hb.ry * Math.sin(aR)]
  const big = aL + aR > 0 ? 1 : 0
  const part = [X(0, R * 0.5) + (long ? 0 : 6 * s), long ? -27 : -25]
  const cap =
    `M${f1(L[0])} ${f1(L[1])}A${hb.rx} ${hb.ry} 0 ${big} 1 ${f1(Rt[0])} ${f1(Rt[1])}` +
    `C${f1(Rt[0] - 3)} ${f1(Rt[1] - 12)} ${f1(part[0] + 12)} ${f1(part[1] + (long ? 4 : 1))} ${f1(part[0])} ${f1(part[1])}` +
    `C${f1(part[0] - 12)} ${f1(part[1] + (long ? 4 : 1))} ${f1(L[0] + 3)} ${f1(L[1] - 12)} ${f1(L[0])} ${f1(L[1])}Z`

  // expression
  const brow = j(p, 'brow')
  const worry = Math.max(0, brow)
  const ease = Math.max(0, -brow)
  const wide = clamp01(worry * 0.7 + j(p, 'wide'))
  const lid = clamp01(j(p, 'lid') + ease * 0.14 + Math.max(0, j(p, 'eyesY')) * 0.38 + clamp01(j(p, 'blink')))
  const mouth = j(p, 'mouth')
  const jaw = clamp01(Math.max(j(p, 'jaw'), mouth <= 0 ? worry * 0.1 : 0))
  const gx = (j(p, 'eyes') * 2.4 + s * 0.8)
  const gy = j(p, 'eyesY') * 2.5

  const ears = [-1.62, 1.62].filter((th) => V(th) > 0.05)
  const eyes = [-0.46, 0.46].filter((th) => V(th) > 0.14)

  return (
    <g>
      {/* behind the face: long hair down to the neck, a bun, the hair's back */}
      {long && <ellipse cx={f1(-3 - 17 * s)} cy={12} rx={19} ry={27} fill={hairC} />}
      {d.hairKind === 'bun' && <circle cx={f1(-27 * s - 2)} cy={-17} r={12.5} fill={hairC} />}
      {!hatted && <ellipse cx={f1(hb.cx)} cy={hb.cy} rx={hb.rx} ry={hb.ry} fill={hairC} />}
      {hatted && <ellipse cx={f1(hb.cx)} cy={hb.cy + 2} rx={hb.rx - 0.5} ry={hb.ry - 2} fill={hairC} />}
      {/* the face: skin, tangent to the hair on the face's side, and the jaw */}
      <ellipse cx={f1(3.5 * s)} cy={1} rx={RX - 0.5} ry={RY} fill={skin} />
      <ellipse cx={f1(10 * s)} cy={15} rx={19} ry={15.5} fill={skin} />
      {base && lod > 0 && ears.map((th) => (
        <g key={th}>
          <ellipse cx={f1(X(th, 28))} cy={3} rx={f1(2.6 + 3.6 * V(th))} ry={7.5} fill={skin} />
          {lod > 1 && <ellipse cx={f1(X(th, 28) + 0.6 * Math.sign(Math.sin(yaw + th)))} cy={3.5} rx={f1(1 + 1.6 * V(th))} ry={4} fill={paint(toneOf(d.skin).shade)} />}
          {lod > 1 && d.earrings && <circle cx={f1(X(th, 28))} cy={12.5} r={3.2} fill={paint(LOOK.gold)} />}
        </g>
      ))}
      {base && <Features lod={lod} d={d} X={X} V={V} s={s} c={c} paint={paint} eyes={eyes} worry={worry} ease={ease} wide={wide} lid={lid} mouth={mouth} jaw={jaw} gx={gx} gy={gy} />}
      {/* the phone's warm light: a pool on the lower face, from below and in front, over the beard and the features alike */}
      {base && light > 0.01 && (
        <g>
          <defs>
            <radialGradient id={uid} cx="0.66" cy="0.92" r="0.72">
              <stop offset="0" stopColor={LOOK.onFace} stopOpacity={0.5 * light} />
              <stop offset="0.6" stopColor={LOOK.onFace} stopOpacity={0.18 * light} />
              <stop offset="1" stopColor={LOOK.onFace} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx={f1(5 * s)} cy={4} rx={RX} ry={RY - 1} fill={`url(#${uid})`} />
        </g>
      )}
      {/* the front hair, then a cap or a hard hat */}
      {!hatted && <path d={cap} fill={hairC} />}
      {base && !hatted && <path d={`M${f1(hb.cx - 10)} ${f1(hb.cy - 29)}Q${f1(hb.cx + 6)} ${f1(hb.cy - 33)} ${f1(hb.cx + 19)} ${f1(hb.cy - 25)}`} fill="none" stroke={paint(LOOK.hairSheen)} strokeWidth={2.2} strokeLinecap="round" opacity={0.8} />}
      {d.hairKind === 'cap' && <Cap s={s} color={paint(d.hat ?? d.hair)} band={d.band && paint(d.band)} brim={paint(toneOf(d.hat ?? d.hair).shade)} />}
      {d.hairKind === 'helmet' && <HardHat s={s} color={paint(d.hat ?? LOOK.cream)} rim={paint(toneOf(d.hat ?? LOOK.cream).shade)} base={base} />}
    </g>
  )
}

function Features({ lod, d, X, V, s, c, paint, eyes, worry, ease, wide, lid, mouth, jaw, gx, gy }: {
  lod: number; d: HeadDress; X: (th: number, r?: number) => number; V: (th: number) => number; s: number; c: number
  paint: (c: string) => string; eyes: number[]; worry: number; ease: number; wide: number; lid: number; mouth: number; jaw: number; gx: number; gy: number
}) {
  const hair = paint(d.hair)
  const lash = paint(LOOK.lid)
  const skinShade = paint(mixC(d.skin, toneOf(d.skin).shade, 0.55))
  const lidSkin = paint(mixC(d.skin, toneOf(d.skin).shade, 0.15))
  const fem = d.earrings
  const mx = X(0, R * 0.88)
  const my = 19
  const mw = (3.6 + 4.2 * Math.abs(c)) * (1 - 0.25 * worry * (mouth < 0 ? 1 : 0))
  return (
    <g>
      {/* cheeks (close only, as ART's FACE_LOD has it) */}
      {lod > 1 && [-0.78, 0.78].filter((th) => V(th) > 0.25).map((th) => (
        <ellipse key={th} cx={f1(X(th, R * 0.78))} cy={10} rx={f1(5.8 * V(th))} ry={3.4} fill={paint(LOOK.blush)} opacity={fem ? 0.3 : 0.18} />
      ))}
      {/* the eyes: white, iris, pupil, catchlight; the upper lid over them, its lash line; then the brow */}
      {eyes.map((th) => {
        const v = V(th)
        const ex = X(th, R * 0.96)
        const ey = -3
        const w = 2.4 + 4.8 * v
        const hU0 = 6.6 * (1 + 0.22 * wide)
        const hU = hU0 * (1 - lid)
        const hD = 5.2 * (1 + 0.1 * wide)
        const r = Math.min(4.5, (hU0 + hD) * 0.4)
        const ix = ex + Math.max(-w + r * 0.7, Math.min(w - r * 0.7, gx))
        const iy = ey + gy - 0.4
        const inner = Math.sign(-th) // towards the nose
        const bi = X(th * 0.22, R * 0.97)
        const bo = X(th * 1.62, R * 0.97)
        const by = -15.5
        const yi = by - worry * 5 + ease * 0.6
        const yo = by + worry * 2.5 - ease * 1.6
        const ym = by - 3.2 + worry * 1.4 - ease * 0.4
        return (
          <g key={th}>
            {/* wide: a dark oval with a catchlight; middle: a white and a pupil; close: a white, an iris, a pupil, a catchlight */}
            {lid < 0.9 && lod === 0 && (
              <g>
                <ellipse cx={f1(ex + gx * 0.3)} cy={f1(ey + 1)} rx={f1(w * 0.7)} ry={f1((hU0 + hD) * 0.5 * (1 - lid))} fill={paint(LOOK.pupil)} />
                <circle cx={f1(ex + gx * 0.3 - 1.2)} cy={f1(ey - 1)} r={1.6} fill={paint(LOOK.catch)} />
              </g>
            )}
            {lid < 0.9 && lod > 0 && (
              <g>
                <path d={`M${f1(ex - w)} ${ey}Q${f1(ex)} ${f1(ey - 1.32 * hU0)} ${f1(ex + w)} ${ey}Q${f1(ex)} ${f1(ey + 1.65 * hD)} ${f1(ex - w)} ${ey}Z`} fill={paint(LOOK.eyeWhite)} />
                <circle cx={f1(ix)} cy={f1(iy)} r={f1(lod > 1 ? r : r * 0.78)} fill={paint(lod > 1 ? LOOK.iris : LOOK.pupil)} />
                {lod > 1 && <circle cx={f1(ix)} cy={f1(iy)} r={f1(r * 0.5)} fill={paint(LOOK.pupil)} />}
                {lod > 1 && <circle cx={f1(ix - 1.3)} cy={f1(iy - 1.6)} r={1.35} fill={paint(LOOK.catch)} />}
              </g>
            )}
            <path d={`M${f1(ex - w - 1.2)} ${ey + 0.4}Q${f1(ex)} ${f1(ey - 1.32 * hU0 - 1.6)} ${f1(ex + w + 1.2)} ${ey + 0.4}Q${f1(ex)} ${f1(ey - 1.32 * hU)} ${f1(ex - w - 1.2)} ${ey + 0.4}Z`} fill={lidSkin} />
            <path d={`M${f1(ex - w - 0.8)} ${ey + 0.3}Q${f1(ex)} ${f1(ey - 1.32 * hU - 0.6)} ${f1(ex + w + (fem ? 2.6 : 0.8))} ${f1(ey - (fem ? 1.6 : -0.3))}`} fill="none" stroke={lash} strokeWidth={fem ? 2.6 : 2.2} strokeLinecap="round" />
            <path d={`M${f1(bi)} ${f1(yi)}Q${f1((bi + bo) / 2 + inner * 0.5)} ${f1(ym)} ${f1(bo)} ${f1(yo)}`} fill="none" stroke={hair} strokeWidth={f1((fem ? 2.9 : 3.6) * (0.65 + 0.35 * v))} strokeLinecap="round" />
          </g>
        )
      })}
      {/* a beard along the jaw, carved by the skin above it */}
      {d.beard && (
        <g>
          <ellipse cx={f1(10 * s)} cy={21} rx={19.5} ry={13} fill={paint(mixC(d.hair, d.skin, 0.38))} />
          <ellipse cx={f1(9.5 * s)} cy={13.5} rx={19.5} ry={11.5} fill={paint(d.skin)} />
        </g>
      )}
      {/* the nose: a line of shade down to a small hook (not at the wide shot) */}
      {lod > 0 && <path d={`M${f1(X(0.06, R * 0.93))} -3Q${f1(X(0, R + 4) + 2 * s)} 8 ${f1(X(0, R + 1.5))} 11Q${f1(X(-0.1, R * 0.98))} 13 ${f1(X(-0.2, R * 0.93))} 11`} fill="none" stroke={skinShade} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />}
      {d.beard && <path d={`M${f1(mx - mw - 2.5)} ${my - 0.5}Q${f1(mx - mw * 0.2)} ${my - 7} ${f1(mx)} ${my - 4.5}Q${f1(mx + mw * 0.2)} ${my - 7} ${f1(mx + mw + 2.5)} ${my - 0.5}Q${f1(mx)} ${my - 3.5} ${f1(mx - mw - 2.5)} ${my - 0.5}Z`} fill={paint(mixC(d.hair, d.skin, 0.15))} />}
      {jaw > 0.06 ? (
        <path
          d={`M${f1(mx - mw)} ${f1(my - mouth * 2)}Q${f1(mx)} ${f1(my - 1.5 + mouth * 2)} ${f1(mx + mw)} ${f1(my - mouth * 2)}Q${f1(mx)} ${f1(my + 2 + jaw * 9 + mouth * 2)} ${f1(mx - mw)} ${f1(my - mouth * 2)}Z`}
          fill={paint(LOOK.mouth)}
        />
      ) : (
        <path
          d={`M${f1(mx - mw)} ${f1(my - mouth * 2.6)}Q${f1(mx)} ${f1(my + mouth * 4.6)} ${f1(mx + mw)} ${f1(my - mouth * 2.6)}`}
          fill="none"
          stroke={paint(LOOK.lip)}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      )}
    </g>
  )
}

function Cap({ s, color, band, brim }: { s: number; color: string; band?: string; brim: string }) {
  const cx = -1.5 * s
  return (
    <g>
      <path d={`M${f1(cx - 31)} -8A31 21 0 0 1 ${f1(cx + 31)} -8Z`} fill={color} />
      {band && <path d={`M${f1(cx - 31)} -8L${f1(cx + 31)} -8L${f1(cx + 30)} -13.5L${f1(cx - 30)} -13.5Z`} fill={band} />}
      <ellipse cx={f1(cx + 25 * s)} cy={-7} rx={f1(9 + 12 * Math.abs(s))} ry={3.6} fill={brim} />
    </g>
  )
}

function HardHat({ s, color, rim, base }: { s: number; color: string; rim: string; base: boolean }) {
  const cx = -1 * s
  return (
    <g>
      <path d={`M${f1(cx - 30)} -8A30 31 0 0 1 ${f1(cx + 30)} -8Z`} fill={color} />
      {base && <path d={`M${f1(cx + 3 * s)} -38L${f1(cx + 3 * s)} -9`} stroke={rim} strokeWidth={5} />}
      <ellipse cx={f1(cx + 3 * s)} cy={-8} rx={36} ry={4.6} fill={rim} />
    </g>
  )
}
