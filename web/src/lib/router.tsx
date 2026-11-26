// A small router on location.pathname (no router package). vercel.json rewrites every non-/api path to index.html.
import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react'
import { ROOM_RE } from '../../shared/types'

export function navigate(to: string) {
  history.pushState(null, '', to)
  dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo(0, 0)
}

export function useLocation(): { path: string; search: URLSearchParams } {
  const [loc, setLoc] = useState(() => ({ path: location.pathname, search: location.search }))
  useEffect(() => {
    const on = () => setLoc({ path: location.pathname, search: location.search })
    addEventListener('popstate', on)
    return () => removeEventListener('popstate', on)
  }, [])
  return { path: loc.path.replace(/\/+$/, '') || '/', search: new URLSearchParams(loc.search) }
}

/** Every page takes ?room= (default city); anything that fails ROOM_RE is city. */
export function useRoom(): string {
  const { search } = useLocation()
  const r = search.get('room') ?? 'city'
  return ROOM_RE.test(r) ? r : 'city'
}

/** A path with this page's room (and ?mock=1 when the page has it) carried along. */
export function withRoom(path: string, room: string, extra: Record<string, string> = {}): string {
  const p = new URLSearchParams()
  if (room !== 'city') p.set('room', room)
  for (const [k, v] of Object.entries(extra)) p.set(k, v)
  if (new URLSearchParams(location.search).get('mock') === '1') p.set('mock', '1')
  const s = p.toString()
  return s ? `${path}?${s}` : path
}

/** An anchor that navigates in place for same-tab clicks and behaves like a normal link otherwise. */
export function Link(props: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { onClick, target, href, ...rest } = props
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || target === '_blank' || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (!href.startsWith('/')) return
    e.preventDefault()
    navigate(href)
  }
  return <a href={href} target={target} rel={target === '_blank' ? 'noopener' : undefined} onClick={handle} {...rest} />
}
