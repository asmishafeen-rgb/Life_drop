import { AlertTriangle, ArrowDown, CheckCircle2 } from 'lucide-react'

function LowStockAlert({ groups, hasInventory, onViewDetails }) {
  const lowGroups = groups.filter((group) => ['low', 'zero'].includes(group.status))
  const criticalGroups = lowGroups.filter((group) => group.status === 'zero')
  const limitedGroups = lowGroups.filter((group) => group.status === 'low')

  return (
    <aside className={`mt-6 rounded-2xl border p-4 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-5 ${lowGroups.length ? 'border-red-200 bg-red-50' : 'border-emerald-200 bg-emerald-50/70'}`} aria-live="polite">
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${lowGroups.length ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
          {lowGroups.length ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
        </span>
        <div>
          <h3 className={`text-sm font-bold ${lowGroups.length ? 'text-red-900' : 'text-emerald-900'}`}>
            {lowGroups.length ? 'Low stock alert' : 'Stock status'}
          </h3>
          <p className={`mt-1 text-xs leading-5 ${lowGroups.length ? 'text-red-800' : 'text-emerald-800'}`}>
            {!hasInventory
              ? 'Verified availability data is not published for the current filters.'
              : lowGroups.length
                ? `${limitedGroups.length ? `${limitedGroups.map((group) => group.bloodGroup).join(', ')} currently have limited availability.` : ''}${criticalGroups.length ? ` ${criticalGroups.map((group) => group.bloodGroup).join(', ')} ${criticalGroups.length === 1 ? 'has' : 'have'} zero units — critical.` : ''}`
                : 'No low-stock blood groups in the current inventory results.'}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onViewDetails}
        className={`mt-4 inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors sm:mt-0 ${lowGroups.length ? 'bg-red-700 text-white hover:bg-red-800' : 'border border-emerald-200 bg-white text-emerald-900 hover:bg-emerald-50'}`}
      >
        View details <ArrowDown size={14} />
      </button>
    </aside>
  )
}

export default LowStockAlert
