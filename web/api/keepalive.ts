// Private Vercel Function on a daily static schedule (vercel.json `schedules.keepalive`, trigger schedule/v1beta).
// It has no public URL; only Vercel's scheduler calls it. One cheap read of shared_state keeps the borrowed tutor-grandma
// Supabase project from going idle for a week (free projects pause after 7 days without activity) before 14 Dec.
// Run it by hand: `vercel schedules invoke keepalive`. History: `vercel schedules executions list keepalive --since 7d`.
import { handleSchedule } from '@vercel/schedules'
import { ping } from '../server/sharedState.js'

export const POST = handleSchedule(async (metadata) => {
  const rows = await ping()
  console.log(`keepalive ${metadata.executionId} at ${metadata.scheduledAt.toISOString()}: shared_state read ok (${rows} row seen)`)
})
