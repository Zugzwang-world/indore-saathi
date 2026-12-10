// B14 KIT: the timeline bridge's proof. One 6-second GSAP timeline with a MorphSVG morph, a DrawSVG stroke, a
// MotionPath move and overshooting eases (back, elastic and a CustomEase), put at t by useTimeline. proof.mjs films it
// at 20 times in order and in shuffled order; the pictures must be equal byte for byte.
import { CustomEase, useTimeline } from '../timeline'

const BLOB = 'M800,300 C900,300 960,380 960,450 C960,540 890,600 800,600 C700,600 640,530 640,450 C640,370 700,300 800,300 Z'
const STAR = 'M800,262 L848,396 L986,402 L878,484 L918,620 L800,540 L682,620 L722,484 L614,402 L752,396 Z'
const ROUTE = 'M200,720 C420,330 600,860 820,520 S1240,190 1420,640'
const STROKE = 'M120,170 C400,70 700,250 1000,130 S1400,110 1480,210'

export const PROOF_MS = 6000

export function Proof({ t }: { t: number }) {
  const ref = useTimeline((tl, root) => {
    const q = (s: string) => root.querySelector(s)
    const hop = CustomEase.create('kitHop', 'M0,0 C0.18,0 0.22,1.32 0.48,1.12 0.66,0.98 0.78,1 1,1')
    tl.fromTo(q('.pf-stroke'), { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 2.5, ease: 'power1.inOut' }, 0)
      .to(q('.pf-stroke'), { drawSVG: '62% 100%', duration: 1.5, ease: 'power3.in' }, 3.2)
      .to(q('.pf-morph'), { morphSVG: STAR, duration: 2, ease: 'power2.inOut' }, 0.5)
      .to(q('.pf-morph'), { morphSVG: { shape: BLOB, type: 'rotational' }, duration: 1.5, ease: 'back.inOut(2)' }, 3.5)
      .to(q('.pf-dot'), { motionPath: { path: ROUTE, autoRotate: true }, duration: 4, ease: 'power2.inOut' }, 1)
      .fromTo(q('.pf-pop'), { scale: 0, svgOrigin: '1280 260' }, { scale: 1, svgOrigin: '1280 260', duration: 1.2, ease: 'elastic.out(1, 0.35)' }, 2)
      .to(q('.pf-pop'), { rotation: 30, svgOrigin: '1280 260', duration: 1, ease: hop }, 4)
      .to(q('.pf-pop'), { x: -220, duration: 0.8, ease: 'back.out(3)' }, 5.2)
      .fromTo(q('.pf-morph'), { fill: '#B89CFF' }, { fill: '#FFB547', duration: 3, ease: 'none' }, 1.5)
  }, t)
  return (
    <g>
      <rect x={0} y={0} width={1600} height={900} fill="#17112A" />
      <path d={ROUTE} fill="none" stroke="#3B3054" strokeWidth={4} strokeDasharray="10 14" />
      <text x={60} y={860} fontSize={30} fill="#CDBFD3" fontFamily="Nunito, system-ui, sans-serif">t = {Math.round(t)} ms</text>
      <g ref={ref}>
        <path className="pf-stroke" d={STROKE} fill="none" stroke="#FFB547" strokeWidth={14} strokeLinecap="round" />
        <path className="pf-morph" d={BLOB} fill="#B89CFF" />
        <g className="pf-dot">
          <rect x={-34} y={-18} width={68} height={36} rx={10} fill="#7ED8B2" />
          <circle cx={22} cy={0} r={8} fill="#17112A" />
        </g>
        <g className="pf-pop">
          <rect x={1200} y={180} width={160} height={160} rx={28} fill="#FF7B8C" />
          <circle cx={1280} cy={260} r={30} fill="#FFF3E6" />
        </g>
      </g>
    </g>
  )
}
