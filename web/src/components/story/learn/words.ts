// Chapter 6's few words: what each feature means, in plain English (the names are the contract's, MODEL-SPEC.md 2).
import type { AgentId, HourBand } from '../../../../shared/types'

export const FEATURE: Record<string, string> = {
  c1: 'reports in this slot, yesterday and today', c7: 'in this slot, last 7 days', c14: 'in this slot, last 14 days', c28: 'in this slot, last 28 days',
  c7_place: 'at this place, all day, 7 days', neigh_c7: 'at places within 1.5 km, 7 days', hour: 'the time slot', dow: 'day of the week',
  weekend: 'a weekend', festival: 'a festival day', event: 'an event at or next to it', crowd: 'crowd size, 0 to 3', monsoon: 'the monsoon',
  rain_1d: 'rain yesterday', rain_7d: 'rain days, last 7', backlog: 'open issues here', verified_28d: 'share verified, 28 days',
  backlog_agent: 'the agent’s open issues, city-wide', ttf_recent: 'the agent’s recent hours to fix', capacity: 'crews on shift',
  people: 'people who reported it', photo_verified: 'a verified photo', urgency: 'urgency', old_city: 'the old city’s lanes',
  lights_out: 'streetlights out within 600 m',
}
export const hoursOf = (s: HourBand) => `${s.slice(0, 2)}:00 to ${s.slice(3, 5) === '24' ? '24' : s.slice(3, 5)}:00`
export const AGENT_SHORT: Record<AgentId, string> = {
  sanitation: 'garbage', women_safety: 'women safety', traffic: 'traffic', emergency: 'emergency', roads: 'roads', water: 'water', streetlights: 'streetlights', event_ops: 'event crowds',
}
