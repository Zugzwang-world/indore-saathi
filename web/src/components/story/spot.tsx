// The spotlight and the camera (B11, docs/briefs/B11-final-site-and-submission.md, "The contract: spot()").
// Lead's stub so every lane builds against the signature from T+0; PACE replaces the body with the full one.
import { useCallback, useMemo } from 'react';
import beats from '../../../content/story/beats.json';

export interface Beat { id: string; el?: Element | string | null; ms?: number }

type BeatLine = { line: string; ms?: number };
const LINES = beats as Record<string, BeatLine>;

declare global { interface Window { __beats?: { id: string; t: number; rect: DOMRect | null; line: string }[] } }

const params = () => new URLSearchParams(typeof location !== 'undefined' ? location.search : '');

function resolveEl(b: Beat): Element | null {
  if (b.el instanceof Element) return b.el;
  if (typeof b.el === 'string') return document.querySelector(b.el);
  return document.querySelector(`[data-beat="${b.id}"]`);
}

export function useSpot(): { spot(b: Beat): Promise<void>; clear(): void } {
  const clear = useCallback(() => {
    document.querySelectorAll('.is-spot').forEach((n) => n.classList.remove('is-spot'));
  }, []);
  const spot = useCallback(async (b: Beat) => {
    const el = resolveEl(b);
    const entry = LINES[b.id];
    const pace = Number(params().get('pace') || '1') || 1;
    const ms = (b.ms ?? entry?.ms ?? 2600) * pace;
    clear();
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      el.classList.add('is-spot');
    }
    if (params().get('capture') === '1') {
      (window.__beats ||= []).push({ id: b.id, t: performance.now(), rect: el ? el.getBoundingClientRect() : null, line: entry?.line || '' });
    }
    await new Promise((res) => setTimeout(res, ms));
  }, [clear]);
  return useMemo(() => ({ spot, clear }), [spot, clear]);
}
