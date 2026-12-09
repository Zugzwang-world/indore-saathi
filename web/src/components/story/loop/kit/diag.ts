// B14 KIT: switches for the frame budget's ablations, read once from the page's query (?kitoff=lights,glow,...), in any
// build (the budget is measured on a production build of the dev page). With no `kitoff` in the query, nothing changes.
//   lights   Lights draws nothing (no bloom)         glow     Glow draws nothing (no radial pools)
//   filters  every SVG filter="..." is ignored (CSS), Lights' blur, rims and pencils included
//   blend    every mix-blend-mode is normal (grain, Lights)
//   still    Layer ignores `still` (draws its children every frame)
//   motes    burst returns no motes
export const OFF: ReadonlySet<string> = (() => {
  if (typeof location === 'undefined') return new Set<string>()
  const v = new URLSearchParams(location.search).get('kitoff')
  const s = new Set((v ?? '').split(',').filter(Boolean))
  if (typeof document !== 'undefined' && (s.has('filters') || s.has('blend'))) {
    const css = [
      s.has('filters') ? 'svg [filter], svg g, svg path, svg rect, svg circle, svg ellipse { filter: none !important }' : '',
      s.has('blend') ? 'svg *, .lp-scenebox *, .lp-stage * { mix-blend-mode: normal !important }' : '',
    ].join('\n')
    const el = document.createElement('style')
    el.textContent = css
    document.head.appendChild(el)
  }
  return s
})()
