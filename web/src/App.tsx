import { useEffect, useState } from 'react'

// Minimal starter. Replace everything below; keep main.tsx, vite.config.ts and vercel.json as they are.
export default function App() {
  const [api, setApi] = useState<string>('checking /api/hello ...')

  useEffect(() => {
    // Works on Vercel and under `vercel dev`; under plain `vite` there is no /api, so say so.
    fetch('/api/hello')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => setApi(`api ok: ${j.message}`))
      .catch(() => setApi('no /api here (run `vercel dev` to try it)'))
  }, [])

  return (
    <main className="shell" data-testid="app">
      <h1>Prototype</h1>
      <p>It runs. Edit src/App.tsx.</p>
      <p className="meta">{api}</p>
    </main>
  )
}
