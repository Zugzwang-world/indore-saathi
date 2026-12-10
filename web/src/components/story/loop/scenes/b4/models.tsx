// Beat 4 step 2, "The 17 models, once" (B15 TREE; docs/briefs/B15-loop-round-3.md, press 5, C52). One table: the eight
// departments down (each with its agent from the cast), two questions across; under them one row for "Is this report
// real?". Each filled cell is a tick and "1 model", nothing drawn to a size; which cells exist comes from figs.models.
// Under each question, what it is trained for (loop.json). The Sanitation row is lit: our report's. A picture of t.
import { memo } from 'react'
import type { AgentId } from '../../../../../../shared/types'
import { alpha } from '../../art'
import { Agent, layoutWords, measure } from '../../cast'
import { C } from '../../engine/kit'
import { figs, say as sayIn } from '../../figs'
import { Cell, PT, RULE, RULE_HEAD, TONE, Words, write } from '../../kit/plain'

const W7 = 700 as const
/** Columns: the department, then the two questions (safe-area units). */
const COL = [{ x: 40, w: 400 }, { x: 460, w: 550 }, { x: 1030, w: 550 }]
const X1 = 1580
const HEAD_Y = 46, TRAIN_Y = 92, LH = 36, FOOT_Y = 884, FOOT_LH = 40
const AGENTS: AgentId[] = (figs.agents?.length ? figs.agents : figs.models.map((m) => m.agent).filter((a, i, l): a is AgentId => !!a && l.indexOf(a) === i))
/** Words broken into lines no wider than w (Nunito's own widths). */
function lines(text: string, w: number, size: number = PT.min, weight: 700 | 800 = W7): string[] {
  const out: string[] = []
  for (const p of layoutWords(text, size, w, 1, weight)) out[p.line] = out[p.line] ? `${out[p.line]} ${p.w}` : p.w
  return out
}
// The layout follows the words (loop.json, FIGS's): the header block is as tall as the longer trained-for line, the row
// under the table as tall as its own, the footer wraps if it must; the eight rows share what is left (48 to 60 each).
const w4 = (k: string) => { try { return sayIn(4, k) } catch { return '' } }
const TRAIN = { demand: lines(w4('trained_demand'), COL[1].w - 20), ttf: lines(w4('trained_ttf'), COL[2].w - 20), doubt: lines(w4('trained_doubt'), X1 - COL[0].x) }
/** The footer on one line if it fits (bold, else a step lighter); else whole sentences to a line, never one word alone. */
const FOOT: { rows: string[]; weight: 700 | 800 } = (() => {
  const f = w4('footer'), W = X1 - COL[0].x
  if (measure(f, PT.body, 800) <= W) return { rows: [f], weight: 800 }
  if (measure(f, PT.body, 700) <= W) return { rows: [f], weight: 700 }
  const rows: string[] = []
  for (const sn of f.split(/(?<=\.)\s+/)) {
    const last = rows.length - 1
    if (last >= 0 && measure(`${rows[last]} ${sn}`, PT.body, 800) <= W) rows[last] = `${rows[last]} ${sn}`
    else rows.push(...(measure(sn, PT.body, 800) <= W ? [sn] : lines(sn, W, PT.body, 800)))
  }
  return { rows, weight: 800 }
})()
const TOP = TRAIN_Y + (Math.max(TRAIN.demand.length, TRAIN.ttf.length) - 1) * LH + 30
const DOUBT_MAX = FOOT_Y - (FOOT.rows.length - 1) * FOOT_LH - 50 - 92 - (TRAIN.doubt.length - 1) * LH
/** Our row is taller: "Our bins report" sits under its name, in the name column, so it plainly means the whole row (the lead's fix 2). */
const SAN = AGENTS.indexOf('sanitation'), OURS_LH = 32
const ROW_H = Math.max(48, Math.min(60, (DOUBT_MAX - 16 - TOP - (SAN >= 0 ? OURS_LH : 0)) / AGENTS.length))
const rowTop = (r: number) => TOP + r * ROW_H + (SAN >= 0 && r > SAN ? OURS_LH : 0)
const rowH = (r: number) => ROW_H + (r === SAN ? OURS_LH : 0)
const DOUBT_Y = rowTop(AGENTS.length) + 16
const has = (kind: 'demand' | 'ttf', id: AgentId) => figs.models.some((m) => m.kind === kind && m.agent === id)
const DOUBT_N = figs.models.filter((m) => m.kind === 'doubt').length

/** The step's clock, from its start S (beat ms). */
export const T2 = { names: 300, demand: 1000, ttf: 2450, row: 150, doubt: 3900, trained: [4600, 4800, 5000], ours: 5800, footer: 6300, figureAt: 6900, len: 9000 }

/** Words broken to a width (Nunito's own widths), written in line by line from `at`. */
function Para({ t, at, x, y, rows, tone = 'quiet' }: { t: number; at: number; x: number; y: number; rows: string[]; tone?: 'quiet' | 'plain' }) {
  return <g>{rows.map((l, i) => <Cell key={i} t={t} at={at + i * 110} dur={380} x={x} y={y + i * LH} text={l} size={PT.min} weight={W7} tone={tone} w={measure(l, PT.min, W7)} />)}</g>
}

