// B8 stub with fixed props (the REPORT lane builds it): the issue page as a sheet that opens from any pin, on the
// story's map and on /map. Kind, place, summary, the count of people, the public photos with their "taken live" badges,
// the verified or unconfirmed label, and the status timeline (reported → confirmed → assigned → on the way → done →
// verified → Fixed, with the Fixed photo last). Data: lib/api getIssue(room, pinId), polled while open.
import { useEffect, useState } from 'react'
import type { IssueResponse } from '../../../shared/types'
import { getIssue } from '../../lib/api'

export interface IssueSheetProps {
  room: string
  pinId: string
  onClose: () => void
  /** Inside the story, the sheet sits in its panel instead of covering the page. */
  inline?: boolean
}

export function IssueSheet({ room, pinId, onClose, inline }: IssueSheetProps) {
  const [data, setData] = useState<IssueResponse>()
  useEffect(() => { getIssue(room, pinId).then((r) => setData(r.data)).catch(() => {}) }, [room, pinId])
  return (
    <section className={inline ? 'issue-sheet inline' : 'issue-sheet'} aria-label="The issue">
      <button className="link" onClick={onClose}>Close</button>
      {data && <><h2>{data.pin.summary}</h2><p>{data.people} people · {data.pin.verified ? 'Verified' : 'Unconfirmed'}</p></>}
    </section>
  )
}
