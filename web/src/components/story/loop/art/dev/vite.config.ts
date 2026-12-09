/// <reference types="node" />
// The art page (B14 ART): the colour script, the bible sheets, the grain tile. Never part of the production build.
// Run from web/:  npx vite --config src/components/story/loop/art/dev/vite.config.ts --port 5404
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
  publicDir: resolve(web, 'public'),
  cacheDir: resolve(repo, 'out/loop/vite-cache-art'),
  envPrefix: ['VITE_'],
  server: { fs: { allow: [web, modules] } },
  clearScreen: false,
})