/** A plain tick and "1 model". */
function Tick({ t, at, x, y, bright }: { t: number; at: number; x: number; y: number; bright?: boolean }) {
  const k = write(t, at, 260)
  if (k <= 0) return null
  const col = bright ? C.accent : C.fg
  return (
    <g>
      <path d={`M${x} ${y - 12} l9 10 l17 -21`} fill="none" stroke={col} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="40 44" strokeDashoffset={40 * (1 - k)} />
      <Cell t={t} at={at + 120} dur={300} x={x + 42} y={y} text={sayIn(4, 'one_model')} size={PT.body} weight={W7} tone={bright ? 'bright' : 'plain'} w={measure(sayIn(4, 'one_model'), PT.body, W7)} />
    </g>
  )
}

/** The eight agents, still (memo: they never change in this step). */
const Agents = memo(function Agents() {
  return <g>{AGENTS.map((id, r) => <Agent key={id} id={id} x={COL[0].x + 26} y={rowTop(r) + rowH(r) / 2 + 22} s={0.28} lit={id === 'sanitation' ? 0.7 : 0.15} gear />)}</g>
})

export function Seventeen({ t, S, say }: { t: number; S: number; say: (k: string) => string }) {
  const u = t - S
  if (u < 0) return null
  const o = write(u, T2.names, 500)
  const ours = write(u, T2.ours, 400)
  const kinds = ['demand', 'ttf'] as const
  return (
    <g>
      {/* the header: the two questions, and under each what it is trained for */}
      {kinds.map((k, c) => (
        <g key={k}>
          <Words x={COL[c + 1].x} y={HEAD_Y} text={say(k)} size={PT.head} weight={800} o={o} />
          <Para t={u} at={T2.trained[c]} x={COL[c + 1].x} y={TRAIN_Y} rows={TRAIN[k]} />
        </g>
      ))}
      <line x1={COL[0].x - 10} x2={COL[0].x - 10 + (X1 - COL[0].x + 10) * o} y1={TOP} y2={TOP} stroke={RULE_HEAD} strokeWidth={2} />
      {/* the Sanitation row lit: our report's */}
      {ours > 0 && SAN >= 0 && <rect x={COL[0].x - 10} y={rowTop(SAN) + 1} width={X1 - COL[0].x + 10} height={rowH(SAN) - 2} rx={6} fill={alpha(C.accent, 0.13 * ours)} stroke={alpha(C.accent, 0.6 * ours)} strokeWidth={2} />}
      <g opacity={o}><Agents /></g>
      {AGENTS.map((id, r) => {
        const y = rowTop(r) + ROW_H / 2 + 11, san = r === SAN
        return (
          <g key={id}>
            <line x1={COL[0].x - 10} x2={X1} y1={rowTop(r + 1)} y2={rowTop(r + 1)} stroke={RULE} strokeWidth={1.5} opacity={o} />
            <Words x={COL[0].x + 66} y={y} text={sayIn(1, `agent_${id}`)} size={PT.body} weight={W7} o={write(u, T2.names + 100 + r * 60, 300)} fill={san && ours > 0 ? TONE.bright : undefined} />
            {kinds.map((k, c) => has(k, id) ? <Tick key={k} t={u} at={(k === 'demand' ? T2.demand : T2.ttf) + r * T2.row} x={COL[c + 1].x + 6} y={y} bright={san && ours >= 1} /> : null)}
            {san && <Cell t={u} at={T2.ours + 100} dur={400} x={COL[0].x + 66} y={y + OURS_LH} text={say('ours')} size={PT.min} weight={800} tone="bright" w={measure(say('ours'), PT.min, 800)} />}
          </g>
        )
      })}
      {/* the one model under them, for every department */}
      {DOUBT_N > 0 && (
        <g>
          <line x1={COL[0].x - 10} x2={X1} y1={DOUBT_Y} y2={DOUBT_Y} stroke={RULE_HEAD} strokeWidth={2} opacity={write(u, T2.doubt, 400)} />
          <Words x={COL[0].x} y={DOUBT_Y + 46} text={say('doubt')} size={PT.head} weight={800} o={write(u, T2.doubt, 400)} />
          <Tick t={u} at={T2.doubt + 250} x={COL[1].x + 6} y={DOUBT_Y + 46} />
          <Cell t={u} at={T2.doubt + 550} dur={450} x={COL[1].x + 200} y={DOUBT_Y + 46} text={say('all_departments')} size={PT.body} weight={W7} w={measure(say('all_departments'), PT.body, W7)} />
          <Para t={u} at={T2.trained[2]} x={COL[0].x} y={DOUBT_Y + 92} rows={TRAIN.doubt} />
        </g>
      )}
      {FOOT.rows.map((l, i) => <Cell key={i} t={u} at={T2.footer + i * 250} dur={500} x={COL[0].x} y={FOOT_Y - (FOOT.rows.length - 1 - i) * FOOT_LH} text={l} size={PT.body} weight={FOOT.weight} w={measure(l, PT.body, FOOT.weight)} />)}
    </g>
  )
}
