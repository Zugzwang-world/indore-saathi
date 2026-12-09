// B14 FIGS (from docs/briefs/B14/hook.mjs). The site's server code is TypeScript that imports "./x.js": this hook lets Node (type
// stripping) find "./x.ts" when only that exists. Read only.
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export async function resolve(spec, ctx, next) {
  if ((spec.startsWith('.') || spec.startsWith('/')) && spec.endsWith('.js') && ctx.parentURL) {
    const u = new URL(spec.replace(/\.js$/, '.ts'), ctx.parentURL)
    if (existsSync(fileURLToPath(u))) return next(u.href, ctx)
  }
  return next(spec, ctx)
}
