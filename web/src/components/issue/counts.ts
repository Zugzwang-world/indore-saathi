// B8 (the lead's decision, 29 Nov 2026): "people" always means distinct reporters. A pin with 2 reports from one device
// reads "2 reports, 1 person"; "2 people reported this" only when they are 2 people. Pins without the count of people
// (fixtures, an older server) fall back to the number of reports, as before.

const people = (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`
const reports = (n: number) => `${n} ${n === 1 ? 'report' : 'reports'}`

/** "1 person reported this", "4 people reported this", or "2 reports, 1 person". */
export function whoReported(count: number, reporters?: number): string {
  const n = reporters ?? count
  return n === count ? `${people(n)} reported this` : `${reports(count)}, ${people(n)}`
}
