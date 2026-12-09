// B14 ART: the colour script as data, one entry a screen, in the presenter's order: the arrival, the fourteen steps,
// the closing page (sixteen screens; fifteen presses). The night passes as the chapter does: dusk to night at BCC
// (beat 1), deep night in the machine lit by what is in it (2 to 4), late night over the city (5), first light at BCC
// for the next summit (6; gold held back until its step 3), sunrise on the closing page. The city learns overnight
// and is ready by morning. ./script.tsx draws the strip; ENGINE's ?board shows each screen's end frame beside it.
import { AGENT, CHIEF, LAMP, MODEL, RED, type TimeOfDay } from './tokens'

export interface Screen {
  /** 0 the arrival, 1 to 6 the beats, 7 the closing page. */
  at: number
  /** The step inside the beat, from 0 (as the stage counts). */
  step: number
  id: string
  title: string
  /** The sky at the step's start and at its end frame (the same when the light holds). */
  from: TimeOfDay
  time: TimeOfDay
  /** The light that leads the eye on the end frame: its colour, and where it sits (0..1 of the frame). */
  lead: { color: string; x: number; y: number; what: string }
  /** Mean brightness of the end frame, 0..1 (the machine stays under 0.15; the closing page is the brightest). */
  bright: number
  /** What the strip draws for this screen. */
  motif: 'ring' | 'bcc' | 'chief' | 'vessels' | 'rows' | 'ingredients' | 'wall' | 'tree' | 'grove' | 'lanterns' | 'city' | 'bcc-calm' | 'ring-nights' | 'compare' | 'bcc-dawn' | 'closing'
  /** One line: the light of this screen. */
  light: string
}

