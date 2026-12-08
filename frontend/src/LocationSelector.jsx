import { useEffect, useRef, useState } from 'react'
import { Crosshair, MapPin } from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

function LocationSelector({ onChange }) {
  const [location, setLocation] = useState(null)
  const [radiusKm, setRadiusKm] = useState(25)
  const [shareLocation, setShareLocation] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const mapElement = useRef(null)
  const map = useRef(null)
  const searchCircle = useRef(null)
  const originMarker = useRef(null)

  useEffect(() => {
    if (!location || !mapElement.current) {
      if (map.current) {
        map.current.remove()
        map.current = null
        searchCircle.current = null
        originMarker.current = null
      }
      return
    }

    if (!map.current) {
      map.current = L.map(mapElement.current, {
        scrollWheelZoom: false,
      }).setView([location.latitude, location.longitude], 12)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map.current)
    }

    map.current.setView([location.latitude, location.longitude], 12)
    if (searchCircle.current) searchCircle.current.remove()
    if (originMarker.current) originMarker.current.remove()

    searchCircle.current = L.circle([location.latitude, location.longitude], {
      radius: radiusKm * 1000,
      color: '#b91c1c',
      fillColor: '#ef4444',
      fillOpacity: 0.08,
      weight: 2,
    }).addTo(map.current)
    originMarker.current = L.circleMarker(
      [location.latitude, location.longitude],
      { radius: 7, color: '#ffffff', weight: 2, fillColor: '#b91c1c', fillOpacity: 1 },
    ).addTo(map.current)
  }, [location, radiusKm])

  useEffect(
    () => () => {
      map.current?.remove()
      map.current = null
    },
    [],
  )

  useEffect(() => {
    onChange({
      searchLocation:
        location && shareLocation
          ? {
              type: 'Point',
              coordinates: [location.longitude, location.latitude],
            }
          : null,
      locationConsent: Boolean(location && shareLocation),
      searchRadiusKm: radiusKm,
    })
  }, [location, onChange, radiusKm, shareLocation])

  function requestCurrentLocation() {
    setErrorMessage('')

    if (!navigator.geolocation) {
      setErrorMessage('Location is not supported by this browser. You can still search by locality.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation({
          latitude: coords.latitude,
          longitude: coords.longitude,
        })
        setShareLocation(false)
      },
      () => {
        setErrorMessage('Location permission was not granted. You can search by locality instead.')
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    )
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-semibold text-slate-900">Search location</h3>
          <p className="mt-1 text-sm text-slate-500">
            Search by entered locality, or use your current location for radius matching.
          </p>
        </div>
        <button
          type="button"
          onClick={requestCurrentLocation}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
        >
          <Crosshair size={16} />
          Use current location
        </button>
      </div>

      {location && (
        <div className="mt-4 space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Search radius</span>
            <select
              value={radiusKm}
              onChange={(event) => setRadiusKm(Number(event.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-red-600 sm:max-w-xs"
            >
              {[5, 10, 25, 50, 100].map((radius) => (
                <option key={radius} value={radius}>{radius} km</option>
              ))}
            </select>
          </label>

          <label className="flex items-start gap-3 rounded-lg bg-white p-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={shareLocation}
              onChange={(event) => setShareLocation(event.target.checked)}
              className="mt-1 accent-red-700"
            />
            <span>
              Use this one-time location to calculate nearby donor matches for this request.
              Coordinates are not shown to donors.
            </span>
          </label>

          <div className="overflow-hidden rounded-lg border border-slate-200">
            <div ref={mapElement} className="h-64 w-full" aria-label="Search area map" />
          </div>
          <p className="flex items-center gap-2 text-xs text-slate-500">
            <MapPin size={14} />
            Map shows only the search origin and radius; donor locations are never plotted.
          </p>
        </div>
      )}

      {errorMessage && (
        <p role="status" className="mt-3 text-sm text-amber-800">{errorMessage}</p>
      )}

      {!location && (
        <p className="mt-3 text-xs text-slate-500">
          Radius filtering requires location permission. Locality matching remains available without it.
        </p>
      )}
    </section>
  )
}

export default LocationSelector
