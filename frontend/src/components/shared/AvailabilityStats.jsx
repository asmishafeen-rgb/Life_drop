import { Building2, Droplet, TrendingDown, TrendingUp } from 'lucide-react'

function AvailabilityStats({ summary, source }) {
  const stats = [
    {
      label: 'Available blood units',
      value: summary.totalUnits,
      note: source === 'demo' ? 'Clearly labelled development data' : 'Across the current filters',
      icon: Droplet,
      color: 'bg-rose-50 text-rose-700',
    },
    {
      label: 'Verified hospitals',
      value: summary.verifiedHospitals,
      note: source === 'demo' ? 'Not included in demo data' : 'With published inventory',
      icon: Building2,
      color: 'bg-violet-50 text-violet-700',
    },
    {
      label: 'Low-stock groups',
      value: summary.lowStockGroups,
      note: 'Includes zero-stock critical groups',
      icon: TrendingDown,
      color: 'bg-red-50 text-red-700',
    },
    {
      label: 'High-stock groups',
      value: summary.highStockGroups,
      note: '16 or more units',
      icon: TrendingUp,
      color: 'bg-emerald-50 text-emerald-700',
    },
  ]

  return (
    <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <article key={stat.label} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium text-slate-500">{stat.label}</p>
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${stat.color}`}>
                <Icon size={17} />
              </span>
            </div>
            <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
              {stat.value ?? '—'}
              {stat.label === 'Available blood units' && stat.value !== null ? <span className="ml-1 text-xs font-medium text-slate-500">units</span> : null}
            </p>
            <p className="mt-1 text-[11px] leading-5 text-slate-500">{stat.note}</p>
          </article>
        )
      })}
    </div>
  )
}

export default AvailabilityStats
