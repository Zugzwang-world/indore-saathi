// The arrival (B14 contract; LOOP owns it): the loop large and alive, one line of hook, the three year marks. The lead's
// stub, so ENGINE can place it from T+0. LOOP replaces the drawing and keeps this export and its props.
import { Ring } from './ring'

export interface ArrivalProps { life: number; years: 1 | 2 | 3; onStop?: (stop: number) => void; hook?: string }

export function Arrival(p: ArrivalProps) {
  return (
    <div className="lp-arrival" style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%' }}>
      <div style={{ width: 'min(60vh, 100%)', aspectRatio: '1' }}>
        <Ring k={1} at={0} state="idle" life={p.life} years={p.years} onStop={p.onStop} />
      </div>
      {p.hook ? <p style={{ fontSize: 22, margin: 0 }}>{p.hook}</p> : null}
      <p style={{ fontSize: 20, margin: 0, letterSpacing: '0.1em' }}>
        {['2026', '2027', '2036'].map((y, i) => <span key={y} style={{ opacity: i < p.years ? 1 : 0.4, margin: '0 0.6em' }}>{y}</span>)}
      </p>
    </div>
  )
}
export default Arrival
