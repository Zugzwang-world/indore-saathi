// Indore time (Asia/Kolkata, UTC+05:30, no daylight saving). The seeds and the store keep UTC; everything officials
// read (the plan's hours, the replay's clock, the tools' answers) is in IST, so 16:30 UTC reads 22:00 on stage.
const IST_OFFSET_MS = 330 * 60_000
const HOUR_MS = 3_600_000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const ist = (iso: string) => new Date(Date.parse(iso) + IST_OFFSET_MS)
const pad = (n: number) => String(n).padStart(2, '0')

/** The hour of the day in Indore, 0 to 23. */
export function istHour(iso: string): number {
  return ist(iso).getUTCHours()
}

/** Hours since midnight (IST) of the day `baseIso` falls on: 22 for 22:15 that evening, 24 for 00:15 the next day.
 *  Event hours count this way, so a window that runs past midnight stays in order. */
export function hoursFromDayStart(iso: string, baseIso: string): number {
  const b = ist(baseIso)
  const midnight = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate())
  return Math.floor((ist(iso).getTime() - midnight) / HOUR_MS)
}

/** "22:00" for 22, "00:00" for 24. */
export const hh = (hour: number) => `${pad(((hour % 24) + 24) % 24)}:00`

/** "22 Oct 2026" */
export function istDateLabel(iso: string): string {
  const d = ist(iso)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

/** "18:05" */
export function istTime(iso: string): string {
  const d = ist(iso)
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}

/** "22 Oct 2026 18:05 IST" */
export const istStamp = (iso: string) => `${istDateLabel(iso)} ${istTime(iso)} IST`

/** "10 pm" for 22, "12 am" for 0. */
export function twelveHour(hour: number): string {
  const h = ((hour % 24) + 24) % 24
  return `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'am' : 'pm'}`
}
