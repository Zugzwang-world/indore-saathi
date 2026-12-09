// The report that travels the loop (B13 contract; FIGS owns this file and replaces this stub by T+30).
// His own when forecast.update exists and the source is not a fixture, as B12's gaugeOf decided it. Else the sample.
import type { AgentId, ForecastResponse, HourBand } from '../../../../shared/types'
import type { Source } from '../../../lib/api'
import type { OwnReport } from '../../../lib/story'

export type BucketId = 'recent' | 'time' | 'calendar' | 'weather' | 'now'

export interface Thread {
  /** No report of his in this room: the bins at Rajwada's food stalls stand in. */
  sample: boolean
  /** His own words, cut to about 60 characters for the chip. */
  words: string
  /** Primary first. */
  agents: AgentId[]
  place: string
  slot: HourBand
  /** All 18, in bucket order. */
  signals: { key: string; bucket: BucketId; name: string; before?: number; after?: number }[]
  chance?: { before: number; after: number }
  rank?: { before: number; after: number }
}

export function threadOf(mine: OwnReport[] | undefined, forecast: ForecastResponse | undefined, source: Source | undefined): Thread {
  void mine; void forecast; void source
  return { sample: true, words: 'Sample report', agents: ['sanitation'], place: 'Rajwada', slot: '21-24', signals: [] }
}
