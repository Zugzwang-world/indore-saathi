// B9 OPS: chapter 5's family tree in motion. The chief at the top (Saathi feeding it your report, the model beside it),
// the 8 department agents below, each agent's 3 simulated crews below them. B12 (R30): the official sits above the
// chief, with one line to the chief and none to the agents; the citizen's side (the citizen, Saathi) and the
// government's side (the official, the chief, its agents and crews, the model) are two marked areas. It listens to the activity bus
// (lib/activity.ts): when a participant acts its bubble blinks, and a pulse carries the data along the tree to whoever
// receives it, with a short caption. Agents with a live task keep a slow ring. Drawn in one SVG sized to its box: one
// row of 8 on a desktop, two rows of 4 on a phone. Calm motion; with reduced motion only the bubbles change.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { ActivityDetail, AgentId, OpsStateResponse, Task } from '../../../../shared/types'
import { AGENT_IDS } from '../../../../shared/types'
import { onActivity } from '../../../lib/activity'
import { AGENT_BY_ID, CHIEF, FLOWS } from '../../../lib/ops'
import './tree.css'

type Kind = 'top' | 'chief' | 'agent' | 'crew'
interface Node { id: string; x: number; y: number; r: number; kind: Kind; color: string; icon?: string; label: string[]; agent?: AgentId; side?: boolean; ly?: number }
type Pt = [number, number]
interface Edge { a: string; b: string; pts: Pt[]; crew?: boolean }

const SHORT: Record<AgentId, string[]> = {
  sanitation: ['Sanitation'], women_safety: ['Women', 'safety'], traffic: ['Traffic'], emergency: ['Emergency'],
  roads: ['Roads'], water: ['Water'], streetlights: ['Street-', 'lights'], event_ops: ['Event', 'ops'],
}
const GLYPH = {
  citizen: 'M8 7.2a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8ZM3.4 13.8c0-2.6 2-4.6 4.6-4.6s4.6 2 4.6 4.6',
  saathi: 'M2.6 3.6h10.8v7H8.2l-3 2.6v-2.6H2.6z',
  model: 'M2.4 13.4h11.2M3.8 10.8l3-3.4 2.4 1.9 3.6-4.6',
  official: 'M8 6.6a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4ZM3.4 13.8c0-2.5 2.1-4.4 4.6-4.4s4.6 1.9 4.6 4.4M8 9.4l-0.9 2.1L8 13l0.9-1.5z',
}
const LIVE: Task['status'][] = ['dispatched', 'acknowledged', 'done']
const ACK_CLOSES = new Set(FLOWS.filter((f) => f.close === 'ack').map((f) => f.close_note_en))

