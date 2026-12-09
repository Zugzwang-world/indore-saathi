// CAST-T's throwaway sheet page, until ENGINE's ?cast films full frame: one page of the cast sheet filling the window at
// 16:9 (?page=N, from 0). Run: cd web && npx vite src/components/story/loop/cast/dev --config src/components/story/loop/dev/vite.config.ts --port 5406
import { createRoot } from 'react-dom/client'
import { CastSheet, SHEET_PAGES } from '../sheet'

const page = Number(new URLSearchParams(location.search).get('page') ?? 0)
const t = Number(new URLSearchParams(location.search).get('t') ?? 0)
;(window as unknown as { __pages: number }).__pages = SHEET_PAGES

createRoot(document.getElementById('root')!).render(
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><CastSheet page={page} native t={t} /></svg>,
)
