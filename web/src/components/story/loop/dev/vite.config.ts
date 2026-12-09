/// <reference types="node" />
// The loop's development page (B13 ENGINE). Never part of the production build: the site's build starts from web/index.html.
// Run from web/:  npx vite --config src/components/story/loop/dev/vite.config.ts --port 5301
// Each worktree keeps its own dep cache under <repo>/out/loop/vite-cache (web/node_modules is shared, so never there).
import react from '@vitejs/plugin-react'
import { realpathSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const here = dirname(fileURLToPath(import.meta.url))
const web = resolve(here, '../../../../..')
const repo = resolve(web, '..')
let modules = resolve(web, 'node_modules')
try { modules = realpathSync(modules) } catch { /* not a symlink */ }

export default defineConfig({
  root: here,
  plugins: [react()],
  cacheDir: resolve(repo, 'out/loop/vite-cache'),
  envPrefix: ['VITE_'],
  // The site's public files (ART's grain at /loop/grain.png, the fonts) served as on the site.
  publicDir: resolve(web, 'public'),
  server: { fs: { allow: [web, modules] } },
  clearScreen: false,
})
