// The spotlight and the camera (B11, docs/briefs/B11-final-site-and-submission.md, "The contract: spot()").
// spot({ id }) finds the element marked data-beat="<id>" (or the `el` given), brings it into view only when it is off
// screen, dims the rest of its chapter, lifts it slightly and shows the beat's line from content/story/beats.json as a
// large caption. It resolves after `ms` (default 2,600, scaled by ?pace=), so a run can `await` it. A beat whose element
// is missing still shows its caption and resolves. On a phone (<= 760 px) it is the highlight and the caption only.
// With ?capture=1 every beat is pushed to window.__beats for the video's camera. No provider: the overlay is a few
// plain DOM nodes this module owns, so useSpot() works from any component.
import { useCallback, useMemo } from 'react';
import beats from '../../../content/story/beats.json';

/** B12 (R26): `vars` fill the line's {placeholders} with the report's own words ("Understood: {category}"). A line
 *  whose placeholder has no value falls back to the beat's `plain` line, else shows no caption: never a wrong word. */
export interface Beat { id: string; el?: Element | string | null; ms?: number; vars?: Record<string, string | undefined> }

type BeatLine = { line: string; plain?: string; ms?: number };
const LINES = beats as Record<string, BeatLine>;

declare global { interface Window { __beats?: { id: string; t: number; rect: DOMRect | null; line: string }[] } }

const params = () => new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
const PHONE = 760;
const PAD = 10;

function resolveEl(b: Beat): Element | null {
  try {
    if (b.el instanceof Element) return b.el;
    const sel = typeof b.el === 'string' && b.el ? b.el : `[data-beat="${b.id}"]`;
    // Several matches (one per chat bubble, say): the last visible one is the newest.
    // The phone's chat sheet covers the page: while it is open, only what is inside it can be lit.
    const sheet = Array.from(document.querySelectorAll('.s-sheet')).find(visible) ?? null;
    const all = Array.from(document.querySelectorAll(sel)).filter((n) => visible(n) && (!sheet || sheet.contains(n)));
    return all[all.length - 1] ?? null;
  } catch { return null; }
}

function visible(el: Element): boolean {
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const cs = getComputedStyle(el);
  return cs.visibility !== 'hidden' && cs.display !== 'none';
}

const isPhone = () => typeof innerWidth === 'number' && innerWidth <= PHONE;
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));

// ---- The overlay: one dim layer (clipped to the chapter) with a lit hole, and one caption ----
let dim: HTMLDivElement | null = null;
let hole: HTMLDivElement | null = null;
let cap: HTMLDivElement | null = null;
let token = 0;
let raf = 0;
let lit: Element | null = null;

function nodes() {
  if (!dim || !dim.isConnected) {
    dim = document.createElement('div');
    dim.className = 'spot-dim';
    dim.setAttribute('aria-hidden', 'true');
    hole = document.createElement('div');
    hole.className = 'spot-hole';
    dim.appendChild(hole);
    document.body.appendChild(dim);
  }
  if (!cap || !cap.isConnected) {
    cap = document.createElement('div');
    cap.className = 'spot-cap';
    cap.setAttribute('role', 'status');
    cap.setAttribute('aria-live', 'polite');
    document.body.appendChild(cap);
  }
  return { dim: dim!, hole: hole!, cap: cap! };
}

function place(el: Element | null) {
  const n = nodes();
  if (!el || !el.isConnected) { n.dim.classList.remove('on'); return; }
  const r = el.getBoundingClientRect();
  const vw = innerWidth, vh = innerHeight;
  // The dim layer covers the chapter the element sits in (or the viewport when it sits in none), clipped to the screen.
  const ch = el.closest('.s-ch, .s-sheet') as HTMLElement | null;
  const c = ch && !ch.classList.contains('s-sheet') ? ch.getBoundingClientRect() : new DOMRect(0, 0, vw, vh);
  const left = Math.max(0, c.left), top = Math.max(0, c.top);
  const right = Math.min(vw, c.right), bottom = Math.min(vh, c.bottom);
  Object.assign(n.dim.style, { left: `${left}px`, top: `${top}px`, width: `${Math.max(0, right - left)}px`, height: `${Math.max(0, bottom - top)}px` });
  Object.assign(n.hole.style, { left: `${r.left - left - PAD}px`, top: `${r.top - top - PAD}px`, width: `${r.width + PAD * 2}px`, height: `${r.height + PAD * 2}px` });
  // The caption sits away from the element: at the top when the element is in the lower part of the screen.
  const mid = r.top + r.height / 2;
  n.cap.classList.toggle('top', mid > vh * 0.58 && r.top > vh * 0.3);
  n.dim.classList.add('on');
}

function track(el: Element | null, my: number) {
  cancelAnimationFrame(raf);
  const tick = () => { if (my !== token) return; place(el); raf = requestAnimationFrame(tick); };
  tick();
}

