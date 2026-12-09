/// <reference types="node" />
// The kit's own development page (B14 KIT): ?proof, ?demo, ?busy. Never part of the production build.
// Run from web/:  npx vite --config src/components/story/loop/kit/dev/vite.config.ts --port 5402
import react from '@vitejs/plugin-react'
import { realpathSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const here = dirname(fileURLToPath(import.meta.url))
const web = resolve(here, '../../../../../..')
const repo = resolve(web, '..')
let modules = resolve(web, 'node_modules')
try { modules = realpathSync(modules) } catch { /* not a symlink */ }

export default defineConfig({
  root: here,
  plugins: [react()],
  cacheDir: resolve(repo, 'out/loop/vite-cache-kit'),
  server: { fs: { allow: [web, modules] } },
  clearScreen: false,
})
