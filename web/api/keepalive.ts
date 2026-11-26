// Private Vercel Function on a daily static schedule (vercel.json `schedules.keepalive`, trigger schedule/v1beta).
// It has no public URL; only Vercel's scheduler calls it. One cheap read of shared_state keeps the borrowed tutor-grandma
// Supabase project from going idle for a week (free projects pause after 7 days without activity) before 14 Dec.
// Each run also writes `_config/last_keepalive` (ISO time), which /api/health shows and /presenter turns green or red.
// Run it by hand: `vercel schedules invoke keepalive`. History: `vercel schedules executions list keepalive --since 7d`.
import { handleSchedule } from '@vercel/schedules'
import { ping, setState } from '../server/sharedState.js'

export const POST = handleSchedule(async (metadata) => {
  const rows = await ping()
  const at = new Date().toISOString()
  await setState('_config', 'last_keepalive', at)
  console.log(`keepalive ${metadata.executionId} at ${metadata.scheduledAt.toISOString()}: shared_state read ok (${rows} row seen), last_keepalive ${at}`)
})