export const COLOUR_SCRIPT: Screen[] = [
  { at: 0, step: 0, id: 'arrival', title: 'The arrival', from: 'arrival', time: 'arrival', motif: 'ring', bright: 0.12,
    lead: { color: LAMP.amber, x: 0.68, y: 0.48, what: "the loop's travelling light" },
    light: "The site's ground, a dusk glow low behind the large loop; the loop's light travels." },
  { at: 1, step: 0, id: 'three-reports', title: 'Three reports', from: 'dusk', time: 'night', motif: 'bcc', bright: 0.16,
    lead: { color: AGENT.women_safety, x: 0.36, y: 0.38, what: 'three sparks over their three places' },
    light: 'Dusk to night across the step: the ember sinks, lamps warm one by one, one stays dead.' },
  { at: 1, step: 1, id: 'one-chief', title: 'One chief, four agents', from: 'night', time: 'night', motif: 'chief', bright: 0.14,
    lead: { color: CHIEF, x: 0.5, y: 0.42, what: 'the chief, and four agents lit by their cards' },
    light: 'The camera rises into the night sky; BCC glows small below; four of eight agents light.' },
  { at: 2, step: 0, id: 'taken-apart', title: 'One report, taken apart', from: 'machine', time: 'machine', motif: 'vessels', bright: 0.1,
    lead: { color: RED.mark, x: 0.42, y: 0.24, what: 'the red mark on the piece that lifts' },
    light: 'Deep night in the machine: one lantern over the counter, beads glowing in five vessels, the arch to the night city.' },
  { at: 2, step: 1, id: 'same-18', title: 'Every report, the same 18', from: 'machine', time: 'machine', motif: 'rows', bright: 0.11,
    lead: { color: LAMP.amber, x: 0.5, y: 0.5, what: 'three rows of beads, the moved ones amber' },
    light: 'The beads are the light: three rows across the dark, amber where a report moved them.' },
  { at: 3, step: 0, id: 'put-in', title: 'What we put in', from: 'machine', time: 'machine', motif: 'ingredients', bright: 0.1,
    lead: { color: LAMP.glass, x: 0.5, y: 0.34, what: 'six small lit pictures above an empty sheet' },
    light: 'Six small pictures, each its own small light, over a dark empty sheet.' },
  { at: 3, step: 1, id: 'history', title: 'The history', from: 'machine', time: 'machine', motif: 'wall', bright: 0.14,
    lead: { color: LAMP.amber, x: 0.5, y: 0.84, what: "tonight's three rows, amber, at the foot of the wall" },
    light: "The wall of nights lights window by window, warm; tonight's rows land in amber at its foot." },
  { at: 4, step: 0, id: 'one-tree', title: 'One tree', from: 'machine', time: 'machine', motif: 'tree', bright: 0.1,
    lead: { color: MODEL.glow, x: 0.5, y: 0.46, what: 'one tree of violet light' },
    light: 'The warm wall dims behind; one tree of violet light grows, its leaves lit by their answer.' },
  { at: 4, step: 1, id: 'corrects', title: 'Each new tree corrects the last', from: 'machine', time: 'machine', motif: 'grove', bright: 0.11,
    lead: { color: MODEL.glow, x: 0.5, y: 0.8, what: 'the dark pool of what is still wrong, at its smallest' },
    light: 'A grove of violet; at its foot a dark pool that shrinks as each tree drinks.' },
  { at: 4, step: 2, id: 'seventeen', title: '17 models', from: 'machine', time: 'machine', motif: 'lanterns', bright: 0.13,
    lead: { color: MODEL.glow, x: 0.5, y: 0.5, what: 'seventeen lanterns in three groups' },
    light: 'The grove gathers into seventeen violet lanterns: eight, eight, and one apart.' },
  { at: 5, step: 0, id: 'forecast', title: "Tonight's forecast", from: 'late', time: 'late', motif: 'city', bright: 0.12,
    lead: { color: MODEL.glow, x: 0.62, y: 0.46, what: 'the largest pool of light, at BCC, and the amber of what a report changed there' },
    light: "Late night over Indore, cold and deep; the forecast falls as five pools of the models' light, BCC the largest; amber only where a report changed it." },
  { at: 5, step: 1, id: 'crews', title: 'Crews, placed first', from: 'late', time: 'late', motif: 'bcc-calm', bright: 0.18,
    lead: { color: LAMP.glass, x: 0.34, y: 0.3, what: 'the parking road lamp, relit' },
    light: 'Into BCC, late: the dead lamp relit, every pool warm, three ticks; the night is calm.' },
  { at: 6, step: 0, id: 'memory', title: 'Tonight joins the memory', from: 'late', time: 'firstLight', motif: 'ring-nights', bright: 0.15,
    lead: { color: LAMP.amber, x: 0.5, y: 0.5, what: "the loop, large, with the nights round it" },
    light: 'The night turns towards the blue hour as the loop turns; nights light round it.' },
  { at: 6, step: 1, id: 'day1-day90', title: 'The same question, day 1 and day 90', from: 'firstLight', time: 'firstLight', motif: 'compare', bright: 0.17,
    lead: { color: MODEL.glow, x: 0.72, y: 0.5, what: 'Day 90, lit, beside Day 1, dim' },
    light: 'Blue hour; Day 1 in shadow on the left, Day 90 lit on the right: one scale, one light.' },
  { at: 6, step: 2, id: 'in-place', title: 'In place before the first report', from: 'firstLight', time: 'gold', motif: 'bcc-dawn', bright: 0.3,
    lead: { color: '#FFD99A', x: 0.5, y: 0.55, what: 'the crews in place, in the first gold' },
    light: 'First light at BCC for the next summit: the gold held back all chapter arrives; the crews stand ready.' },
  { at: 7, step: 0, id: 'closing', title: 'Our plan for Indore', from: 'sunrise', time: 'sunrise', motif: 'closing', bright: 0.24,
    lead: { color: '#FFE2A8', x: 0.5, y: 0.7, what: '"Indore Saathi", over the sunrise' },
    light: "Sunrise low on the page; its top is the site's ground, so the chapter closes with no flash." },
]
