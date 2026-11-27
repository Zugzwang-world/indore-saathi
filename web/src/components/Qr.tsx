import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { LOOK } from '../lib/look'

export function Qr({ text, size = 160, label }: { text: string; size?: number; label?: string }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    let live = true
    QRCode.toString(text, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: LOOK.colors.bg, light: '#ffffff' } })
      .then((s) => { if (live) setSvg(s) })
      .catch(() => { if (live) setSvg('') })
    return () => { live = false }
  }, [text])
  return (
    <div className="qr" style={{ width: size, height: size }} role="img" aria-label={label ?? `QR code that opens ${text}`}
      dangerouslySetInnerHTML={{ __html: svg }} />
  )
}