function layout(W: number) {
  const cols = W >= 380 ? 8 : 4
  const nodes = new Map<string, Node>()
  const edges: Edge[] = []
  const add = (n: Node) => nodes.set(n.id, n)
  // B12 (R30): the official's row above the chief's.
  const offY = 46
  const topY = 114
  // B11 CITY (R12): a wider tree (chapter 5 gives it more of the screen) draws larger bubbles.
  const big = W >= 540
  const rt = big ? 17 : cols === 8 ? 15 : 14
  add({ id: 'official', x: W * 0.5, y: offY, r: rt + 2, kind: 'top', color: 'var(--off)', icon: GLYPH.official, label: ['Official'], side: true })
  add({ id: 'citizen', x: Math.max(rt + 4, W * 0.08), y: topY, r: rt, kind: 'top', color: 'var(--fg)', icon: GLYPH.citizen, label: ['Citizen'] })
  add({ id: 'saathi', x: W * 0.29, y: topY, r: rt, kind: 'top', color: 'var(--accent2)', icon: GLYPH.saathi, label: ['Saathi'] })
  add({ id: 'chief', x: W * 0.5, y: topY, r: big ? 26 : cols === 8 ? 22 : 21, kind: 'chief', color: CHIEF.color, icon: CHIEF.icon, label: ['Chief'] })
  add({ id: 'model', x: Math.min(W - rt - 4, W * 0.86), y: topY, r: rt, kind: 'top', color: 'var(--ring)', icon: GLYPH.model, label: ['Model'] })
  const c = nodes.get('chief')!
  const line = (a: string, b: string) => {
    const A = nodes.get(a)!, B = nodes.get(b)!
    const dir = Math.sign(B.x - A.x)
    edges.push({ a, b, pts: [[A.x + dir * A.r, A.y], [B.x - dir * B.r, B.y]] })
  }
  line('citizen', 'saathi')
  line('saathi', 'chief')
  line('model', 'chief')
  const o = nodes.get('official')!
  edges.push({ a: 'official', b: 'chief', pts: [[o.x, o.y + o.r], [c.x, c.y - c.r]] })

  const ra = big ? 21 : cols === 8 ? 17 : 19
  const cr = big ? 6 : cols === 8 ? 5 : 5.5
  const dx = big ? 15 : cols === 8 ? 12.5 : 15
  const rowH = 142
  const bus0 = topY + 58
  // Names one line lower every other agent only where a column is too narrow for a name at stage size.
  const staggered = cols === 8 && (W - 52) / 8 < 112
  AGENT_IDS.forEach((id, i) => {
    const a = AGENT_BY_ID.get(id)
    const row = Math.floor(i / cols)
    const col = i % cols
    const busY = bus0 + row * rowH
    const pad = cols === 8 ? 26 : 8
    const x = pad + ((W - 2 * pad) / cols) * (col + 0.5)
    const y = busY + 36
    // B12 (rule 5): one row of eight sets its names in one line at stage size, every other one a line lower, so
    // each name has two columns of room.
    const stagger = staggered
    add({ id, x, y, r: ra, kind: 'agent', color: a?.color ?? 'var(--muted)', icon: a?.icon, label: stagger ? [SHORT[id].join(' ').replace('- ', '')] : SHORT[id], agent: id,
      ly: ra + 30 + 18 + (stagger && col % 2 === 1 ? 19 : 0) })
    edges.push({ a: 'chief', b: id, pts: [[c.x, c.y + c.r], [c.x, busY], [x, busY], [x, y - ra]] })
    for (let k = 1; k <= 3; k++) {
      const cid = `crew:${id}:${k}`
      const cx = x + (k - 2) * dx
      const cy = y + ra + 20
      add({ id: cid, x: cx, y: cy, r: cr, kind: 'crew', color: a?.color ?? 'var(--muted)', label: [], agent: id })
      edges.push({ a: id, b: cid, pts: [[x, y + ra], [cx, cy - cr]], crew: true })
    }
  })
  const rows = Math.ceil(AGENT_IDS.length / cols)
  const H = bus0 + (rows - 1) * rowH + 36 + ra + 30 + 18 + (staggered ? 19 : cols === 8 ? 0 : 17) + 14
  // The two sides: the citizen's (top left, round the citizen and Saathi) and the government's (the rest).
  const sv = nodes.get('saathi')!
  const zx = sv.x + rt + 16
  const zy0 = topY - rt - 30
  const zy1 = topY + rt + 26
  const zones = {
    cit: `M6,${zy0} H${zx} V${zy1} H6 Z`,
    gov: `M${zx + 8},4 H${W - 4} V${H - 4} H4 V${zy1 + 8} H${zx + 8} Z`,
    citLabel: { x: 14, y: zy0 + 17 },
    govLabel: { x: W - 12, y: 22 },
  }
  return { nodes, edges, H, cols, zones }
}

/** The tree path between two nodes (through the chief, the agent): a polyline. */
function pathBetween(edges: Edge[], from: string, to: string): Pt[] | null {
  if (from === to) return null
  const adj = new Map<string, { n: string; pts: Pt[] }[]>()
  for (const e of edges) {
    adj.set(e.a, [...(adj.get(e.a) ?? []), { n: e.b, pts: e.pts }])
    adj.set(e.b, [...(adj.get(e.b) ?? []), { n: e.a, pts: [...e.pts].reverse() }])
  }
  const prev = new Map<string, { n: string; pts: Pt[] }>()
  const q = [from]
  const seen = new Set([from])
  while (q.length) {
    const u = q.shift()!
    if (u === to) break
    for (const v of adj.get(u) ?? []) {
      if (seen.has(v.n)) continue
      seen.add(v.n)
      prev.set(v.n, { n: u, pts: v.pts })
      q.push(v.n)
    }
  }
  if (!prev.has(to)) return null
  const legs: Pt[][] = []
  for (let v = to; v !== from;) { const p = prev.get(v)!; legs.unshift(p.pts); v = p.n }
  return legs.flat()
}

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const SVGNS = 'http://www.w3.org/2000/svg'

