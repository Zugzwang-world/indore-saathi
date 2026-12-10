// The loop's plain words for the model's signals (B13 FIGS; moved from story/learn/words.ts, which leaves at the freeze).
// A code name (c7_place) never reaches the screen: every signal is written by its plain name here.
// scripts/loop/figs.py reads SIGNAL_NAME (B15's plain names) from this file into loop.figs.json's signals.names, so this
// is the one source. FEAT_WORD is B14's short names; nothing outside the old beats 2 to 4 reads it.
import type { AgentId, HourBand } from '../../../../shared/types'
import AGENTS from '../../../../content/agents.json'
import type { BucketId, SignalFrom } from './data'
import { say } from './figs'

/** A signal's short plain name, for the screen. */
export const FEAT_WORD: Record<string, string> = {
  c1: 'reports here last night', c7: 'last 7 days here', c14: 'last 14 days here', c28: 'last 28 days here', c7_place: 'this place, all day', neigh_c7: 'neighbours nearby',
  hour: 'time of day', dow: 'weekday', weekend: 'weekend', festival: 'festival', event: 'events', crowd: 'crowd size', monsoon: 'monsoon', lights_out: 'lights out nearby',
  rain_1d: 'rain yesterday', rain_7d: 'rain this week', backlog: 'open issues here', verified_28d: 'verified share',
  backlog_agent: 'open issues city-wide', ttf_recent: 'recent hours to fix', capacity: 'crews on shift', people: 'people who reported it',
  photo_verified: 'a verified photo', urgency: 'urgency', old_city: 'old city lanes',
}

/** B15: each of the 18 signals' plain name for beats 2 to 4 (appendix A, checked against model/features.py by FIGS on
 *  10 Dec 2026; where the words and the code differed, the words were changed). scripts/loop/figs.py reads this into
 *  loop.figs.json's signals.names, every summit row's `name` and the tree's `name`: the one source. */
export const SIGNAL_NAME: Record<string, string> = {
  c1: 'Reports here at this time, since yesterday',
  c7: 'Reports here at this time, last 7 days',
  c14: 'Reports here at this time, last 14 days',
  c28: 'Reports here at this time, last 28 days',
  c7_place: 'Reports here at any hour, last 7 days',
  neigh_c7: 'Reports at neighbouring places, last 7 days',
  hour: 'Time slot',
  dow: 'Day of the week',
  weekend: 'Weekend',
  festival: 'Festival day',
  event: 'Event at or next to this place',
  crowd: 'Expected crowd',
  monsoon: 'Monsoon season',
  rain_1d: 'Rain yesterday',
  rain_7d: 'Rainy days, last 7 days',
  backlog: 'Open issues here',
  verified_28d: 'Share of reports here verified, last 28 days',
  lights_out: 'Street lights out nearby',
}

/** A signal's name in at most 13 characters, for beat 2's before-and-after column, under his place's name (so "here" goes).
 *  A signal not listed keeps its short plain name (FEAT_WORD), cut to the column. */
export const FEAT_COLUMN: Record<string, string> = {
  c1: 'last night', c7: 'last 7 days', c14: 'last 14 days', c28: 'last 28 days', c7_place: 'all day', neigh_c7: 'neighbours',
  lights_out: 'lights out', backlog: 'open issues', backlog_agent: 'city-wide', ttf_recent: 'hours to fix', capacity: 'crews',
  people: 'people', photo_verified: 'photo checked', verified_28d: 'verified',
}

/** What each signal means, in a longer plain line (for a title or an aria-label). */
export const FEATURE: Record<string, string> = {
  c1: 'reports in this slot, yesterday', c7: 'in this slot, last 7 days', c14: 'in this slot, last 14 days', c28: 'in this slot, last 28 days',
  c7_place: 'at this place, all day, 7 days', neigh_c7: 'at places within 1.5 km, 7 days', hour: 'the time slot', dow: 'day of the week',
  weekend: 'a weekend', festival: 'a festival day', event: 'an event at or next to it', crowd: 'crowd size, 0 to 3', monsoon: 'the monsoon',
  rain_1d: 'rain yesterday', rain_7d: 'rain days, last 7', backlog: 'open issues here', verified_28d: 'share verified, 28 days',
  backlog_agent: 'the agent’s open issues, city-wide', ttf_recent: 'the agent’s recent hours to fix', capacity: 'crews on shift',
  people: 'people who reported it', photo_verified: 'a verified photo', urgency: 'urgency', old_city: 'the old city’s lanes',
  lights_out: 'streetlights out within 600 m',
}

/** A signal's plain name; never its code name (a last resort turns underscores into spaces). */
export const featWord = (f: string) => FEAT_WORD[f] ?? FEATURE[f] ?? f.replace(/_/g, ' ')

/** "21-24" as the screen writes it: "21:00 to 24:00". */
export const hoursOf = (s: HourBand) => `${s.slice(0, 2)}:00 to ${s.slice(3, 5)}:00`

export const AGENT_SHORT: Record<AgentId, string> = {
  sanitation: 'garbage', women_safety: 'women safety', traffic: 'traffic', emergency: 'emergency', roads: 'roads', water: 'water', streetlights: 'streetlights', event_ops: 'event crowds',
}

// ---- B14 FIGS: the summit's plain names ----

/** A bucket's plain name ("The city's calendar"), from loop.json (beat 2's labels: recent, time, calendar, weather, now). */
export const bucketWord = (b: BucketId): string => say(2, b)

/** Which side a signal comes from (beat 2): the report itself, or the city. */
export const SIDE_OF: Record<SignalFrom, 'report' | 'city'> = { place: 'report', time: 'report', words: 'report', calendar: 'city', weather: 'city', city: 'city' }

/** A forecast kind as the screen says it (tonight's five). */
export const KIND_WORD: Record<string, string> = { crowd: 'crowd', garbage: 'garbage', road: 'traffic', safety: 'safety', water: 'water', emergency: 'emergency' }

/** The plan's five things (summit.plan.shown) as plain names. */
export const PLAN_WORD: Record<string, string> = { crowd: 'crowd', garbage: 'garbage', light: 'a light out', traffic: 'traffic', safety: "women's safety" }

const AGENT_ROWS = (AGENTS as unknown as { agents: { id: AgentId; name_en: string; color: string }[] }).agents
/** An agent's name as agents.json writes it ("Women safety"). */
export const agentName = (id: AgentId): string => AGENT_ROWS.find((a) => a.id === id)?.name_en ?? AGENT_SHORT[id] ?? id
/** An agent's own colour, from agents.json. */
export const agentColor = (id: AgentId): string => AGENT_ROWS.find((a) => a.id === id)?.color ?? '#F4ECDF'
