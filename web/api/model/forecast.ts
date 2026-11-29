// GET /api/model/forecast?room=R (ForecastResponse; B8, contract/README.md, Story, The model): tonight's risk in central
// Indore from the learning model over SIMULATED history, plus this room's own reports and closes counted live; the three
// decision cards; time to fix by area; the backtest. Code only, no AI spend. no-store: it changes with every report.
import { computeForecast } from '../../server/model/forecast.js'
import { loadRoom } from '../../server/officials/data.js'
import { listTasks } from '../../server/ops/store.js'
import { bad, errText, json, preflight, validRoom } from '../../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'GET') return bad('method not allowed', 405)
    const room = new URL(request.url).searchParams.get('room')
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    try {
      const [d, tasks] = await Promise.all([loadRoom(room), listTasks(room)])
      return json(computeForecast(room, { ...d, tasks }))
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
