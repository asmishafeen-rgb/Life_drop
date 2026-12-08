import { Filter, RotateCcw, Search } from 'lucide-react'

function AvailabilityFilters({
  filters,
  onChange,
  cities,
  hospitals,
  onClear,
}) {
  const filtersActive = Object.values(filters).some((value) => value !== 'all' && value !== '')
  const hasLocationOptions = cities.length > 0 || hospitals.length > 0

  function updateField(event) {
    onChange((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  return (
    <div className="mt-6 rounded-2xl border border-slate-100 bg-[#fffafa] p-4 sm:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end">
        <label className="min-w-0 flex-1 text-xs font-semibold text-slate-700">
          Search blood group
          <span className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 focus-within:border-rose-500 focus-within:ring-4 focus-within:ring-rose-100">
            <Search size={16} className="shrink-0 text-rose-700" />
            <input
              type="search"
              name="bloodGroup"
              value={filters.bloodGroup}
              onChange={updateField}
              placeholder="e.g. O+"
              aria-label="Search by blood group"
              className="w-full bg-transparent py-2.5 text-sm font-normal outline-none"
            />
          </span>
        </label>

        <label className="text-xs font-semibold text-slate-700 xl:min-w-40">
          Availability
          <select
            name="availability"
            value={filters.availability}
            onChange={updateField}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
          >
            <option value="all">All statuses</option>
            <option value="low">Low / critical</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <label className="text-xs font-semibold text-slate-700 xl:min-w-40">
          City
          <select
            name="city"
            value={filters.city}
            onChange={updateField}
            disabled={cities.length === 0}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
          >
            <option value="">All cities</option>
            {cities.map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
        </label>

        <label className="text-xs font-semibold text-slate-700 xl:min-w-48">
          Hospital
          <select
            name="hospital"
            value={filters.hospital}
            onChange={updateField}
            disabled={hospitals.length === 0}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
          >
            <option value="">All hospitals</option>
            {hospitals.map((hospital) => <option key={hospital} value={hospital}>{hospital}</option>)}
          </select>
        </label>

        <button
          type="button"
          onClick={onClear}
          disabled={!filtersActive}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={14} /> Clear
        </button>
      </div>

      {!hasLocationOptions && (
        <p className="mt-3 flex items-center gap-2 text-xs leading-5 text-slate-500">
          <Filter size={13} className="shrink-0" />
          City and hospital filters are disabled because the available demo/API data contains no verified facility locations.
        </p>
      )}
    </div>
  )
}

export default AvailabilityFilters
