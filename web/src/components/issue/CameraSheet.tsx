// B8 (REPORT lane): "Add a photo" in the chat. On a phone the in-app camera opens at once (getUserMedia, the back
// camera), with the phone's own camera through a file input as the fallback. On a laptop the labelled sample photo
// leads (a laptop has no street in front of it), with this computer's camera and a file as the other ways.
import { useCallback, useEffect, useRef, useState } from 'react'
import './issue.css'
import { isTouch, SAMPLE_PHOTO_SRC, samplePhoto, stagePhoto, type StagedPhoto } from './photo'

export interface CameraSheetProps {
  onPhoto: (p: StagedPhoto) => void
  onClose: () => void
  /** The labelled sample photo (sandbox rooms; never the public city room). */
  allowSample: boolean
}

export function CameraSheet({ onPhoto, onClose, allowSample }: CameraSheetProps) {
  const touch = isTouch()
  const [live, setLive] = useState<'off' | 'starting' | 'on'>('off')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const nativeRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setLive('off')
  }, [])

  const start = useCallback(async () => {
    setErr(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      setErr('This browser cannot open the camera here. Use the phone’s camera button below.')
      return
    }
    setLive('starting')
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })
      streamRef.current = s
      const v = videoRef.current
      if (v) {
        v.srcObject = s
        await v.play().catch(() => {})
      }
      setLive('on')
    } catch {
      setLive('off')
      setErr('The camera is blocked or busy. Allow it for this site, or use the phone’s camera button below.')
    }
  }, [])

  // A phone opens the live camera at once.
  useEffect(() => {
    if (touch) void start()
    return () => stop()
  }, [touch, start, stop])

  const done = (p: StagedPhoto) => {
    stop()
    onPhoto(p)
  }

  const shoot = async () => {
    const v = videoRef.current
    if (!v || !v.videoWidth) return
    setBusy(true)
    try {
      const c = document.createElement('canvas')
      c.width = v.videoWidth
      c.height = v.videoHeight
      c.getContext('2d')?.drawImage(v, 0, 0)
      const blob = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('no photo'))), 'image/jpeg', 0.9))
      done(await stagePhoto(blob))
    } catch {
      setErr('Could not take the photo. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const fromFile = async (f: File | undefined) => {
    if (!f) return
    if (!f.type.startsWith('image/')) { setErr('That is not a photo. Choose a JPEG or PNG image.'); return }
    setBusy(true)
    try { done(await stagePhoto(f)) } catch (e) { setErr(e instanceof Error ? e.message : 'Could not read that photo.') } finally { setBusy(false) }
  }

  const useSample = async () => {
    setBusy(true)
    try { done(await samplePhoto()) } catch (e) { setErr(e instanceof Error ? e.message : 'The sample photo could not be loaded.') } finally { setBusy(false) }
  }

  const close = () => { stop(); onClose() }

  return (
    <div className="cam" role="dialog" aria-modal="true" aria-label="Add a photo">
      <button type="button" className="cam-scrim" aria-label="Close" onClick={close} />
      <div className="cam-sheet">
        <div className="cam-head">
          <b>Add a photo</b>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close">
            <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <p className="cam-sub">It goes with your next message. Saathi checks it shows the problem; only photos with no people or number plates are shown publicly.</p>

        {(touch || live !== 'off') && (
          <div className={live === 'on' ? 'cam-view on' : 'cam-view'}>
            <video ref={videoRef} playsInline muted autoPlay aria-label="The camera" />
            {live !== 'on' && <span className="cam-wait">{live === 'starting' ? 'Opening the camera…' : 'Camera off'}</span>}
          </div>
        )}

        {!touch && allowSample && live === 'off' && (
          <figure className="cam-sample">
            <img src={SAMPLE_PHOTO_SRC} alt="The sample photo: overflowing bins by food carts at night" />
            <figcaption>Sample photo, made for this demo</figcaption>
          </figure>
        )}

        {err && <p className="cam-err" role="alert">{err}</p>}

        <div className="cam-acts">
          {live === 'on' && (
            <button type="button" className="btn primary cam-shoot" onClick={() => void shoot()} disabled={busy}>Take the photo</button>
          )}
          {!touch && allowSample && live === 'off' && (
            <button type="button" className="btn primary" onClick={() => void useSample()} disabled={busy}>Use the sample photo</button>
          )}
          {touch ? (
            <button type="button" className="btn ghost" onClick={() => nativeRef.current?.click()} disabled={busy}>Use the phone’s camera</button>
          ) : live === 'off' ? (
            <button type="button" className="btn ghost" onClick={() => void start()} disabled={busy}>Use this computer’s camera</button>
          ) : null}
          <button type="button" className="btn ghost" onClick={() => fileRef.current?.click()} disabled={busy}>Choose a photo</button>
          {touch && allowSample && (
            <button type="button" className="link cam-samplelink" onClick={() => void useSample()} disabled={busy}>Use the sample photo instead</button>
          )}
        </div>
        <input ref={nativeRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { void fromFile(e.target.files?.[0]); e.target.value = '' }} />
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { void fromFile(e.target.files?.[0]); e.target.value = '' }} />
      </div>
    </div>
  )
}
