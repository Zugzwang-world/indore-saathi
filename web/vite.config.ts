import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Static single-page app: `vite build` writes dist/, which Vercel serves.
// /api/*.ts files are Vercel Functions: they run under `vercel dev` or on Vercel, not under `vite`.
export default defineConfig({
  plugins: [react()],
  // Client code sees VITE_* from .env and from Vercel env, plus these two names (the supabase module): the Supabase anon
  // key is public by design. Never widen this to a bare 'SUPABASE_' prefix: that would expose a service-role key.
  envPrefix: ['VITE_', 'SUPABASE_URL', 'SUPABASE_ANON_KEY'],
  build: { chunkSizeWarningLimit: 1500 },
})
