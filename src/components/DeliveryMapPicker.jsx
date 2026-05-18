import { useEffect, useRef, useState } from 'react'
import { LocateFixed, MapPin, Search } from 'lucide-react'

const defaultCenter = { lat: -7.2575, lng: 112.7521 }
const leafletCssUrl = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
const leafletScriptUrl = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'

let leafletPromise

function loadLeaflet() {
  if (window.L) {
    return Promise.resolve(window.L)
  }

  if (!leafletPromise) {
    leafletPromise = new Promise((resolve, reject) => {
      if (!document.querySelector(`link[href="${leafletCssUrl}"]`)) {
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = leafletCssUrl
        document.head.appendChild(link)
      }

      const script = document.createElement('script')
      script.src = leafletScriptUrl
      script.async = true
      script.onload = () => resolve(window.L)
      script.onerror = reject
      document.head.appendChild(script)
    })
  }

  return leafletPromise
}

function buildOpenStreetMapUrl(location) {
  return `https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}#map=18/${location.lat}/${location.lng}`
}

async function searchAddress(query) {
  const params = new URLSearchParams({
    format: 'jsonv2',
    q: query,
    countrycodes: 'id',
    limit: '1',
    addressdetails: '1',
  })
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`)
  const results = await response.json()
  return results[0] || null
}

async function reverseGeocode(location) {
  const params = new URLSearchParams({
    format: 'jsonv2',
    lat: String(location.lat),
    lon: String(location.lng),
  })
  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`)
  const result = await response.json()
  return result?.display_name || ''
}

export default function DeliveryMapPicker({ value, onChange }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markerRef = useRef(null)
  const onChangeRef = useRef(onChange)
  const initialLocationRef = useRef(value)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    let isMounted = true

    async function initMap() {
      try {
        const L = await loadLeaflet()
        if (!isMounted || !mapRef.current || mapInstanceRef.current) return

        const initialLocation = initialLocationRef.current
        const center = initialLocation?.lat && initialLocation?.lng ? [initialLocation.lat, initialLocation.lng] : [defaultCenter.lat, defaultCenter.lng]
        const map = L.map(mapRef.current, {
          center,
          zoom: initialLocation?.lat && initialLocation?.lng ? 17 : 13,
          scrollWheelZoom: false,
        })

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map)

        const marker = L.marker(center, { draggable: true }).addTo(map)
        mapInstanceRef.current = map
        markerRef.current = marker

        async function selectLocation(location, shouldReverseGeocode = true) {
          marker.setLatLng([location.lat, location.lng])
          map.setView([location.lat, location.lng], 17)

          let address = location.address || ''
          if (shouldReverseGeocode && !address) {
            setStatus('Mengambil alamat dari titik peta...')
            address = await reverseGeocode(location)
          }

          setStatus('')
          onChangeRef.current({
            address,
            lat: location.lat,
            lng: location.lng,
            mapsUrl: buildOpenStreetMapUrl(location),
          })
        }

        map.on('click', (event) => {
          selectLocation({ lat: event.latlng.lat, lng: event.latlng.lng })
        })

        marker.on('dragend', () => {
          const markerLocation = marker.getLatLng()
          selectLocation({ lat: markerLocation.lat, lng: markerLocation.lng })
        })
      } catch {
        if (isMounted) {
          setStatus('Peta OpenStreetMap gagal dimuat. Periksa koneksi internet.')
        }
      }
    }

    initMap()

    return () => {
      isMounted = false
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        markerRef.current = null
      }
    }
  }, [])

  async function handleSearch() {
    if (!query.trim()) {
      setStatus('Ketik alamat terlebih dahulu.')
      return
    }

    setStatus('Mencari alamat...')
    try {
      const result = await searchAddress(query.trim())
      if (!result) {
        setStatus('Alamat tidak ditemukan. Coba tulis lebih lengkap.')
        return
      }

      const location = {
        lat: Number(result.lat),
        lng: Number(result.lon),
        address: result.display_name,
      }

      markerRef.current?.setLatLng([location.lat, location.lng])
      mapInstanceRef.current?.setView([location.lat, location.lng], 17)
      setStatus('')
      onChangeRef.current({
        address: location.address,
        lat: location.lat,
        lng: location.lng,
        mapsUrl: buildOpenStreetMapUrl(location),
      })
    } catch {
      setStatus('Pencarian alamat gagal. Periksa koneksi internet.')
    }
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setStatus('Browser tidak mendukung lokasi saat ini.')
      return
    }

    setStatus('Mengambil lokasi saat ini...')
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }

        markerRef.current?.setLatLng([location.lat, location.lng])
        mapInstanceRef.current?.setView([location.lat, location.lng], 17)

        try {
          const address = await reverseGeocode(location)
          setStatus('')
          onChangeRef.current({
            address,
            lat: location.lat,
            lng: location.lng,
            mapsUrl: buildOpenStreetMapUrl(location),
          })
        } catch {
          setStatus('')
          onChangeRef.current({
            address: '',
            lat: location.lat,
            lng: location.lng,
            mapsUrl: buildOpenStreetMapUrl(location),
          })
        }
      },
      () => {
        setStatus('Izin lokasi ditolak atau lokasi tidak bisa diambil.')
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  return (
    <div className="rounded-lg border border-[#d8c8aa] bg-[#fffdf7] p-3 sm:p-4">
      <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto]">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="min-h-11 rounded-md border border-[#d8c8aa] bg-[#fffaf0] px-3 py-2.5 text-[#2f291f] outline-none focus:border-[#2f6b4f]"
          placeholder="Cari alamat pengiriman"
        />
        <button
          type="button"
          onClick={handleSearch}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#2f6b4f] px-4 py-2.5 text-sm font-bold text-white"
        >
          <Search size={18} />
          Cari
        </button>
        <button
          type="button"
          onClick={useCurrentLocation}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#2f6b4f]/25 px-4 py-2.5 text-sm font-bold text-[#2f6b4f]"
        >
          <LocateFixed size={18} />
          Lokasi Saya
        </button>
      </div>

      <div ref={mapRef} className="mt-3 h-72 overflow-hidden rounded-md border border-[#d8c8aa] bg-[#eadfca] sm:h-80" />

      {value?.lat && value?.lng ? (
        <div className="mt-3 rounded-md bg-[#eadfca] p-3 text-sm leading-6 text-[#5f5649]">
          <p>
            Titik dipilih: <strong>{value.lat.toFixed(6)}, {value.lng.toFixed(6)}</strong>
          </p>
          <p className="mt-1">Klik peta atau geser marker untuk menyesuaikan titik alamat.</p>
        </div>
      ) : (
        <div className="mt-3 flex gap-2 text-sm leading-6 text-[#6d6252]">
          <MapPin className="mt-0.5 shrink-0 text-[#2f6b4f]" size={18} />
          <p>Cari alamat, klik peta, geser marker, atau gunakan lokasi saat ini.</p>
        </div>
      )}

      {status ? <p className="mt-3 rounded-md bg-[#f4efe2] px-3 py-2 text-sm text-[#6d6252]">{status}</p> : null}
    </div>
  )
}
