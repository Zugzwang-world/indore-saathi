// Plate: how it is built, as one report's journey (R16, B11): the Rajwada bins report travels from the Saathi chat
// through each step to the forecast and back to the chief, each box lit as it arrives, with its model and effort
// (journey/steps.ts reads them from the server code). Offline steps are marked so.
import { DECISIONS, EVAL } from '../../model/files'
import { Journey } from './journey/Journey'
import { Plate } from './Plate'

/** Who wrote the stored playbooks, read from decisions.json (never typed): Opus 5.5 once it has run, else the template. */
export const WRITER = (() => {
  const all = [...DECISIONS.playbooks, DECISIONS.chief.day1, DECISIONS.chief.day90]
  const opus = all.filter((d) => d.model.startsWith('claude-opus-5-5'))
  const efforts = [...new Set(opus.map((d) => d.effort))].join(' and ')
  if (opus.length === all.length) return `Opus 5.5 (effort ${efforts}) wrote the playbooks once`
  if (opus.length === 0) return 'the playbooks are templates from its numbers'
  return `Opus 5.5 wrote ${opus.length} of ${all.length} playbooks once, templates the rest`
})()

export function StackPlate() {
  return (
    <Plate id="stack" title="How it is built" sim={false}>
      <Journey />
      <p className="ln-foot">
        AI reads and words; code places, merges, routes and checks every number the AI words. The model is trained
        offline: LightGBM on {EVAL.history.days} simulated days, exported as trees and run live on every request; {WRITER}.
      </p>
    </Plate>
  )
}
