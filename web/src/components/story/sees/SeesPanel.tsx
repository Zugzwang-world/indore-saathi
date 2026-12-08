// B12 SEES: chapter 4, the city's picture. Placeholder for the contract; the dashboard lands with the floor.
import type { AgentId, PublicPin } from '../../../../shared/types'
import type { OwnReport } from './types'

export interface SeesPanelProps {
  room: string
  user: string
  mine: OwnReport[]
  pins: PublicPin[]
  onStandIn(agent: AgentId): void
  onNext(): void
}

export function SeesPanel({ mine }: SeesPanelProps) {
  return (
    <div className="sees">
      <p className="sees-empty">{mine.length ? 'Your reports, sorted by category.' : 'Report something in chapter 3, and it shows up here.'}</p>
    </div>
  )
}

export default SeesPanel