function unlight() {
  if (lit) { lit.classList.remove('is-spot', 'is-spot-lift', 'is-spot-ring'); (lit as HTMLElement).style?.removeProperty('--spot-scale'); }
  lit = null;
}

function clearAll() {
  token++;
  cancelAnimationFrame(raf);
  unlight();
  document.querySelectorAll('.is-spot').forEach((n) => n.classList.remove('is-spot', 'is-spot-lift', 'is-spot-ring'));
  if (dim) dim.classList.remove('on', 'phone');
  if (cap) cap.classList.remove('on');
}

/** The nearest ancestor that scrolls its own content vertically (not the page). */
function clipper(el: Element): HTMLElement | null {
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight + 1) return p;
  }
  return null;
}

/** Off screen means less than a third of it (or of the screen, for a tall element) is in view. */
function offScreen(el: Element): boolean {
  const r = el.getBoundingClientRect();
  const seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
  return seen < Math.min(r.height, innerHeight) / 3;
}

/** Who started the spot on screen now: a hook's clear() ends only its own spot, never another part's. */
let holder: object | null = null;

async function runSpot(b: Beat, who: object): Promise<void> {
  if (typeof document === 'undefined') return;
  const entry = LINES[b.id];
  const pace = Math.max(0.05, Number(params().get('pace') || '1') || 1);
  const ms = Math.round((b.ms ?? entry?.ms ?? 2600) * pace);
  const start = performance.now();
  clearAll();
  const my = ++token;
  holder = who;
  const el = resolveEl(b);
  const rest = () => sleep(Math.max(0, ms - (performance.now() - start)));
  const phone = isPhone();
  const n = nodes();

  if (el && offScreen(el)) {
    // A tall part shows from its top; anything else is centred.
    const tall = el.getBoundingClientRect().height > innerHeight * 0.8;
    el.scrollIntoView({ block: tall ? 'start' : 'center', behavior: reduced() ? 'auto' : 'smooth' });
    await sleep(Math.min(520, ms / 3));
    // Another beat took over meanwhile: still resolve after this beat's ms, so a caller's pacing holds.
    if (my !== token) return rest();
  } else if (el) {
    // On screen, but hidden inside its own scrolling box (a chat card under the phone's header): scroll that box only.
    const box = clipper(el);
    if (box) {
      const r = el.getBoundingClientRect(), c = box.getBoundingClientRect();
      const seen = Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top);
      if (seen < Math.min(r.height, c.height) * 0.9) {
        box.scrollTo({ top: box.scrollTop + (r.top - c.top) - Math.max(0, (c.height - r.height) / 2), behavior: reduced() ? 'auto' : 'smooth' });
        await sleep(Math.min(380, ms / 4));
        if (my !== token) return rest();
      }
    }
  }
  // A part taller than the screen (the closing, say) is the whole view: the caption alone, no ring, no dim, no lift.
  const whole = Boolean(el && el.getBoundingClientRect().height > innerHeight * 0.8);
  if (el && whole) { lit = el; el.classList.add('is-spot'); }
  else if (el) {
    lit = el;
    el.classList.add('is-spot');
    if (!phone && !reduced()) {
      // A large element lifts less, so it never spills past its chapter's edge.
      const r = el.getBoundingClientRect();
      const big = r.width > innerWidth * 0.4 || r.height > innerHeight * 0.5;
      (el as HTMLElement).style?.setProperty('--spot-scale', big ? '1.012' : '1.035');
      el.classList.add('is-spot-lift');
    }
    // A phone: the ring is the element's own outline (no overlay layer over the page), and nothing else.
    if (phone) el.classList.add('is-spot-ring');
    else track(el, my);
  }
  const line = fillLine(entry, b.vars);
  n.cap.textContent = line;
  n.cap.classList.toggle('on', Boolean(line));
  if (!el || whole) n.cap.classList.remove('top');

  if (params().get('capture') === '1') {
    (window.__beats ||= []).push({ id: b.id, t: performance.now(), rect: el ? el.getBoundingClientRect() : null, line });
  }

  await rest();
  if (my === token) clearAll();
}

/** The beat's line with its {placeholders} filled; the plain line (or none) when a value is missing. */
export function fillLine(entry: BeatLine | undefined, vars?: Beat['vars']): string {
  if (!entry) return '';
  let missing = false;
  const out = entry.line.replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = vars?.[k];
    if (!v) { missing = true; return ''; }
    return v;
  });
  return missing ? entry.plain ?? '' : out;
}

export function useSpot(): { spot(b: Beat): Promise<void>; clear(): void } {
  const me = useMemo(() => ({}), []);
  const clear = useCallback(() => { if (holder === me) clearAll(); }, [me]);
  const spot = useCallback((b: Beat) => runSpot(b, me), [me]);
  return useMemo(() => ({ spot, clear }), [spot, clear]);
}
