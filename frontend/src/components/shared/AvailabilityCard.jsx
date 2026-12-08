import { AlertTriangle, ArrowUpRight, Clock3, Droplet } from 'lucide-react'

const statusStyles = {
  zero: {
    label: 'Critical · zero stock',
    card: 'border-red-300 bg-red-50',
    badge: 'bg-red-700 text-white',
    icon: 'bg-red-100 text-red-700',
    progress: 'bg-red-700',
    text: 'text-red-800',
  },
  low: {
    label: 'Low availability',
    card: 'border-red-200 bg-red-50/80',
    badge: 'bg-red-100 text-red-800',
    icon: 'bg-red-100 text-red-700',
    progress: 'bg-red-600',
    text: 'text-red-800',
  },
  medium: {
    label: 'Medium availability',
    card: 'border-amber-200 bg-amber-50/80',
    badge: 'bg-amber-100 text-amber-900',
    icon: 'bg-amber-100 text-amber-800',
    progress: 'bg-amber-500',
    text: 'text-amber-900',
  },
  high: {
    label: 'High availability',
    card: 'border-emerald-200 bg-emerald-50/80',
    badge: 'bg-emerald-100 text-emerald-900',
    icon: 'bg-emerald-100 text-emerald-800',
    progress: 'bg-emerald-600',
    text: 'text-emerald-900',
  },
  unpublished: {
    label: 'Not published',
    card: 'border-slate-200 bg-slate-50',
    badge: 'bg-slate-200 text-slate-700',
    icon: 'bg-white text-slate-500',
    progress: 'bg-slate-300',
    text: 'text-slate-700',
  },
}

function formatUpdatedAt(timestamp) {
  if (!timestamp) return null
  const date = new Date(timestamp)
  return Number.isFinite(date.getTime())
    ? date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
    : null
}

function AvailabilityCard({ group, source, maxUnits }) {
  const style = statusStyles[group.status]
  const progress = group.units === null
    ? 0
    : Math.min(100, Math.round((group.units / maxUnits) * 100))
  const updatedAt = formatUpdatedAt(group.lastUpdated)

  return (
    <article className={`group flex min-h-64 flex-col rounded-2xl border p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-5 ${style.card}`}>
      <div className="flex items-start justify-between gap-2">
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${style.icon}`}>
          <Droplet size={19} fill="currentColor" />
        </span>
        <div className="flex flex-col items-end gap-1.5">
          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${style.badge}`}>
            {style.label}
          </span>
          {source === 'demo' && (
            <span className="rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.12em] text-amber-900">
              Demo data
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-2">
        <div>
          <h3 className="text-2xl font-bold tracking-tight text-slate-950">{group.bloodGroup}</h3>
          <p className="mt-1 text-xs text-slate-600">Available inventory</p>
        </div>
        <p className={`text-2xl font-semibold tabular-nums ${style.text}`}>
          {group.units === null ? '—' : group.units}
          {group.units !== null && <span className="ml-1 text-xs font-medium">units</span>}
        </p>
      </div>

      <div className="mt-4">
        <div
          role="progressbar"
          aria-label={`${group.bloodGroup} inventory level`}
          aria-valuemin={0}
          aria-valuemax={maxUnits}
          aria-valuenow={group.units ?? undefined}
          aria-valuetext={group.units === null ? 'Inventory not published' : `${group.units} units, ${style.label}`}
          className="h-2 overflow-hidden rounded-full bg-white/80"
        >
          <div className={`h-full rounded-full transition-[width] duration-500 ${style.progress}`} style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-slate-500">
          <span>{group.units === null ? 'Inventory not published' : 'Stock level'}</span>
          <span>{group.units === null ? '—' : `${progress}%`}</span>
        </div>
      </div>

      <div className="mt-auto">
        <p className="mt-4 flex min-h-8 items-center gap-1.5 border-t border-black/5 pt-3 text-[10px] leading-4 text-slate-600">
          {group.status === 'zero' ? <AlertTriangle size={13} className="shrink-0 text-red-700" /> : <Clock3 size={13} className="shrink-0" />}
          {source === 'demo'
            ? 'Demo timestamp not supplied'
            : updatedAt
              ? `Updated ${updatedAt}`
              : 'Last updated: not published'}
        </p>
        <a href="#nearby-hospitals" className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-black/10 bg-white/75 px-3 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-rose-300 hover:bg-white hover:text-rose-800">
          View hospitals <ArrowUpRight size={14} />
        </a>
      </div>
    </article>
  )
}

export default AvailabilityCard
