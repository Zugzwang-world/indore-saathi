// B8 stub (the MODEL lane builds it): tonight's risk layer on a maplibre map. Called by RoomMap whenever its `risk` prop
// changes, after the style has loaded. It owns the sources and layers it adds (ids start with `risk-`) and must clear
// them when `slots` is empty. No complaint pins here: the risk is a soft heat by place, labelled "simulated history".
import type { Map as MlMap } from 'maplibre-gl'
import type { RiskSlot } from '../../../shared/types'

export function drawRisk(_map: MlMap, _slots: RiskSlot[]): void {
  // MODEL lane: draw the slots (circle or heat by p_any, in the kind's colour), and remove the layers when empty.
}
