import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Static single-page app: `vite build` writes dist/, which Vercel serves.
// /api/*.ts files are Vercel Functions: they run under `vercel dev` or on Vercel, not under `vite`.
export default defineConfig({
  plugins: [react()],
  // Client code sees only VITE_* names. The Supabase key stays server-side (DECISIONS 14): web/api/*.ts read it from
  // process.env, and the browser reaches shared state through /api/state. Never add SUPABASE_* here.
  envPrefix: ['VITE_'],
  build: { chunkSizeWarningLimit: 1500 },
})
