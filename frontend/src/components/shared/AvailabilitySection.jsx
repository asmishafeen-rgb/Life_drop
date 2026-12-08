import { useEffect, useState } from 'react'
import { Activity, CircleAlert, Clock3, RefreshCw } from 'lucide-react'
import { api } from '../../api.js'
import SectionHeading from '../common/SectionHeading.jsx'
import AvailabilityCard from './AvailabilityCard.jsx'
import AvailabilityFilters from './AvailabilityFilters.jsx'
import AvailabilityStats from './AvailabilityStats.jsx'
import LowStockAlert from './LowStockAlert.jsx'
import {
  aggregateInventory,
  DEMO_INVENTORY,
  filterInventory,
  normalizeInventoryResponse,
  shouldUseDemoInventory,
  summarizeInventory,
} from './availabilityData.js'

const INVENTORY_ENDPOINT = '/blood-inventory'
// Expected response: { inventory: [{ bloodGroup, units, verified, hospital, lastUpdated }] }.
const emptyFilters = {
  bloodGroup: '',
  availability: 'all',
  city: '',
  hospital: '',
}

function AvailabilitySection() {
  const [inventory, setInventory] = useState([])
  const [inventorySource, setInventorySource] = useState('loading')
  const [inventoryError, setInventoryError] = useState('')
  const [healthStatus, setHealthStatus] = useState('checking')
  const [filters, setFilters] = useState(emptyFilters)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    api.get('/health')
      .then(({ data }) => {
        if (active && data.database === 'connected') setHealthStatus('connected')
        else if (active) setHealthStatus('unavailable')
      })
      .catch(() => {
        if (active) setHealthStatus('unavailable')
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadInventory() {
      setInventorySource('loading')
      setInventoryError('')

      try {
        const { data } = await api.get(INVENTORY_ENDPOINT)
        const verifiedInventory = normalizeInventoryResponse(data)
        if (!active) return
        setInventory(verifiedInventory)
        setInventorySource('api')
      } catch (error) {
        if (!active) return
        if (shouldUseDemoInventory(error, import.meta.env.DEV)) {
          setInventory(DEMO_INVENTORY)
          setInventorySource('demo')
          return
        }

        setInventory([])
        if ([404, 501].includes(error.response?.status)) {
          setInventorySource('unavailable')
          return
        }

        setInventorySource('error')
        setInventoryError(
          error.response?.data?.message ||
            error.message ||
            'Unable to load verified blood inventory.',
        )
      }
    }

    loadInventory()
    return () => {
      active = false
    }
  }, [reloadKey])

  const groups = filterInventory(inventory, filters)
  const allGroups = aggregateInventory(inventory)
  const summary = summarizeInventory(groups)
  const publishedMax = Math.max(
    30,
    ...allGroups
      .filter((group) => group.units !== null)
      .map((group) => group.units),
  )
  const cities = [...new Set(inventory.map((record) => record.city).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right))
  const hospitals = [...new Set(inventory.map((record) => record.hospitalName).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right))

  function clearFilters() {
    setFilters(emptyFilters)
  }

  function showLowStockDetails() {
    setFilters((current) => ({ ...current, bloodGroup: '', availability: 'low' }))
    window.requestAnimationFrame(() => {
      document.getElementById('availability-cards')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    })
  }

  const sourceLabel = {
    loading: 'Loading inventory',
    demo: 'DEMO DATA · development only',
    api: inventory.length ? 'Verified inventory API' : 'Inventory API connected · no published stock',
    unavailable: 'Not published',
    error: 'Inventory unavailable',
  }[inventorySource]

  return (
    <section id="availability" className="scroll-mt-24 bg-[#fff9f9] px-5 py-20 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Blood availability"
            title="A clear view. No guesswork."
            description="See stock levels by blood group, with every number identified as development data or verified inventory."
          />
          <div className={`mx-auto inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold lg:mx-0 ${healthStatus === 'connected' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : healthStatus === 'checking' ? 'border-slate-200 bg-white text-slate-600' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>
            <span className={`h-2 w-2 rounded-full ${healthStatus === 'connected' ? 'bg-emerald-500' : healthStatus === 'checking' ? 'bg-slate-400' : 'bg-amber-500'}`} />
            {healthStatus === 'checking' ? 'Checking platform connection' : healthStatus === 'connected' ? 'Platform connected' : 'Platform connection unavailable'}
          </div>
        </div>

        <AvailabilityStats summary={summary} source={inventorySource} />

        <div className="mt-7 rounded-3xl border border-rose-100 bg-white p-5 shadow-[0_24px_70px_-50px_rgba(60,12,30,.25)] sm:p-7">
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-950">Blood group availability</h3>
              <p className="mt-1 text-sm text-slate-500">Stock status is calculated from available inventory units.</p>
            </div>
            <span className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] ${inventorySource === 'demo' ? 'border-amber-300 bg-amber-50 text-amber-900' : inventorySource === 'api' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
              {inventorySource === 'loading' && <RefreshCw size={13} className="animate-spin" />}
              {sourceLabel}
            </span>
          </div>

          <AvailabilityFilters
            filters={filters}
            onChange={setFilters}
            cities={cities}
            hospitals={hospitals}
            onClear={clearFilters}
          />

          {inventorySource === 'error' && (
            <div role="alert" className="mt-5 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2 text-sm leading-6 text-red-800">
                <CircleAlert size={18} className="mt-0.5 shrink-0" />
                {inventoryError}
              </p>
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-800"
              >
                <RefreshCw size={14} /> Retry
              </button>
            </div>
          )}

          {inventorySource === 'unavailable' && (
            <p role="status" className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              Verified inventory has not been published by the backend.
            </p>
          )}

          {inventorySource === 'loading' ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading inventory">
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} className="h-64 animate-pulse rounded-2xl border border-slate-100 bg-slate-50" />
              ))}
            </div>
          ) : groups.length === 0 ? (
            <div id="availability-cards" className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
              <Activity className="mx-auto text-slate-400" size={25} />
              <p className="mt-3 text-sm font-semibold text-slate-800">No blood groups match these filters</p>
              <p className="mt-1 text-xs text-slate-500">Try clearing a filter to see the available inventory data.</p>
            </div>
          ) : (
            <div id="availability-cards" className="mt-6 grid scroll-mt-28 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {groups.map((group) => (
                <AvailabilityCard
                  key={group.bloodGroup}
                  group={group}
                  source={inventorySource}
                  maxUnits={publishedMax}
                />
              ))}
            </div>
          )}

          <LowStockAlert
            groups={groups}
            hasInventory={summary.hasInventory}
            onViewDetails={showLowStockDetails}
          />

          <div className="mt-5 flex flex-col gap-2 rounded-2xl bg-[#fff7f7] p-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 leading-6">
              <Activity size={17} className="mt-0.5 shrink-0 text-rose-700" />
              {inventorySource === 'demo'
                ? 'DEMO DATA only — these sample values are not real hospital inventory.'
                : inventorySource === 'api'
                  ? 'Counts include only inventory entries marked as verified by the API.'
                  : 'No inventory values are shown until verified data is published.'}
            </p>
            <p className="flex shrink-0 items-center gap-1.5 text-xs text-slate-500">
              <Clock3 size={14} />
              {inventorySource === 'demo' ? 'Demo timestamp not supplied' : 'Times shown per inventory card'}
            </p>
          </div>

          {inventorySource === 'demo' && (
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Demo data has no city or hospital details; those filters are enabled automatically when verified API records include facility locations.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

export default AvailabilitySection
