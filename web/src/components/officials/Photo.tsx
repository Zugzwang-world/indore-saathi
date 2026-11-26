// A photo on the officials' dashboard: a citizen's (GET /api/official/photo?room=&id=<report id>) or the close photo
// (id close:<pin id>). Fixture mode resolves the sample images. A photo that fails says so instead of a broken image.
// Tapping one opens it full size.
import { useEffect, useState } from 'react'
import type { Source } from '../../lib/api'
import { fixturePhotoSrc, photoUrl } from '../../lib/officials'

export function Photo({ room, id, mode, alt, className, version }: { room: string; id: string; mode?: Source; alt: string; className?: string; version?: string }) {
  const ref = photoUrl(room, id, mode)
  const [src, setSrc] = useState<string | undefined>(ref.startsWith('fixture-photo:') ? undefined : ref + (version ? `&v=${encodeURIComponent(version)}` : ''))
  const [failed, setFailed] = useState(false)
  const [big, setBig] = useState(false)

  useEffect(() => {
    setFailed(false)
    if (ref.startsWith('fixture-photo:')) {
      let live = true
      fixturePhotoSrc(ref).then((s) => { if (live) { if (s) setSrc(s); else setFailed(true) } }, () => live && setFailed(true))
      return () => { live = false }
    }
    setSrc(ref + (version ? `&v=${encodeURIComponent(version)}` : ''))
  }, [ref, version])

  if (failed) return <span className={`ph ph-missing ${className ?? ''}`}>Photo not available</span>
  if (!src) return <span className={`ph ph-loading ${className ?? ''}`} aria-hidden="true" />
  return (
    <>
      <button type="button" className={`ph ${className ?? ''}`} onClick={() => setBig(true)} aria-label={`${alt}, open full size`}>
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
      </button>
      {big && (
        <div className="ph-big" role="dialog" aria-label={alt} onClick={() => setBig(false)}
          onKeyDown={(e) => { if (e.key === 'Escape') setBig(false) }}>
          <img src={src} alt={alt} />
          <button type="button" className="btn ghost" autoFocus onClick={() => setBig(false)}>Close the photo</button>
        </div>
      )}
    </>
  )
}
