import { Building2, HeartHandshake, MapPin, Users, Workflow } from 'lucide-react'
import SectionHeading from '../common/SectionHeading.jsx'

const impactMetrics = [
  { icon: Users, label: 'Registered donors' },
  { icon: Building2, label: 'Verified hospitals' },
  { icon: HeartHandshake, label: 'Completed donations' },
  { icon: Workflow, label: 'Fulfilled requests' },
  { icon: MapPin, label: 'Cities covered' },
]

function ImpactSection() {
  return (
    <section id="impact" className="scroll-mt-24 bg-white px-5 py-20 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="LIFEDROP impact"
          title="Measure what matters. Report what’s verified."
          description="Impact counts will appear here when the platform records and verifies those outcomes. Until then, we’d rather show a dash than an invented number."
        />
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {impactMetrics.map((metric) => {
            const Icon = metric.icon
            return (
              <article key={metric.label} className="rounded-2xl border border-slate-100 bg-gradient-to-b from-white to-rose-50/50 p-5 text-center transition-all hover:-translate-y-1 hover:border-rose-200 hover:shadow-lg hover:shadow-rose-100/40">
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-white text-rose-700 shadow-sm">
                  <Icon size={19} />
                </span>
                <p className="mt-5 text-3xl font-semibold tracking-tight text-slate-300" aria-label="Metric not available">—</p>
                <p className="mt-2 text-xs font-semibold leading-5 text-slate-700">{metric.label}</p>
                <p className="mt-1 text-[10px] text-slate-400">Not published</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default ImpactSection