export default function OpsTree({ ops, steps }: { ops: OpsStateResponse | null; steps?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(460)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (w > 0) setW(w) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const { nodes, edges, H, zones } = useMemo(() => layout(W), [W])
  const geo = useRef({ nodes, edges })
  geo.current = { nodes, edges }

  const nodeEls = useRef(new Map<string, SVGGElement>())
  const fx = useRef<SVGGElement>(null)
  const [caption, setCaption] = useState<{ label: string; color: string; n: number } | null>(null)

  // Agents with a live task keep a slow ring; their crew lead is out. A task a flow closed on the crew's word (traffic,
  // event operations) stays `acknowledged` but is over.
  const busy = useMemo(() => {
    const s = new Set<string>()
    for (const t of ops?.tasks ?? []) {
      if (!LIVE.includes(t.status)) continue
      if (t.notes.some((n) => ACK_CLOSES.has(n.text))) continue
      for (const a of [t.agent, ...(t.with ?? [])]) { s.add(a); s.add(`crew:${a}:1`) }
    }
    return s
  }, [ops])

  useEffect(() => {
    const timers = new Set<ReturnType<typeof setTimeout>>()
    const later = (ms: number, f: () => void) => { const t = setTimeout(() => { timers.delete(t); f() }, ms); timers.add(t) }
    const blink = (id: string) => {
      const el = nodeEls.current.get(id)
      if (!el) return
      el.classList.remove('blink')
      void el.getBoundingClientRect()
      el.classList.add('blink')
      later(1100, () => el.classList.remove('blink'))
    }
    const colorOf = (id: string) => geo.current.nodes.get(id)?.color ?? 'var(--accent)'
    const travel = (pts: Pt[], color: string, onArrive: () => void) => {
      const layer = fx.current
      if (!layer || reduced() || pts.length < 2) { later(reduced() ? 250 : 0, onArrive); return }
      const d = `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L')}`
      const trail = document.createElementNS(SVGNS, 'path')
      trail.setAttribute('d', d)
      trail.setAttribute('class', 'ot-trail')
      trail.style.setProperty('--c', color)
      layer.appendChild(trail)
      const len = (trail as SVGPathElement).getTotalLength()
      trail.style.strokeDasharray = `${len}`
      trail.style.strokeDashoffset = `${len}`
      const dot = document.createElementNS(SVGNS, 'circle')
      dot.setAttribute('r', '4.5')
      dot.setAttribute('class', 'ot-pulse')
      dot.style.setProperty('--c', color)
      layer.appendChild(dot)
      const dur = Math.max(420, Math.min(950, len * 2.1))
      const t0 = performance.now()
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / dur)
        const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2
        const p = (trail as SVGPathElement).getPointAtLength(e * len)
        dot.setAttribute('cx', p.x.toFixed(1))
        dot.setAttribute('cy', p.y.toFixed(1))
        trail.style.strokeDashoffset = `${(1 - e) * len}`
        if (k < 1) requestAnimationFrame(step)
        else {
          dot.remove()
          trail.classList.add('fade')
          later(900, () => trail.remove())
          onArrive()
        }
      }
      requestAnimationFrame(step)
    }
    let n = 0
    const off = onActivity((a: ActivityDetail) => {
      const g = geo.current
      // R30: an approval comes from the official, down the one line to the chief.
      if (a.verb === 'approve' && g.nodes.has('official')) {
        blink('official')
        const pts = pathBetween(g.edges, 'official', 'chief')
        if (pts) travel(pts, colorOf('official'), () => blink('chief'))
      }
      if (!g.nodes.has(a.actor)) return
      blink(a.actor)
      setCaption({ label: a.label, color: colorOf(a.actor), n: ++n })
      for (const to of a.to ?? []) {
        if (!g.nodes.has(to) || to === a.actor) continue
        const pts = pathBetween(g.edges, a.actor, to)
        if (pts) travel(pts, colorOf(a.actor), () => blink(to))
        else blink(to)
      }
    })
    return () => { off(); timers.forEach(clearTimeout); fx.current?.replaceChildren() }
  }, [])

  const glyph = (n: Node) => {
    if (!n.icon) return null
    const s = (n.r * 1.05) / 16
    return <path d={n.icon} className="ot-glyph" transform={`translate(${(n.x - 8 * s).toFixed(1)} ${(n.y - 8 * s).toFixed(1)}) scale(${s.toFixed(3)})`} strokeWidth={1.7 / s > 2.4 ? 2.4 : 1.7} />
  }
  const ref = (id: string) => (el: SVGGElement | null) => { if (el) nodeEls.current.set(id, el); else nodeEls.current.delete(id) }
  const all = [...nodes.values()]

  return (
    <figure className={`ot${W >= 540 ? " big" : ""}${W >= 380 && W < 480 ? " tight" : ""}`} aria-label="The city's AI team as a family tree. For citizens: the citizen and Saathi. For the government: the official, who talks only to the chief; the chief, the 8 department agents and their 3 simulated crews each">
      <div className="ot-box" ref={box}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-hidden="true">
          <g className="ot-zones">
            <path d={zones.gov} className="ot-zone gov" />
            <path d={zones.cit} className="ot-zone cit" />
            <text x={zones.citLabel.x} y={zones.citLabel.y} className="ot-zone-label cit">For citizens</text>
            <text x={zones.govLabel.x} y={zones.govLabel.y} className="ot-zone-label gov">For the government</text>
          </g>
          <g className="ot-edges">
            {edges.map((e) => (
              <polyline key={`${e.a}-${e.b}`} points={e.pts.map((p) => p.join(',')).join(' ')} className={e.crew ? 'crew' : undefined} />
            ))}
          </g>
          <g className="ot-nodes">
            {all.filter((n) => n.kind !== 'crew').map((n) => (
              <g key={n.id} ref={ref(n.id)} className={`ot-node ${n.kind}${busy.has(n.id) ? ' busy' : ''}`} style={{ '--c': n.color } as CSSProperties}>
                <circle className="ot-halo" cx={n.x} cy={n.y} r={n.r} />
                {n.kind === 'agent' && <circle className="ot-ring" cx={n.x} cy={n.y} r={n.r + 5} />}
                <circle className="ot-bg" cx={n.x} cy={n.y} r={n.r} />
                {glyph(n)}
                {n.label.map((l, i) => (n.side ? (
                  <text key={l} x={n.x + n.r + 9} y={n.y + 6 + i * 18} className="ot-label side">{l}</text>
                ) : (
                  <text key={l} x={n.x} y={n.kind === 'agent' ? n.y + (n.ly ?? n.r + 48) + i * 17 : n.y + n.r + 19 + i * 17} className="ot-label">{l}</text>
                )))}
              </g>
            ))}
            {all.filter((n) => n.kind === 'crew').map((n) => (
              <g key={n.id} ref={ref(n.id)} className={`ot-node crew${busy.has(n.id) ? ' busy' : ''}`} style={{ '--c': n.color } as CSSProperties}>
                <circle className="ot-halo" cx={n.x} cy={n.y} r={n.r} />
                <circle className="ot-bg" cx={n.x} cy={n.y} r={n.r} />
              </g>
            ))}
          </g>
          <g ref={fx} className="ot-fx" />
        </svg>
      </div>
      {steps}
      <figcaption className="ot-cap">
        <span key={caption?.n ?? 0} className="ot-cap-line" aria-live="polite" style={{ '--c': caption?.color ?? 'var(--muted)' } as CSSProperties}>
          <i aria-hidden="true" /><span className="ot-cap-text" title={caption?.label}>{caption?.label ?? 'Run a case: watch who acts, and where the data goes.'}</span>
        </span>
        <span className="honest-tag">Crews simulated</span>
      </figcaption>
    </figure>
  )
}
