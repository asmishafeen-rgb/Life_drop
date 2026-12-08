import { useEffect, useRef, useState } from 'react'
import { Building2, CircleHelp, MapPinned, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import SectionHeading from '../common/SectionHeading.jsx'

function HospitalMapSection() {
  const mapElement = useRef(null)
  const [tileError, setTileError] = useState(false)

  useEffect(() => {
    if (!mapElement.current) return undefined

    const map = L.map(mapElement.current, {
      center: [20, 0],
      zoom: 2,
      minZoom: 2,
      maxZoom: 12,
      scrollWheelZoom: false,
      worldCopyJump: true,
    })
    const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    })
    tiles.on('tileerror', () => setTileError(true))
    tiles.addTo(map)
    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 100)

    return () => {
      window.clearTimeout(resizeTimer)
      map.remove()
    }
  }, [])

  return (
    <section id="nearby-hospitals" className="scroll-mt-24 bg-[#fff9f9] px-5 py-20 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Hospital network"
          title="Care is closer when the network connects."
          description="Explore verified hospitals once a public directory is available. Private facility details are not exposed on this page."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
          <div className="relative overflow-hidden rounded-3xl border border-rose-100 bg-[#f7f1ed] shadow-xl shadow-rose-950/5">
            <div ref={mapElement} className="h-[21rem] w-full sm:h-[28rem]" aria-label="Map of the world. No public hospital markers are available." />
            <div className="absolute left-4 top-4 z-[500] inline-flex items-center gap-2 rounded-xl border border-white/70 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 shadow-lg backdrop-blur">
              <MapPinned size={15} className="text-rose-700" /> Hospital directory map
            </div>
            <div className="pointer-events-none absolute inset-x-4 bottom-4 z-[500] rounded-2xl border border-white/70 bg-white/95 p-4 shadow-xl backdrop-blur sm:inset-x-6 sm:bottom-6 sm:max-w-sm">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <CircleHelp size={17} className="text-rose-700" /> No public hospital markers yet
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                {tileError
                  ? 'Map tiles could not load. The public hospital directory is not available either.'
                  : 'The backend does not currently provide a public location-aware hospital directory.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl bg-white p-6 shadow-[0_20px_65px_-45px_rgba(80,16,38,.22)] sm:p-8">
            <div>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-700">
                <Building2 size={22} />
              </span>
              <h3 className="mt-5 text-xl font-semibold text-slate-950">Verified facilities, handled with care.</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Hospital applications are reviewed before access is approved. A public directory and approximate-distance data are not yet part of the available API.
              </p>
              <div className="mt-6 space-y-3">
                <p className="flex items-start gap-2 text-sm text-slate-600">
                  <ShieldCheck size={17} className="mt-0.5 shrink-0 text-emerald-600" /> Verification status is handled by administrators.
                </p>
                <p className="flex items-start gap-2 text-sm text-slate-600">
                  <MapPinned size={17} className="mt-0.5 shrink-0 text-rose-700" /> Exact facility addresses stay in the secure workflow.
                </p>
              </div>
            </div>
            <Link to="/hospital/register" className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-800 transition-colors hover:bg-rose-50">
              Register your hospital
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HospitalMapSection
