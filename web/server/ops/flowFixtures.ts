// B9 OPS: chapter 5's flow fixtures (FlowFixture, contract/README.md, "Chapter 5's flows"), written by DATA in
// web/content/flows.json. One module for the server (the flow runner) and the browser (the flow buttons and the
// checklist), so both read the same list. Everything in it is simulated: sample reports, simulated crews, sample photos.
import flowsJson from '../../content/flows.json' with { type: 'json' }
import type { FlowFixture, FlowId } from '../../shared/types.js'
import { FULL_FLOWS, SHORT_FLOWS } from '../../shared/types.js'

/** The flows in the contract's order: the four full ones, then the four short ones. */
export function orderFlows(list: FlowFixture[]): FlowFixture[] {
  const order = [...FULL_FLOWS, ...SHORT_FLOWS]
  const by = new Map(list.map((f) => [f.id, f]))
  return order.map((id) => by.get(id)).filter((f): f is FlowFixture => Boolean(f))
}

const RAW = flowsJson as unknown as FlowFixture[] | { flows: FlowFixture[] }
export const FLOWS: FlowFixture[] = orderFlows(Array.isArray(RAW) ? RAW : RAW.flows ?? [])
export const FLOW_BY_ID = new Map<FlowId, FlowFixture>(FLOWS.map((f) => [f.id, f]))

/** The flow's title without its agent's name in front ("Water: a blocked drain at X" → "A blocked drain at X"): the
 *  buttons and the checklist show the agent beside it. */
export function flowTitle(f: FlowFixture): string {
  const t = f.title_en.replace(/^[^:]{2,40}:\s*/, '').trim() || f.title_en
  return t[0].toUpperCase() + t.slice(1)
}

type Line = FlowFixture['crew_lines'][number]
/** Whose crew speaks a line: its own `agent` (Streetlights in the dark-lane flow), else the flow's agent. */
export const lineAgent = (f: FlowFixture, l: Line) => l.agent ?? f.agent
/** The sample photo a `done` line sends: its own `photo` field, never inferred from the order of the lines (a Done line
 *  without one, as in the `ack` flows, sends no photo). */
export function linePhoto(_f: FlowFixture, l: Line): 'rejected' | 'verified' | undefined {
  return l.step === 'done' ? l.photo : undefined
}
