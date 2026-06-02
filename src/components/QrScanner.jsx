import { useEffect, useRef } from 'react'
import { Html5Qrcode } from 'html5-qrcode'

export default function QrScanner({ onScan, onError }) {
  const scannerRef = useRef(null)

  useEffect(() => {
    const html5QrCode = new Html5Qrcode('qr-reader')
    
    html5QrCode.start(
      { facingMode: 'environment' }, 
      { fps: 10, qrbox: { width: 250, height: 250 } },
      (decodedText) => {
        if (onScan) onScan(decodedText)
      },
      (error) => {
        if (onError) onError(error)
      }
    ).catch((err) => {
      console.error("Error starting scanner", err)
      if (onError) onError(err)
    })

    scannerRef.current = html5QrCode

    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().then(() => {
          scannerRef.current.clear()
        }).catch(() => {
          // ignore error if stopped before fully starting
        })
      }
    }
  }, [onScan, onError])

  return (
    <div>
      <div id="qr-reader" className="overflow-hidden rounded-lg bg-slate-100 ring-1 ring-slate-200"></div>
    </div>
  )
}
