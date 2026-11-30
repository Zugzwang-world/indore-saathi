// Where things are, for the reel's scripts (B10 REEL): no home paths. Everything resolves from this file's own place
// in the repo, so a clone or a worktree anywhere works.
//   REPO  the checkout these scripts sit in (scripts/reel/../..).
//   MAIN  the main checkout (the first entry of `git worktree list`): the shared voice cache (out/reel/voice) and the
//         TTS ledger live there, so every worktree reuses the same voiced lines. A plain clone: REPO itself.
//   launch()  the kit's Playwright launcher, <repo>/.claude/skills/kit/scripts/pw.mjs (a local, untracked symlink to the
//         builder's kit), from this checkout, else from the main checkout.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO = resolve(HERE, '..', '..');
export const MAIN = (() => {
  try {
    const out = execFileSync('git', ['-C', REPO, 'worktree', 'list', '--porcelain'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const p = (out.match(/^worktree (.+)$/m) || [])[1];
    if (p && existsSync(p)) return p;
  } catch { /* not a git checkout */ }
  return REPO;
})();

const PW_REL = join('.claude', 'skills', 'kit', 'scripts', 'pw.mjs');
export async function launch(options = {}) {
  const pw = [join(REPO, PW_REL), join(MAIN, PW_REL)].find((p) => existsSync(p));
  if (!pw) throw new Error(`the kit's browser launcher is missing (${PW_REL}, in this checkout or the main one)`);
  const mod = await import(pathToFileURL(pw).href);
  return mod.launch(options);
}
