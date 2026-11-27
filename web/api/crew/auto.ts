// POST /api/crew/auto { on } → { auto_crew } (B7): the /presenter's auto-crew toggle (labelled simulated). It writes
// `_config/auto_crew`, which is global, but the auto crew acts only in `demo` and `bench-*` rooms (never `city` or a
// judge's `t-*` tour room). GET answers the current value.
import { getAutoCrew, setAutoCrew } from '../../server/ops/store.js'
import { bad, errText, json, preflight } from '../../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    try {
      if (request.method === 'GET') return json({ auto_crew: await getAutoCrew() })
      if (request.method !== 'POST') return bad('method not allowed: POST { on: boolean }', 405)
      const raw = await request.text()
      if (raw.length > 200) return bad('body too large', 413)
      let b: { on?: unknown }
      try {
        b = JSON.parse(raw)
      } catch {
        return bad('body must be JSON: { "on": true | false }')
      }
      if (typeof b?.on !== 'boolean') return bad('on: true or false')
      await setAutoCrew(b.on)
      return json({ auto_crew: b.on })
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
