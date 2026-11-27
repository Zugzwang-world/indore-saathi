// B7 City Ops: the shared store and the agents' fixed lines (contract/README.md, City Ops). Written by the B7 lead so the
// OPS-API and CREW-API lanes build on one store from the start; OPS-API owns this file after. Keep these signatures:
// CREW-API calls them. Every write is compare-and-set (several routes append to the same chats at once).
import agentsJson from '../../content/agents.json' with { type: 'json' }
import type {
  AgentConfig, AgentId, AgentsFile, AgentTemplateId, ChiefTemplateId, Lang, OpsChannel, OpsMessage, OpsStateResponse, Proposal, Task,
} from '../../shared/types.js'
import { AGENT_IDS } from '../../shared/types.js'
import { casModify, getMany, getRow, getState, insertIfAbsent, listPrefix, setState } from '../sharedState.js'

export const AGENTS_FILE = agentsJson as unknown as AgentsFile
export const AGENT = new Map<AgentId, AgentConfig>(AGENTS_FILE.agents.map((a) => [a.id, a]))
export const agentOf = (id: AgentId): AgentConfig => {
  const a = AGENT.get(id)
  if (!a) throw new Error(`no agent ${id} in agents.json`)
  return a
}

export const MESSAGES_MAX = 100
export const GROUP_KEY = 'ops:group'
export const chatKey = (channel: OpsChannel) => (channel === 'group' ? GROUP_KEY : `ops:${channel}`)
export const OPENED_KEY = 'ops:opened'
export const AUTO_CREW = { room: '_config', key: 'auto_crew' } as const

const ALPHA = 'abcdefghijklmnopqrstuvwxyz0123456789'
/** 't_' (task), 'pr_' (proposal), 'm_' (message) + 8 lowercase letters or digits. */
export function opsId(prefix: 't' | 'pr' | 'm'): string {
  const b = crypto.getRandomValues(new Uint8Array(8))
  let s = ''
  for (const x of b) s += ALPHA[x % ALPHA.length]
  return `${prefix}_${s}`
}

/** Hindi when the official (or crew) used Hindi; Hinglish and English read the English line. */
export const lineLang = (lang: Lang | undefined): 'en' | 'hi' => (lang === 'hi' ? 'hi' : 'en')

/** Fill {placeholders}; a missing value becomes an empty string, and doubled spaces are closed up. */
export function fill(template: string, vars: Record<string, string | number | undefined | null>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (vars[k] === undefined || vars[k] === null ? '' : String(vars[k]))).replace(/ {2,}/g, ' ').trim()
}
/** A department agent's fixed line (no AI). {agent} defaults to the agent's own name in that language. */
export function agentLine(id: AgentId, t: AgentTemplateId, lang: Lang | undefined, vars: Record<string, string | number | undefined | null> = {}): string {
  const a = agentOf(id)
  const l = lineLang(lang)
  return fill(a.templates[t][l], { agent: l === 'hi' ? a.name_hi : a.name_en, ...vars })
}
/** The chief's fixed line (the brief, the lessons, the flags). */
export function chiefLine(t: ChiefTemplateId, lang: Lang | undefined, vars: Record<string, string | number | undefined | null> = {}): string {
  return fill(AGENTS_FILE.chief.templates[t][lineLang(lang)], vars)
}

/** A new message, ready to post. */
export function opsMessage(m: Omit<OpsMessage, 'id' | 'at'>): OpsMessage {
  return { id: opsId('m'), at: new Date().toISOString(), ...m }
}

/** Append messages to their channels (the group, or an agent's crew chat), keeping the last 100 of each. Audio is never
 *  stored. Returns the messages as stored. */
export async function postMessages(room: string, msgs: OpsMessage[]): Promise<OpsMessage[]> {
  const by = new Map<OpsChannel, OpsMessage[]>()
  for (const m of msgs) {
    const { audio_url: _drop, ...stored } = m
    by.set(m.channel, [...(by.get(m.channel) ?? []), stored])
  }
  await Promise.all(
    [...by.entries()].map(async ([channel, add]) => {
      const key = chatKey(channel)
      if (await insertIfAbsent(room, key, add.slice(-MESSAGES_MAX))) return
      await casModify<OpsMessage[]>(room, key, (cur) => [...(Array.isArray(cur) ? cur : []), ...add].slice(-MESSAGES_MAX))
    }),
  )
  return msgs
}

// ---- Tasks and proposals ----

export const taskKey = (id: string) => `task:${id}`
export const proposalKey = (id: string) => `proposal:${id}`

export async function getTask(room: string, id: string): Promise<Task | undefined> {
  return (await getState(room, taskKey(id))) as Task | undefined
}
export async function listTasks(room: string): Promise<Task[]> {
  return (await listPrefix(room, 'task:')).map((r) => r.value as Task).sort((a, b) => a.created_at.localeCompare(b.created_at) || a.order - b.order)
}
export async function putTask(room: string, t: Task): Promise<Task> {
  await setState(room, taskKey(t.id), t)
  return t
}
/** Read-modify-write one task; `apply` returns null to leave it as it is. */
export async function modifyTask(room: string, id: string, apply: (t: Task) => Task | null): Promise<Task | null> {
  return casModify<Task>(room, taskKey(id), apply)
}
export async function getProposal(room: string, id: string): Promise<Proposal | undefined> {
  return (await getState(room, proposalKey(id))) as Proposal | undefined
}
export async function listProposals(room: string): Promise<Proposal[]> {
  return (await listPrefix(room, 'proposal:')).map((r) => r.value as Proposal).sort((a, b) => a.created_at.localeCompare(b.created_at))
}
export async function putProposal(room: string, p: Proposal): Promise<Proposal> {
  await setState(room, proposalKey(p.id), p)
  return p
}
export async function modifyProposal(room: string, id: string, apply: (p: Proposal) => Proposal | null): Promise<Proposal | null> {
  return casModify<Proposal>(room, proposalKey(id), apply)
}

// ---- The auto crew toggle (global, in _config) ----

export async function getAutoCrew(): Promise<boolean> {
  const v = (await getState(AUTO_CREW.room, AUTO_CREW.key)) as { on?: boolean } | undefined
  return Boolean(v?.on)
}
export async function setAutoCrew(on: boolean): Promise<void> {
  await setState(AUTO_CREW.room, AUTO_CREW.key, { on, at: new Date().toISOString() })
}

/** Everything GET /api/ops/state returns, in three reads. */
export async function readOpsState(room: string): Promise<OpsStateResponse> {
  const keys = [GROUP_KEY, OPENED_KEY, ...AGENT_IDS.map((a) => chatKey(a))]
  const [many, tasks, proposals, auto_crew] = await Promise.all([getMany(room, keys), listTasks(room), listProposals(room), getAutoCrew()])
  const chats: OpsStateResponse['chats'] = {}
  for (const a of AGENT_IDS) {
    const c = many.get(chatKey(a))
    if (Array.isArray(c) && c.length) chats[a] = c as OpsMessage[]
  }
  const group = (many.get(GROUP_KEY) as OpsMessage[] | undefined) ?? []
  const stamps = [...group, ...Object.values(chats).flat()].map((m) => m!.at)
  return {
    room,
    group,
    chats,
    tasks,
    proposals,
    auto_crew,
    opened: many.has(OPENED_KEY),
    updated_at: stamps.sort().at(-1) ?? new Date(0).toISOString(),
  }
}

/** True the first time for a room since its reset (the unasked brief posts once). */
export async function markOpened(room: string): Promise<boolean> {
  return insertIfAbsent(room, OPENED_KEY, { at: new Date().toISOString() })
}

export { getRow }
