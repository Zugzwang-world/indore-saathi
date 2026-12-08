// B12 SEES: a local, structural copy of STAGE's OwnReport (web/src/lib/story.ts), until STAGE's lands on `stage`.
// Switch the imports to STAGE's type once it is merged; the fields are the brief's.
import type { AgentId, PublicPin, ReportParams } from '../../../../shared/types'

export interface OwnReport {
  pin: PublicPin
  report_id?: string
  at: string
  agents: AgentId[]
  params?: ReportParams
  voice?: boolean
  photo?: { url?: string; state: 'checking' | 'yes' | 'no' | 'unsure' }
  standIn?: boolean
}
