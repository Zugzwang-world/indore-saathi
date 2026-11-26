// Visible-only polling, the same pattern as sharedState.ts's watchState: a hidden tab stops, so a map left open in a
// background tab does not burn the Hobby plan's function calls; it checks again as soon as it is visible.
export function pollVisible(tick: () => Promise<void>, ms: number): () => void {
  let stopped = false, busy = false, timer: ReturnType<typeof setTimeout> | undefined
  const run = async () => {
    timer = undefined
    if (stopped || busy || document.visibilityState !== 'visible') return
    busy = true
    try { await tick() } catch { /* offline or a failed call: keep the last values */ }
    busy = false
    if (!stopped && timer === undefined) timer = setTimeout(run, ms)
  }
  const onVisible = () => { if (document.visibilityState === 'visible' && timer === undefined && !busy) void run() }
  document.addEventListener('visibilitychange', onVisible)
  void run()
  return () => {
    stopped = true
    if (timer) clearTimeout(timer)
    document.removeEventListener('visibilitychange', onVisible)
  }
}
